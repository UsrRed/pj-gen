// Validates a pjgen.workflow/v0 bundle: JSON Schema (structure) + semantic checks
// (cross references, forward-only transitions, scoped refs, trust, idempotency…).
// Usage: node validate.mjs <bundle.yaml> [--builders <prompts.ts>]
// Deps: yaml@2, ajv@8 (resolved from NODE_PATH; see validate.sh).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(join(process.env.DEPS_DIR ?? process.cwd(), 'noop.js'));
const YAML = require('yaml');
const Ajv2020 = require('ajv/dist/2020').default;

const args = process.argv.slice(2);
const bundlePath = resolve(args[0] ?? '');
const buildersIdx = args.indexOf('--builders');
const buildersFile = buildersIdx >= 0 ? resolve(args[buildersIdx + 1]) : null;
const here = dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(readFileSync(join(here, 'workflow.schema.json'), 'utf8'));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

// ── 1. Parse (anchors/aliases allowed, no custom tags) ───────────────────────────
const text = readFileSync(bundlePath, 'utf8');
const doc = YAML.parseDocument(text, { uniqueKeys: true, maxAliasCount: 100 });
if (doc.errors.length) {
  for (const e of doc.errors) console.error(`YAML: ${e.message}`);
  process.exit(2);
}
const b = doc.toJS({ maxAliasCount: 100 });

// ── 2. Structure ─────────────────────────────────────────────────────────────────
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);
if (!validate(b)) {
  // oneOf noise: keep the deepest messages only
  const seen = new Set();
  for (const e of validate.errors) {
    const k = `${e.instancePath} ${e.message}`;
    if (!seen.has(k)) { seen.add(k); err(`schema ${e.instancePath || '/'}`, `${e.message} ${e.params ? JSON.stringify(e.params) : ''}`); }
  }
  report();
}

// ── 3. Semantics ─────────────────────────────────────────────────────────────────
const SPECIAL = new Set(['$end', '$fail', '$park', '$next', '$continue', '$break']);
const RUN_FIELDS = new Set(['id', 'tasks', 'stack', 'messages', 'access_inventory', 'history', 'head_sha',
  'project', 'open_micro_requests', 'tasks_summary', 'terminal_step']);
const LOOP_FIELDS = new Set(['round', 'max_rounds', 'first', 'last', 'retrying']);
const GATE_OUTPUTS = new Set(['action', 'text', 'actor', 'at']);
// Builtins provided by the engine (WORKFLOW-FORMAT.md § Builtins).
export const CORE_BUILTINS = new Set(['core.write_artifact', 'core.git.commit', 'core.git.new_commit',
  'core.git.no_history_rewrite', 'core.git.push', 'core.git.save_branch', 'core.git.fast_forward_push',
  'core.git.remote_has_commit', 'core.github.comment', 'core.github.close', 'core.github.ci_state',
  'core.github.issue_context', 'core.check.min_length', 'core.check.nonempty', 'core.verify_stack']);

const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
const handlers = b.handlers ?? {};
const usedHandlers = new Set();
let builderExports = null;
if (buildersFile) {
  const src = readFileSync(buildersFile, 'utf8');
  builderExports = new Set([...src.matchAll(/export\s+(?:function|const)\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]));
}

if (!has(b.workflows, b.entry)) err('entry', `unknown workflow '${b.entry}'`);

