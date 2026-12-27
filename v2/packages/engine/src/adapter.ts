// Model adapter contract (docs/v2/ADAPTERS.md) + a deterministic fake adapter.
// Real adapters (claude-core, Anthropic API, OpenAI-compatible) are step 3.
import type { Policy } from '@pjgen/workflow';

export type FailureKind =
  | 'rate_limit' | 'auth_required' | 'session_not_found' | 'overloaded' | 'budget_exceeded'
  | 'policy_violation' | 'timeout' | 'aborted' | 'schema_invalid' | 'output_limit'
  | 'provider_not_found' | 'app_error';

export interface Capabilities {
  modes: ('structured' | 'agentic')[];
  tools: boolean;
  jsonStrict: boolean;
  vision: boolean;
  web: boolean;
  maxContextTokens: number;
  agentic: 'none' | 'short' | 'long';
  sessionResume: boolean;
  policies: ('none' | 'read_only' | 'workshop')[];
  costModel: 'per_token' | 'subscription_window' | 'free_local';
}

export interface RunRequest {
  mode: 'structured' | 'agentic';
  model: string;
  stepId: string;
  runId: string;
  system?: string;
  prompt: string;
  outputSchema?: object;
  policy: Policy;
  cwd?: string;
  session?: { resumeId?: string; fork?: boolean };
  budget: { maxTurns?: number; maxTokens?: number; maxCostUsd?: number; timeoutMs: number };
  schemaRetries?: number;
  /**
   * Where the call comes from, for the host's bookkeeping (logs, usage, task labels).
   * Never part of the prompt; an adapter must not change its behaviour on it.
   */
  context?: { key: string; workflow: string; attempt: number; item?: unknown; round?: number; evaluator?: string };
}

export interface Usage { input: number; output: number; cacheRead: number; cacheCreation: number }

export type AdapterEvent =
  | { type: 'init'; sessionId: string | null; model: string; tools: string[] }
  | { type: 'text'; text: string }
  | { type: 'tool_use'; id: string; name: string; input: unknown }
  | { type: 'tool_result'; toolUseId: string; isError: boolean; content: string }
  | { type: 'usage'; usage: Usage }
  | { type: 'limit'; status: 'allowed' | 'warning' | 'rejected'; resetAt: number | null; window?: string }
  | { type: 'log'; level: 'debug' | 'info' | 'warn'; message: string }
  /** a tool call refused by the per-call guard of a `guarded` session (see GuardReport) */
  | { type: 'guard'; class: 'clumsy' | 'suspect'; rule: string; tool: string; reason: string; count: number };

/** What the guard saw when it stopped a session (class suspect), or a refused call. */
export interface GuardReport {
  class: 'clumsy' | 'suspect';
  /** id of the rule in the adapter's single rule table */
  rule: string;
  tool: string;
  reason: string;
  /** excerpt of the tool input (never more than 300 chars) */
  input?: string;
  /** clumsy refusals in this session so far */
  clumsy: number;
}

/** Engine-internal: a failure that waits for a human decision instead of failing the step. */
export interface FailureGate {
  kind: 'guard_suspect' | 'evaluator_uncertain';
  actions: string[];
  key?: string;
  /** step output kept for `accept` (uncertain evaluator) */
  output?: unknown;
}

export interface Failure {
  kind: FailureKind;
  message: string;
  resetAt?: number;
  retryable: boolean;
  detail?: string;
  /** set by an adapter whose guard stopped the session (class suspect) */
  guard?: GuardReport;
  /** structured findings of a rejecting evaluator (re-injected by feed_failure) */
  findings?: unknown[];
  gate?: FailureGate;
}

export interface RunOutcome {
  ok: boolean;
  text: string;
  structured?: unknown;
  sessionId: string | null;
  usage: Usage;
  costUsd: number | null;
  turns: number;
  durationMs: number;
  attempts: number;
  failure?: Failure;
}

export interface ModelAdapter {
  readonly id: string;
  capabilities(model: string): Promise<Capabilities>;
  /** Never throws for a provider failure: returns `failure`. */
  run(req: RunRequest, sink: (e: AdapterEvent) => void, signal: AbortSignal): Promise<RunOutcome>;
}

