// Validates a pjgen.workflow/v0 bundle: JSON Schema (structure) + semantic checks
// (cross references, forward-only transitions, scoped refs, taint, idempotency…).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import AjvModule from 'ajv/dist/2020.js';
import { SCHEMA } from './schema.ts';
import { toolLess, readOnly, isolated, safeDirect, safeTainted, externalGate, hasSecrets } from './policy.ts';

export const SPECIAL = new Set(['$end', '$fail', '$park', '$next', '$continue', '$break']);
export const RUN_FIELDS = new Set(['id', 'tasks', 'stack', 'messages', 'access_inventory', 'history', 'head_sha',
  'project', 'open_micro_requests', 'tasks_summary', 'terminal_step', 'ux_grid', 'ux_best_head']);
export const LOOP_FIELDS = new Set(['round', 'max_rounds', 'first', 'last', 'retrying']);
export const GATE_OUTPUTS = new Set(['action', 'text', 'actor', 'at']);
// Builtins provided by the engine (WORKFLOW-FORMAT.md § Builtins).
export const CORE_BUILTINS = new Set(['core.write_artifact', 'core.git.commit', 'core.git.new_commit',
  'core.git.no_history_rewrite', 'core.git.push', 'core.git.save_branch', 'core.git.fast_forward_push',
  'core.git.remote_has_commit', 'core.github.comment', 'core.github.close', 'core.github.ci_state',
  'core.github.issue_context', 'core.check.min_length', 'core.check.nonempty', 'core.verify_stack']);


export interface ValidateOptions {
  /** path of the bundle file: relative schema files are resolved from its directory */
  bundlePath: string;
  /** TypeScript file whose exports are the `pjgen.prompts.*` builders */
  buildersFile?: string | null;
}
export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  stats: { workflows: number; steps: number; kinds: Record<string, number>; handlers: number };
}

const entries = (o: any): [string, any][] => Object.entries(o ?? {});
const values = (o: any): any[] => Object.values(o ?? {});
const Ajv2020: any = (AjvModule as any).default ?? AjvModule;
let compiled: any = null;
function structural() {
  if (!compiled) compiled = new Ajv2020({ allErrors: true, strict: false }).compile(SCHEMA);
  return compiled;
}

/** evaluator implementations of @pjgen/evaluators (an `impl` outside this list is refused) */
export const EVALUATOR_IMPLS = new Set(['command', 'request_check', 'output_judge', 'ux_judge', 'security_verdict']);

