// Workflow summary → positioned graph (no React here). Transitions only go forward, so each
// list of steps is one left-to-right row; steps that branches jump over drop to lower lanes,
// one per jump, so that wires pass above them.
// Loops and foreach are frames holding their own row.
import type { StepRow, StepSummary, WorkflowSummary } from '../api/atelier.js';
import { A } from '../i18n/fr.js';

export const NODE_W = 250;
export const HEAD_H = 64;
export const PORT_H = 26;
/** Every wire enters (and, for a single output, leaves) at the middle of the header. */
export const HEAD_MID = HEAD_H / 2;
const GAP_X = 70;
const GAP_Y = 44;
const PAD_X = 56;
const PAD_Y = 24;
const START_W = 110;
const MAX_LANE = 8;

export interface Port {
  id: string;
  label: string;
  failure: boolean;
  /** Text of an output that is not wired to a step (end, loop exit, ignored failure…). */
  stub?: string;
}
export interface GraphNode {
  /** Step path, the engine's step key without its `[item]` and `#round` parts. */
  id: string;
  parent?: string;
  type: 'start' | 'step' | 'frame';
  x: number;
  y: number;
  width: number;
  height: number;
  step?: StepSummary;
  ports: Port[];
}
export interface GraphEdge {
  id: string;
  source: string;
  sourceHandle: string;
  target: string;
  targetHandle: string;
  failure: boolean;
}
export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/** `spec_security.verdict.decision = safe` → `decision = safe` (ports are narrow). */
const short = (when: string) => when.replace(/[\w-]+(?:\.[\w-]+)*\.([\w-]+)/g, '$1');

const isFrame = (s: StepSummary) => (s.children?.length ?? 0) > 0;

interface Out {
  target: string;
  label: string;
  failure: boolean;
}

/** Where a step can go, in the order the engine tries it. No match falls through to the next step. */
function outputs(s: StepSummary): Out[] {
  const list: { to: string; when?: string }[] = [...(s.branches ?? s.next?.map((to) => ({ to })) ?? [])];
  if (!list.length || list[list.length - 1].when) list.push({ to: '$next' });
  const outs: Out[] = list.map((b) => ({ target: b.to, label: b.when ? short(b.when) : list.length > 1 ? A.graph.otherwise : '', failure: false }));
  if (s.onFailure && outs.length === 1) {
    if (s.onFailure === outs[0].target) return [{ ...outs[0], label: A.graph.always }];
    outs[0].label = A.graph.onSuccess;
  }
  for (const target of s.onFailure?.split(', ') ?? []) outs.push({ target, label: A.graph.onFailure, failure: true });
  return outs;
}

const STUBS: Record<string, string> = {
  $end: A.graph.end,
  $fail: A.graph.fail,
  $continue: A.graph.nextRound,
  $break: A.graph.leaveLoop,
};

interface Scope {
  prefix: string;
  parent?: string;
  /** Steps of the enclosing lists: a branch may leave its loop towards one of them. */
  outer: Map<string, string>;
}

function layoutList(steps: StepSummary[], scope: Scope, x0: number, y0: number, g: Graph): { width: number; height: number } {
  const ids = new Map(scope.outer);
  steps.forEach((s) => ids.set(s.id, `${scope.prefix}/${s.id}`));
  const index = new Map(steps.map((s, i) => [s.id, i]));

  // lane = number of steps reached by jumping over this one
  const over = steps.map(() => new Set<number>());
  steps.forEach((s, i) => {
    for (const o of outputs(s)) {
      const j = index.get(o.target);
      if (!o.failure && j !== undefined) for (let k = i + 1; k < j; k++) over[k].add(j);
    }
  });
  // a step only reached when another one fails leaves the main row too
  const reached = new Set(steps.flatMap((s, i) => outputs(s).flatMap((o) => (o.failure ? [] : [o.target === '$next' ? i + 1 : index.get(o.target)]))));
  const lanes = over.map((o, i) => Math.min(Math.max(o.size, i > 0 && !reached.has(i) ? 1 : 0), MAX_LANE));

  const placed = steps.map((s, i) => {
    const id = ids.get(s.id)!;
    const outs = outputs(s);
    const ports: Port[] = outs.map((o, n) => {
      const last = i === steps.length - 1;
      const wired = o.target === '$next' ? !o.failure && !(last && !scope.parent) : ids.has(o.target);
      const stub = wired ? undefined : o.target === '$next' ? (o.failure ? A.graph.ignored : A.graph.end) : (STUBS[o.target] ?? o.target);
      return { id: `out${n}`, label: o.label, failure: o.failure, stub };
    });
    const node: GraphNode = { id, parent: scope.parent, type: isFrame(s) ? 'frame' : 'step', x: 0, y: 0, width: NODE_W, height: 0, step: s, ports };
    // the frame goes before its children: React Flow wants parents first
    g.nodes.push(node);
    let inner = 0;
    if (isFrame(s)) {
      const box = layoutList(s.children!, { prefix: id, parent: id, outer: ids }, PAD_X, HEAD_H + PAD_Y, g);
      node.width = Math.max(NODE_W, box.width + PAD_X * 2);
      inner = box.height + PAD_Y * 2;
      const first = `${id}/${s.children![0].id}`;
      g.edges.push({ id: `${id}:in`, source: id, sourceHandle: 'enter', target: first, targetHandle: 'in', failure: false });
    }
    node.height = HEAD_H + inner + (portsInRows(ports) ? ports.length * PORT_H + 8 : 0);

    outs.forEach((o, n) => {
      if (ports[n].stub !== undefined) return;
      const nextStep = steps[i + 1];
      const [target, targetHandle] = o.target !== '$next' ? [ids.get(o.target)!, 'in'] : nextStep ? [ids.get(nextStep.id)!, 'in'] : [scope.parent!, 'leave'];
      g.edges.push({ id: `${id}:out${n}`, source: id, sourceHandle: `out${n}`, target, targetHandle, failure: o.failure });
    });
    return node;
  });

  const laneY = [0];
  for (let l = 0; l < MAX_LANE; l++) {
    const tallest = Math.max(0, ...placed.filter((_, i) => lanes[i] === l).map((n) => n.height));
    laneY.push(laneY[l] + (tallest ? tallest + GAP_Y : 0));
  }
  let x = x0;
  let height = 0;
  placed.forEach((n, i) => {
    n.x = x;
    n.y = y0 + laneY[lanes[i]];
    x += n.width + GAP_X;
    height = Math.max(height, n.y + n.height - y0);
  });
  return { width: Math.max(0, x - GAP_X - x0), height };
}

