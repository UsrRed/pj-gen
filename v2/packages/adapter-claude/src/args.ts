// RunRequest + Policy → argv and env of `claude -p`.
// Built on claude-core sessionArgs.ts (prompt on stdin, --strict-mcp-config, stripped
// env, no co-author), with the v0 permission model (decision 5, 2026-12-26):
//   guarded (default) = an allowlist of tools + a permission mode that never asks
//                       + a PreToolUse hook (guard.mjs) checking every tool call;
//   bypass            = --dangerously-skip-permissions, ONLY inside a container.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import type { RunRequest, Failure } from '@pjgen/engine';

export interface McpServerConfig { command: string; args?: string[]; env?: Record<string, string> }

export interface ArgsOptions {
  /** the adapter process itself runs in a disposable container (allows bypass, enforces network none) */
  insideContainer?: boolean;
  /** MCP servers the deployment knows, by name; a policy may only enable these. A function
   *  gets the request (e.g. a browser server that writes its screenshots into req.cwd). */
  mcpServers?: Record<string, McpServerConfig | ((req: RunRequest) => McpServerConfig)>;
  /** value of a declared secret (policy.secrets.env), never read from the parent env */
  secrets?: (name: string) => string | undefined;
  /** extra env names passed through (e.g. CLAUDE_CONFIG_DIR, CLAUDE_CODE_OAUTH_TOKEN) */
  passEnv?: string[];
  setEnv?: Record<string, string>;
  /** settings sources the CLI loads; default "user": never the project's own .claude/ */
  settingSources?: string;
  git?: { name: string; email: string };
  /**
   * Claude account. Default (nothing): the CLI's own login on this machine (HOME).
   * oauthToken: a long-lived token from `claude setup-token` — the infra's shared token
   * (`infra claude jeton`, CLAUDE_CODE_OAUTH_TOKEN in infra/.env) at the pj-gen migration;
   * read at each call, never logged. configDir: a separate profile (CLAUDE_CONFIG_DIR).
   */
  auth?: { oauthToken?: () => string | undefined; configDir?: string };
  nodeBin?: string;
  guardPath?: string;
}

const BASE_ENV = ['PATH', 'HOME', 'USER', 'LOGNAME', 'LANG', 'LC_ALL', 'LC_CTYPE', 'TZ', 'TMPDIR', 'TERM', 'SHELL'];
/** never inherited: they would bypass the operator's OAuth session or pin another model */
export const STRIPPED_ENV = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_MODEL', 'ANTHROPIC_DEFAULT_OPUS_MODEL', 'ANTHROPIC_DEFAULT_SONNET_MODEL',
  'ANTHROPIC_SMALL_FAST_MODEL', 'ANTHROPIC_BASE_URL', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT'];
const READ_TOOLS = ['Read', 'Grep', 'Glob'];
const WORKSHOP_TOOLS = ['Read', 'Grep', 'Glob', 'Edit', 'MultiEdit', 'Write', 'Bash', 'TodoWrite'];

export const GUARD_PATH = fileURLToPath(new URL('./guard.mjs', import.meta.url));

export interface BuiltArgs { argv: string[]; env: NodeJS.ProcessEnv; sessionId: string; resumed: boolean; mcpConfigPath: string | null }

const deny = (message: string): Failure => ({ kind: 'policy_violation', message, retryable: false });

