// Evaluator contract (module 4, docs/v2/EVALUATORS.md): an evaluator judges a step
// (its output, the workspace, the artifacts) and returns a verdict with findings.
// Implementations live in @pjgen/evaluators; the engine runs them and routes on the verdict.
import type { Policy, ModelSel } from '@pjgen/workflow';
import type { RunOutcome, Usage } from './adapter.ts';

export type EvalVerdict = 'pass' | 'fail' | 'uncertain';

export interface Finding {
  /** criterion or rule id, when there is one */
  id?: string;
  severity?: 'info' | 'minor' | 'major' | 'blocking';
  message: string;
  /** what supports the finding: file:line, screenshot name, test name, quoted output */
  evidence?: string[];
  /** what to do about it (fed back to the next attempt) */
  fix?: string;
}

export interface EvalResult {
  verdict: EvalVerdict;
  /** 0..1 when the evaluator scores (computed by code, never by the model) */
  score?: number;
  findings: Finding[];
  detail?: string;
  /** evaluator-specific structured data, exposed in the step output */
  data?: Record<string, unknown>;
  costUsd?: number;
  usage?: Usage;
}

export interface EvalModelCall {
  mode?: 'structured' | 'agentic';
  /** default: the evaluator's (or the evaluate step's) model */
  model?: ModelSel | string;
  /** default: the evaluator's (or the step's) policy, else tool-less */
  policy?: string | Policy;
  system?: string;
  prompt: string;
  outputSchema?: object;
  cwd?: string;
  budget?: { maxTurns?: number; maxCostUsd?: number; timeoutMs?: number };
  /** names this call in the journal (tester, judge#2…) */
  label?: string;
}

export interface ExecResult { code: number | null; stdout: string; stderr: string; timedOut: boolean }
export type ExecFn = (argv: string[], o: { cwd?: string; timeoutMs?: number; env?: Record<string, string> }) => Promise<ExecResult>;

export interface EvalContext {
  /** evaluator name in the bundle */
  name: string;
  runId: string;
  stepId: string;
  key: string;
  attempt: number;
  /** resolved `with` bindings (declaration defaults, then the step's) */
  with: Record<string, unknown>;
  /** output of the judged step (attached evaluator) — undefined for an evaluate step */
  output: unknown;
  workspaceDir?: string;
  /** resolved policy of the evaluator (default for ctx.model) */
  policy: Policy;
  /** the run carries (or came from) untrusted text */
  tainted: boolean;
  untrustedOrigin: boolean;
  signal: AbortSignal;
  /** model call through the engine: model selection, policy checks, journal, cost */
  model(call: EvalModelCall): Promise<RunOutcome>;
  /** run a command (argv, no shell) — the host may sandbox it */
  exec: ExecFn;
  /** state kept across runs for this evaluator (ratchet, best score) */
  memory: { get(key: string): unknown; put(key: string, value: unknown): void };
  log(type: string, data?: unknown): void;
}

export interface EvaluatorImpl {
  kind: 'builtin' | 'model_judge' | 'command';
  run(ctx: EvalContext): Promise<EvalResult>;
}

/** Thrown by ctx.model when the failure must stop the step (limit, auth, abort): not a verdict. */
export class EvalStop extends Error {
  readonly failure: import('./adapter.ts').Failure;
  constructor(failure: import('./adapter.ts').Failure) { super(failure.message); this.failure = failure; }
}

export function findingsText(fs: Finding[], max = 1500): string {
  return fs.map((f) => `- ${f.severity ? `[${f.severity}] ` : ''}${f.id ? `${f.id}: ` : ''}${f.message}${f.evidence?.length ? ` (preuves : ${f.evidence.join(', ')})` : ''}${f.fix ? ` → ${f.fix}` : ''}`)
    .join('\n').slice(0, max);
}

/** Default command runner: argv (no shell), minimal env, process group killed on timeout. */
export const localExec: ExecFn = (argv, o) => new Promise((resolve) => {
  const { spawn } = process.getBuiltinModule('node:child_process') as typeof import('node:child_process');
  const env: Record<string, string> = {};
  for (const k of ['PATH', 'HOME', 'LANG', 'TZ', 'TMPDIR']) if (process.env[k] !== undefined) env[k] = process.env[k]!;
  Object.assign(env, o.env ?? {});
  const child = spawn(argv[0], argv.slice(1), { cwd: o.cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  const cap = (s: string, c: string) => (s + c).slice(-200_000);
  child.stdout!.setEncoding('utf8').on('data', (c: string) => { stdout = cap(stdout, c); });
  child.stderr!.setEncoding('utf8').on('data', (c: string) => { stderr = cap(stderr, c); });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    try { process.kill(-child.pid!, 'SIGKILL'); } catch { child.kill('SIGKILL'); }
  }, o.timeoutMs ?? 10 * 60_000);
  child.on('error', (e) => { clearTimeout(timer); resolve({ code: null, stdout, stderr: `${stderr}${e.message}`, timedOut }); });
  child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr, timedOut }); });
});
