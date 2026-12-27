// Durable interpreter for pjgen.workflow/v0 bundles.
//
// Execution = deterministic replay: drive() walks the workflow from the top every time.
// A step whose checkpoint row is terminal (succeeded / failed / skipped) is NOT executed
// again: its recorded output and transition are reused. Every choice that depends on
// mutable state (when, until, foreach picks, gate answers, bound decisions) is recorded
// the first time, so a replay takes exactly the same path and resumes at the first
// unfinished step. External effects go through an idempotency ledger (effects table).
import { createHash, randomUUID } from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import AjvModule from 'ajv/dist/2020.js';
import {
  validateBundle, safeDirect, safeTainted, permissionsOk, toolLess, hasSecrets, CORE_BUILTINS,
  type Bundle, type Step, type Workflow, type Policy, type Next, type ModelSel, type Budget, type Retry,
} from '@pjgen/workflow';
import type { ModelAdapter, RunRequest, RunOutcome, Failure, FailureKind, Capabilities, AdapterEvent } from './adapter.ts';
import { EvalStop, findingsText, localExec, type EvalContext, type EvalResult, type EvaluatorImpl, type ExecFn } from './evaluator.ts';
import type { HandlerCtx, HandlerResult, HandlerSpec, HandlerFn, PromptBuilder } from './handlers.ts';
import { coreBuiltins, type CoreServices } from './builtins.ts';
import { Store, type RunRow, type RunStatus, type StepRow, type GateRow } from './store.ts';
import {
  evalCond, resolveBinding, resolveBindings, resolveRef, getPath, interpolate, parseDuration, isRef,
  type Scope, type StepVar, type LoopVars,
} from './refs.ts';

const Ajv2020: any = (AjvModule as any).default ?? AjvModule;

export interface EngineOptions {
  bundle: Bundle;
  bundleSha?: string;
  /** used by the validator to resolve schema files; default: no file checks beyond the schema */
  bundlePath?: string;
  buildersFile?: string;
  /** default true. false = run an unvalidated bundle (tests of the run-time checks) */
  validate?: boolean;
  store: Store;
  adapters: ModelAdapter[];
  handlers?: Record<string, HandlerSpec | HandlerFn>;
  prompts?: Record<string, PromptBuilder>;
  services?: CoreServices;
  /** evaluator implementations, by `impl` name (@pjgen/evaluators) */
  evaluators?: Record<string, EvaluatorImpl>;
  /** command runner of evaluators (default: local argv, no shell); a host may sandbox it */
  exec?: ExecFn;
  /** cwd of agentic sessions (default: services.workspace.root) */
  workspaceDir?: string;
  config?: Record<string, unknown>;
  /** JSON schemas for `schemas.<name>` declared by file pointer (inline ones are built in) */
  schemas?: Record<string, object>;
  now?: () => number;
  /** the deployment provides a disposable-container sandbox for sessions */
  containerSandbox?: boolean;
  /** bench registry: may a local (free_local) model run this step? */
  admitted?: (stepId: string, model: string) => boolean;
  maxRunCostUsd?: number;
  /** crash-resumes of one step before it fails with `aborted` */
  maxResumes?: number;
  /**
   * One engine process per database: a lease row renewed every ttl/3. A second engine
   * refuses to start while it is valid; after a crash it expires and can be taken over.
   * false = no lease (only for throwaway in-memory use). Default ttl: 30 s.
   */
  lease?: { ttlMs?: number } | false;
}

export interface StartOptions {
  workflow?: string;
  params?: Record<string, unknown>;
  /** names of `trust: caller` params whose value comes from an untrusted source */
  untrusted?: string[];
  /** initial $run fields (host state: history, head_sha, project…) */
  state?: Record<string, unknown>;
  id?: string;
}

export interface GateAnswer {
  action: string;
  text?: string;
  data?: Record<string, unknown>;
  channel: string;
  actor: string;
}

class Suspend {
  readonly status: RunStatus;
  readonly wakeAt: number | null;
  constructor(status: RunStatus, wakeAt: number | null = null) { this.status = status; this.wakeAt = wakeAt; }
}

/** A human abandoned the run (guard gate): ends the whole run, whatever on_failure says. */
class RunAbandoned {
  readonly message: string;
  constructor(message: string) { this.message = message; }
}

interface Frame {
  wfId: string;
  wf: Workflow;
  params: Record<string, unknown>;
  paramTaint: Record<string, boolean>;
  vars: Map<string, StepVar>;
  terminal?: string;
  error?: string;
  /** last failure, even when routed by on_failure (explains a later `next: $fail`) */
  lastFailure?: string;
}
interface Ctx { loop?: LoopVars; item?: unknown; hasItem?: boolean }
type Outcome = { ok: true; output: any; target?: string; cost: number; sessionId?: string | null } | { ok: false; failure: Failure; cost: number; sessionId?: string | null };

const TERMINAL_STEP = new Set(['succeeded', 'failed', 'skipped']);
const DEFAULT_RETRY_ON: FailureKind[] = ['overloaded', 'timeout', 'app_error', 'schema_invalid', 'output_limit'];
const AGENTIC_LEVEL = { none: 0, short: 1, long: 2 } as const;

function fail(kind: FailureKind | 'verify_failed' | 'evaluator_rejected', message: string, retryable = true): Failure {
  return { kind: kind as FailureKind, message, retryable: kind === 'policy_violation' ? false : retryable };
}

export class Engine {
  readonly store: Store;
  /** the bundle new runs start on */
  readonly latest: Bundle;
  readonly latestSha: string;
  /** bundle of the run being driven (each run stays on the version it started with) */
  private readonly current = new AsyncLocalStorage<{ bundle: Bundle; sha: string }>();
  private readonly configs = new Map<string, Record<string, unknown>>();
  private readonly o: EngineOptions;
  private readonly adapters = new Map<string, ModelAdapter>();
  private readonly handlers = new Map<string, HandlerSpec>();
  private readonly prompts: Record<string, PromptBuilder>;
  private readonly ajv = new Ajv2020({ allErrors: true, strict: false });
  private readonly driving = new Set<string>();
  /** runs being driven by this process: halt() aborts their model calls (pause/cancel by the host) */
  private readonly halts = new Map<string, AbortController>();
  private readonly leaseOwner = randomUUID();
  private leaseTimer: NodeJS.Timeout | null = null;
  private leaseLost = false;

  constructor(o: EngineOptions) {
    this.o = o;
    this.store = o.store;
    if (o.lease !== false) {
      const ttl = o.lease?.ttlMs ?? 30_000;
      // wall clock on purpose: the lease is about real processes, not the run clock
      const got = this.store.acquireLease(this.leaseOwner, process.pid, ttl, Date.now());
      if (!got.ok) throw new Error(`another engine (pid ${got.pid}) holds this database until ${new Date(got.expires_at).toISOString()}`);
      this.leaseTimer = setInterval(() => {
        if (!this.store.renewLease(this.leaseOwner, ttl, Date.now())) { this.leaseLost = true; this.stopLease(); }
      }, Math.max(50, Math.floor(ttl / 3)));
      this.leaseTimer.unref();
    }
    this.latest = o.bundle;
    this.latestSha = o.bundleSha ?? createHash('sha256').update(JSON.stringify(o.bundle)).digest('hex');
    if (o.validate !== false) {
      const r = validateBundle(o.bundle, { bundlePath: o.bundlePath ?? 'bundle.yaml', buildersFile: o.buildersFile ?? null });
      // schema files are resolved relative to bundlePath; without it only structural/semantic errors matter
      const errors = o.bundlePath ? r.errors : r.errors.filter((e) => !/schema file|not found|pointer/.test(e));
      if (errors.length) throw new Error(`invalid bundle:\n${errors.join('\n')}`);
    }
    for (const a of o.adapters) this.adapters.set(a.id, a);
    if (o.services) for (const [k, v] of Object.entries(coreBuiltins(o.services))) this.handlers.set(k, v);
    for (const [k, v] of Object.entries(o.handlers ?? {})) this.handlers.set(k, typeof v === 'function' ? { run: v } : v);
    this.prompts = o.prompts ?? {};
    const missing = [...this.referencedHandlers()].filter((h) => !this.handlers.has(h));
    if (missing.length) throw new Error(`handlers not registered: ${missing.join(', ')}`);
    const impls = Object.values(o.bundle.evaluators ?? {}).map((e) => e.impl).filter((x): x is string => !!x && !o.evaluators?.[x]);
    if (impls.length) throw new Error(`evaluators not registered: ${[...new Set(impls)].join(', ')}`);
    this.store.putBundle(this.latestSha, o.bundle, Date.now());
  }

  get bundle(): Bundle { return this.current.getStore()?.bundle ?? this.latest; }

  private get config(): Record<string, unknown> {
    const sha = this.current.getStore()?.sha ?? this.latestSha;
    let c = this.configs.get(sha);
    if (!c) {
      c = {};
      for (const [k, p] of Object.entries(this.bundle.config ?? {})) c[k] = p.default;
      Object.assign(c, this.o.config ?? {});
      this.configs.set(sha, c);
    }
    return c;
  }

  /** Run fn with the bundle version of this run. */
  private withRunBundle<T>(run: RunRow, fn: () => Promise<T>): Promise<T> {
    if (run.bundle_sha === this.latestSha) return this.current.run({ bundle: this.latest, sha: this.latestSha }, fn);
    const b = this.store.getBundle<Bundle>(run.bundle_sha);
    if (!b) throw new Error(`bundle version ${run.bundle_sha.slice(0, 12)} of run ${run.id} is not stored`);
    this.event(run.id, 'bundle_pinned', null, { run_sha: run.bundle_sha, latest_sha: this.latestSha });
    return this.current.run({ bundle: b, sha: run.bundle_sha }, fn);
  }

