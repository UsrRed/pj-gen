// Handler registry contract: named TypeScript code called by command steps,
// post-model hooks, evaluators, gate prechecks and accept_from.

export interface HandlerCtx {
  runId: string;
  stepKey: string;
  stepId: string;
  workflow: string;
  attempt: number;
  inputs: Record<string, unknown>;
  /** output of the model call, for a handler attached to a generate/agent step */
  output?: unknown;
  params: Record<string, unknown>;
  /** current foreach item, if any */
  item?: unknown;
  config: Record<string, unknown>;
  /** present for effects: external; the handler must not repeat an effect done under this key */
  idempotencyKey?: string;
  /** values recorded when the step started (e.g. commit count for core.git.new_commit) */
  stepStart: Record<string, unknown>;
  run(field: string): unknown;
  signal: AbortSignal;
  now: number;
}

export interface HandlerResult {
  output?: unknown;
  /** $run fields to publish; must be declared in handlers.<name>.writes_run */
  run?: Record<string, unknown>;
  /** evaluators, prechecks, accept_from */
  pass?: boolean;
  detail?: string;
}

export type HandlerFn = (ctx: HandlerCtx) => HandlerResult | void | Promise<HandlerResult | void>;

export interface HandlerSpec {
  run: HandlerFn;
  /**
   * After a crash between "effect started" and "effect recorded": did the effect happen?
   * Without reconcile, the engine opens an `effect_uncertain` gate instead of guessing.
   */
  reconcile?: (ctx: HandlerCtx) => { done: boolean; result?: unknown } | Promise<{ done: boolean; result?: unknown }>;
}

export class HandlerError extends Error {
  readonly kind: string;
  constructor(kind: string, message: string) { super(message); this.kind = kind; }
}

export type PromptBuilder = (vars: Record<string, unknown>) => string | { system?: string; prompt: string };