// ── Fake adapter ─────────────────────────────────────────────────────────────────

export interface FakeReply {
  text?: string;
  structured?: unknown;
  failure?: Partial<Failure> & { kind: FailureKind };
  costUsd?: number | null;
  turns?: number;
  sessionId?: string;
  /** wait before answering (honours the abort signal) */
  delayMs?: number;
  /** never answer: wait until aborted (used to simulate a crash mid-step) */
  hang?: boolean;
  /** extra events emitted before the answer (guard refusals, limits…) */
  events?: AdapterEvent[];
}
export type FakeScript = (req: RunRequest, call: { index: number; stepCall: number }) => FakeReply | Promise<FakeReply>;

export const FULL_CAPS: Capabilities = {
  modes: ['structured', 'agentic'], tools: true, jsonStrict: true, vision: false, web: true,
  maxContextTokens: 200_000, agentic: 'long', sessionResume: true,
  policies: ['none', 'read_only', 'workshop'], costModel: 'subscription_window',
};

const ZERO: Usage = { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 };

/** Deterministic adapter: answers come from a script keyed by the request. Records every call. */
export class FakeAdapter implements ModelAdapter {
  readonly id: string;
  readonly calls: RunRequest[] = [];
  private readonly perStep = new Map<string, number>();
  private readonly caps: (model: string) => Capabilities;
  private readonly script: FakeScript;

  constructor(opts: { id: string; script: FakeScript; capabilities?: Capabilities | ((model: string) => Capabilities) }) {
    this.id = opts.id;
    this.script = opts.script;
    const c = opts.capabilities ?? FULL_CAPS;
    this.caps = typeof c === 'function' ? c : () => c;
  }

  async capabilities(model: string): Promise<Capabilities> { return this.caps(model); }

  async run(req: RunRequest, sink: (e: AdapterEvent) => void, signal: AbortSignal): Promise<RunOutcome> {
    const index = this.calls.length;
    this.calls.push(req);
    const stepCall = (this.perStep.get(req.stepId) ?? 0) + 1;
    this.perStep.set(req.stepId, stepCall);
    const started = Date.now();
    const sessionId = req.session?.resumeId ?? `fake-${req.runId.slice(0, 8)}-${req.stepId}-${stepCall}`;
    sink({ type: 'init', sessionId, model: req.model, tools: [] });
    const reply = await this.script(req, { index, stepCall });
    for (const e of reply.events ?? []) sink(e);
    if (reply.hang || reply.delayMs) {
      const aborted = await new Promise<boolean>((res) => {
        if (signal.aborted) return res(true);
        const t = reply.hang ? null : setTimeout(() => res(false), reply.delayMs);
        signal.addEventListener('abort', () => { if (t) clearTimeout(t); res(true); }, { once: true });
      });
      if (aborted) return this.fail(req, { kind: signal.reason === 'timeout' ? 'timeout' : 'aborted', message: 'aborted' }, started, sessionId);
    }
    if (reply.failure) return this.fail(req, reply.failure, started, sessionId);
    const text = reply.text ?? (reply.structured !== undefined ? JSON.stringify(reply.structured) : 'ok');
    sink({ type: 'text', text });
    const usage = { ...ZERO, input: req.prompt.length, output: text.length };
    sink({ type: 'usage', usage });
    return {
      ok: true, text, structured: reply.structured, sessionId: reply.sessionId ?? sessionId, usage,
      costUsd: reply.costUsd === undefined ? 0.01 : reply.costUsd, turns: reply.turns ?? 1,
      durationMs: Date.now() - started, attempts: 1,
    };
  }

  private fail(req: RunRequest, f: Partial<Failure> & { kind: FailureKind }, started: number, sessionId: string): RunOutcome {
    return {
      ok: false, text: '', sessionId, usage: ZERO, costUsd: 0, turns: 0, durationMs: Date.now() - started, attempts: 1,
      failure: { message: f.message ?? f.kind, retryable: f.retryable ?? !['policy_violation', 'aborted', 'auth_required'].includes(f.kind), ...f },
    };
  }
}