  /** Release the lease (the database stays open: it belongs to the caller). */
  close(): void {
    this.stopLease();
    if (!this.leaseLost && this.o.lease !== false) this.store.releaseLease(this.leaseOwner);
  }
  private stopLease() { if (this.leaseTimer) clearInterval(this.leaseTimer); this.leaseTimer = null; }

  private now(): number { return this.o.now ? this.o.now() : Date.now(); }

  private referencedHandlers(): Set<string> {
    const out = new Set<string>();
    const walk = (steps: Step[]) => {
      for (const s of steps ?? []) {
        if (s.handler) out.add(s.handler);
        if (s.gate?.precheck) out.add(s.gate.precheck);
        if (s.gate?.accept_from) out.add(s.gate.accept_from);
        if (s.body) walk(s.body);
      }
    };
    for (const w of Object.values(this.bundle.workflows)) walk(w.steps);
    for (const e of Object.values(this.bundle.evaluators ?? {})) if (e.handler) out.add(e.handler);
    for (const h of CORE_BUILTINS) if (!this.o.services) out.delete(h);
    return out;
  }

  // ── public API ─────────────────────────────────────────────────────────────────

  startRun(s: StartOptions = {}): string {
    const wfId = s.workflow ?? this.bundle.entry;
    const wf = this.bundle.workflows[wfId];
    if (!wf) throw new Error(`unknown workflow ${wfId}`);
    const { params, taint } = this.bindParams(wf, s.params ?? {}, new Set(s.untrusted ?? []));
    const id = s.id ?? randomUUID();
    const now = this.now();
    let ckey: string | null = null;
    if (wf.concurrency) {
      const v = resolveRef(wf.concurrency.key, this.scope({ wfId, wf, params, paramTaint: taint, vars: new Map() }, {}, id)).value;
      ckey = `${wfId}:${JSON.stringify(v)}`;
    }
    this.store.insertRun({ id, workflow: wfId, bundle_sha: this.latestSha, params, param_taint: taint, status: 'queued', wake_at: null, concurrency_key: ckey, created_at: now });
    // origin: this run carries untrusted text (an issue) → never any secret, cleared or not
    if (Object.values(taint).some(Boolean)) this.store.updateRun(id, { untrusted_origin: 1 }, now);
    for (const [k, v] of Object.entries(s.state ?? {})) this.store.putState(id, k, v);
    this.event(id, 'run_created', null, { workflow: wfId, untrusted: Object.keys(taint).filter((k) => taint[k]) });
    return id;
  }

  /** Drive a run until it ends or has to wait (gate, sleep, park). Safe to call again at any time. */
  async drive(runId: string): Promise<RunStatus> {
    const run = this.store.getRun(runId);
    if (!run) throw new Error(`unknown run ${runId}`);
    if (['succeeded', 'failed', 'stopped'].includes(run.status)) return run.status;
    if (this.driving.has(runId)) return run.status;
    if (this.leaseLost) throw new Error('engine lease lost: another engine took over this database');
    if (!this.current.getStore() || this.current.getStore()!.sha !== run.bundle_sha) {
      return this.withRunBundle(run, () => this.drive(runId));
    }
    if (run.concurrency_key && this.store.activeWithKey(run.concurrency_key, runId) >= (this.bundle.workflows[run.workflow].concurrency?.limit ?? 1)) {
      this.store.updateRun(runId, { status: 'queued' }, this.now());
      return 'queued';
    }
    this.driving.add(runId);
    this.halts.set(runId, new AbortController());
    try {
      if (run.status !== 'running') this.event(runId, run.status === 'queued' && !this.store.listSteps(runId).length ? 'run_started' : 'run_resumed', null);
      this.store.updateRun(runId, { status: 'running', wake_at: null }, this.now());
      const wf = this.bundle.workflows[run.workflow];
      const frame: Frame = { wfId: run.workflow, wf, params: run.params, paramTaint: run.param_taint, vars: new Map() };
      try {
        const r = await this.execList(wf.steps, frame, {}, run.workflow, runId);
        if (r === '$fail') return this.finish(runId, 'failed', frame.error ?? 'failed');
        if (r === '$end' || r === '$next') {
          const out = this.workflowOutputs(frame, runId);
          return this.finish(runId, 'succeeded', null, out);
        }
        return this.finish(runId, 'failed', `transition to unknown step ${r}`);
      } catch (e) {
        if (e instanceof RunAbandoned) return this.finish(runId, 'failed', e.message);
        if (e instanceof Suspend) {
          this.store.updateRun(runId, { status: e.status, wake_at: e.wakeAt }, this.now());
          this.event(runId, `run_${e.status}`, null, e.wakeAt ? { wake_at: e.wakeAt } : undefined);
          return e.status;
        }
        this.finish(runId, 'failed', `engine error: ${(e as Error).message}`);
        throw e;
      }
    } finally {
      this.driving.delete(runId);
      this.halts.delete(runId);
    }
  }

  /**
   * Host pause/cancel: abort the model call in progress and suspend the run as `paused`
   * (no wake time: only a new drive() resumes it). The interrupted step is parked and
   * restarts with the same attempt number, so a halt never consumes a retry. For a
   * cancel, the host then calls stop(). Returns false if this process is not driving it.
   */
  halt(runId: string): boolean {
    const h = this.halts.get(runId);
    if (!h) return false;
    h.abort('halt');
    return true;
  }

  /** End a run for good (host cancel). A run being driven must be halted first. */
  stop(runId: string, reason = 'stopped by the host'): void {
    const run = this.store.getRun(runId);
    if (!run || ['succeeded', 'failed', 'stopped'].includes(run.status)) return;
    if (this.driving.has(runId)) throw new Error(`run ${runId} is being driven: halt() it first`);
    this.store.updateRun(runId, { status: 'stopped', wake_at: null }, this.now());
    this.event(runId, 'run_stopped', null, { reason });
  }

  private halted(runId: string): boolean { return this.halts.get(runId)?.signal.aborted ?? false; }

  /** abort `ac` when the run is halted */
  private linkHalt(runId: string, ac: AbortController): void {
    const h = this.halts.get(runId);
    if (!h) return;
    if (h.signal.aborted) ac.abort('halt');
    else h.signal.addEventListener('abort', () => ac.abort('halt'), { once: true });
  }

  /**
   * Record a human/external answer to an open gate, then drive the run. `drive: false`
   * only records it: a host that drives runs from its own scheduler resumes it later.
   */
  async answer(gateId: string, a: GateAnswer, o: { drive?: boolean } = {}): Promise<RunStatus> {
    const g0 = this.store.getGate(gateId);
    if (!g0) throw new Error(`unknown gate ${gateId}`);
    return this.withRunBundle(this.store.getRun(g0.run_id)!, () => this.answerIn(gateId, a, o.drive !== false));
  }

  private async answerIn(gateId: string, a: GateAnswer, drive: boolean): Promise<RunStatus> {
    const g = this.store.getGate(gateId)!;
    if (g.status !== 'open') throw new Error(`gate ${gateId} already answered`);
    const spec = g.spec;
    if (!spec.actions.includes(a.action)) throw new Error(`action '${a.action}' not allowed (${spec.actions.join(', ')})`);
    if (!(spec.channels ?? ['ui']).includes(a.channel)) throw new Error(`channel '${a.channel}' not allowed for this gate`);
    // the input schema applies to the payload, when the action carries one
    if (spec.input_schema && (a.text !== undefined || a.data !== undefined)) {
      const schema = this.schemaFor(spec.input_schema);
      const doc = { ...(a.text !== undefined ? { text: a.text } : {}), ...(a.data ?? {}) };
      if (schema && !this.ajv.validate(schema, doc)) throw new Error(`answer does not match ${spec.input_schema}: ${this.ajv.errorsText()}`);
    }
    const run = this.store.getRun(g.run_id)!;
    const hctx = (inputs: Record<string, unknown>) => this.handlerCtx(run, g.key, spec.step_id ?? g.key, run.workflow, inputs, {});
    if (spec.accept_from && a.channel !== 'ui') {
      const r = await this.handlers.get(spec.accept_from)!.run(hctx({ actor: a.actor, channel: a.channel, correlate: g.correlate }));
      if (!r || r.pass !== true) throw new Error(`actor ${a.actor} may not answer this gate`);
    }
    if (spec.precheck) {
      const r = await this.handlers.get(spec.precheck)!.run(hctx({ action: a.action }));
      if (r && r.pass === false) throw new Error(`precheck refused: ${r.detail ?? spec.precheck}`);
    }
    this.store.answerGate(gateId, { ...a, at: this.now() });
    this.event(g.run_id, 'gate_answered', g.key, { gate: gateId, action: a.action, channel: a.channel, actor: a.actor });
    return drive ? this.drive(g.run_id) : run.status;
  }

  /** Wake sleeping/parked runs, expire gate timeouts, start queued runs. */
  async tick(): Promise<void> {
    const now = this.now();
    for (const r of this.store.listRuns(['sleeping', 'paused', 'queued'])) {
      if (r.status === 'queued' || (r.wake_at !== null && r.wake_at <= now)) await this.drive(r.id);
    }
    for (const g of this.store.openGates()) {
      if (g.deadline !== null && g.deadline <= now) await this.drive(g.run_id);
    }
  }

  /** After a crash: drive every run that was left `running`. */
  async recover(): Promise<string[]> {
    const ids = this.store.listRuns(['running']).map((r) => r.id);
    for (const id of ids) { this.event(id, 'run_recovered', null); await this.drive(id); }
    return ids;
  }

  openGates(runId?: string): GateRow[] { return this.store.openGates(runId); }
  findGates(correlate: string): GateRow[] { return this.store.openGates().filter((g) => g.correlate === correlate); }
  events(runId: string, afterSeq = 0) { return this.store.events(runId, afterSeq); }
  getRun(runId: string): RunRow | null { return this.store.getRun(runId); }
  steps(runId: string): StepRow[] { return this.store.listSteps(runId); }

