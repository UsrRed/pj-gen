import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';
import { auditCommits } from '../src/pipeline/attribution.js';
import { tmpDir } from './helpers.js';

const execFileP = promisify(execFile);
const NOREPLY = '72515444+UsrRed@users.noreply.github.com';

async function commitAs(cwd: string, email: string, msg: string): Promise<void> {
  const env = { ...process.env, GIT_AUTHOR_NAME: 'UsrRed', GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: 'UsrRed', GIT_COMMITTER_EMAIL: email };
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
});