/** Throws a Failure (policy_violation) when the policy cannot be applied here. */
export function buildArgs(req: RunRequest, model: string, newSessionId: string, o: ArgsOptions): BuiltArgs {
  const p = req.policy;
  const tools = p.tools;
  const bash = tools === 'workshop' ? p.bash !== false : typeof tools === 'object' ? tools.allow.includes('Bash') : false;
  if (p.permissions === 'bypass' && !(p.sandbox === 'container' && o.insideContainer)) throw deny('permissions: bypass is only applied inside a disposable container');
  if (p.sandbox === 'container' && !o.insideContainer) throw deny('policy requires sandbox: container but this adapter does not run in one');
  if (p.network?.mode === 'none' && bash && !o.insideContainer) throw deny('network: none with a shell can only be enforced inside a container');
  if (p.network?.mode === 'allowlist') throw deny('network: allowlist is not supported by the Claude CLI adapter');

  const argv = ['-p', '--output-format', 'stream-json', '--verbose'];
  const resumed = !!req.session?.resumeId;
  const sessionId = req.session?.resumeId ?? newSessionId;
  if (resumed) { argv.push('--resume', sessionId); if (req.session?.fork) argv.push('--fork-session'); }
  else argv.push('--session-id', sessionId);
  argv.push('--model', model);

  // tools and permissions
  let allowed: string[] = [];
  if (tools === 'none') argv.push('--tools', '');
  else {
    allowed = tools === 'read_only' ? READ_TOOLS : tools === 'workshop' ? WORKSHOP_TOOLS.filter((t) => bash || t !== 'Bash') : tools.allow;
    argv.push('--tools', allowed.join(','));
  }
  const mcp = (p.mcp ?? []).map((m) => m.server);
  if (p.permissions === 'bypass') argv.push('--dangerously-skip-permissions');
  else if (tools !== 'none' || mcp.length) {
    // nothing is asked in -p mode: only allowlisted tools run, each one through the guard
    argv.push('--permission-mode', tools === 'workshop' ? 'acceptEdits' : 'dontAsk');
    const allow = [...allowed, ...mcp.map((s) => `mcp__${s}`)];
    if (allow.length) argv.push('--allowedTools', allow.join(','));
  }

  // MCP: strictly the servers of this step
  let mcpConfigPath: string | null = null;
  argv.push('--strict-mcp-config');
  if (mcp.length) {
    const servers: Record<string, McpServerConfig> = {};
    for (const s of mcp) {
      const def = o.mcpServers?.[s];
      if (!def) throw deny(`MCP server '${s}' is not configured for this adapter`);
      servers[s] = typeof def === 'function' ? def(req) : def;
    }
    mcpConfigPath = join(tmpdir(), `pjgen-mcp-${sessionId}-${Date.now()}.json`);
    writeFileSync(mcpConfigPath, JSON.stringify({ mcpServers: servers }), { mode: 0o600 });
    argv.push('--mcp-config', mcpConfigPath);
  }

  const guardPolicy = {
    tools: typeof tools === 'object' ? 'allow' : tools, allow: typeof tools === 'object' ? tools.allow : undefined,
    root: req.cwd, write: !!p.fs?.write && tools !== 'read_only', bash, network: p.network?.mode ?? 'default',
  };
  const settings: Record<string, unknown> = { includeCoAuthoredBy: false };
  if (p.permissions !== 'bypass' && tools !== 'none') {
    settings.hooks = { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: `${o.nodeBin ?? process.execPath} ${o.guardPath ?? GUARD_PATH}` }] }] };
  }
  argv.push('--settings', JSON.stringify(settings));
  argv.push('--setting-sources', o.settingSources ?? 'user');
  if (req.outputSchema) argv.push('--json-schema', JSON.stringify(req.outputSchema));
  if (req.system) argv.push('--append-system-prompt', req.system);
  if (req.budget.maxCostUsd) argv.push('--max-budget-usd', String(req.budget.maxCostUsd));

  // env: allowlist only; secrets only when the policy declares them
  const env: NodeJS.ProcessEnv = {};
  for (const k of [...BASE_ENV, ...(o.passEnv ?? [])]) if (process.env[k] !== undefined && !STRIPPED_ENV.includes(k)) env[k] = process.env[k];
  for (const name of p.secrets?.env ?? []) {
    const v = o.secrets?.(name);
    if (v === undefined) throw deny(`secret ${name} declared by the policy is not provided`);
    env[name] = v;
  }
  Object.assign(env, o.setEnv ?? {});
  if (o.auth?.configDir) env.CLAUDE_CONFIG_DIR = o.auth.configDir;
  if (o.auth?.oauthToken) {
    const t = o.auth.oauthToken();
    if (!t) throw { kind: 'auth_required', message: 'configured Claude token is empty or unreadable', retryable: false } satisfies Failure;
    env.CLAUDE_CODE_OAUTH_TOKEN = t;
  }
  if (o.git) Object.assign(env, { GIT_AUTHOR_NAME: o.git.name, GIT_AUTHOR_EMAIL: o.git.email, GIT_COMMITTER_NAME: o.git.name, GIT_COMMITTER_EMAIL: o.git.email });
  env.DISABLE_AUTOUPDATER = '1';
  env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = '1';
  env.PJGEN_GUARD_POLICY = JSON.stringify(guardPolicy);
  return { argv, env, sessionId, resumed, mcpConfigPath };
}