export function validateBundle(b: any, opts: ValidateOptions): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const bundlePath = resolve(opts.bundlePath);
  const buildersFile = opts.buildersFile ? resolve(opts.buildersFile) : null;

  const v = structural();
  if (!v(b)) {
    const seen = new Set<string>();
    for (const e of v.errors) {
      const k = `${e.instancePath} ${e.message}`;
      if (!seen.has(k)) { seen.add(k); err(`schema ${e.instancePath || '/'}`, `${e.message} ${e.params ? JSON.stringify(e.params) : ''}`); }
    }
    return finish();
  }

  const has = (o: any, k: any) => o != null && Object.prototype.hasOwnProperty.call(o, k);
  const handlers = b.handlers ?? {};
  const usedHandlers = new Set();
  let builderExports: Set<string> | null = null;
  if (buildersFile) {
    const src = readFileSync(buildersFile, 'utf8');
    builderExports = new Set([...src.matchAll(/export\s+(?:function|const)\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]));
  }

  if (!has(b.workflows, b.entry)) err('entry', `unknown workflow '${b.entry}'`);

  // schemas: file + pointer must exist
  for (const [name, s] of entries(b.schemas ?? {})) {
    if (s.file) {
      const f = resolve(dirname(bundlePath), s.file);
      if (!existsSync(f)) { err(`schemas.${name}`, `file not found ${s.file}`); continue; }
      if (s.pointer && !new RegExp(`export\\s+const\\s+${s.pointer}\\b`).test(readFileSync(f, 'utf8')))
        err(`schemas.${name}`, `pointer ${s.pointer} not exported by ${s.file}`);
    }
  }
  // policies
  for (const [name, p] of entries(b.policies ?? {})) checkPolicy(`policies.${name}`, p);
  function checkPolicy(where: any, p: any) {
    if (typeof p === 'string') { if (!has(b.policies, p)) err(where, `unknown policy '${p}'`); return; }
    if (p.permissions === 'bypass' && p.sandbox !== 'container')
      err(where, 'permissions: bypass is only allowed with sandbox: container');
    for (const m of p.mcp ?? []) if (m.when) walkRefs(m.when, `${where}.mcp`, { wf: null, params: {}, steps: new Map() });
  }
  function policyOf(p: any) { return typeof p === 'string' ? b.policies?.[p] : p; }
  function checkModel(where: any, m: any) {
    const refs = typeof m === 'string' ? [m] : [...(m.prefer ?? []), ...(m.fallback ?? [])];
    for (const r of refs) if (r.startsWith('@') && !has(b.models, r)) err(where, `unknown model alias '${r}'`);
  }
  function checkHandler(where: any, h: any) {
    if (!h) return;
    if (h.startsWith('core.')) { if (!CORE_BUILTINS.has(h)) err(where, `unknown builtin '${h}'`); return; }
    usedHandlers.add(h);
    if (!has(handlers, h)) err(where, `handler '${h}' not declared in handlers`);
  }
  function checkBuilder(where: any, h: any) {
    if (!h) return;
    const m = /^pjgen\.prompts\.([A-Za-z0-9_]+)$/.exec(h);
    if (m && builderExports) { if (!builderExports.has(m[1])) err(where, `prompt builder ${m[1]} not exported by ${buildersFile}`); }
    else if (!m) checkHandler(where, h);
  }

  for (const [wid, wf] of entries(b.workflows ?? {})) {
    const steps = new Map(); // id -> step
    collect(wf.steps, `workflows.${wid}`, steps);
    const ctx = { wf: wid, params: wf.params ?? {}, steps, inLoop: false, inForeach: false, inWhere: false };
    for (const t of wf.triggers ?? []) {
      if (t.on === 'call' && !has(b.workflows, t.workflow)) err(`workflows.${wid}.triggers`, `unknown workflow '${t.workflow}'`);
      if (t.on === 'poll') checkHandler(`workflows.${wid}.triggers`, t.source);
      if (t.every) walkRefs(t.every, `workflows.${wid}.triggers`, ctx);
    }
    if (wf.concurrency) walkRefs(wf.concurrency.key, `workflows.${wid}.concurrency`, ctx);
    if (wf.outputs) walkRefs(wf.outputs, `workflows.${wid}.outputs`, ctx);
    checkList(wf.steps, `workflows.${wid}`, ctx, []);
  }
  function collect(list: any, where: any, map: any, silent: any = false) {
    for (const s of list ?? []) {
      if (map.has(s.id) && !silent) err(`${where}.${s.id}`, 'duplicate step id in workflow');
      map.set(s.id, s);
      if (s.body) collect(s.body, `${where}.${s.id}`, map, silent);
    }
  }

  // later: ids reachable forward from position i of this list, plus forward ids of ancestors
  function checkList(list: any, where: any, ctx: any, ancestorsForward: any) {
    list.forEach((s: any, i: number) => {
      const forward = new Set([...list.slice(i + 1).map((x: any) => x.id), ...ancestorsForward]);
      checkStep(s, `${where}.${s.id}`, ctx, forward);
    });
  }

  function checkTarget(where: any, t: any, ctx: any, forward: any) {
    if (SPECIAL.has(t)) {
      if ((t === '$continue' || t === '$break') && !ctx.inLoop) err(where, `${t} outside a loop body`);
      return;
    }
    if (!forward.has(t)) err(where, `target '${t}' is not a later step (transitions are forward-only; use a loop)`);
  }
  function checkNext(where: any, n: any, ctx: any, forward: any) {
    if (n == null) return;
    if (typeof n === 'string') return checkTarget(where, n, ctx, forward);
    for (const br of n) { checkTarget(where, br.to, ctx, forward); if (br.when) walkRefs(br.when, where, ctx); }
  }

  function checkStep(s: any, where: any, ctx: any, forward: any) {
    if (s.model) checkModel(where, s.model);
    if (s.policy) checkPolicy(`${where}.policy`, s.policy);
    checkHandler(where, s.handler);
    if (s.prompt?.builder) checkBuilder(`${where}.prompt`, s.prompt.builder);
    for (const k of ['schema']) void k;
    for (const [o, d] of entries(s.outputs ?? {})) {
      if (d.schema && !has(b.schemas, d.schema)) err(`${where}.outputs.${o}`, `unknown schema '${d.schema}'`);
      if (d.artifact && !has(b.artifacts, d.artifact)) err(`${where}.outputs.${o}`, `unknown artifact '${d.artifact}'`);
      for (const a of Object.keys(d.write ?? {})) if (!has(b.artifacts, a)) err(`${where}.outputs.${o}.write`, `unknown artifact '${a}'`);
      for (const f of Object.keys(d.publish ?? {})) if (!RUN_FIELDS.has(f)) err(`${where}.outputs.${o}.publish`, `unknown run field '${f}'`);
      if ((d.write || d.artifact) && s.effects !== 'workspace') err(`${where}.outputs.${o}`, 'writing an artifact requires effects: workspace');
    }
    if (s.kind === 'generate' && !values(s.outputs ?? {}).some((d) => d.schema))
      err(where, 'generate step needs an output with a schema');
    for (const ev of s.evaluators ?? []) {
      if (!has(b.evaluators, ev.use)) err(`${where}.evaluators`, `unknown evaluator '${ev.use}'`);
      if (ev.with) walkRefs(ev.with, `${where}.evaluators`, ctx);
    }
    if (s.kind === 'evaluate' && !has(b.evaluators, s.use)) err(where, `unknown evaluator '${s.use}'`);
    if (s.kind === 'call') {
      if (!has(b.workflows, s.workflow)) err(where, `unknown workflow '${s.workflow}'`);
      else checkCallTrust(where, s, ctx);
    }
    if (s.commit) {
      if (s.effects !== 'workspace') err(`${where}.commit`, 'commit requires effects: workspace');
      if (s.commit.vars) walkRefs(s.commit.vars, `${where}.commit`, ctx);
      for (const m of s.commit.message.matchAll(/\{([a-z_]+)\}/g)) if (!has(s.commit.vars ?? {}, m[1])) err(`${where}.commit`, `placeholder {${m[1]}} has no var`);
    }
    if (s.effects === 'external' && !s.idempotency) err(where, 'effects: external requires an idempotency key');
    if (s.gate) {
      if (s.gate.timeout && !s.gate.on_timeout) err(`${where}.gate`, 'timeout requires on_timeout');
      if (s.gate.input_schema && !has(b.schemas, s.gate.input_schema)) err(`${where}.gate`, `unknown schema '${s.gate.input_schema}'`);
      if (s.gate.auto_when && !s.gate.auto_action) err(`${where}.gate`, 'auto_when requires auto_action');
      if (s.gate.auto_action && s.gate.actions && !s.gate.actions.includes(s.gate.auto_action)) err(`${where}.gate`, `auto_action '${s.gate.auto_action}' not in actions`);
      if (s.gate.on_timeout?.action && s.gate.actions && !s.gate.actions.includes(s.gate.on_timeout.action)) err(`${where}.gate`, 'on_timeout.action not in actions');
      checkHandler(`${where}.gate`, s.gate.accept_from);
      checkHandler(`${where}.gate`, s.gate.precheck);
      if (s.gate.on_timeout?.to) checkTarget(`${where}.gate.on_timeout`, s.gate.on_timeout.to, ctx, forward);
      for (const k of ['correlate', 'auto_when']) if (s.gate[k] != null) walkRefs(s.gate[k], `${where}.gate.${k}`, ctx);
    }
    if (s.poll) {
      walkRefs(s.poll.every, `${where}.poll`, ctx);
      walkRefs(s.poll.until, `${where}.poll`, ctx);
      if (s.poll.on_timeout?.to) checkTarget(`${where}.poll.on_timeout`, s.poll.on_timeout.to, ctx, forward);
      if (s.poll.on_timeout && s.poll.bound) err(`${where}.poll`, 'bound (human decision) and on_timeout are exclusive');
      if (s.poll.bound?.on_stop) checkTarget(`${where}.poll.bound.on_stop`, s.poll.bound.on_stop, ctx, forward);
    }
    for (const k of ['when', 'inputs', 'budget', 'idempotency', 'resume']) if (s[k] != null) walkRefs(s[k], `${where}.${k}`, ctx);
    if (s.model && typeof s.model === 'object' && s.model.override) walkRefs(s.model.override, `${where}.model`, ctx);
    if (s.prompt?.vars) walkRefs(s.prompt.vars, `${where}.prompt.vars`, ctx);
    if (s.clears_taint) walkRefs({ when: s.clears_taint.when, verdict: s.clears_taint.verdict, reasons: s.clears_taint.reasons }, `${where}.clears_taint`, ctx);
    checkNext(`${where}.next`, s.next, ctx, forward);
    checkNext(`${where}.on_failure`, s.on_failure, ctx, forward);
    if (s.clears_taint?.if_clean) checkTarget(`${where}.clears_taint.if_clean`, s.clears_taint.if_clean, ctx, forward);

    if (s.kind === 'loop') {
      const lctx = { ...ctx, inLoop: true };
      if (typeof s.max_rounds === 'string') walkRefs(s.max_rounds, `${where}.max_rounds`, ctx);
      if (s.until) walkRefs(s.until, `${where}.until`, lctx);
      checkNext(`${where}.on_exhausted`, s.on_exhausted, ctx, forward);
      if (s.bound?.on_stop) checkTarget(`${where}.bound.on_stop`, s.bound.on_stop, ctx, forward);
      if (Array.isArray(s.on_exhausted)) for (const br of s.on_exhausted) if (br.when) walkRefs(br.when, `${where}.on_exhausted`, lctx);
      if (!s.until) warnings.push(`${where}: loop without until runs max_rounds times`);
      if (s.on_exhausted != null && s.bound) err(where, 'bound (human decision) and on_exhausted are exclusive');
      checkList(s.body, where, lctx, forward);
    }
    if (s.kind === 'foreach') {
      const fctx = { ...ctx, inForeach: true, inLoop: false };
      walkRefs(s.foreach.items, `${where}.foreach.items`, ctx);
      if (s.foreach.skip_when) walkRefs(s.foreach.skip_when, `${where}.foreach.skip_when`, fctx);
      if (s.foreach.concurrency != null) walkRefs(s.foreach.concurrency, `${where}.foreach.concurrency`, ctx);
      for (const ev of s.foreach.merge?.verify ?? []) if (!has(b.evaluators, ev.use)) err(`${where}.foreach.merge`, `unknown evaluator '${ev.use}'`);
      checkList(s.body, where, fctx, forward);
    }
  }

  // ── Contamination (taint) ────────────────────────────────────────────────────────
  // Two levels, checked statically here and again at run time by the engine:
  //  - DIRECT: a binding carries untrusted text (explicit trust, untrusted param or
  //    artifact, gate answer from an external channel) → effective policy must be
  //    tool-less or read-only.
  //  - RUN TAINT: once a step has consumed untrusted text, everything after it in
  //    control flow (callees included) is derived from it → a tool-ful step must run
  //    under an isolated policy (sandbox: container, network none, no secrets, no MCP),
  //    usually via `tainted_policy`. Two ways to reset it: a HUMAN answer on a
  //    `clears_taint` gate, or a security verdict (step `clears_taint`, decision 4
  //    revised 2026-12-27) from a TOOL-LESS generate step that read the raw text.
  //  - ORIGIN: a run that may carry untrusted text never gets secrets, cleared or not.

  function isDirect(binding: any, ctx: any): boolean {
    if (binding == null) return false;
    if (Array.isArray(binding)) return binding.some((x) => isDirect(x, ctx));
    if (typeof binding === 'object') {
      if (binding.trust === 'untrusted') return true;
      if (binding.trust === 'trusted') return false;
      if (binding.artifact) return b.artifacts?.[binding.artifact]?.trust === 'untrusted';
      if (binding.ref) return isDirect(binding.ref, ctx);
      if (has(binding, 'value') || has(binding, 'lit')) return false;
      return values(binding).some((v) => isDirect(v, ctx));
    }
    if (typeof binding !== 'string' || !binding.startsWith('$')) return false;
    let m = /^\$params\.([a-z0-9_]+)/.exec(binding);
    if (m) return !!ctx.paramTaint[m[1]];
    m = /^\$steps\.([a-z0-9_]+)\.output/.exec(binding);
    if (m) return externalGate(ctx.steps.get(m[1]));
    m = /^\$artifacts\.([a-z0-9_]+)/.exec(binding);
    if (m) return b.artifacts?.[m[1]]?.trust === 'untrusted';
    return false;
  }
  function stepBindings(s: any) {
    return [s.inputs, s.prompt?.vars, ...(s.evaluators ?? []).map((e: any) => e.with)].filter(Boolean);
  }
  const taintMemo = new Map<string, boolean>();
  function analyzeWorkflow(wid: any, entryT: any, paramTaint: any, origin: any = false) {
    const key = `${wid}|${entryT}|${origin}|${JSON.stringify(paramTaint)}`;
    if (taintMemo.has(key)) return taintMemo.get(key);
    taintMemo.set(key, true); // recursion guard (conservative)
    const wf = b.workflows[wid];
    const steps = new Map(); collect(wf.steps, '', steps, true);
    const ctx = { wid, steps, paramTaint, origin: origin || entryT || values(paramTaint).some(Boolean), wfExit: false, nested: null };
    const r = taintList(wf.steps, entryT, ctx);
    const out = !!(r.exit || ctx.wfExit);
    taintMemo.set(key, out);
    return out;
  }
  // Forward data flow over one step list, following transitions (next, on_failure,
  // on_timeout, bound.on_stop, on_exhausted, skipped `when`): the taint entering a step
  // is the OR of every path that reaches it. Returns the taint leaving the list
  // normally (fall-through, $continue, $break) and the jumps to enclosing steps.
  function taintList(list: any, T: any, ctx: any) {
    const inT = new Array(list.length).fill(undefined);
    if (list.length) inT[0] = T;
    let exit: any;
    const outer = new Map();
    const or = (a: any, x: any) => (a === undefined ? x : a || x);
    const send = (target: any, v: any, i: any) => {
      if (target === undefined || target === '$fail') return;
      if (target === '$next') { if (i + 1 < list.length) inT[i + 1] = or(inT[i + 1], v); else exit = or(exit, v); return; }
      if (target === '$end') { ctx.wfExit = ctx.wfExit || v; return; }
      if (target.startsWith('$')) { exit = or(exit, v); return; }
      const j = list.findIndex((x: any) => x.id === target);
      if (j > i) inT[j] = or(inT[j], v);
      else outer.set(target, or(outer.get(target), v));
    };
    const targetsOf = (n: any) => {
      if (n === undefined) return ['$next'];
      if (typeof n === 'string') return [n];
      const t = n.map((x: any) => x.to);
      if (!n.length || n[n.length - 1].when !== undefined) t.push('$next');
      return t;
    };
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      if (inT[i] === undefined) continue; // unreachable from this list's entry
      const t = inT[i];
      if (st.when !== undefined) send('$next', t, i);
      ctx.nested = null;
      const out = taintStep(st, t, ctx);
      const nested = ctx.nested;
      ctx.nested = null;
      for (const x of targetsOf(st.next)) send(x, out, i);
      if (st.on_failure !== undefined) for (const x of targetsOf(st.on_failure)) if (x !== '$next' || typeof st.on_failure === 'string') send(x, out, i);
      if (st.on_exhausted !== undefined) for (const x of targetsOf(st.on_exhausted)) send(x, out, i);
      for (const x of [st.bound?.on_stop, st.poll?.bound?.on_stop, st.poll?.on_timeout?.to, st.gate?.on_timeout?.to]) if (x) send(x, out, i);
      if (nested) for (const [target, v] of nested) send(target, v, i);
      // the engine skips the analysis only when the run is clean: that path carries no taint
      if (st.clears_taint?.if_clean) send(st.clears_taint.if_clean, false, i);
    }
    return { exit: !!exit, outer };
  }
  function taintBody(body: any, T: any, ctx: any) {
    const a = taintList(body, T, ctx);
    const b2 = taintList(body, T || a.exit, ctx); // second round: entry = what a round can leave behind
    const outer = new Map(a.outer);
    for (const [k, v] of b2.outer) outer.set(k, (outer.get(k) ?? false) || v);
    return { exit: a.exit || b2.exit, outer };
  }
  function taintStep(s: any, T: any, ctx: any) {
    const where = `workflows.${ctx.wid}.${s.id}`;
    const direct = stepBindings(s).some((x) => isDirect(x, ctx));
    const evDecl = s.kind === 'evaluate' ? b.evaluators?.[s.use] : null;
    const judge = evDecl?.kind === 'model_judge';
    if (s.kind === 'agent' || s.kind === 'generate' || judge) {
      const base = judge ? (s.policy ?? evDecl.policy ? policyOf(s.policy ?? evDecl.policy) : { tools: 'none' }) : policyOf(s.policy);
      const tp = s.tainted_policy ? policyOf(s.tainted_policy) : null;
      if (s.tainted_policy && !(safeDirect(tp) || isolated(tp)))
        err(where, 'tainted_policy must be tool-less, read-only, or isolated (sandbox: container, network none, no secrets, no MCP)');
      const eff = (T || direct) && tp ? tp : base;
      if (direct && !safeDirect(eff))
        err(where, `untrusted input reaches a step whose effective policy is not tool-less or read-only${s.tainted_policy ? '' : ' (add tainted_policy)'}`);
      else if (T && !safeDirect(eff) && !isolated(eff))
        err(where, 'data derived from untrusted text reaches a tool-ful step that is not isolated (sandbox: container, network none, no secrets, no MCP) — add a security analysis (clears_taint) or tainted_policy');
      if ((ctx.origin || direct || T) && (hasSecrets(base) || hasSecrets(tp)))
        err(where, 'secrets are never given to a step of a run that may carry untrusted text (issue), even after clearance');
      if (s.clears_taint) {
        if (!(s.kind === 'generate' || judge) || !toolLess(base) || (tp && !toolLess(tp)))
          err(`${where}.clears_taint`, 'a security analysis must be a tool-less generate step or model-judge evaluate step (tools none, no MCP) reading the raw text');
        if (direct || T) ctx.origin = true;
        return false;
      }
    } else if (s.clears_taint) err(`${where}.clears_taint`, 'a security analysis must be a tool-less generate step or model-judge evaluate step (tools none, no MCP) reading the raw text');
    // judges attached to a step see the same data as the step: same contamination rules
    for (const e of s.evaluators ?? []) {
      const d = b.evaluators?.[e.use];
      if (d?.kind !== 'model_judge') continue;
      const p = d.policy ? policyOf(d.policy) : { tools: 'none' };
      if ((direct || T) && !safeTainted(p)) err(`${where}.evaluators`, `judge '${e.use}' sees data derived from untrusted text with a tool-ful policy that is not read-only or isolated`);
    }
    if (direct || T) ctx.origin = true;
    if (s.kind === 'gate' && s.gate.clears_taint) {
      if (s.gate.auto_when || (s.gate.channels ?? []).some((c: any) => c !== 'ui'))
        err(`${where}.gate`, 'clears_taint requires a human answer: channels [ui] only and no auto_when');
      return false;
    }
    if (s.kind === 'call' && b.workflows[s.workflow]) {
      const callee = b.workflows[s.workflow].params ?? {};
      const pt: Record<string, boolean> = {};
      for (const [k, p] of entries(callee)) pt[k] = p.trust === 'untrusted' || (p.trust === 'caller' && isDirect(s.inputs?.[k], ctx));
      // the callee's exit taint is the run's taint (a clearance inside it counts)
      // an untrusted value bound to an untrusted/caller param travels as param taint
      // (checkCallTrust refuses it for a trusted param), not as run taint at entry
      return analyzeWorkflow(s.workflow, T, pt, ctx.origin || T || direct);
    }
    if (s.kind === 'loop' || s.kind === 'foreach') {
      const r = taintBody(s.body, T || direct, ctx);
      ctx.nested = r.outer;
      return r.exit;
    }
    return T || direct;
  }

  function checkCallTrust(where: any, s: any, ctx: any) {
    const callee = b.workflows[s.workflow].params ?? {};
    for (const [k, v] of entries(s.inputs ?? {})) {
      if (!has(callee, k)) { err(`${where}.inputs.${k}`, `workflow '${s.workflow}' has no param '${k}'`); continue; }
      if (isDirect(v, { ...ctx, paramTaint: Object.fromEntries(entries(ctx.params).map(([n, p]) => [n, p.trust !== 'trusted' && p.trust !== undefined])) }) && !['untrusted', 'caller'].includes(callee[k].trust))
        err(`${where}.inputs.${k}`, `untrusted value passed to param '${k}' not declared trust: untrusted|caller`);
    }
    for (const [k, p] of entries(callee)) if (p.required && !has(s.inputs ?? {}, k)) err(where, `missing required param '${k}' of '${s.workflow}'`);
  }

  // ── refs ─────────────────────────────────────────────────────────────────────────
  function walkRefs(node: any, where: any, ctx: any) {
    if (node == null) return;
    if (typeof node === 'string') { if (node.startsWith('$') && !SPECIAL.has(node)) checkRef(node, where, ctx); return; }
    if (Array.isArray(node)) { for (const x of node) walkRefs(x, where, ctx); return; }
    if (typeof node !== 'object') return;
    if (has(node, 'lit')) return;
    for (const q of ['some', 'every', 'none']) if (has(node, q)) {
      walkRefs(node[q].in, where, ctx);
      walkRefs(node[q].where, where, { ...ctx, inWhere: true });
      return;
    }
    if (has(node, 'matches')) { walkRefs(node.matches[0], where, ctx); return; }
    for (const [k, v] of entries(node)) if (k !== 'value' && k !== 'description') walkRefs(v, where, ctx);
  }
  function checkRef(r: any, where: any, ctx: any) {
    const parts = r.slice(1).split('.');
    const [root, a, b2, c] = parts;
    switch (root) {
      case 'params':
        if (!ctx.wf) return err(where, `${r}: $params not available here`);
        if (!has(ctx.params, a)) err(where, `${r}: workflow '${ctx.wf}' has no param '${a}'`);
        return;
      case 'config':
        if (!has(b.config, a)) err(where, `${r}: config '${a}' not declared`);
        return;
      case 'artifacts':
        if (!has(b.artifacts, a)) err(where, `${r}: unknown artifact '${a}'`);
        return;
      case 'run':
        if (!RUN_FIELDS.has(a)) err(where, `${r}: unknown run field '${a}' (known: ${[...RUN_FIELDS].join(', ')})`);
        return;
      case 'loop':
        if (!ctx.inLoop) err(where, `${r}: $loop outside a loop`);
        else if (!LOOP_FIELDS.has(a)) err(where, `${r}: unknown loop field '${a}'`);
        return;
      case 'item':
        if (!ctx.inForeach && !ctx.inWhere) err(where, `${r}: $item outside foreach/quantifier`);
        return;
      case 'steps': {
        const st = ctx.steps.get(a);
        if (!st) return err(where, `${r}: unknown step '${a}' in workflow '${ctx.wf}'`);
        if (b2 === 'status') return;
        if (b2 !== 'output') return err(where, `${r}: expected $steps.<id>.output.<name> or .status`);
        if (st.kind === 'gate') {
          const inlineProps = Object.keys(b.schemas?.[st.gate.input_schema]?.inline?.properties ?? {});
          if (!GATE_OUTPUTS.has(c) && !inlineProps.includes(c)) err(where, `${r}: gate output '${c}' unknown`);
        } else if (st.kind === 'call') {
          const out = b.workflows[st.workflow]?.outputs ?? {};
          if (!has(st.outputs ?? {}, c) && !has(out, c)) err(where, `${r}: call output '${c}' not declared`);
        } else if (!has(st.outputs ?? {}, c)) err(where, `${r}: step '${a}' declares no output '${c}'`);
        return;
      }
      default:
        err(where, `${r}: unknown ref root`);
    }
  }

  // taint analysis from every workflow that can start on its own (non-call trigger)
  for (const [wid, wf] of entries(b.workflows ?? {})) {
    const own = (wf.triggers ?? []).some((t: any) => t.on !== 'call') || wid === b.entry;
    if (!own) continue;
    const pt = Object.fromEntries(entries(wf.params ?? {}).map(([k, p]) => [k, p.trust === 'untrusted']));
    analyzeWorkflow(wid, false, pt);
  }

  for (const e of b.evaluators ? entries(b.evaluators) : []) {
    const [name, ev] = e;
    checkHandler(`evaluators.${name}`, ev.handler);
    if (!ev.handler === !ev.impl) err(`evaluators.${name}`, 'an evaluator has exactly one of handler or impl');
    if (ev.impl && !EVALUATOR_IMPLS.has(ev.impl)) err(`evaluators.${name}`, `unknown evaluator impl '${ev.impl}'`);
    if (ev.impl && ev.kind === 'model_judge' && !ev.model) err(`evaluators.${name}`, 'a model_judge evaluator declares its model');
    if (ev.policy !== undefined && typeof ev.policy === 'string' && !has(b.policies, ev.policy)) err(`evaluators.${name}`, `unknown policy '${ev.policy}'`);
    if (ev.model) checkModel(`evaluators.${name}`, ev.model);
    if (ev.schema && !has(b.schemas, ev.schema)) err(`evaluators.${name}`, `unknown schema '${ev.schema}'`);
  }
  for (const [h, d] of entries(handlers)) for (const f of d.writes_run ?? []) if (!RUN_FIELDS.has(f)) err(`handlers.${h}`, `unknown run field '${f}'`);
  for (const h of Object.keys(handlers)) if (!usedHandlers.has(h)) warnings.push(`handler '${h}' declared but unused`);


  return finish();

  function finish(): ValidationResult {
    const uniq = [...new Set(errors)];
    const kinds: Record<string, number> = {};
    let steps = 0;
    const count = (l: any[]) => { for (const s of l ?? []) { steps++; kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; if (s.body) count(s.body); } };
    for (const w of values(b?.workflows)) count(w.steps);
    return { ok: uniq.length === 0, errors: uniq, warnings, stats: { workflows: Object.keys(b?.workflows ?? {}).length, steps, kinds, handlers: Object.keys(b?.handlers ?? {}).length } };
  }
}
