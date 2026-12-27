// Helpers shared by the evaluators: model outcome checks, JSON extraction, text bounds.
import { EvalStop, type EvalContext, type RunOutcome } from '@pjgen/engine';

/** A model call that did not answer is not a verdict: the attempt fails (retry / park apply). */
export function must(out: RunOutcome): RunOutcome {
  if (!out.ok) throw new EvalStop(out.failure ?? { kind: 'app_error', message: 'model call failed', retryable: true });
  return out;
}

/** Structured output, or the last ```json block of the text (judges that write prose first). */
export function jsonOf(out: RunOutcome): any {
  if (out.structured !== undefined && out.structured !== null) return out.structured;
  const blocks = [...out.text.matchAll(/```json\s*([\s\S]*?)\s*```/g)];
  const raw = blocks.length ? blocks[blocks.length - 1][1] : out.text;
  try { return JSON.parse(raw); } catch { return undefined; }
}

export function noAnswer(what: string): never {
  throw new EvalStop({ kind: 'schema_invalid', message: `${what}: no usable JSON answer`, retryable: true });
}

export const str = (v: unknown, max = 60_000): string => {
  const s = typeof v === 'string' ? v : v === undefined || v === null ? '' : JSON.stringify(v, null, 2);
  return s.length > max ? `${s.slice(0, max)}\n…(tronqué, ${s.length - max} caractères de plus)` : s;
};

/** Agentic when the policy gives tools (read-only judge reading the code), structured otherwise. */
export const modeFor = (ctx: EvalContext): 'structured' | 'agentic' => (ctx.policy.tools === 'none' && !ctx.policy.mcp?.length ? 'structured' : 'agentic');

export function parseMs(v: unknown, dflt: number): number {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return dflt;
  const m = v.match(/^(\d+)\s*(ms|s|m|h)?$/);
  if (!m) return dflt;
  return Number(m[1]) * ({ ms: 1, s: 1000, m: 60_000, h: 3_600_000 } as Record<string, number>)[m[2] ?? 'ms'];
}

export const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