// schemas: file + pointer must exist
for (const [name, s] of Object.entries(b.schemas ?? {})) {
  if (s.file) {
    const f = resolve(dirname(bundlePath), s.file);
    if (!existsSync(f)) { err(`schemas.${name}`, `file not found ${s.file}`); continue; }
    if (s.pointer && !new RegExp(`export\\s+const\\s+${s.pointer}\\b`).test(readFileSync(f, 'utf8')))
      err(`schemas.${name}`, `pointer ${s.pointer} not exported by ${s.file}`);
  }
}
// policies
for (const [name, p] of Object.entries(b.policies ?? {})) checkPolicy(`policies.${name}`, p);
function checkPolicy(where, p) {
  if (typeof p === 'string') { if (!has(b.policies, p)) err(where, `unknown policy '${p}'`); return; }
  if (p.permissions === 'bypass' && p.sandbox !== 'container')
    err(where, 'permissions: bypass is only allowed with sandbox: container');
  for (const m of p.mcp ?? []) if (m.when) walkRefs(m.when, `${where}.mcp`, { wf: null, params: {}, steps: new Map() });
}
function policyOf(p) { return typeof p === 'string' ? b.policies?.[p] : p; }
function checkModel(where, m) {
  const refs = typeof m === 'string' ? [m] : [...(m.prefer ?? []), ...(m.fallback ?? [])];
  for (const r of refs) if (r.startsWith('@') && !has(b.models, r)) err(where, `unknown model alias '${r}'`);
}
function checkHandler(where, h) {
  if (!h) return;
  if (h.startsWith('core.')) { if (!CORE_BUILTINS.has(h)) err(where, `unknown builtin '${h}'`); return; }
  usedHandlers.add(h);
  if (!has(handlers, h)) err(where, `handler '${h}' not declared in handlers`);
}
function checkBuilder(where, h) {
  if (!h) return;
  const m = /^pjgen\.prompts\.([A-Za-z0-9_]+)$/.exec(h);
  if (m && builderExports) { if (!builderExports.has(m[1])) err(where, `prompt builder ${m[1]} not exported by ${buildersFile}`); }
  else if (!m) checkHandler(where, h);
}

