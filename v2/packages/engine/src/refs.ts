// References ($params, $steps, $run, …), bindings, structured conditions, durations.
// Pure functions: every value the interpreter reads goes through here, with its taint.
import type { Binding, Cond } from '@pjgen/workflow';

export interface StepVar { status: string; output: any; taintedOut?: boolean }
export interface LoopVars { round: number; max_rounds: number; first: boolean; last: boolean; retrying: boolean }

export interface Scope {
  params: Record<string, unknown>;
  paramTaint: Record<string, boolean>;
  vars: Map<string, StepVar>;
  config: Record<string, unknown>;
  loop?: LoopVars;
  item?: unknown;
  hasItem?: boolean;
  run: (field: string) => unknown;
  artifact: (name: string) => string | undefined;
}

export interface Resolved { value: unknown; tainted: boolean }

export function getPath(v: unknown, path: string[]): unknown {
  let cur: any = v;
  for (const p of path) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

export function isRef(v: unknown): v is string {
  return typeof v === 'string' && v.startsWith('$') && /^\$[a-z_]+/.test(v);
}

/** Resolve "$root.a.b" to a value (undefined when absent) and whether it is directly untrusted. */
export function resolveRef(ref: string, s: Scope): Resolved {
  const [root, ...rest] = ref.slice(1).split('.');
  switch (root) {
    case 'params': {
      const [name, ...path] = rest;
      const value = getPath(s.params[name], path);
      return { value, tainted: value !== undefined && !!s.paramTaint[name] };
    }
    case 'steps': {
      const [id, field, ...path] = rest;
      const v = s.vars.get(id);
      if (!v) return { value: undefined, tainted: false };
      if (field === 'status') return { value: v.status, tainted: false };
      const value = getPath(v.output, path);
      return { value, tainted: value !== undefined && !!v.taintedOut };
    }
    case 'config': return { value: getPath(s.config, rest), tainted: false };
    case 'loop': return { value: s.loop ? getPath(s.loop, rest) : undefined, tainted: false };
    case 'item': return { value: getPath(s.item, rest), tainted: false };
    case 'run': {
      const [field, ...path] = rest;
      return { value: getPath(s.run(field), path), tainted: false };
    }
    case 'artifacts': {
      const [name] = rest;
      return { value: s.artifact(name), tainted: false };
    }
    default: throw new Error(`unknown reference root in ${ref}`);
  }
}

/** Resolve an input/prompt binding (string ref, literal, or {ref|artifact|value, …}). */
export function resolveBinding(b: Binding | unknown, s: Scope): Resolved {
  if (isRef(b)) return resolveRef(b, s);
  if (b && typeof b === 'object' && !Array.isArray(b)) {
    const o = b as any;
    let r: Resolved;
    if ('ref' in o) r = resolveRef(o.ref, s);
    else if ('artifact' in o) r = { value: s.artifact(o.artifact), tainted: false };
    else if ('value' in o) r = { value: o.value, tainted: false };
    else return { value: b, tainted: false };
    let value = r.value;
    if (Array.isArray(value) && typeof o.last === 'number') value = value.slice(-o.last);
    if (typeof o.max_chars === 'number') {
      const txt = typeof value === 'string' ? value : value === undefined ? undefined : JSON.stringify(value);
      if (txt !== undefined && txt.length > o.max_chars) value = txt.slice(0, o.max_chars);
    }
    const tainted = value !== undefined && (r.tainted || o.trust === 'untrusted');
    return { value, tainted };
  }
  return { value: b, tainted: false };
}

export function resolveBindings(m: Record<string, unknown> | undefined, s: Scope): { values: Record<string, unknown>; tainted: string[] } {
  const values: Record<string, unknown> = {};
  const tainted: string[] = [];
  for (const [k, b] of Object.entries(m ?? {})) {
    const r = resolveBinding(b, s);
    values[k] = r.value;
    if (r.tainted) tainted.push(k);
  }
  return { values, tainted };
}

function val(v: unknown, s: Scope): unknown {
  if (isRef(v)) return resolveRef(v, s).value;
  return v;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object), kb = Object.keys(b as object);
  return ka.length === kb.length && ka.every((k) => deepEqual((a as any)[k], (b as any)[k]));
}

function cmp(op: string, a: unknown, b: unknown): boolean {
  if (typeof a !== 'number' || typeof b !== 'number') {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
  }
  const x = a as any, y = b as any;
  return op === 'lt' ? x < y : op === 'lte' ? x <= y : op === 'gt' ? x > y : x >= y;
}

/** Structured conditions (WORKFLOW-FORMAT.md § Conditions). No code execution. */
export function evalCond(c: Cond | undefined, s: Scope): boolean {
  if (c === undefined) return true;
  if (typeof c === 'boolean') return c;
  const [op, arg] = Object.entries(c as object)[0] as [string, any];
  switch (op) {
    case 'all': return (arg as Cond[]).every((x) => evalCond(x, s));
    case 'any': return (arg as Cond[]).some((x) => evalCond(x, s));
    case 'not': return !evalCond(arg, s);
    case 'exists': { const v = val(arg, s); return v !== undefined && v !== null; }
    case 'eq': return deepEqual(val(arg[0], s), val(arg[1], s));
    case 'ne': return !deepEqual(val(arg[0], s), val(arg[1], s));
    case 'lt': case 'lte': case 'gt': case 'gte': return cmp(op, val(arg[0], s), val(arg[1], s));
    case 'in': {
      const x = val(arg[0], s);
      const list = Array.isArray(arg[1]) ? arg[1].map((e: unknown) => val(e, s)) : val(arg[1], s);
      return Array.isArray(list) && list.some((e) => deepEqual(e, x));
    }
    case 'matches': {
      const x = val(arg[0], s);
      if (typeof x !== 'string') return false;
      return (arg[1] as string[]).some((p) => new RegExp(p, 'iu').test(x));
    }
    case 'some': case 'every': case 'none': {
      const list = val(arg.in, s);
      const test = (e: unknown) => evalCond(arg.where, { ...s, item: e, hasItem: true });
      if (!Array.isArray(list)) return op === 'none';
      return op === 'some' ? list.some(test) : op === 'every' ? list.every(test) : !list.some(test);
    }
    default: throw new Error(`unknown condition operator ${op}`);
  }
}

const UNITS: Record<string, number> = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
export function parseDuration(d: unknown): number | undefined {
  if (typeof d === 'number') return d;
  if (typeof d !== 'string') return undefined;
  const m = /^(\d+(?:\.\d+)?)(ms|s|m|h|d)$/.exec(d.trim());
  if (!m) throw new Error(`bad duration ${d}`);
  return Number(m[1]) * UNITS[m[2]];
}

/** "chore: track {task_key} done" with vars */
export function interpolate(tpl: string, vars: Record<string, unknown>): string {
  return tpl.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
}