  // ── interpreter ─────────────────────────────────────────────────────────────────

  private async execList(steps: Step[], frame: Frame, ctx: Ctx, prefix: string, runId: string): Promise<string> {
    let i = 0;
    while (i < steps.length) {
      const st = steps[i];
      const target = await this.execStep(st, frame, ctx, `${prefix}/${st.id}`, runId);
      if (target === '$next') { i++; continue; }
      if (target === '$park') throw new Suspend('paused');
      if (target === '$fail' && !frame.error) frame.error = `${st.id} → $fail${frame.lastFailure ? ` after ${frame.lastFailure}` : ''}`;
      if (target.startsWith('$')) return target;
      const j = steps.findIndex((s, k) => k > i && s.id === target);
      if (j < 0) return target; // a later step of an enclosing list
      i = j;
    }
    return '$next';
  }

  private async execStep(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string): Promise<string> {
    const row = this.store.getStep(runId, key);
    if (this.halted(runId) && !(row && TERMINAL_STEP.has(row.status))) {
      this.event(runId, 'run_halted', key);
      throw new Suspend('paused');
    }
    if (row && TERMINAL_STEP.has(row.status) && st.kind !== 'loop' && st.kind !== 'foreach') {
      frame.vars.set(st.id, { status: row.status, output: row.output, taintedOut: st.kind === 'gate' && !!row.tainted });
      if (row.status !== 'skipped') frame.terminal = st.id;
      return row.target ?? '$next';
    }
    const scope = this.scope(frame, ctx, runId);
    if (st.when !== undefined) {
      const ok = this.decide(runId, `${key}:when`, () => evalCond(st.when, scope));
      if (!ok) {
        if (st.kind !== 'loop' && st.kind !== 'foreach') this.putStep(runId, key, st, { status: 'skipped', target: '$next' });
        frame.vars.set(st.id, { status: 'skipped', output: undefined });
        this.event(runId, 'step_skipped', key);
        return '$next';
      }
    }
    if (st.clears_taint?.if_clean && !this.store.getRun(runId)!.tainted) {
      // a security analysis on a clean run: nothing to analyse, no model call
      this.putStep(runId, key, st, { status: 'skipped', target: st.clears_taint.if_clean });
      frame.vars.set(st.id, { status: 'skipped', output: undefined });
      this.event(runId, 'security_skipped', key, { reason: 'run not tainted' });
      return st.clears_taint.if_clean;
    }
    frame.terminal = st.id;
    switch (st.kind) {
      case 'loop': return this.execLoop(st, frame, ctx, key, runId);
      case 'foreach': return this.execForeach(st, frame, ctx, key, runId);
      case 'call': return this.execCall(st, frame, ctx, key, runId);
      case 'gate': return this.execGate(st, frame, ctx, key, runId);
      default: return st.poll ? this.execPoll(st, frame, ctx, key, runId, row) : this.execWork(st, frame, ctx, key, runId, row);
    }
  }

  private next(n: Next | undefined, scope: Scope, dflt = '$next'): string {
    if (n === undefined) return dflt;
    if (typeof n === 'string') return n;
    for (const b of n) if (b.when === undefined || evalCond(b.when, scope)) return b.to;
    return dflt;
  }

  // loop ─────────────────────────────────────────────────────────────────────────
  private async execLoop(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string): Promise<string> {
    const initialMax = Number(resolveBinding(st.max_rounds, this.scope(frame, ctx, runId)).value);
    if (!Number.isFinite(initialMax) || initialMax < 1) { frame.error = `${st.id}: max_rounds is not a positive number`; return '$fail'; }
    let max = initialMax;
    let extensions = 0;
    let round = 0;
    for (;;) {
      round++;
      if (round > max) {
        if (st.bound) {
          const b = st.bound;
          const decision = this.boundDecision(runId, key, `${key}@bound${extensions + 1}`, st.id, b, extensions, `${st.id}: ${max} rounds reached`);
          if (decision === 'continue') { extensions++; max += b.extend_by ?? initialMax; round--; continue; }
          frame.error = `${st.id}: bound reached, stopped by a human decision`;
          return b.on_stop ?? '$fail';
        }
        const scope = this.scope(frame, ctx, runId);
        const t = this.next(st.on_exhausted, scope, '$fail');
        if (t === '$fail') frame.error = `${st.id}: ${max} rounds exhausted`;
        this.event(runId, 'loop_exhausted', key, { rounds: max, target: t });
        return t;
      }
      const loop: LoopVars = { round, max_rounds: max, first: round === 1, last: round === max, retrying: round > 1 };
      const r = await this.execList(st.body!, frame, { ...ctx, loop }, `${key}#${round}`, runId);
      if (r === '$continue') continue;
      if (r === '$break') return this.next(st.next, this.scope(frame, ctx, runId));
      if (r !== '$next') return r;
      const done = this.decide(runId, `${key}#${round}:until`, () => evalCond(st.until, this.scope(frame, { ...ctx, loop }, runId)));
      if (done) return this.next(st.next, this.scope(frame, ctx, runId));
    }
  }

  /** implicit gate « borne atteinte » : continue (extend) or stop; never a silent failure */
  private boundDecision(runId: string, ownerKey: string, gateKey: string, stepId: string, b: NonNullable<Step['bound']>, extensions: number, message: string): 'continue' | 'stop' {
    if (b.max_extensions !== undefined && extensions >= b.max_extensions) return 'stop';
    const g = this.store.getGateByKey(runId, gateKey);
    if (!g) {
      const id = randomUUID();
      this.store.insertGate({ id, run_id: runId, key: gateKey, kind: 'bound', spec: { type: 'choice', step_id: stepId, actions: ['continue', 'stop'], channels: b.channels ?? ['ui'], message }, correlate: null, deadline: null, created_at: this.now() });
      this.event(runId, 'bound_reached', ownerKey, { gate: id, message, extensions });
      throw new Suspend('waiting');
    }
    if (g.status === 'open') throw new Suspend('waiting');
    return g.answer.action === 'continue' ? 'continue' : 'stop';
  }

  // foreach ──────────────────────────────────────────────────────────────────────
  private async execForeach(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string): Promise<string> {
    const fe = st.foreach!;
    const done = new Set<string>();
    const failed = new Set<string>();
    const keyOf = (it: any, idx: number) => String(fe.order?.key ? it?.[fe.order.key] : (it?.id ?? idx));
    for (let n = 1; ; n++) {
      const pick = this.decide<{ key: string; item: unknown } | null>(runId, `${key}:pick${n}`, () => {
        const scope = this.scope(frame, ctx, runId);
        const raw = resolveRef(fe.items, scope).value;
        const list: any[] = Array.isArray(raw) ? raw : [];
        const isSkipped = (it: unknown) => fe.skip_when !== undefined && evalCond(fe.skip_when, { ...scope, item: it, hasItem: true });
        const keys = list.map(keyOf);
        const open = list.map((it, i) => ({ it, k: keys[i] })).filter(({ it, k }) => !done.has(k) && !failed.has(k) && !isSkipped(it));
        if (!open.length) return null;
        let ready = open;
        if (fe.order?.mode === 'dag') {
          const finished = new Set([...done, ...list.filter(isSkipped).map((it) => keyOf(it, list.indexOf(it)))]);
          const deps = (it: any) => (fe.order!.depends_on ?? []).flatMap((f) => (Array.isArray(it?.[f]) ? it[f] : it?.[f] ? [it[f]] : []));
          ready = open.filter(({ it }) => deps(it).every((d: string) => finished.has(d) || !keys.includes(d)));
          if (fe.order.barrier) {
            const minPhase = Math.min(...open.map(({ it }) => Number(it?.[fe.order!.barrier!] ?? 0)));
            ready = ready.filter(({ it }) => Number(it?.[fe.order!.barrier!] ?? 0) === minPhase);
          }
          if (!ready.length) return { key: '$deadlock', item: open.map((o) => o.k) };
        }
        return { key: ready[0].k, item: ready[0].it };
      });
      if (pick === null) break;
      if (pick.key === '$deadlock') { frame.error = `${st.id}: dependency deadlock among ${JSON.stringify(pick.item)}`; return st.on_failure ? this.next(st.on_failure, this.scope(frame, ctx, runId)) : '$fail'; }
      const itemFrame: Frame = { ...frame, vars: new Map(frame.vars) };
      const r = await this.execList(st.body!, itemFrame, { ...ctx, item: pick.item, hasItem: true }, `${key}[${pick.key}]`, runId);
      if (r === '$fail') {
        failed.add(pick.key);
        if (fe.on_item_failure === 'continue') { this.event(runId, 'item_failed', `${key}[${pick.key}]`, { error: itemFrame.error }); continue; }
        frame.error = `${st.id}[${pick.key}]: ${itemFrame.error}`;
        return st.on_failure ? this.next(st.on_failure, this.scope(frame, ctx, runId)) : '$fail';
      }
      if (r !== '$next') return r;
      done.add(pick.key);
    }
    return this.next(st.next, this.scope(frame, ctx, runId));
  }

