// `command`: run a command (tests, typecheck, build) and judge on the exit code.
//   with: { argv: string[], cwd?: string (relative to the workspace), timeout?: '10m' | ms,
//           expect_exit?: 0, tail_lines?: 40, label?: string, env?: {…} }
import { resolve } from 'node:path';
import type { EvaluatorImpl } from '@pjgen/engine';
import { parseMs } from './common.ts';

export const command: EvaluatorImpl = {
  kind: 'command',
  async run(ctx) {
    const w = ctx.with;
    const argv = w.argv;
    if (!Array.isArray(argv) || !argv.length || !argv.every((a) => typeof a === 'string')) throw new Error('with.argv must be a non-empty list of strings (no shell)');
    const label = typeof w.label === 'string' ? w.label : argv.join(' ');
    const cwd = typeof w.cwd === 'string' && ctx.workspaceDir ? resolve(ctx.workspaceDir, w.cwd) : ctx.workspaceDir;
    if (cwd && ctx.workspaceDir && !(cwd + '/').startsWith(ctx.workspaceDir.replace(/\/?$/, '/'))) throw new Error(`with.cwd ${w.cwd} leaves the workspace`);
    const expect = typeof w.expect_exit === 'number' ? w.expect_exit : 0;
    const lines = typeof w.tail_lines === 'number' ? w.tail_lines : 40;
    const r = await ctx.exec(argv as string[], { cwd, timeoutMs: parseMs(w.timeout, 10 * 60_000), env: (w.env as Record<string, string>) ?? undefined });
    const tail = `${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-lines).join('\n');
    const data = { code: r.code, timed_out: r.timedOut, tail };
    ctx.log('command', { label, code: r.code, timed_out: r.timedOut });
    if (r.timedOut) return { verdict: 'fail', findings: [{ id: 'timeout', severity: 'blocking', message: `${label} : durée maximale dépassée`, evidence: [tail] }], detail: `${label}: timeout`, data };
    if (r.code === expect) return { verdict: 'pass', score: 1, findings: [], data };
    return {
      verdict: 'fail', score: 0, data, detail: `${label}: exit ${r.code ?? 'none'}`,
      findings: [{ id: 'exit', severity: 'blocking', message: `${label} : code de sortie ${r.code ?? 'aucun (lancement impossible)'} (attendu ${expect})`, evidence: [tail] }],
    };
  },
};
