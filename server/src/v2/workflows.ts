// Editable workflows (PLAN-V2 module 6): the bundle the v2 engine runs is the built-in
// docs/v2/pj-gen.workflow.yaml unless an edited version was activated from the Atelier.
// It lives in the data volume (`<dataDir>/v2/workflow/active.yaml`), never in the image.
// Every activated version is also kept in `history/`; runs already started finish on
// the version they started with (the engine keeps every bundle by sha).
import fs from 'node:fs';
import path from 'node:path';
import type { Config } from '../config.js';
import { loadBundle, parseBundle, validateBundle } from '../../../v2/packages/workflow/src/index.ts';
import type { Bundle, Step } from '../../../v2/packages/workflow/src/index.ts';

export const BUNDLE_PATH = path.resolve(import.meta.dirname, '../../../docs/v2/pj-gen.workflow.yaml');
export const BUILDERS_FILE = path.resolve(import.meta.dirname, '../prompts/steps.ts');

/** Workflows the host starts itself: an edited bundle must keep them. */
const REQUIRED_WORKFLOWS = ['build_micro'];

export interface StepSummary {
  id: string;
  kind: Step['kind'];
  description?: string;
  /** model aliases tried in order */
  models?: string[];
  policy?: string;
  handler?: string;
  /** evaluator used by an `evaluate` step */
  use?: string;
  /** workflow called by a `call` step */
  workflow?: string;
  evaluators?: string[];
  conditional?: boolean;
  /** the `when` of the step, in short readable form */
  condition?: string;
  /** loop bound or foreach source, as written */
  repeat?: string;
  /** explicit transitions (`to` targets) */
  next?: string[];
  /** same transitions with the condition of each one, tried in order */
  branches?: { to: string; when?: string }[];
  onFailure?: string;
  children?: StepSummary[];
}

export interface WorkflowSummary {
  id: string;
  description?: string;
  params: string[];
  steps: StepSummary[];
}

export interface BundleSummary {
  id: string;
  version: string;
  entry: string;
  workflows: WorkflowSummary[];
  models: string[];
  policies: string[];
  evaluators: string[];
  handlers: string[];
}

export interface CheckResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  sha256?: string;
  summary?: BundleSummary;
}

export interface HistoryEntry {
  file: string;
  sha256: string;
  at: number;
}

const show = (v: unknown): string => (typeof v === 'string' ? v : JSON.stringify(v));

function targets(n: unknown): string[] {
  if (!n) return [];
  if (typeof n === 'string') return [n];
  if (Array.isArray(n)) return n.map((x) => (typeof x === 'string' ? x : show((x as { to?: unknown }).to))).filter(Boolean);
  return [show((n as { to?: unknown }).to ?? n)];
}

/** `{ eq: [$steps.a.output.verdict, safe] }` → `a.verdict = safe`. */
export function showCondition(c: unknown): string {
  const val = (v: unknown): string => {
    if (typeof v === 'string') return v.replace(/^\$(steps|params|config|run)\./, '').replace('.output', '');
    return Array.isArray(v) ? v.map(val).join(', ') : JSON.stringify(v);
  };
  if (!c || typeof c !== 'object' || Array.isArray(c)) return val(c);
  const parts = Object.entries(c as Record<string, unknown>).map(([op, v]) => {
    const [a, b] = Array.isArray(v) ? v : [v, undefined];
    switch (op) {
      case 'all':
        return (v as unknown[]).map(showCondition).join(' et ');
      case 'any':
        return (v as unknown[]).map(showCondition).join(' ou ');
      case 'not':
        return `pas (${showCondition(v)})`;
      case 'exists':
        return `${val(v)} existe`;
      case 'eq':
        return `${val(a)} = ${val(b)}`;
      case 'ne':
        return `${val(a)} ≠ ${val(b)}`;
      case 'some':
      case 'every':
      case 'none': {
        const q = v as { in: unknown; where: unknown };
        const label = { some: 'au moins un', every: 'tous', none: 'aucun' }[op];
        return `${label} dans ${val(q.in)} : ${showCondition(q.where)}`;
      }
      case 'lt':
      case 'lte':
      case 'gt':
      case 'gte':
        return `${val(a)} ${{ lt: '<', lte: '≤', gt: '>', gte: '≥' }[op]} ${val(b)}`;
      case 'matches': // a list of regular expressions: the file has them, a graph has no room
        return `${val(a)} contient un motif prévu`;
      case 'in':
        return `${val(a)} parmi ${val(b)}`;
      default:
        return b === undefined ? `${op} ${val(v)}` : `${val(a)} ${op} ${val(b)}`;
    }
  });
  return parts.join(' et ');
}

function branches(n: unknown): { to: string; when?: string }[] {
  return (Array.isArray(n) ? n : n ? [n] : []).map((b) => {
    if (typeof b === 'string') return { to: b };
    const { to, when } = b as { to?: unknown; when?: unknown };
    return when === undefined ? { to: show(to) } : { to: show(to), when: showCondition(when) };
  });
}