  // call ─────────────────────────────────────────────────────────────────────────
  private async execCall(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string): Promise<string> {
    const scope = this.scope(frame, ctx, runId);
    const wf = this.bundle.workflows[st.workflow!];
    const { values, tainted } = resolveBindings(st.inputs as any, scope);
    let bound;
    try {
      bound = this.bindParams(wf, values, new Set(tainted), true);
    } catch (e) {
      return this.failStep(st, frame, ctx, key, runId, fail('policy_violation', (e as Error).message), 0);
    }
    // untrusted values bound to untrusted/caller params travel as param taint (like the validator)
    if (tainted.length) this.store.updateRun(runId, { untrusted_origin: 1 }, this.now());
    const callee: Frame = { wfId: st.workflow!, wf, params: bound.params, paramTaint: bound.taint, vars: new Map() };
    const r = await this.execList(wf.steps, callee, {}, `${key}>${st.workflow}`, runId);
    if (r === '$fail') return this.failStep(st, frame, ctx, key, runId, fail('app_error', `${st.workflow}: ${callee.error ?? 'failed'}`, false), 0);
    if (r !== '$end' && r !== '$next') return this.failStep(st, frame, ctx, key, runId, fail('app_error', `${st.workflow}: unknown target ${r}`, false), 0);
    const output = this.workflowOutputs(callee, runId);
    frame.vars.set(st.id, { status: 'succeeded', output });
    const target = this.next(st.next, this.scope(frame, ctx, runId));
    this.putStep(runId, key, st, { status: 'succeeded', output, target, tainted: !!this.store.getRun(runId)!.tainted });
    return target;
  }

  // gate ─────────────────────────────────────────────────────────────────────────
  private async execGate(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string): Promise<string> {
    const gs = st.gate!;
    const scope = this.scope(frame, ctx, runId);
    let g = this.store.getGateByKey(runId, key);
    if (!g) {
      const auto = gs.auto_when !== undefined && evalCond(gs.auto_when, scope);
      const id = randomUUID();
      const correlate = gs.correlate ? resolveRef(gs.correlate, scope).value : null;
      const timeout = parseDuration(gs.timeout);
      const actions = gs.actions ?? (gs.type === 'approval' ? ['approve', 'reject'] : ['submit']);
      this.store.insertGate({
        id, run_id: runId, key, kind: 'gate',
        spec: { type: gs.type, step_id: st.id, actions, channels: gs.channels ?? ['ui'], input_schema: gs.input_schema, message: gs.message, accept_from: gs.accept_from, precheck: gs.precheck },
        correlate: correlate == null ? null : String(correlate), deadline: timeout ? this.now() + timeout : null, created_at: this.now(),
      });
      if (auto) {
        this.store.answerGate(id, { action: gs.auto_action, channel: 'auto', actor: 'auto', at: this.now() });
        this.event(runId, 'gate_auto', key, { action: gs.auto_action });
      } else {
        this.event(runId, 'gate_opened', key, { gate: id, actions, channels: gs.channels ?? ['ui'], deadline: timeout ? this.now() + timeout : null });
        throw new Suspend('waiting');
      }
      g = this.store.getGateByKey(runId, key)!;
    }
    if (g.status === 'open') {
      if (g.deadline !== null && g.deadline <= this.now()) {
        const ot = gs.on_timeout ?? {};
        this.event(runId, 'gate_timeout', key, ot);
        if (ot.action) { this.store.answerGate(g.id, { action: ot.action, channel: 'timeout', actor: 'timeout', at: this.now() }); g = this.store.getGate(g.id)!; }
        else {
          const target = ot.to ?? '$fail';
          if (target === '$fail') frame.error = `${st.id}: gate timed out`;
          this.putStep(runId, key, st, { status: 'failed', failure: fail('timeout', 'gate timed out'), target });
          frame.vars.set(st.id, { status: 'failed', output: undefined });
          return target;
        }
      } else throw new Suspend('waiting');
    }
    const a = g.answer;
    const output = { action: a.action, text: a.text, actor: a.actor, channel: a.channel, at: a.at, ...(a.data ?? {}) };
    const external = !['ui', 'auto', 'timeout'].includes(a.channel);
    if (external) this.setTaint(runId, true, key, `answer from ${a.channel}`);
    if (gs.clears_taint && a.channel === 'ui') this.setTaint(runId, false, key, `human approval by ${a.actor}`, { by: 'human', step: st.id, actor: a.actor, action: a.action });
    frame.vars.set(st.id, { status: 'succeeded', output, taintedOut: external });
    const target = this.next(st.next, this.scope(frame, ctx, runId));
    this.putStep(runId, key, st, { status: 'succeeded', output, target, tainted: external });
    return target;
  }

  // poll ─────────────────────────────────────────────────────────────────────────
  private async execPoll(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, row: StepRow | null): Promise<string> {
    const p = st.poll!;
    const scope0 = this.scope(frame, ctx, runId);
    const timeout = parseDuration(resolveBinding(p.timeout, scope0).value)!;
    const every = parseDuration(resolveBinding(p.every, scope0).value)!;
    const state = this.decide(runId, `${key}:poll`, () => ({ deadline: this.now() + timeout }));
    const ext = this.store.getDecision<number>(runId, `${key}:poll_ext`) ?? 0;
    const deadline = state.deadline + ext * timeout;
    const o = await this.attempt(st, frame, ctx, key, runId, 1, null, row);
    if (!o.ok) return this.failStep(st, frame, ctx, key, runId, o.failure, o.cost);
    frame.vars.set(st.id, { status: 'running', output: o.output });
    const scope = this.scope(frame, ctx, runId);
    if (evalCond(p.until, scope)) return this.succeed(st, frame, ctx, key, runId, o.output, o.cost);
    if (this.now() >= deadline) {
      if (p.bound) {
        const d = this.boundDecision(runId, key, `${key}@bound${ext + 1}`, st.id, p.bound, ext, `${st.id}: no result after ${p.timeout}`);
        if (d === 'continue') { this.store.putDecision(runId, `${key}:poll_ext`, ext + 1); throw new Suspend('sleeping', this.now() + every); }
        frame.error = `${st.id}: poll bound reached, stopped by a human decision`;
        const t = p.bound.on_stop ?? '$fail';
        this.putStep(runId, key, st, { status: 'failed', output: o.output, failure: fail('timeout', 'poll stopped'), target: t });
        return t;
      }
      const t = p.on_timeout?.to ?? '$fail';
      if (t === '$fail') frame.error = `${st.id}: poll timed out`;
      this.putStep(runId, key, st, { status: 'failed', output: o.output, failure: fail('timeout', 'poll timed out'), target: t });
      this.event(runId, 'poll_timeout', key, { target: t });
      return t;
    }
    this.putStep(runId, key, st, { status: 'running', output: o.output });
    throw new Suspend('sleeping', this.now() + every);
  }

  // generate / agent / command / evaluate, with retries ──────────────────────────
  private async execWork(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, row: StepRow | null): Promise<string> {
    const retry: Retry = { ...(this.bundle.defaults?.retry ?? {}), ...(st.retry ?? {}) };
    const maxAttempts = retry.max_attempts ?? 1;
    let attempt = row?.attempt ?? 1;
    let resumes = row?.resumes ?? 0;
    let resumedSession: string | null = null;
    if (row && row.status === 'running') {
      resumes++;
      this.event(runId, 'step_resumed', key, { attempt, resumes });
      if (resumes > (this.o.maxResumes ?? 3)) return this.failStep(st, frame, ctx, key, runId, fail('aborted', `interrupted ${resumes} times`, false), 0);
      if (st.resume?.skip_if !== undefined && evalCond(st.resume.skip_if, this.scope(frame, ctx, runId))) {
        this.event(runId, 'step_resume_skipped', key);
        return this.succeed(st, frame, ctx, key, runId, row.output ?? {}, 0);
      }
      if (st.resume?.mode === 'session' && row.session_id) resumedSession = row.session_id;
    }
    // parked on a usage limit or halted by the host: the session interrupted mid-work is resumed
    if (row?.status === 'parked' && !row.failure?.gate && st.resume?.mode === 'session' && row.session_id) resumedSession = row.session_id;
    let lastFailure: Failure | null = row?.failure ?? null;
    // a parked step waiting for a human decision (guard suspect, uncertain evaluator)
    if (row?.status === 'parked' && row.failure?.gate?.key) {
      const f = row.failure as Failure;
      const g = this.store.getGateByKey(runId, f.gate!.key!);
      if (!g || g.status === 'open') throw new Suspend('waiting');
      const act = g.answer.action;
      const plain: Failure = { ...f, gate: undefined };
      this.event(runId, 'gate_resolved', key, { gate: g.id, kind: f.gate!.kind, action: act });
      if (act === 'accept') return this.succeed(st, frame, ctx, key, runId, f.gate!.output ?? {}, 0);
      if (act === 'reject') return this.failStep(st, frame, ctx, key, runId, plain, 0);
      if (act === 'abandon') {
        this.failStep(st, frame, ctx, key, runId, { ...plain, message: `abandoned by a human: ${f.message}` }, 0);
        throw new RunAbandoned(`${st.id}: abandoned by a human after: ${f.message}`);
      }
      // retry / lift: one more attempt, fresh session, the failure (findings) fed back
      attempt = row.attempt + 1;
      lastFailure = plain;
      resumedSession = null;
    }
    for (;;) {
      this.putStep(runId, key, st, { status: 'running', attempt, resumes, failure: lastFailure, session_id: resumedSession ?? row?.session_id ?? null });
      this.event(runId, 'step_started', key, { attempt, kind: st.kind, ...(resumedSession ? { resume_session: resumedSession } : {}) });
      const o = await this.attempt(st, frame, ctx, key, runId, attempt, lastFailure, row, resumedSession);
      if (!o.ok && this.halted(runId)) {
        this.putStep(runId, key, st, { status: 'parked', attempt, resumes, failure: lastFailure, cost: o.cost, session_id: o.sessionId ?? undefined });
        this.event(runId, 'run_halted', key, { attempt });
        throw new Suspend('paused');
      }
      if (o.ok) return this.succeed(st, frame, ctx, key, runId, o.output, o.cost, o.target);
      let f = o.failure;
      if (f.guard?.class === 'suspect' && !f.gate) f = { ...f, gate: { kind: 'guard_suspect', actions: ['lift', 'abandon'] } };
      if (f.gate) return this.parkOnGate(st, frame, key, runId, attempt, resumes, f, o.cost);
      if (f.kind === 'rate_limit' && (this.bundle.defaults?.on_rate_limit ?? 'park') === 'park') {
        this.putStep(runId, key, st, { status: 'parked', attempt, resumes, failure: f, cost: o.cost, session_id: o.sessionId ?? undefined });
        this.event(runId, 'step_parked', key, { reset_at: f.resetAt ?? null });
        throw new Suspend('paused', f.resetAt ?? this.now() + 5 * 60_000);
      }
      const on = (retry.on as string[] | undefined) ?? DEFAULT_RETRY_ON;
      if (f.retryable && on.includes(f.kind) && attempt < maxAttempts) {
        this.store.putStep({ ...this.baseRow(runId, key, st), status: 'running', attempt, resumes, failure: f, cost_usd: o.cost } as StepRow);
        this.event(runId, 'step_retry', key, { attempt, kind: f.kind, message: f.message });
        attempt++;
        lastFailure = f;
        resumedSession = retry.session === 'resume' || (retry.session === 'fork_after_2' && attempt <= 2) ? (o.sessionId ?? null) : null;
        continue;
      }
      return this.failStep(st, frame, ctx, key, runId, f, o.cost);
    }
  }

