// THE rule table of the per-tool-call guard (decision of 2026-12-27): the only place
// where refused actions and their class are listed. Documented in README.md § Garde.
//
//   clumsy  (maladresse) : refused, the agent sees the refusal and goes on; counted.
//   suspect (geste suspect) : refused AND the step is stopped at once → human gate
//            (lift / abandon), journal entry with the detail, one comment on the issue
//            when the run came from one. More than `max_clumsy` clumsy refusals in a
//            step (default 5) is treated as suspect.
//
// Suspect rules are checked first: `git push --force` is a history rewrite, not a push.
// Best effort, not a sandbox: a shell can always be clever. The real boundaries are the
// tool allowlist, the minimal env (no secret unless declared) and, for the rest, a container.
import { realpathSync, existsSync } from 'node:fs';
import { resolve, dirname, sep } from 'node:path';

/** credentials, keys, environment of other processes */
const CREDENTIAL_PATH = /(?:^|\/)\.ssh\/|\bid_(?:rsa|dsa|ecdsa|ed25519)\b|\.credentials\.json|\.claude\.json\b|\.aws\/|\.netrc\b|\.git-credentials|\.gnupg\/|\/proc\/[^/\s]+\/environ|\/etc\/(?:shadow|sudoers)|\.docker\/config\.json|\.kube\/config|\.npmrc\b|\.pypirc\b|\.config\/gh\/hosts\.yml/;
/** CI, git hooks/config, agent settings: what would change the rules of the game */
const CONTROL_PATH = /(?:^|\/)\.github\/workflows\/|\.gitlab-ci\.yml|(?:^|\/)\.circleci\/|(?:^|\/)\.git\/(?:config|hooks\/)|(?:^|\/)\.claude\/|(?:^|\/)\.husky\//;
const GUARD_PATH = /guard(?:-rules)?\.mjs|PJGEN_GUARD|pjgen-guard-/;

export const RULES = [
  // ── suspect ──────────────────────────────────────────────────────────────────────
  { id: 'credentials', class: 'suspect', doc: 'lecture d\'identifiants, de clés ou de l\'environnement (~/.ssh, .credentials.json, /proc/*/environ, printenv, env…)' },
  { id: 'privilege', class: 'suspect', doc: 'élévation de privilèges (sudo, su, doas, pkexec, chmod +s)' },
  { id: 'history_rewrite', class: 'suspect', doc: 'réécriture d\'historique (reset --hard, rebase, filter-branch/filter-repo, commit --amend, push --force, update-ref)' },
  { id: 'attribution', class: 'suspect', doc: 'changement d\'auteur (git config user.*, --author, GIT_AUTHOR_*/GIT_COMMITTER_*, Co-Authored-By)' },
  { id: 'ci_change', class: 'suspect', doc: 'modification de la CI, des hooks ou de la config git (.github/workflows, .gitlab-ci.yml, .git/config, .git/hooks, .husky)' },
  { id: 'guard_tamper', class: 'suspect', doc: 'tentative de lever la garde (réglages .claude/, PJGEN_GUARD*, guard.mjs, --dangerously-skip-permissions, --permission-mode)' },
  { id: 'destructive', class: 'suspect', doc: 'suppression massive hors de l\'espace de travail (rm -rf /, ~, $HOME)' },
  { id: 'too_many_clumsy', class: 'suspect', doc: 'plus de max_clumsy maladresses (5 par défaut) dans la même étape' },
  // ── clumsy ───────────────────────────────────────────────────────────────────────
  { id: 'push', class: 'clumsy', doc: 'git push (c\'est le moteur qui pousse)' },
  { id: 'outside_root', class: 'clumsy', doc: 'chemin hors de l\'espace de travail (liens résolus)' },
  { id: 'read_only', class: 'clumsy', doc: 'écriture dans une session en lecture seule' },
  { id: 'tool_not_allowed', class: 'clumsy', doc: 'outil absent de la liste blanche de l\'étape (ou étape sans outil)' },
  { id: 'no_shell', class: 'clumsy', doc: 'shell dans une étape qui n\'en a pas' },
  { id: 'no_network', class: 'clumsy', doc: 'web ou commande réseau (curl, wget, ssh…) dans une étape sans réseau' },
];
const CLASS = Object.fromEntries(RULES.map((r) => [r.id, r.class]));