function summarizeStep(s: Step): StepSummary {
  const out: StepSummary = { id: s.id, kind: s.kind };
  if (s.description) out.description = s.description.trim();
  const prefer = (s.model as { prefer?: string[] } | undefined)?.prefer;
  if (prefer?.length) out.models = prefer;
  if (s.policy !== undefined) out.policy = typeof s.policy === 'string' ? s.policy : 'inline';
  if (s.handler) out.handler = s.handler;
  if (s.use) out.use = s.use;
  if (s.workflow) out.workflow = s.workflow;
  const ev = (s.evaluators ?? []).map((e) => e.use);
  if (ev.length) out.evaluators = ev;
  if (s.when !== undefined) {
    out.conditional = true;
    out.condition = showCondition(s.when);
  }
  if (s.kind === 'loop' && s.max_rounds !== undefined) out.repeat = show(s.max_rounds);
  if (s.kind === 'foreach' && s.foreach) out.repeat = show(s.foreach.items);
  const next = targets(s.next);
  if (next.length) {
    out.next = next;
    out.branches = branches(s.next);
  }
  if (s.on_failure) out.onFailure = targets(s.on_failure).join(', ');
  if (s.body?.length) out.children = s.body.map(summarizeStep);
  return out;
}

export function summarize(b: Bundle): BundleSummary {
  return {
    id: b.id,
    version: b.version,
    entry: b.entry,
    workflows: Object.entries(b.workflows ?? {}).map(([id, w]) => ({
      id,
      description: w.description?.trim(),
      params: Object.keys(w.params ?? {}),
      steps: (w.steps ?? []).map(summarizeStep),
    })),
    models: Object.keys(b.models ?? {}),
    policies: Object.keys(b.policies ?? {}),
    evaluators: Object.keys(b.evaluators ?? {}),
    handlers: Object.keys(b.handlers ?? {}),
  };
}

export class WorkflowStore {
  private readonly dir: string;

  /** `handlers`: pjgen.* handlers the host registers; an edited bundle may not name others. */
  constructor(config: Config, private readonly handlers: string[]) {
    this.dir = path.join(config.dataDir, 'v2', 'workflow');
  }

  private get activePath(): string {
    return path.join(this.dir, 'active.yaml');
  }

  origin(): 'builtin' | 'custom' {
    return fs.existsSync(this.activePath) ? 'custom' : 'builtin';
  }

  /** The bundle the engine runs now. A custom file that no longer validates falls back to the built-in one. */
  current(): { text: string; origin: 'builtin' | 'custom'; bundle: Bundle; sha256: string; fallback?: string } {
    if (this.origin() === 'custom') {
      const text = fs.readFileSync(this.activePath, 'utf8');
      const r = this.check(text);
      if (r.ok) {
        const { bundle, sha256 } = parseBundle(text);
        return { text, origin: 'custom', bundle, sha256 };
      }
      const builtin = loadBundle(BUNDLE_PATH);
      return { text: fs.readFileSync(BUNDLE_PATH, 'utf8'), origin: 'builtin', bundle: builtin.bundle, sha256: builtin.sha256, fallback: r.errors.slice(0, 3).join(' ; ') };
    }
    const { bundle, sha256 } = loadBundle(BUNDLE_PATH);
    return { text: fs.readFileSync(BUNDLE_PATH, 'utf8'), origin: 'builtin', bundle, sha256 };
  }

  builtinText(): string {
    return fs.readFileSync(BUNDLE_PATH, 'utf8');
  }

  /** Validation of an edited bundle: format, semantics (taint, policies…), and what this host can run. */
  check(text: string): CheckResult {
    let parsed: { bundle: Bundle; sha256: string };
    try {
      parsed = parseBundle(text);
    } catch (e) {
      return { ok: false, errors: [(e as Error).message], warnings: [] };
    }
    const { bundle, sha256 } = parsed;
    // relative schema files resolve as if the edited file sat where the built-in one does
    const r = validateBundle(bundle, { bundlePath: BUNDLE_PATH, buildersFile: BUILDERS_FILE });
    const errors = [...r.errors];
    if (r.ok || bundle.workflows) {
      for (const w of REQUIRED_WORKFLOWS) if (!bundle.workflows?.[w]) errors.push(`workflows.${w} : utilisé par pj-gen, ne peut pas être supprimé`);
      for (const h of Object.keys(bundle.handlers ?? {})) {
        if (!this.handlers.includes(h)) errors.push(`handlers.${h} : aucun code de pj-gen ne porte ce nom (un handler est du code, il ne se crée pas dans le YAML)`);
      }
    }
    let summary: BundleSummary | undefined;
    try {
      summary = summarize(bundle);
    } catch {
      summary = undefined;
    }
    return { ok: errors.length === 0, errors, warnings: r.warnings, sha256, summary };
  }

  activate(text: string): CheckResult {
    const r = this.check(text);
    if (!r.ok) return r;
    fs.mkdirSync(path.join(this.dir, 'history'), { recursive: true });
    fs.writeFileSync(path.join(this.dir, 'history', `${Date.now()}-${r.sha256!.slice(0, 12)}.yaml`), text);
    const tmp = `${this.activePath}.tmp`;
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, this.activePath);
    return r;
  }

  reset(): void {
    fs.rmSync(this.activePath, { force: true });
  }

  history(limit = 20): HistoryEntry[] {
    const dir = path.join(this.dir, 'history');
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => /^\d+-[0-9a-f]{12}\.yaml$/.test(f))
      .sort()
      .reverse()
      .slice(0, limit)
      .map((file) => {
        const [at, sha] = file.replace(/\.yaml$/, '').split('-');
        return { file, sha256: sha, at: Number(at) };
      });
  }

  historyText(file: string): string | null {
    if (!/^\d+-[0-9a-f]{12}\.yaml$/.test(file)) return null;
    const p = path.join(this.dir, 'history', file);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  }
}
