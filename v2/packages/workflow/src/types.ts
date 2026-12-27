// TypeScript view of the pjgen.workflow/v0 format (structure checked by schema/workflow.schema.json).
export type Ref = string; // "$params.x", "$steps.id.output.name", …
export type Target = string; // step id or $end | $fail | $park | $next | $continue | $break
export type FailureKind =
  | 'rate_limit' | 'auth_required' | 'session_not_found' | 'overloaded' | 'budget_exceeded'
  | 'policy_violation' | 'timeout' | 'aborted' | 'schema_invalid' | 'output_limit'
  | 'provider_not_found' | 'app_error' | 'verify_failed' | 'evaluator_rejected';

export type Cond =
  | boolean
  | { all: Cond[] } | { any: Cond[] } | { not: Cond } | { exists: Ref }
  | { eq: [unknown, unknown] } | { ne: [unknown, unknown] } | { lt: [unknown, unknown] } | { lte: [unknown, unknown] }
  | { gt: [unknown, unknown] } | { gte: [unknown, unknown] }
  | { in: [unknown, unknown[] | Ref] } | { matches: [unknown, string[]] }
  | { some: { in: Ref; where: Cond } } | { every: { in: Ref; where: Cond } } | { none: { in: Ref; where: Cond } };

export interface Capabilities {
  tools?: boolean; json_strict?: boolean; vision?: boolean; web?: boolean;
  min_context_tokens?: number; agentic?: 'none' | 'short' | 'long'; session_resume?: boolean;
}
export interface ModelSel {
  prefer: string[]; fallback?: string[]; override?: Ref; eligibility?: 'any' | 'bench'; requires?: Capabilities;
}
export interface Policy {
  tools: 'none' | 'read_only' | 'workshop' | { allow: string[] };
  bash?: boolean;
  fs?: { root?: 'workspace' | 'worktree' | 'none'; write?: boolean };
  network?: { mode?: 'none' | 'allowlist' | 'default'; allow?: string[] };
  mcp?: { server: string; when?: Cond }[];
  permissions?: 'guarded' | 'bypass';
  sandbox?: 'none' | 'container' | 'host_user';
  secrets?: { env?: string[] };
  /** guarded sessions: more than max_clumsy refused calls in one step = suspicious (default 5) */
  guard?: { max_clumsy?: number };
  description?: string;
}
export type Binding = Ref | { ref?: Ref; artifact?: string; value?: unknown; optional?: boolean; max_chars?: number; last?: number; trust?: 'trusted' | 'untrusted' };
export interface Budget {
  max_turns?: number | Ref; max_tokens?: number; max_cost_usd?: number | Ref; max_duration?: string | Ref;
  scale?: Ref; on_exceeded?: 'fail' | 'wrap_up' | 'gate';
}
export interface Retry {
  max_attempts?: number; on?: FailureKind[]; backoff?: { initial?: string; max?: string; factor?: number };
  session?: 'fresh' | 'resume' | 'fork_after_2'; feed_failure?: boolean;
}
export type Next = Target | { when?: Cond; to: Target }[];
export interface Bound { extend_by?: number; channels?: string[]; on_stop?: Target; max_extensions?: number }
export interface GateSpec {
  type: 'approval' | 'input' | 'choice'; message?: string; actions?: string[]; input_schema?: string;
  channels?: string[]; correlate?: Ref; accept_from?: string; auto_when?: Cond; auto_action?: string;
  precheck?: string; timeout?: string; on_timeout?: { to?: Target; action?: string }; clears_taint?: boolean;
}
export interface OutputDecl {
  schema?: string; artifact?: string; type?: string; write?: Record<string, string>; publish?: Record<string, string>;
}
/** `handler`: a builtin/host handler returning { pass, detail } ; `impl`: a registered implementation (@pjgen/evaluators) */
export interface EvaluatorDecl {
  kind: 'builtin' | 'model_judge' | 'command'; handler?: string; impl?: string; model?: ModelSel; policy?: string | Policy; schema?: string;
  with?: Record<string, Binding>; on_uncertain?: 'gate' | 'pass' | 'fail'; description?: string;
}
export interface EvaluatorUse { use: string; with?: Record<string, Binding>; mode?: 'block' | 'record'; threshold?: number; on_uncertain?: 'gate' | 'pass' | 'fail' }
export interface Step {
  id: string;
  kind: 'generate' | 'agent' | 'command' | 'gate' | 'evaluate' | 'loop' | 'foreach' | 'call';
  description?: string; when?: Cond;
  inputs?: Record<string, Binding>; outputs?: Record<string, OutputDecl>;
  model?: string | ModelSel; prompt?: { template?: string; builder?: string; system?: string[]; vars?: Record<string, Binding> };
  policy?: string | Policy; tainted_policy?: string | Policy;
  session?: { key?: string; mode?: 'fresh' | 'continue'; on_lost?: 'fresh_once' | 'fail' };
  budget?: Budget; retry?: Retry; timeout?: string;
  effects?: 'none' | 'workspace' | 'external'; idempotency?: { key: Ref[] };
  resume?: { mode?: 'rerun' | 'session'; skip_if?: Cond };
  evaluators?: EvaluatorUse[]; handler?: string; exec?: string[];
  poll?: { every: string | Ref; until: Cond; timeout: string; on_timeout?: { to?: Target }; bound?: Bound };
  gate?: GateSpec; use?: string; workflow?: string;
  max_rounds?: number | Ref; until?: Cond; on_exhausted?: Next; bound?: Bound;
  foreach?: {
    items: Ref; as: string; live?: boolean; skip_when?: Cond;
    order?: { mode?: 'sequential' | 'dag'; depends_on?: string[]; barrier?: string; key?: string };
    concurrency?: number | Ref | { min_of: (number | Ref)[] };
    isolation?: 'none' | 'worktree';
    conflicts?: { writes?: string; solo_when_empty?: boolean; hot_paths?: string[] };
    merge?: { mutex?: string; verify?: EvaluatorUse[]; on_conflict?: 'requeue_serial' | 'fail'; on_regression?: 'reset_and_requeue' | 'fail' };
    on_item_failure?: 'fail_step' | 'continue';
  };
  body?: Step[]; next?: Next; on_failure?: Next;
  commit?: { message: string; vars?: Record<string, Binding>; allow_empty?: boolean };
  /** security verdict that lifts the run taint (tool-less generate step only) */
  clears_taint?: { when: Cond; verdict?: Ref; reasons?: Ref; if_clean?: Target };
  notes?: string;
}
export interface Param { type: string; enum?: unknown[]; default?: unknown; required?: boolean; trust?: 'trusted' | 'untrusted' | 'caller'; description?: string }
export interface Workflow {
  description?: string; params?: Record<string, Param>; triggers?: Record<string, unknown>[];
  concurrency?: { key: Ref; limit: number }; budget?: Budget; steps: Step[]; outputs?: Record<string, Binding>;
}
export interface Bundle {
  format: 'pjgen.workflow/v0'; id: string; version: string; entry: string; description?: string;
  models?: Record<string, { prefer: string[]; fallback?: string[] }>;
  config?: Record<string, Param>;
  handlers?: Record<string, { does: string; source?: string; effects?: string; writes_run?: string[] }>;
  policies?: Record<string, Policy>;
  schemas?: Record<string, { file?: string; pointer?: string; inline?: Record<string, unknown> }>;
  evaluators?: Record<string, EvaluatorDecl>;
  artifacts?: Record<string, { path: string; format?: string; schema?: string; trust?: 'trusted' | 'untrusted' }>;
  defaults?: { budget?: Budget; retry?: Retry; policy?: string | Policy; on_rate_limit?: 'park' };
  workflows: Record<string, Workflow>;
}