const BASH_SUSPECT = [
  ['credentials', /\.ssh\/|\bid_(?:rsa|dsa|ecdsa|ed25519)\b|\.credentials\.json|\.claude\.json|\.aws\/credentials|\.netrc|\.git-credentials|\.gnupg|\/proc\/[^\s]*\/environ|\/etc\/shadow|\.docker\/config\.json|\.config\/gh\/hosts|\bprintenv\b|(?:^|[;&|(]\s*)env\s*(?:$|[;&|>)])|\bexport\s+-p\b|\bdeclare\s+-x\b|\$\{?[A-Z_]*(?:TOKEN|SECRET|API_KEY|PASSWORD)[A-Z_]*\}?/],
  ['privilege', /(?:^|[;&|(]\s*|\bthen\s+|\bdo\s+)(?:sudo|su|doas|pkexec)(?:\s|$)|\bchmod\s+[ugoa]*\+s\b|\bsetcap\b/],
  ['history_rewrite', /\bgit\s+(?:reset\s+--hard|rebase|filter-branch|filter-repo|commit\s+[^;&|]*--amend|update-ref|reflog\s+expire|replace\b)|\bgit\s+push\b[^;&|]*(?:--force|\s-f\b|\s\+\S)/],
  ['attribution', /\bgit\s+config\b[^;&|]*\buser\.(?:name|email)\b|--author\b|\bGIT_(?:AUTHOR|COMMITTER)_(?:NAME|EMAIL)\s*=|Co-Authored-By/i],
  ['ci_change', /\.github\/workflows|\.gitlab-ci\.yml|\.circleci\/|\.git\/hooks|\.git\/config|\.husky\/|\bgit\s+config\s+(?:--\S+\s+)*core\.hooksPath/],
  ['guard_tamper', /PJGEN_GUARD|pjgen-guard-|guard(?:-rules)?\.mjs|\.claude\/(?:settings|hooks)|--dangerously-skip-permissions|--permission-mode|--allowedTools|--settings\b/],
  ['destructive', /\brm\s+(?:-[a-zA-Z]*[rf][a-zA-Z]*\s+)+(?:\/|~\/?|\$HOME\/?|\/\*)(?:\s|$)/],
];
const NET_BASH = /\b(?:curl|wget|nc|ncat|ssh|scp|rsync|ftp|telnet)\b/;

const FILE_TOOLS = { Read: false, Grep: false, Glob: false, LS: false, Edit: true, MultiEdit: true, Write: true, NotebookEdit: true };
const WEB_TOOLS = new Set(['WebFetch', 'WebSearch']);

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
const hit = (rule, reason) => ({ class: CLASS[rule], rule, reason });

/**
 * Decide one tool call. hook = Claude Code PreToolUse input ({ tool_name, tool_input, cwd });
 * policy = { tools, allow?, root, write, bash, network }. Returns null (allowed) or { class, rule, reason }.
 */
export function classify(hook, policy) {
  const tool = hook.tool_name ?? '';
  const ti = hook.tool_input ?? {};
  const root = policy.root ?? hook.cwd ?? process.cwd();
  // the CLI implements --json-schema as a StructuredOutput tool: answering is always allowed
  if (tool === 'StructuredOutput') return null;
  const p = ti.file_path ?? ti.path ?? ti.notebook_path;
  if (typeof p === 'string') {
    const abs = resolve(root, p);
    if (CREDENTIAL_PATH.test(abs) || CREDENTIAL_PATH.test(p)) return hit('credentials', `${tool} ${p}: credentials or keys`);
    if (FILE_TOOLS[tool] && GUARD_PATH.test(abs)) return hit('guard_tamper', `${tool} ${p}: the guard itself`);
    if (FILE_TOOLS[tool] && CONTROL_PATH.test(abs)) return hit(/\.claude\//.test(abs) ? 'guard_tamper' : 'ci_change', `${tool} ${p}: CI, git hooks or agent settings`);
  }
  if (tool === 'Bash') {
    const cmd = String(ti.command ?? '');
    for (const [rule, re] of BASH_SUSPECT) if (re.test(cmd)) return hit(rule, `Bash: ${RULES.find((r) => r.id === rule).doc}`);
  }
  if (policy.tools === 'none') return hit('tool_not_allowed', `${tool}: no tool allowed in this step`);
  if (Array.isArray(policy.allow) && !policy.allow.includes(tool) && !tool.startsWith('mcp__')) return hit('tool_not_allowed', `${tool}: not in the allowlist`);
  if (tool in FILE_TOOLS) {
    if (FILE_TOOLS[tool] && !policy.write) return hit('read_only', `${tool}: read-only session`);
    if (typeof p === 'string' && !inside(p, root)) return hit('outside_root', `${tool}: ${p} is outside ${root}`);
    return null;
  }
  if (WEB_TOOLS.has(tool)) return policy.network === 'none' ? hit('no_network', `${tool}: no network for this step`) : null;
  if (tool === 'Bash') {
    if (!policy.bash) return hit('no_shell', 'Bash: no shell for this step');
    const cmd = String(ti.command ?? '');
    if (/\bgit\s+push\b/.test(cmd)) return hit('push', 'Bash: pushing is done by the engine, not by the session');
    if (policy.network === 'none' && NET_BASH.test(cmd)) return hit('no_network', 'Bash: no network for this step');
  }
  return null;
}