/** One plain output sits on the header; anything else gets a labelled row per output. */
export function portsInRows(ports: Port[]): boolean {
  return ports.length > 1 || ports.some((p) => p.label !== '' || (p.stub !== undefined && p.stub !== A.graph.end));
}

export function buildGraph(wf: WorkflowSummary, prefix = wf.id): Graph {
  const g: Graph = { nodes: [], edges: [] };
  const start = `${prefix}/$start`;
  g.nodes.push({ id: start, type: 'start', x: 0, y: 0, width: START_W, height: HEAD_H, ports: [] });
  layoutList(wf.steps, { prefix, outer: new Map() }, START_W + GAP_X, 0, g);
  if (wf.steps.length) g.edges.push({ id: `${start}:out`, source: start, sourceHandle: 'out0', target: `${prefix}/${wf.steps[0].id}`, targetHandle: 'in', failure: false });
  return g;
}

export interface NodeRun {
  status: string;
  count: number;
  attempt: number;
  error?: string;
}

const nodeId = (key: string) => key.replace(/\[[^\]]*\]|#\d+/g, '');
const isLive = (s: string) => s === 'running' || s === 'parked';

/**
 * Engine rows grouped by node: a step inside a loop ran several times, the live or latest one
 * counts. The engine keeps no row for a frame nor for a gate still open: the frame follows the
 * steps inside it, the gate (`openGates`, their step keys) waits.
 */
export function runByNode(steps: StepRow[], openGates: string[] = []): Map<string, NodeRun> {
  const out = new Map<string, NodeRun & { at: number }>();
  for (const s of steps) {
    const id = nodeId(s.key);
    const cur = out.get(id);
    const count = (cur?.count ?? 0) + 1;
    if (!cur || (isLive(s.status) && !isLive(cur.status)) || (isLive(s.status) === isLive(cur.status) && s.started_at >= cur.at)) {
      out.set(id, { status: s.status, count, attempt: s.attempt, error: s.status === 'succeeded' ? undefined : s.failure?.message, at: s.started_at });
    } else cur.count = count;
  }
  for (const key of openGates) out.set(nodeId(key), { status: 'parked', count: 1, attempt: 1, at: Infinity });

  const recorded = new Set(out.keys());
  for (const [id, r] of [...out]) {
    for (let up = id.lastIndexOf('/'); up > 0; up = id.lastIndexOf('/', up - 1)) {
      const frame = id.slice(0, up);
      if (recorded.has(frame)) continue;
      const cur = out.get(frame);
      const status = r.status === 'skipped' ? 'succeeded' : r.status;
      if (!cur || (isLive(status) && !isLive(cur.status)) || (isLive(status) === isLive(cur.status) && r.at >= cur.at)) out.set(frame, { status, count: 1, attempt: 1, at: r.at });
    }
  }
  return out;
}

/** Offset of the `id: <step>` line of a step inside `<workflow>:`, to open the YAML editor on it. -1 when absent. */
export function findStepInYaml(source: string, wfId: string, stepId: string): number {
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const search = (re: RegExp, from: number) => {
    const i = source.slice(from).search(re);
    return i < 0 ? -1 : from + i;
  };
  const step = new RegExp(`^ *(?:- )?(?:&\\w+ )?\\{? *id: ${esc(stepId)}(?![\\w-])`, 'm');
  const all = search(/^workflows:/m, 0);
  const wf = all < 0 ? -1 : search(new RegExp(`^  ${esc(wfId)}:`, 'm'), all);
  if (wf >= 0) {
    const end = search(/^  [\w-]+:/m, source.indexOf('\n', wf) + 1);
    const at = search(step, wf);
    if (at >= 0 && (end < 0 || at < end)) return at;
  }
  // a step shared through a YAML anchor is written in another workflow
  return search(step, Math.max(0, all));
}

/** Workflows pj-gen really runs on the engine; the others only describe what its own code does. */
export function executedWorkflows(workflows: WorkflowSummary[], pipelines: string[]): Set<string> {
  const byId = new Map(workflows.map((w) => [w.id, w]));
  const seen = new Set<string>();
  const visit = (id: string) => {
    const wf = byId.get(id);
    if (!wf || seen.has(id)) return;
    seen.add(id);
    const walk = (steps: StepSummary[]) => steps.forEach((s) => (s.workflow && visit(s.workflow), walk(s.children ?? [])));
    walk(wf.steps);
  };
  if (pipelines.includes('micro')) visit('build_micro');
  return seen;
}