  private succeed(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, output: any, cost: number, forced?: string): string {
    // derived data: covered by the run-level taint, not marked as direct untrusted text
    frame.vars.set(st.id, { status: 'succeeded', output });
    const target = forced ?? this.next(st.next, this.scope(frame, ctx, runId));
    this.putStep(runId, key, st, { status: 'succeeded', output, target, cost, tainted: !!this.store.getRun(runId)!.tainted });
    this.event(runId, 'step_succeeded', key, { target });
    return target;
  }

  private failStep(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, f: Failure, cost: number): string {
    frame.vars.set(st.id, { status: 'failed', output: undefined });
    frame.lastFailure = `${st.id}: ${f.kind}: ${f.message}`;
    const target = st.on_failure !== undefined ? this.next(st.on_failure, this.scope(frame, ctx, runId), '$fail') : '$fail';
    if (target === '$fail') frame.error = `${st.id}: ${f.kind}: ${f.message}`;
    this.putStep(runId, key, st, { status: 'failed', failure: f, target, cost });
    this.event(runId, f.kind === 'policy_violation' ? 'policy_violation' : 'step_failed', key, { kind: f.kind, message: f.message, target });
    return target;
  }

  /** One attempt of a work step: policy checks, model call, outputs, handler, writes, commit, evaluators. */
  private async attempt(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, attempt: number, prev: Failure | null, row: StepRow | null, resumeSession: string | null = null): Promise<Outcome> {
    const run = this.store.getRun(runId)!;
    const scope = this.scope(frame, ctx, runId);
    const inputs = resolveBindings(st.inputs as any, scope);
    const vars = resolveBindings(st.prompt?.vars as any, scope);
    const commitVars = resolveBindings(st.commit?.vars as any, scope);
    const direct = [...inputs.tainted, ...vars.tainted, ...commitVars.tainted];
    const isModel = st.kind === 'generate' || st.kind === 'agent';
    const stepStart = { commitCount: this.o.services ? await this.o.services.git.commitCount() : 0 };
    let cost = 0;

    // contamination (defense in depth: same rules as the validator, on the real values)
    if (direct.length) this.setTaint(runId, true, key, `untrusted input(s) ${direct.join(', ')}`);
    const tainted = direct.length > 0 || !!this.store.getRun(runId)!.tainted;
    let policy: Policy | null = null;
    if (isModel) {
      const base = this.policy(tainted && st.tainted_policy ? st.tainted_policy : st.policy);
      policy = { ...base, mcp: (base.mcp ?? []).filter((m) => m.when === undefined || evalCond(m.when, scope)) };
      if (!permissionsOk(policy)) return { ok: false, failure: fail('policy_violation', 'permissions: bypass outside sandbox: container'), cost };
      if (direct.length && !safeDirect(policy)) return { ok: false, failure: fail('policy_violation', `untrusted input(s) ${direct.join(', ')} reach a step that is not tool-less or read-only`), cost };
      if (tainted && !safeTainted(policy)) return { ok: false, failure: fail('policy_violation', 'tainted run reaches a tool-ful step that is not isolated (container, no network, no secret, no MCP)'), cost };
      if ((tainted || this.store.getRun(runId)!.untrusted_origin) && hasSecrets(policy)) return { ok: false, failure: fail('policy_violation', 'secrets are never given to a step of a run derived from untrusted text'), cost };
      if (st.clears_taint && !toolLess(policy)) return { ok: false, failure: fail('policy_violation', 'a security analysis (clears_taint) must run without any tool'), cost };
      if (policy.sandbox === 'container' && !this.o.containerSandbox) return { ok: false, failure: fail('policy_violation', 'policy requires a container sandbox and none is configured'), cost };
    }

    if (st.kind === 'evaluate' && st.clears_taint && !toolLess(this.evaluatorPolicy(st, st.use!)))
      return { ok: false, failure: fail('policy_violation', 'a security analysis (clears_taint) must run without any tool'), cost };
    let output: any;
    if (isModel) {
      const r = await this.effect(st, frame, ctx, key, runId, scope, async (idemKey) => {
        const m = await this.callModel(st, frame, key, runId, scope, policy!, vars.values, attempt, prev, row, resumeSession);
        cost += m.cost;
        if (!m.ok) return m;
        return { ok: true as const, output: m.output, cost: m.cost };
      });
      if (!r.ok) return { ...r, cost };
      output = r.output;
      if (st.handler) {
        const h = await this.runHandler(st.handler, run, frame, key, st, attempt, inputs.values, output, stepStart, undefined, ctx.item);
        if (!h.ok) return { ok: false, failure: h.failure, cost };
      }
    } else if (st.kind === 'evaluate') {
      const r = await this.runEvaluator(st.use!, st, frame, ctx, key, runId, attempt, undefined, stepStart, inputs.values, scope);
      cost += r.cost;
      if (!r.ok) return { ok: false, failure: r.failure, cost };
      const v = r.result;
      const name = Object.keys(st.outputs ?? {})[0] ?? 'verdict';
      output = { [name]: { ...(v.data ?? {}), pass: v.verdict === 'pass', verdict: v.verdict, score: v.score, findings: v.findings, detail: v.verdict === 'pass' ? undefined : v.detail } };
      this.event(runId, 'evaluator', key, { use: st.use, verdict: v.verdict, pass: v.verdict === 'pass', score: v.score ?? null, mode: 'step' });
    } else {
      const r = await this.effect(st, frame, ctx, key, runId, scope, async (idemKey) => {
        const h = await this.runHandler(st.handler!, run, frame, key, st, attempt, inputs.values, undefined, stepStart, idemKey, ctx.item);
        if (!h.ok) return { ok: false as const, failure: h.failure, cost: 0 };
        return { ok: true as const, output: this.wrapOutput(st, h.result.output), cost: 0 };
      });
      if (!r.ok) return r;
      output = r.output;
    }

    // generic writes (WORKFLOW-FORMAT.md § Écriture, commit et builtins)
    for (const [name, decl] of Object.entries(st.outputs ?? {})) {
      const val = output?.[name];
      for (const [artifact, field] of Object.entries(decl.write ?? {})) {
        const content = field === '.' ? val : getPath(val, field.split('.'));
        if (typeof content === 'string' && content.length) this.services().workspace.write(this.artifactPath(artifact), content);
      }
      for (const [runField, field] of Object.entries(decl.publish ?? {})) {
        this.store.putState(runId, runField, field === '.' ? val : getPath(val, field.split('.')));
      }
      if (decl.artifact && !decl.schema && val === undefined) output = { ...(output ?? {}), [name]: this.services().workspace.read(this.artifactPath(decl.artifact)) };
    }
    if (st.commit) {
      const message = interpolate(st.commit.message, { ...commitVars.values, round: ctx.loop?.round });
      const h = await this.runHandler('core.git.commit', run, frame, key, st, attempt, { message, allow_empty: st.commit.allow_empty ?? false }, output, stepStart, undefined, ctx.item);
      if (!h.ok) return { ok: false, failure: h.failure, cost };
    }
    // evaluators: the output is visible to their bindings as $steps.<self>.output
    const evScope = this.scope({ ...frame, vars: new Map(frame.vars).set(st.id, { status: 'running', output }) }, ctx, runId);
    for (const e of st.evaluators ?? []) {
      const w = resolveBindings(e.with as any, evScope).values;
      const r = await this.runEvaluator(e.use, st, frame, ctx, key, runId, attempt, output, stepStart, w, evScope);
      cost += r.cost;
      if (!r.ok) return { ok: false, failure: r.failure, cost };
      const v = r.result;
      const mode = e.mode ?? 'block';
      const pass = v.verdict === 'pass';
      this.event(runId, 'evaluator', key, { use: e.use, verdict: v.verdict, pass, score: v.score ?? null, mode, ...(pass ? {} : { detail: v.detail, findings: v.findings.slice(0, 20) }) });
      if (mode === 'record' || pass) continue;
      const onUncertain = e.on_uncertain ?? this.bundle.evaluators?.[e.use]?.on_uncertain ?? 'gate';
      if (v.verdict === 'uncertain' && onUncertain === 'pass') continue;
      const message = `${e.use}: ${v.detail ?? v.verdict}${v.findings.length ? `\n${findingsText(v.findings)}` : ''}`;
      if (v.verdict === 'uncertain' && onUncertain === 'gate')
        return { ok: false, failure: { kind: 'evaluator_rejected' as FailureKind, message, retryable: false, findings: v.findings, gate: { kind: 'evaluator_uncertain', actions: ['accept', 'retry', 'reject'], output } }, cost };
      // fail: the attempt fails; retry (with feed_failure) re-injects the findings — a bounded correction loop
      return { ok: false, failure: { ...fail('evaluator_rejected', message), findings: v.findings }, cost };
    }
    // security analysis: a « safe » verdict lifts the run taint (never the origin: still no secrets)
    if (st.clears_taint) {
      const c = st.clears_taint;
      const trace = {
        by: 'evaluator', step: st.id,
        verdict: c.verdict ? resolveRef(c.verdict, evScope).value : undefined,
        reasons: c.reasons ? resolveRef(c.reasons, evScope).value : undefined,
      };
      if (evalCond(c.when, evScope)) this.setTaint(runId, false, key, `security verdict ${String(trace.verdict)}`, trace, true);
      else this.event(runId, 'taint_kept', key, trace);
    }
    return { ok: true, output, cost };
  }

