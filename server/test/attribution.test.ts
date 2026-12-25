import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import { auditCommits, snapshotHistory, undoPublishedRewrite } from '../src/pipeline/attribution.js';
import { tmpDir } from './helpers.js';

const execFileP = promisify(execFile);
const NOREPLY = '72515444+UsrRed@users.noreply.github.com';

async function commitAs(cwd: string, email: string, msg: string, name = 'UsrRed'): Promise<void> {
  const env = { ...process.env, GIT_AUTHOR_NAME: name, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: name, GIT_COMMITTER_EMAIL: email };
  await execFileP('git', ['commit', '--allow-empty', '-q', '-m', msg], { cwd, env });
}

describe('auditCommits identity', () => {
  afterEach(() => {
    delete process.env.PJGEN_GIT_LEGACY_EMAILS;
  });

  async function repo(): Promise<string> {
    const dir = tmpDir('attr');
    await execFileP('git', ['init', '-q'], { cwd: dir });
    await commitAs(dir, 'old@example.test', 'feat: legacy');
    await commitAs(dir, NOREPLY, 'feat: current');
    return dir;
  }

  it('rejects an unknown author email', async () => {
    const res = await auditCommits(await repo());
    expect(res.ok).toBe(false);
    expect(res.issues.filter((i) => i.reason.includes('old@example.test'))).toHaveLength(2);
  });

  it('accepts legacy emails listed in PJGEN_GIT_LEGACY_EMAILS', async () => {
    process.env.PJGEN_GIT_LEGACY_EMAILS = ' other@example.test , old@example.test ';
    const res = await auditCommits(await repo());
    expect(res.ok).toBe(true);
  });

  it('accepts a legacy email whatever the name it was committed under', async () => {
    process.env.PJGEN_GIT_LEGACY_EMAILS = 'old@example.test';
    const dir = await repo();
    await commitAs(dir, 'old@example.test', 'fix: manual', 'someone');
    expect((await auditCommits(dir)).ok).toBe(true);
  });

  it('ignores commits already published on a remote-tracking ref', async () => {
    const dir = await repo();
    const head = (await execFileP('git', ['rev-parse', 'HEAD'], { cwd: dir })).stdout.trim();
    await execFileP('git', ['update-ref', 'refs/remotes/origin/main', head], { cwd: dir });
    expect((await auditCommits(dir)).ok).toBe(true);
    await commitAs(dir, 'old@example.test', 'feat: local only');
    const res = await auditCommits(dir);
    expect(res.ok).toBe(false);
    expect(res.issues).toHaveLength(2);
  });
});

describe('published history guard', () => {
  async function published(): Promise<{ dir: string; branch: string }> {
    const dir = tmpDir('hist');
    await execFileP('git', ['init', '-q'], { cwd: dir });
    await commitAs(dir, 'old@example.test', 'feat: one');
    await commitAs(dir, NOREPLY, 'feat: two');
    const branch = (await execFileP('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir })).stdout.trim();
    const head = (await execFileP('git', ['rev-parse', 'HEAD'], { cwd: dir })).stdout.trim();
    await execFileP('git', ['update-ref', `refs/remotes/origin/${branch}`, head], { cwd: dir });
    return { dir, branch };
  }

  it('keeps normal new commits', async () => {
    const { dir } = await published();
    const snap = await snapshotHistory(dir);
    await commitAs(dir, NOREPLY, 'feat: three');
    expect(await undoPublishedRewrite(dir, snap)).toBeNull();
    expect((await execFileP('git', ['log', '-1', '--format=%s'], { cwd: dir })).stdout.trim()).toBe('feat: three');
  });

  it('undoes a rewrite of published commits and keeps it on a side branch', async () => {
    const { dir } = await published();
    const snap = await snapshotHistory(dir);
    await execFileP('git', ['commit', '--amend', '--allow-empty', '-q', '-m', 'feat: two (amended)'], { cwd: dir });
    const backup = await undoPublishedRewrite(dir, snap);
    expect(backup).toMatch(/^pjgen\/reecriture-/);
    expect((await execFileP('git', ['rev-parse', 'HEAD'], { cwd: dir })).stdout.trim()).toBe(snap!.head);
    expect((await execFileP('git', ['log', '-1', '--format=%s', backup!], { cwd: dir })).stdout.trim()).toBe('feat: two (amended)');
  });

  it('does nothing without a published base', async () => {
    const dir = tmpDir('hist');
    await execFileP('git', ['init', '-q'], { cwd: dir });
    await commitAs(dir, NOREPLY, 'feat: one');
    const snap = await snapshotHistory(dir);
    await execFileP('git', ['commit', '--amend', '--allow-empty', '-q', '-m', 'x'], { cwd: dir });
    expect(await undoPublishedRewrite(dir, snap)).toBeNull();
  });
});
