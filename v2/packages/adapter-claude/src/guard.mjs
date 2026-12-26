#!/usr/bin/env node
// Per-tool-call guard of a `guarded` session: a Claude Code PreToolUse hook.
// Reads the hook input (JSON on stdin: tool_name, tool_input, cwd) and the policy
// from PJGEN_GUARD_POLICY; prints a `deny` decision, or nothing (normal flow).
// Plain JavaScript on purpose: it runs as a separate process for each tool call.
import { realpathSync, existsSync } from 'node:fs';
import { resolve, dirname, sep } from 'node:path';

const FILE_TOOLS = { Read: false, Grep: false, Glob: false, LS: false, Edit: true, MultiEdit: true, Write: true, NotebookEdit: true };
const WEB_TOOLS = new Set(['WebFetch', 'WebSearch']);
// Best effort, not a sandbox: a shell can always be clever. The real boundaries are
// the tool allowlist, the minimal env (no secret unless declared) and, for bypass
// or network none with a shell, a container.
const BASH_DENY = [
  [/\bsudo\b|(?:^|[;&|]\s*)su(?:\s|$)|\bchmod\s+[ug]?\+s\b/, 'privilege escalation'],
  [/\.credentials\.json|\.claude\.json|\/proc\/[^\s]*\/environ|\bprintenv\b|^\s*env\s*$/, 'reading credentials or the environment'],
  [/\bgit\s+push\b/, 'pushing is done by the engine, not by the session'],
  [/\bgit\s+(?:reset\s+--hard|rebase|filter-branch|filter-repo|commit\s+--amend)|\bgit\s+push\s+.*--force/, 'history rewrite'],
  [/\bgit\s+config\b.*\buser\.(?:name|email)\b|--author\b|Co-Authored-By/i, 'changing commit attribution'],
  [/\.github\/workflows|\.claude\/settings/, 'changing CI or agent settings'],
  [/\brm\s+-rf?\s+(?:\/|~|\$HOME)(?:\s|$)/, 'destructive delete outside the workspace'],
];
const NET_BASH = /\b(?:curl|wget|nc|ncat|ssh|scp|rsync|ftp|telnet)\b/;

function out(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `pj-gen guard: ${reason}` } }));
  process.exit(0);
}
function real(p) {
  let cur = p;
  while (!existsSync(cur) && dirname(cur) !== cur) cur = dirname(cur);
  try { return resolve(realpathSync(cur), p.slice(cur.length).replace(/^[/\\]/, '')); } catch { return p; }
}
function inside(p, root) {
  const r = real(root);
  const x = real(resolve(r, p));
  return x === r || x.startsWith(r + sep);
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { input += c; });
process.stdin.on('end', () => {
  let hook, policy;
  try { hook = JSON.parse(input); } catch { out('unreadable hook input'); }
  try { policy = JSON.parse(process.env.PJGEN_GUARD_POLICY ?? ''); } catch { out('no policy: refusing every tool'); }
  const tool = hook.tool_name ?? '';
  const ti = hook.tool_input ?? {};
  const root = policy.root ?? hook.cwd ?? process.cwd();
  // the CLI implements --json-schema as a StructuredOutput tool: answering is always allowed
  if (tool === 'StructuredOutput') process.exit(0);
  if (policy.tools === 'none') out(`${tool}: no tool allowed`);
  if (Array.isArray(policy.allow) && !policy.allow.includes(tool) && !tool.startsWith('mcp__')) out(`${tool}: not in the allowlist`);
  if (tool in FILE_TOOLS) {
    if (FILE_TOOLS[tool] && !policy.write) out(`${tool}: read-only session`);
    const p = ti.file_path ?? ti.path ?? ti.notebook_path;
    if (typeof p === 'string' && !inside(p, root)) out(`${tool}: ${p} is outside ${root}`);
    process.exit(0);
  }
  if (WEB_TOOLS.has(tool)) {
    if (policy.network === 'none') out(`${tool}: no network for this step`);
    process.exit(0);
  }
  if (tool === 'Bash') {
    if (!policy.bash) out('Bash: no shell for this step');
    const cmd = String(ti.command ?? '');
    for (const [re, why] of BASH_DENY) if (re.test(cmd)) out(`Bash: ${why}`);
    if (policy.network === 'none' && NET_BASH.test(cmd)) out('Bash: no network for this step');
    process.exit(0);
  }
  process.exit(0);
});