  private evaluatorPolicy(st: Step, name: string): Policy {
    const decl = this.bundle.evaluators?.[name];
    const ref = (st.kind === 'evaluate' ? st.policy : undefined) ?? decl?.policy;
    return ref === undefined ? { tools: 'none' } : this.policy(ref);
  }

  /** Run one evaluator (handler-based builtin or registered implementation) → verdict. */
  private async runEvaluator(name: string, st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, attempt: number, output: unknown,
    stepStart: Record<string, unknown>, inputs: Record<string, unknown>, scope: Scope): Promise<{ ok: true; result: EvalResult; cost: number } | { ok: false; failure: Failure; cost: number }> {
    const decl = this.bundle.evaluators?.[name];
    if (!decl) return { ok: false, failure: fail('app_error', `unknown evaluator ${name}`, false), cost: 0 };
    const run = this.store.getRun(runId)!;
    if (!decl.impl) {
      const h = await this.runHandler(decl.handler!, run, frame, key, st, attempt, inputs, output, stepStart, undefined, ctx.item);
      if (!h.ok) return { ok: false, failure: h.failure, cost: 0 };
      const pass = h.result.pass === true;
      const detail = pass ? undefined : String(h.result.detail ?? 'rejected');
      return { ok: true, cost: 0, result: { verdict: pass ? 'pass' : 'fail', findings: pass ? [] : [{ message: detail! }], detail } };
    }
    const impl = this.o.evaluators![decl.impl];
    const defaults = resolveBindings(decl.with as any, scope).values;
    const workspaceDir = this.o.workspaceDir ?? this.o.services?.workspace.root;
    const ac = new AbortController();
    let cost = 0;
    const memScope = `${this.bundle.id}/${name}`;
    const ectx: EvalContext = {
      name, runId, stepId: st.id, key, attempt, with: { ...defaults, ...inputs }, output, workspaceDir, policy: this.evaluatorPolicy(st, name),
      tainted: !!run.tainted, untrustedOrigin: !!run.untrusted_origin, signal: ac.signal,
      model: async (call) => {
        const fresh = this.store.getRun(runId)!;
        const tainted = !!fresh.tainted;
        const policy = call.policy !== undefined ? this.policy(call.policy) : this.evaluatorPolicy(st, name);
        if (!permissionsOk(policy)) throw new EvalStop(fail('policy_violation', 'permissions: bypass outside sandbox: container'));
        if (st.clears_taint && !toolLess(policy)) throw new EvalStop(fail('policy_violation', 'a security analysis (clears_taint) must run without any tool'));
        if (tainted && !safeTainted(policy)) throw new EvalStop(fail('policy_violation', `evaluator ${name}: tainted run reaches a tool-ful judge that is not isolated`));
        if ((tainted || fresh.untrusted_origin) && hasSecrets(policy)) throw new EvalStop(fail('policy_violation', 'secrets are never given to a step of a run derived from untrusted text'));
        if (policy.sandbox === 'container' && !this.o.containerSandbox) throw new EvalStop(fail('policy_violation', 'policy requires a container sandbox and none is configured'));
        const mode = call.mode ?? 'structured';
        const modelSel = call.model ?? (st.kind === 'evaluate' ? st.model : undefined) ?? decl.model;
        const sel = await this.selectModel({ ...st, model: modelSel } as Step, scope, policy, mode);
        if ('failure' in sel) throw new EvalStop(sel.failure);
        const timeoutMs = call.budget?.timeoutMs ?? 10 * 60_000;
        const req: RunRequest = {
          mode, model: sel.model, stepId: st.kind === 'evaluate' ? st.id : `${st.id}/${name}`, runId,
          system: call.system, prompt: call.prompt, outputSchema: call.outputSchema, policy, cwd: call.cwd ?? workspaceDir,
          budget: { maxTurns: call.budget?.maxTurns, maxCostUsd: call.budget?.maxCostUsd, timeoutMs },
          context: { key, workflow: frame.wfId, attempt, item: scope.item, round: scope.loop?.round, evaluator: name },
        };
        this.event(runId, 'model_call', key, { adapter: sel.adapter.id, model: sel.model, evaluator: name, label: call.label ?? null, policy: { tools: policy.tools, sandbox: policy.sandbox ?? 'none', network: policy.network?.mode ?? 'default', mcp: (policy.mcp ?? []).map((m) => m.server) } });
        const callAc = new AbortController();
        this.linkHalt(runId, callAc);
        const timer = setTimeout(() => callAc.abort('timeout'), timeoutMs);
        let out: RunOutcome;
        try {
          out = await sel.adapter.run(req, (e) => this.event(runId, `adapter_${e.type}`, key, { evaluator: name, ...(e.type === 'text' ? { type: 'text', text: e.text.slice(0, 500) } : e) }), callAc.signal);
        } finally { clearTimeout(timer); }
        cost += out.costUsd ?? 0;
        if (!out.ok && ['rate_limit', 'auth_required', 'aborted', 'policy_violation', 'provider_not_found'].includes(out.failure!.kind)) throw new EvalStop(out.failure!);
        if (out.ok && call.outputSchema && !this.ajv.validate(call.outputSchema, out.structured))
          return { ...out, ok: false, failure: fail('schema_invalid', this.ajv.errorsText()) };
        return out;
      },
      exec: (argv, eo) => {
        // repository commands of a run that still carries untrusted text: only through a host sandbox
        if (this.store.getRun(runId)!.tainted && !this.o.exec) throw new EvalStop(fail('policy_violation', `evaluator ${name}: command on a tainted run without a sandboxed exec`));
        return (this.o.exec ?? localExec)(argv, { cwd: workspaceDir, ...eo });
      },
      memory: { get: (k) => this.store.getMemory(memScope, k), put: (k, v) => this.store.putMemory(memScope, k, v) },
      log: (type, data) => this.event(runId, `eval_${type}`, key, { evaluator: name, ...((data as object) ?? {}) }),
    };
    try {
      return { ok: true, result: await impl.run(ectx), cost };
    } catch (e) {
      if (e instanceof EvalStop) return { ok: false, failure: e.failure, cost };
      return { ok: false, failure: fail('app_error', `evaluator ${name}: ${(e as Error).message}`), cost };
    }
  }

  /** A failure that waits for a human (suspicious action stopped by the guard, uncertain evaluator). */
  private async parkOnGate(st: Step, frame: Frame, key: string, runId: string, attempt: number, resumes: number, f: Failure, cost: number): Promise<never> {
    const gkey = `${key}@${f.gate!.kind}#${attempt}`;
    const failure: Failure = { ...f, gate: { ...f.gate!, key: gkey } };
    if (!this.store.getGateByKey(runId, gkey)) {
      const id = randomUUID();
      const message = f.gate!.kind === 'guard_suspect'
        ? `${st.id}: suspicious action stopped by the guard (${f.guard?.rule}): ${f.guard?.reason}`
        : `${st.id}: uncertain evaluator verdict — ${f.message.slice(0, 400)}`;
      this.putStep(runId, key, st, { status: 'parked', attempt, resumes, failure, cost });
      this.store.insertGate({ id, run_id: runId, key: gkey, kind: f.gate!.kind, spec: { type: 'choice', step_id: st.id, actions: f.gate!.actions, channels: ['ui'], message }, correlate: null, deadline: null, created_at: this.now() });
      this.event(runId, f.gate!.kind, key, { gate: id, message: f.message, ...(f.guard ? { guard: f.guard } : { findings: f.findings ?? [] }) });
      if (f.gate!.kind === 'guard_suspect') await this.commentSuspect(runId, frame, key, f);
    }
    throw new Suspend('waiting');
  }

  /** One comment per run on the issue a run came from, when the guard stopped a session. */
  private async commentSuspect(runId: string, frame: Frame, key: string, f: Failure): Promise<void> {
    const run = this.store.getRun(runId)!;
    if (!run.untrusted_origin) return;
    const issue = run.params?.issue ?? frame.params.issue;
    if (!issue || !this.o.services) { this.event(runId, 'guard_comment_skipped', key, { reason: issue ? 'no services' : 'no issue param' }); return; }
    const idem = `guard-comment:${runId}`;
    if (this.store.getEffect(idem)?.status === 'done') return;
    const body = {
      body: `Le traitement automatique de cette issue est suspendu : pendant le travail de l'agent, la garde a arrêté une action inhabituelle (règle « ${f.guard?.rule ?? '?'} »). Le propriétaire du dépôt va examiner la situation avant toute suite.`,
    };
    this.store.startEffect(idem, runId, key, this.now());
    try {
      this.o.services.github.comment(issue, body, idem);
      this.store.finishEffect(idem, {}, this.now());
      this.event(runId, 'guard_commented', key, { idempotency_key: idem });
    } catch (e) {
      this.store.failEffect(idem, this.now());
      this.event(runId, 'guard_comment_failed', key, { message: (e as Error).message });
    }
  }

