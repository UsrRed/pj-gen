import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);

/**
 * commit-msg hook installed in every generated workspace: strips forbidden
 * attribution lines even if a session ignores the instructions.
 */
export const COMMIT_MSG_HOOK = `#!/bin/sh
# pj-gen: strip forbidden attribution trailers
tmp="$1.pjgen.tmp"
grep -viE '^[[:space:]]*(co-authored-by:.*(claude|anthropic)|.*generated with.*claude.*|.*généré avec.*claude.*)[[:space:]]*$' "$1" > "$tmp" || true
mv "$tmp" "$1"
exit 0
`;

export interface AuditIssue {
  sha: string;
  level: 'error' | 'warning';
  reason: string;
}

export interface AuditResult {
  ok: boolean;
  issues: AuditIssue[];
}

const EXPECTED_IDENTITY = { name: 'UsrRed', email: '72515444+UsrRed@users.noreply.github.com' };

/**
 * Former author emails still present in existing workspaces' history. Kept out of the repo:
 * comma-separated list in PJGEN_GIT_LEGACY_EMAILS (set by the deployment).
 */
function legacyEmails(): Set<string> {
  return new Set(
    (process.env.PJGEN_GIT_LEGACY_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * `Name <email>` accepted as author/committer. The expected identity must match exactly;
 * a legacy email is accepted whatever the name it was committed under (old history was
 * written as « redefendeur <…> » as well as « UsrRed <…> »).
 */
function isAcceptedIdentity(ident: string, legacy: Set<string>): boolean {
  const ok = `${EXPECTED_IDENTITY.name} <${EXPECTED_IDENTITY.email}>`;
  if (ident === ok) return true;
  const m = /<([^>]*)>\s*$/.exec(ident);
  return !!m && legacy.has(m[1].trim().toLowerCase());
}

const FORBIDDEN_BODY = [/co-authored-by:.*?(claude|anthropic)/i, /generated with.*?claude/i, /généré avec.*?claude/i];

/**
 * Verifies every commit is authored/committed by UsrRed with no Claude attribution in messages.
 * Imported repositories (cloned from GitHub) carry foreign history: the local git config key
 * `pjgen.import-base` marks the clone point, and only commits AFTER it are audited.
 * Commits already reachable from a remote-tracking ref are published: they can only be
 * "fixed" by rewriting shared history (filter-branch & co.), which de-synchronises the
 * workspace from GitHub for good (no common ancestor left, every later push rejected).
 * So the audit only covers what is not published yet (`--not --remotes`).
 */
export async function auditCommits(workspace: string): Promise<AuditResult> {
  let importBase: string | null = null;
  try {
    const { stdout } = await execFileP('git', ['config', 'pjgen.import-base'], { cwd: workspace });
    importBase = stdout.trim() || null;
  } catch {
    /* not an imported repo */
  }
  const SEP = '--PJGEN-COMMIT--';
  const range = ['HEAD', '--not', '--remotes', ...(importBase ? [importBase] : [])];
  const { stdout } = await execFileP(
    'git',
    ['log', `--format=${SEP}%n%H%n%an <%ae>%n%cn <%ce>%n%B`, ...range],
    { cwd: workspace, maxBuffer: 16 * 1024 * 1024 }
  );
  const issues: AuditIssue[] = [];
  const legacy = legacyEmails();
  for (const chunk of stdout.split(SEP)) {
    const lines = chunk.trim().split('\n');
    if (lines.length < 3 || !lines[0]) continue;
    const [sha, author, committer, ...body] = lines;
    const bodyText = body.join('\n');
    if (!isAcceptedIdentity(author.trim(), legacy)) issues.push({ sha, level: 'error', reason: `author inattendu: ${author.trim()}` });
    if (!isAcceptedIdentity(committer.trim(), legacy)) issues.push({ sha, level: 'error', reason: `committer inattendu: ${committer.trim()}` });
    for (const re of FORBIDDEN_BODY) {
      if (re.test(bodyText)) issues.push({ sha, level: 'error', reason: `attribution interdite dans le message (${re.source})` });
    }
  }
  return { ok: !issues.some((i) => i.level === 'error'), issues };
}

/**
 * Snapshot taken before a tool session that may touch git: HEAD and the published commit
 * it builds on (merge-base with `origin/<branch>`), if any.
 */
export interface HistorySnapshot {
  head: string;
  publishedBase: string | null;
}

async function gitOut(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await execFileP('git', args, { cwd, maxBuffer: 16 * 1024 * 1024 });
  return stdout.trim();
}

export async function snapshotHistory(cwd: string): Promise<HistorySnapshot | null> {
  try {
    const head = await gitOut(cwd, ['rev-parse', 'HEAD']);
    const branch = await gitOut(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']);
    let publishedBase: string | null = null;
    try {
      publishedBase = (await gitOut(cwd, ['merge-base', 'HEAD', `refs/remotes/origin/${branch}`])) || null;
    } catch {
      /* no remote branch, or nothing in common yet */
    }
    return { head, publishedBase };
  } catch {
    return null;
  }
}

/**
 * After the session: if the published base is no longer an ancestor of HEAD, the session
 * rewrote published history (filter-branch, rebase, amend…). The rewritten branch is kept
 * under `pjgen/reecriture-<ts>` and HEAD is put back where it was before the session.
 * Returns the backup branch name when a rewrite was undone, null otherwise.
 */
export async function undoPublishedRewrite(cwd: string, snap: HistorySnapshot | null): Promise<string | null> {
  if (!snap?.publishedBase) return null;
  try {
    await execFileP('git', ['merge-base', '--is-ancestor', snap.publishedBase, 'HEAD'], { cwd });
    return null;
  } catch {
    /* not an ancestor any more: rewritten */
  }
  const backup = `pjgen/reecriture-${Date.now()}`;
  await execFileP('git', ['branch', backup, 'HEAD'], { cwd });
  await execFileP('git', ['reset', '--hard', snap.head], { cwd });
  return backup;
}