for (const [wid, wf] of Object.entries(b.workflows ?? {})) {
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
function collect(list, where, map, silent = false) {
  for (const s of list ?? []) {
    if (map.has(s.id) && !silent) err(`${where}.${s.id}`, 'duplicate step id in workflow');
    map.set(s.id, s);
    if (s.body) collect(s.body, `${where}.${s.id}`, map, silent);
  }
}

// later: ids reachable forward from position i of this list, plus forward ids of ancestors
function checkList(list, where, ctx, ancestorsForward) {
  list.forEach((s, i) => {
    const forward = new Set([...list.slice(i + 1).map((x) => x.id), ...ancestorsForward]);
    checkStep(s, `${where}.${s.id}`, ctx, forward);
  });
}

function checkTarget(where, t, ctx, forward) {
  if (SPECIAL.has(t)) {
    if ((t === '$continue' || t === '$break') && !ctx.inLoop) err(where, `${t} outside a loop body`);
    return;
  }
  if (!forward.has(t)) err(where, `target '${t}' is not a later step (transitions are forward-only; use a loop)`);
}
function checkNext(where, n, ctx, forward) {
  if (n == null) return;
  if (typeof n === 'string') return checkTarget(where, n, ctx, forward);
  for (const br of n) { checkTarget(where, br.to, ctx, forward); if (br.when) walkRefs(br.when, where, ctx); }
}

function checkStep(s, where, ctx, forward) {
  if (s.model) checkModel(where, s.model);
  if (s.policy) checkPolicy(`${where}.policy`, s.policy);
  checkHandler(where, s.handler);
  if (s.prompt?.builder) checkBuilder(`${where}.prompt`, s.prompt.builder);
  for (const k of ['schema']) void k;
  for (const [o, d] of Object.entries(s.outputs ?? {})) {
    if (d.schema && !has(b.schemas, d.schema)) err(`${where}.outputs.${o}`, `unknown schema '${d.schema}'`);
    if (d.artifact && !has(b.artifacts, d.artifact)) err(`${where}.outputs.${o}`, `unknown artifact '${d.artifact}'`);
    for (const a of Object.keys(d.write ?? {})) if (!has(b.artifacts, a)) err(`${where}.outputs.${o}.write`, `unknown artifact '${a}'`);
    for (const f of Object.keys(d.publish ?? {})) if (!RUN_FIELDS.has(f)) err(`${where}.outputs.${o}.publish`, `unknown run field '${f}'`);
    if ((d.write || d.artifact) && s.effects !== 'workspace') err(`${where}.outputs.${o}`, 'writing an artifact requires effects: workspace');
  }
  if (s.kind === 'generate' && !Object.values(s.outputs ?? {}).some((d) => d.schema))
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
  checkNext(`${where}.next`, s.next, ctx, forward);
  checkNext(`${where}.on_failure`, s.on_failure, ctx, forward);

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
//    usually via `tainted_policy`. A HUMAN answer on a `clears_taint` gate resets it.
function toolLess(p) { return !!p && p.tools === 'none' && !(p.mcp?.length); }
function readOnly(p) { return !!p && p.tools === 'read_only' && !(p.mcp?.length) && p.network?.mode === 'none'; }
function isolated(p) { return !!p && p.sandbox === 'container' && p.network?.mode === 'none' && !(p.secrets?.env?.length) && !(p.mcp?.length); }
function safeDirect(p) { return toolLess(p) || readOnly(p); }
function externalGate(st) { return st?.kind === 'gate' && (st.gate.channels ?? []).some((c) => c !== 'ui'); }

function isDirect(binding, ctx) {
  if (binding == null) return false;
  if (Array.isArray(binding)) return binding.some((x) => isDirect(x, ctx));
  if (typeof binding === 'object') {
    if (binding.trust === 'untrusted') return true;
    if (binding.trust === 'trusted') return false;
    if (binding.artifact) return b.artifacts?.[binding.artifact]?.trust === 'untrusted';
    if (binding.ref) return isDirect(binding.ref, ctx);
    if (has(binding, 'value') || has(binding, 'lit')) return false;
    return Object.values(binding).some((v) => isDirect(v, ctx));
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
function stepBindings(s) {
  return [s.inputs, s.prompt?.vars, ...(s.evaluators ?? []).map((e) => e.with)].filter(Boolean);
}
var taintMemo = new Map();
function analyzeWorkflow(wid, entryT, paramTaint) {
  const key = `${wid}|${entryT}|${JSON.stringify(paramTaint)}`;
  if (taintMemo.has(key)) return taintMemo.get(key);
  taintMemo.set(key, true); // recursion guard (conservative)
  const wf = b.workflows[wid];
  const steps = new Map(); collect(wf.steps, '', steps, true);
  const out = taintList(wf.steps, entryT, { wid, steps, paramTaint });
  taintMemo.set(key, out);
  return out;
}
function taintList(list, T, ctx) { for (const s of list) T = taintStep(s, T, ctx); return T; }
function taintStep(s, T, ctx) {
  const where = `workflows.${ctx.wid}.${s.id}`;
  const direct = stepBindings(s).some((x) => isDirect(x, ctx));
  if (s.kind === 'agent' || s.kind === 'generate') {
    const base = policyOf(s.policy);
    const tp = s.tainted_policy ? policyOf(s.tainted_policy) : null;
    if (s.tainted_policy && !(safeDirect(tp) || isolated(tp)))
      err(where, 'tainted_policy must be tool-less, read-only, or isolated (sandbox: container, network none, no secrets, no MCP)');
    const eff = (T || direct) && tp ? tp : base;
    if (direct && !safeDirect(eff))
      err(where, `untrusted input reaches a step whose effective policy is not tool-less or read-only${s.tainted_policy ? '' : ' (add tainted_policy)'}`);
    else if (T && !safeDirect(eff) && !isolated(eff))
      err(where, 'data derived from untrusted text reaches a tool-ful step that is not isolated (sandbox: container, network none, no secrets, no MCP) — add tainted_policy');
  }
  if (s.kind === 'gate' && s.gate.clears_taint) {
    if (s.gate.auto_when || (s.gate.channels ?? []).some((c) => c !== 'ui'))
      err(`${where}.gate`, 'clears_taint requires a human answer: channels [ui] only and no auto_when');
    return false;
  }
  if (s.kind === 'call' && b.workflows[s.workflow]) {
    const callee = b.workflows[s.workflow].params ?? {};
    const pt = {};
    for (const [k, p] of Object.entries(callee)) pt[k] = p.trust === 'untrusted' || (p.trust === 'caller' && isDirect(s.inputs?.[k], ctx));
    T = analyzeWorkflow(s.workflow, T || direct, pt) || T;
  }
  if (s.kind === 'loop' || s.kind === 'foreach') { T = taintList(s.body, T || direct, ctx); T = taintList(s.body, T, ctx); }
  return T || direct;
}

function checkCallTrust(where, s, ctx) {
  const callee = b.workflows[s.workflow].params ?? {};
  for (const [k, v] of Object.entries(s.inputs ?? {})) {
    if (!has(callee, k)) { err(`${where}.inputs.${k}`, `workflow '${s.workflow}' has no param '${k}'`); continue; }
    if (isDirect(v, { ...ctx, paramTaint: Object.fromEntries(Object.entries(ctx.params).map(([n, p]) => [n, p.trust !== 'trusted' && p.trust !== undefined])) }) && !['untrusted', 'caller'].includes(callee[k].trust))
      err(`${where}.inputs.${k}`, `untrusted value passed to param '${k}' not declared trust: untrusted|caller`);
  }
  for (const [k, p] of Object.entries(callee)) if (p.required && !has(s.inputs ?? {}, k)) err(where, `missing required param '${k}' of '${s.workflow}'`);
}

// ── refs ─────────────────────────────────────────────────────────────────────────
function walkRefs(node, where, ctx) {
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
  for (const [k, v] of Object.entries(node)) if (k !== 'value' && k !== 'description') walkRefs(v, where, ctx);
}
function checkRef(r, where, ctx) {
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
for (const [wid, wf] of Object.entries(b.workflows ?? {})) {
  const own = (wf.triggers ?? []).some((t) => t.on !== 'call') || wid === b.entry;
  if (!own) continue;
  const pt = Object.fromEntries(Object.entries(wf.params ?? {}).map(([k, p]) => [k, p.trust === 'untrusted']));
  analyzeWorkflow(wid, false, pt);
}

for (const e of b.evaluators ? Object.entries(b.evaluators) : []) {
  const [name, ev] = e;
  checkHandler(`evaluators.${name}`, ev.handler);
  if (ev.model) checkModel(`evaluators.${name}`, ev.model);
  if (ev.schema && !has(b.schemas, ev.schema)) err(`evaluators.${name}`, `unknown schema '${ev.schema}'`);
}
for (const [h, d] of Object.entries(handlers)) for (const f of d.writes_run ?? []) if (!RUN_FIELDS.has(f)) err(`handlers.${h}`, `unknown run field '${f}'`);
for (const h of Object.keys(handlers)) if (!usedHandlers.has(h)) warnings.push(`handler '${h}' declared but unused`);

report();

function report() {
  for (const w of warnings) console.log(`warn  ${w}`);
  const uniq = [...new Set(errors)];
  errors.length = 0; errors.push(...uniq);
  for (const e of errors) console.log(`ERROR ${e}`);
  if (errors.length) { console.log(`\n${errors.length} error(s)`); process.exit(1); }
  const wfs = Object.values(b.workflows);
  let steps = 0; const kinds = {};
  const count = (l) => { for (const s of l) { steps++; kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; if (s.body) count(s.body); } };
  wfs.forEach((w) => count(w.steps));
  console.log(`OK ${b.id}@${b.version}: ${wfs.length} workflows, ${steps} steps ${JSON.stringify(kinds)}, ` +
    `${Object.keys(handlers).length} handlers, ${warnings.length} warning(s)`);
  process.exit(0);
}