  private wrapOutput(st: Step, out: unknown): unknown {
    const names = Object.keys(st.outputs ?? {});
    if (names.length === 1 && !(out && typeof out === 'object' && names[0] in (out as object))) return { [names[0]]: out };
    return out ?? {};
  }

  /** External effects: the idempotency key is recorded BEFORE the effect, its result after. */
  private async effect(st: Step, frame: Frame, ctx: Ctx, key: string, runId: string, scope: Scope,
    fn: (idemKey?: string) => Promise<Outcome>): Promise<Outcome> {
    if (st.effects !== 'external') return fn();
    const parts = (st.idempotency?.key ?? []).map((r) => resolveRef(r, scope).value);
    if (!parts.length || parts.some((p) => p === undefined)) return { ok: false, failure: fail('policy_violation', 'external effect without a resolvable idempotency key'), cost: 0 };
    const idemKey = `${st.handler ?? `step:${st.id}`}:${createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 32)}`;
    const prior = this.store.getEffect(idemKey);
    if (prior?.status === 'done') {
      this.event(runId, 'effect_reused', key, { idempotency_key: idemKey, first_run: prior.run_id });
      return { ok: true, output: prior.result, cost: 0 };
    }
    if (prior?.status === 'started') {
      const spec = st.handler ? this.handlers.get(st.handler) : undefined;
      if (spec?.reconcile) {
        const run = this.store.getRun(runId)!;
        const r = await spec.reconcile(this.handlerCtx(run, key, st.id, frame.wfId, {}, {}, idemKey));
        this.event(runId, 'effect_reconciled', key, { idempotency_key: idemKey, done: r.done });
        if (r.done) {
          const output = this.wrapOutput(st, r.result);
          this.store.finishEffect(idemKey, output, this.now());
          return { ok: true, output, cost: 0 };
        }
      } else {
        // nobody can tell whether the effect happened: a human decides, the engine never guesses
        const gkey = `${key}@uncertain`;
        let g = this.store.getGateByKey(runId, gkey);
        if (!g) {
          const id = randomUUID();
          this.store.insertGate({ id, run_id: runId, key: gkey, kind: 'effect_uncertain', spec: { type: 'choice', step_id: st.id, actions: ['retry', 'assume_done', 'fail'], channels: ['ui'], message: `${st.id}: interrupted during an external effect` }, correlate: null, deadline: null, created_at: this.now() });
          this.event(runId, 'effect_uncertain', key, { gate: id, idempotency_key: idemKey });
          throw new Suspend('waiting');
        }
        if (g.status === 'open') throw new Suspend('waiting');
        if (g.answer.action === 'assume_done') { this.store.finishEffect(idemKey, {}, this.now()); return { ok: true, output: {}, cost: 0 }; }
        if (g.answer.action === 'fail') return { ok: false, failure: fail('aborted', 'external effect abandoned after a crash', false), cost: 0 };
      }
    }
    this.store.startEffect(idemKey, runId, key, this.now());
    this.event(runId, 'effect_started', key, { idempotency_key: idemKey });
    const o = await fn(idemKey);
    if (o.ok) { this.store.finishEffect(idemKey, o.output, this.now()); this.event(runId, 'effect_done', key, { idempotency_key: idemKey }); }
    else this.store.failEffect(idemKey, this.now());
    return o;
  }

  private async callModel(st: Step, frame: Frame, key: string, runId: string, scope: Scope, policy: Policy,
    vars: Record<string, unknown>, attempt: number, prev: Failure | null, row: StepRow | null, resumeSession: string | null): Promise<Outcome> {
    const budget: Budget = { ...(this.bundle.defaults?.budget ?? {}), ...(st.budget ?? {}) };
    const num = (v: unknown) => { const x = resolveBinding(v, scope).value; return x === undefined ? undefined : Number(x); };
    const scale = num(budget.scale) ?? 1;
    const maxCost = num(budget.max_cost_usd);
    const runLimit = Math.min(num(frame.wf.budget?.max_cost_usd) ?? Infinity, this.o.maxRunCostUsd ?? Infinity);
    const spent = this.store.runCost(runId);
    if (spent >= runLimit) return { ok: false, failure: fail('budget_exceeded', `run budget ${runLimit} USD spent (${spent.toFixed(2)})`, false), cost: 0 };
    const sel = await this.selectModel(st, scope, policy);
    if ('failure' in sel) return { ok: false, failure: sel.failure, cost: 0 };
    let sessionResume = resumeSession ?? undefined;
    if (!sessionResume && st.session?.mode === 'continue' && st.session.key) sessionResume = (this.store.getState(runId, `session:${st.session.key}`)?.value as string) ?? undefined;
    const prompt = this.buildPrompt(st, vars, prev, (st.retry?.feed_failure ?? false) && attempt > 1);
    const timeoutMs = (parseDuration(resolveBinding(budget.max_duration, scope).value) ?? 20 * 60_000) * scale;
    const req: RunRequest = {
      mode: st.kind === 'agent' ? 'agentic' : 'structured', model: sel.model, stepId: st.id, runId,
      system: prompt.system, prompt: prompt.prompt, outputSchema: this.outputSchema(st), policy,
      cwd: this.o.workspaceDir ?? this.o.services?.workspace.root,
      session: sessionResume ? { resumeId: sessionResume } : undefined,
      context: { key, workflow: frame.wfId, attempt, item: scope.item, round: scope.loop?.round },
      budget: { maxTurns: num(budget.max_turns) !== undefined ? Math.round(num(budget.max_turns)! * scale) : undefined, maxCostUsd: maxCost, timeoutMs },
    };
    const ac = new AbortController();
    this.linkHalt(runId, ac);
    const timer = setTimeout(() => ac.abort('timeout'), timeoutMs);
    let sessionId: string | null = null;
    const sink = (e: AdapterEvent) => {
      if (e.type === 'init' && e.sessionId) {
        sessionId = e.sessionId;
        this.store.setStepSession(runId, key, e.sessionId);
        if (st.session?.key) this.store.putState(runId, `session:${st.session.key}`, e.sessionId);
      }
      this.event(runId, `adapter_${e.type}`, key, e.type === 'text' ? { text: e.text.slice(0, 500) } : e);
    };
    this.event(runId, 'model_call', key, { adapter: sel.adapter.id, model: sel.model, policy: { tools: policy.tools, sandbox: policy.sandbox ?? 'none', network: policy.network?.mode ?? 'default', mcp: (policy.mcp ?? []).map((m) => m.server) }, resume: sessionResume ?? null });
    let out;
    try { out = await sel.adapter.run(req, sink, ac.signal); } finally { clearTimeout(timer); }
    const cost = out.costUsd ?? 0;
    if (!out.ok) {
      const f = out.failure!;
      if (f.kind === 'session_not_found' && st.session?.on_lost === 'fresh_once' && sessionResume) {
        this.store.putState(runId, `session:${st.session.key}`, null);
        this.event(runId, 'session_lost', key, { resume: sessionResume });
        const again = await sel.adapter.run({ ...req, session: undefined }, sink, ac.signal);
        if (!again.ok) return { ok: false, failure: again.failure!, cost: cost + (again.costUsd ?? 0), sessionId };
        return this.mapModelOutput(st, again, cost + (again.costUsd ?? 0), maxCost);
      }
      if (f.kind === 'budget_exceeded' && budget.on_exceeded === 'wrap_up') {
        this.event(runId, 'wrap_up', key);
        const w = await sel.adapter.run({ ...req, prompt: 'Budget reached: commit what works and stop.', session: sessionId ? { resumeId: sessionId } : undefined, budget: { ...req.budget, maxTurns: 5 } }, sink, ac.signal);
        if (w.ok) return this.mapModelOutput(st, w, cost + (w.costUsd ?? 0), undefined);
      }
      return { ok: false, failure: f, cost, sessionId };
    }
    return this.mapModelOutput(st, out, cost, maxCost);
  }

  private mapModelOutput(st: Step, out: { text: string; structured?: unknown; sessionId: string | null }, cost: number, maxCost: number | undefined): Outcome {
    if (maxCost !== undefined && cost > maxCost) return { ok: false, failure: fail('budget_exceeded', `step cost ${cost} > ${maxCost} USD`, false), cost };
    const names = Object.keys(st.outputs ?? {});
    const schemaNames = names.filter((n) => st.outputs![n].schema);
    let output: any = names.length ? {} : { text: out.text };
    for (const n of names) if (!st.outputs![n].schema && !st.outputs![n].artifact) output[n] = out.text;
    if (schemaNames.length) {
      if (out.structured === undefined) return { ok: false, failure: fail('schema_invalid', 'no structured output'), cost };
      const schema = this.schemaFor(st.outputs![schemaNames[0]].schema!);
      if (schema && !this.ajv.validate(schema, out.structured)) return { ok: false, failure: fail('schema_invalid', this.ajv.errorsText()), cost };
      output[schemaNames[0]] = out.structured;
    }
    return { ok: true, output, cost, sessionId: out.sessionId };
  }

  private async selectModel(st: Step, scope: Scope, policy: Policy, modeOverride?: 'structured' | 'agentic'): Promise<{ adapter: ModelAdapter; model: string } | { failure: Failure }> {
    const sel: ModelSel = typeof st.model === 'string' ? { prefer: [st.model] } : (st.model ?? { prefer: [] });
    const override = sel.override ? resolveRef(sel.override, scope).value : undefined;
    const expand = (c: string): string[] => {
      if (!c.startsWith('@')) return [c];
      const m = this.bundle.models?.[c];
      return m ? [...m.prefer, ...(m.fallback ?? [])] : [];
    };
    const candidates = (typeof override === 'string' && override ? [override] : [...sel.prefer, ...(sel.fallback ?? [])]).flatMap(expand);
    const needTools = policy.tools === 'none' ? 'none' : policy.tools === 'read_only' ? 'read_only' : 'workshop';
    const why: string[] = [];
    for (const c of [...new Set(candidates)]) {
      const i = c.indexOf('/');
      const adapter = this.adapters.get(c.slice(0, i));
      const model = c.slice(i + 1);
      if (!adapter) { why.push(`${c}: no adapter`); continue; }
      const caps: Capabilities = await adapter.capabilities(model);
      const mode = modeOverride ?? (st.kind === 'agent' ? 'agentic' : 'structured');
      const r = sel.requires ?? {};
      const miss = [
        !caps.modes.includes(mode) && `mode ${mode}`,
        r.tools && !caps.tools && 'tools', r.json_strict && !caps.jsonStrict && 'json_strict', r.web && !caps.web && 'web',
        r.vision && !caps.vision && 'vision', r.session_resume && !caps.sessionResume && 'session_resume',
        r.min_context_tokens && caps.maxContextTokens < r.min_context_tokens && 'context',
        r.agentic && AGENTIC_LEVEL[caps.agentic] < AGENTIC_LEVEL[r.agentic] && `agentic ${r.agentic}`,
        !caps.policies.includes(needTools) && `policy ${needTools}`,
        caps.costModel === 'free_local' && sel.eligibility === 'bench' && !(this.o.admitted?.(st.id, c) ?? false) && 'not admitted by the bench',
      ].filter(Boolean);
      if (miss.length) { why.push(`${c}: ${miss.join(', ')}`); continue; }
      return { adapter, model: c };
    }
    return { failure: fail('provider_not_found', `no eligible model (${why.join('; ') || 'no candidate'})`, false) };
  }

  private buildPrompt(st: Step, vars: Record<string, unknown>, prev: Failure | null, feed: boolean): { system?: string; prompt: string } {
    const name = st.prompt?.builder?.replace(/^pjgen\.prompts\./, '');
    const b = name ? this.prompts[name] ?? this.prompts[st.prompt!.builder!] : undefined;
    let r: { system?: string; prompt: string };
    if (b) { const x = b(vars); r = typeof x === 'string' ? { prompt: x } : x; }
    else if (st.prompt?.template) r = { prompt: interpolate(st.prompt.template, vars) };
    else r = { prompt: `${st.prompt?.builder ?? st.id}\n${JSON.stringify(vars)}` };
    if (feed && prev) r = { ...r, prompt: `${r.prompt}\n\nPrevious attempt failed (${prev.kind}): ${prev.message}` };
    return r;
  }

  private outputSchema(st: Step): object | undefined {
    const n = Object.values(st.outputs ?? {}).find((d) => d.schema)?.schema;
    return n ? this.schemaFor(n) ?? { title: n } : undefined;
  }

  private schemaFor(name: string): object | undefined {
    const s = this.bundle.schemas?.[name];
    return s?.inline ?? this.o.schemas?.[name];
  }

  private async runHandler(name: string, run: RunRow, frame: Frame, key: string, st: Step, attempt: number, inputs: Record<string, unknown>,
    output: unknown, stepStart: Record<string, unknown>, idemKey?: string, item?: unknown): Promise<{ ok: true; result: HandlerResult } | { ok: false; failure: Failure }> {
    const spec = this.handlers.get(name);
    if (!spec) return { ok: false, failure: fail('app_error', `handler ${name} not registered`, false) };
    try {
      const ctx = this.handlerCtx(run, key, st.id, frame.wfId, inputs, stepStart, idemKey);
      ctx.output = output;
      ctx.params = frame.params;
      ctx.attempt = attempt;
      ctx.item = item;
      const r = (await spec.run(ctx)) ?? {};
      if (r.run) {
        const allowed = new Set(this.bundle.handlers?.[name]?.writes_run ?? []);
        const bad = Object.keys(r.run).filter((k) => !allowed.has(k));
        if (bad.length) return { ok: false, failure: fail('policy_violation', `handler ${name} wrote undeclared $run field(s): ${bad.join(', ')}`) };
        for (const [k, v] of Object.entries(r.run)) this.store.putState(run.id, k, v);
      }
      return { ok: true, result: r };
    } catch (e: any) {
      return { ok: false, failure: fail((e?.kind as FailureKind) ?? 'app_error', `${name}: ${e?.message ?? e}`) };
    }
  }

  private handlerCtx(run: RunRow, key: string, stepId: string, wfId: string, inputs: Record<string, unknown>, stepStart: Record<string, unknown>, idemKey?: string): HandlerCtx {
    return {
      runId: run.id, stepKey: key, stepId, workflow: wfId, attempt: 1, inputs, params: run.params, config: this.config,
      idempotencyKey: idemKey, stepStart, run: (f) => this.runField(run.id, f), signal: new AbortController().signal, now: this.now(),
    };
  }

  // ── helpers ────────────────────────────────────────────────────────────────────

  private services(): CoreServices {
    if (!this.o.services) throw new Error('no CoreServices configured');
    return this.o.services;
  }

  private artifactPath(name: string): string {
    const a = this.bundle.artifacts?.[name];
    if (!a) throw new Error(`unknown artifact ${name}`);
    return a.path;
  }

  private runField(runId: string, field: string): unknown {
    if (field === 'id') return runId;
    return this.store.getState(runId, field)?.value;
  }

  private scope(frame: Frame, ctx: Ctx, runId: string): Scope {
    return {
      params: frame.params, paramTaint: frame.paramTaint, vars: frame.vars, config: this.config,
      loop: ctx.loop, item: ctx.item, hasItem: ctx.hasItem,
      run: (f) => (f === 'terminal_step' ? frame.terminal : this.runField(runId, f)),
      artifact: (name) => (this.o.services && this.bundle.artifacts?.[name] ? this.o.services.workspace.read(this.bundle.artifacts[name].path) : undefined),
    };
  }

  private bindParams(wf: Workflow, given: Record<string, unknown>, untrusted: Set<string>, fromCall = false) {
    const params: Record<string, unknown> = {};
    const taint: Record<string, boolean> = {};
    for (const [k, p] of Object.entries(wf.params ?? {})) {
      const v = given[k] !== undefined ? given[k] : p.default;
      if (v === undefined && p.required) throw new Error(`missing required param ${k}`);
      if (v !== undefined) params[k] = v;
      const trust = p.trust ?? 'trusted';
      if (untrusted.has(k) && trust === 'trusted') throw new Error(`untrusted value passed to trusted param ${k}`);
      taint[k] = v !== undefined && (trust === 'untrusted' || (trust === 'caller' && untrusted.has(k)));
    }
    for (const k of Object.keys(given)) if (!(k in (wf.params ?? {}))) throw new Error(`unknown param ${k}${fromCall ? ' (call)' : ''}`);
    return { params, taint };
  }

  private workflowOutputs(frame: Frame, runId: string): Record<string, unknown> {
    return resolveBindings(frame.wf.outputs as any, this.scope(frame, {}, runId)).values;
  }

  private decide<T>(runId: string, key: string, fn: () => T): T {
    const d = this.store.getDecision<{ v: T }>(runId, key);
    if (d !== undefined) return d.v;
    const v = fn();
    this.store.putDecision(runId, key, { v });
    return v;
  }

  private policy(p: string | Policy | undefined): Policy {
    const ref = p ?? this.bundle.defaults?.policy;
    if (ref === undefined) return { tools: 'none' };
    if (typeof ref === 'string') {
      const x = this.bundle.policies?.[ref];
      if (!x) throw new Error(`unknown policy ${ref}`);
      return x;
    }
    return ref;
  }

  private setTaint(runId: string, on: boolean, key: string, why: string, trace?: Record<string, unknown>, always = false) {
    const run = this.store.getRun(runId)!;
    if (on && !run.untrusted_origin) this.store.updateRun(runId, { untrusted_origin: 1 }, this.now());
    if (!!run.tainted === on && !always) return;
    this.store.updateRun(runId, { tainted: on ? 1 : 0 }, this.now());
    this.event(runId, on ? 'taint_set' : 'taint_cleared', key, { why, ...(trace ?? {}) });
  }

  private baseRow(runId: string, key: string, st: Step) {
    const prev = this.store.getStep(runId, key);
    return {
      run_id: runId, key, step_id: st.id, status: 'running', attempt: prev?.attempt ?? 1, resumes: prev?.resumes ?? 0,
      output: null, failure: null, tainted: prev?.tainted ?? 0, session_id: prev?.session_id ?? null, cost_usd: 0,
      target: null, started_at: prev?.started_at ?? this.now(), ended_at: null,
    };
  }

  private putStep(runId: string, key: string, st: Step, f: { status: StepRow['status']; output?: unknown; failure?: unknown; target?: string; attempt?: number; resumes?: number; cost?: number; tainted?: boolean; session_id?: string | null }) {
    const b = this.baseRow(runId, key, st);
    const terminal = TERMINAL_STEP.has(f.status);
    this.store.putStep({
      ...b, status: f.status, attempt: f.attempt ?? b.attempt, resumes: f.resumes ?? b.resumes,
      output: f.output ?? null, failure: f.failure ?? null, tainted: f.tainted === undefined ? b.tainted : f.tainted ? 1 : 0,
      session_id: f.session_id === undefined ? b.session_id : f.session_id, cost_usd: f.cost ?? 0,
      target: f.target ?? null, ended_at: terminal ? this.now() : null,
    } as StepRow);
  }

  private event(runId: string, type: string, key: string | null, data?: unknown) {
    this.store.addEvent(runId, this.now(), type, key, data);
  }

  private finish(runId: string, status: 'succeeded' | 'failed', error: string | null, output?: unknown): RunStatus {
    this.store.updateRun(runId, { status, error, output }, this.now());
    this.event(runId, `run_${status}`, null, error ? { error } : { output });
    return status;
  }
}
