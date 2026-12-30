// n8n-like canvas of a workflow: pan, zoom, move nodes, click for the detail, open sub-workflows.
// Shared by the Workflow tab (definition) and the run page (same graph, live statuses).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import type { StepSummary, WorkflowSummary } from '../api/atelier.js';
import { A, WORKFLOW_LABELS } from '../i18n/fr.js';
import { buildGraph, HEAD_H, HEAD_MID, PORT_H, portsInRows, type GraphNode, type NodeRun } from '../lib/workflowGraph.js';
import { Badge, Button, cx, Icon, IconButton, StatusIcon, TONE_SURFACE, type IconName, type StepState, type Tone } from '../ui/index.js';

const KIND_LOOK: Record<string, { icon: IconName; tone: Tone }> = {
  generate: { icon: 'file', tone: 'accent' },
  agent: { icon: 'bot', tone: 'accent' },
  command: { icon: 'terminal', tone: 'neutral' },
  gate: { icon: 'user', tone: 'warning' },
  evaluate: { icon: 'check', tone: 'info' },
  loop: { icon: 'refresh', tone: 'neutral' },
  foreach: { icon: 'menu', tone: 'neutral' },
  call: { icon: 'workflow', tone: 'success' },
};
export const STEP_STATE: Record<string, StepState> = { succeeded: 'done', running: 'active', failed: 'failed', parked: 'paused', skipped: 'pending' };
const RUN_BORDER: Record<string, string> = {
  succeeded: 'border-success-solid',
  running: 'border-accent-solid',
  failed: 'border-danger-solid',
  parked: 'border-warning-solid',
};

type Data = { g: GraphNode; run?: NodeRun; inRun: boolean };
type FlowNode = Node<Data>;

const wfName = (id: string) => WORKFLOW_LABELS[id] ?? id;

function repeatText(s: StepSummary): string | null {
  if (!s.repeat) return null;
  return s.kind === 'loop' ? A.repeatLoop(s.repeat) : s.kind === 'foreach' ? A.repeatEach(s.repeat) : null;
}

function subtitle(s: StepSummary): string {
  return repeatText(s) ?? (s.workflow ? wfName(s.workflow) : (s.models?.[0] ?? A.kind[s.kind] ?? s.kind));
}

function StartNode() {
  return (
    <div className="flex h-full items-center justify-center gap-2 rounded-l-full rounded-r-md border border-line-strong bg-surface-2 text-caption font-semibold text-fg">
      <Icon name="play" size={14} className="text-success-fg" /> {A.graph.trigger}
      <Handle id="out0" type="source" position={Position.Right} style={{ top: HEAD_MID }} />
    </div>
  );
}

function StepNode({ data, selected }: NodeProps<FlowNode>) {
  const { g, run, inRun } = data;
  const s = g.step!;
  const look = KIND_LOOK[s.kind] ?? { icon: 'circle' as const, tone: 'neutral' as const };
  const rows = portsInRows(g.ports);
  const frame = g.type === 'frame';
  return (
    <div
      className={cx(
        'relative h-full rounded-md border',
        frame ? 'border-dashed bg-surface-2/40' : 'bg-surface-2 shadow-raised',
        selected ? 'border-accent-fg ring-2 ring-accent-fg/40' : ((run && RUN_BORDER[run.status]) ?? (frame ? 'border-line-strong' : 'border-neutral-border')),
        inRun && !run && 'opacity-55',
      )}
    >
      <Handle id="in" type="target" position={Position.Left} style={{ top: HEAD_MID }} />
      <div className="flex items-center gap-2.5 px-3" style={{ height: HEAD_H }}>
        <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', TONE_SURFACE[look.tone])}>
          <Icon name={look.icon} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-caption font-semibold text-fg" title={s.id}>
            {s.id}
          </p>
          <p className="truncate text-caption text-fg-muted" title={subtitle(s)}>
            {subtitle(s)}
          </p>
        </div>
        {run && run.count > 1 && <span className="text-caption text-fg-muted">×{run.count}</span>}
        {run ? (
          <StatusIcon state={STEP_STATE[run.status] ?? 'pending'} label={A.stepStatus[run.status] ?? run.status} />
        ) : (
          s.conditional && (
            <span title={`${A.condition} ${s.condition ?? ''}`} className="rounded-sm bg-info-bg px-1.5 text-caption text-info-fg">
              si
            </span>
          )
        )}
      </div>
      {frame && (
        <>
          <Handle id="enter" type="source" position={Position.Right} style={{ top: HEAD_H + 24 + HEAD_MID, left: 0, right: 'auto', transform: 'translate(-50%, -50%)' }} />
          <Handle id="leave" type="target" position={Position.Left} style={{ top: HEAD_H + 24 + HEAD_MID, right: 0, left: 'auto', transform: 'translate(50%, -50%)' }} />
        </>
      )}
      {g.ports.map((p, i) => {
        const top = rows ? g.height - 8 - (g.ports.length - i - 0.5) * PORT_H : HEAD_MID;
        return (
          <div key={p.id}>
            {rows && (
              <p
                className={cx('absolute right-3 flex max-w-[90%] items-center gap-1 truncate text-caption', p.failure ? 'text-danger-fg' : 'text-fg-soft')}
                style={{ top, transform: 'translateY(-50%)' }}
              >
                <span className="truncate" title={p.label}>
                  {p.label}
                </span>
                {p.stub && <span className="shrink-0 rounded-sm bg-surface-3 px-1.5 text-fg-muted">→ {p.stub}</span>}
              </p>
            )}
            {!rows && p.stub && (
              <span className="absolute left-full ml-3 whitespace-nowrap rounded-sm bg-surface-3 px-1.5 text-caption text-fg-muted" style={{ top, transform: 'translateY(-50%)' }}>
                {p.stub}
              </span>
            )}
            <Handle id={p.id} type="source" position={Position.Right} style={{ top }} className={p.failure ? 'wf-handle-failure' : undefined} />
          </div>
        );
      })}
    </div>
  );
}

const NODE_TYPES = { start: StartNode, step: StepNode, frame: StepNode };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="break-words font-mono text-caption text-fg-soft">{children}</dd>
    </div>
  );
}

function Detail({ data, onClose, onOpen, onEdit }: { data: Data; onClose: () => void; onOpen?: () => void; onEdit?: () => void }) {
  const { g, run, inRun } = data;
  const s = g.step!;
  const repeat = repeatText(s);
  return (
    <aside aria-label={s.id} className="nowheel w-80 max-w-[80vw] space-y-3 overflow-y-auto rounded-lg border border-neutral-border bg-surface-1 p-4 shadow-overlay" style={{ maxHeight: 'calc(70vh - 2rem)' }}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words font-mono text-body font-semibold text-fg">{s.id}</h3>
          <Badge tone={KIND_LOOK[s.kind]?.tone ?? 'neutral'}>{A.kind[s.kind] ?? s.kind}</Badge>
        </div>
        <IconButton icon="x" label={A.graph.close} onClick={onClose} />
      </div>
      {inRun && (
        <p className="flex flex-wrap items-center gap-2 text-caption text-fg-soft">
          {run && <StatusIcon state={STEP_STATE[run.status] ?? 'pending'} label="" />}
          {run ? (A.stepStatus[run.status] ?? run.status) : A.graph.notRun}
          {run && run.count > 1 && <span className="text-fg-muted">· {A.graph.times(run.count)}</span>}
          {run && run.attempt > 1 && <span className="text-fg-muted">· {A.attempt(run.attempt)}</span>}
        </p>
      )}
      {run?.error && <p className="break-words text-caption text-danger-fg">{run.error.slice(0, 600)}</p>}
      {s.description && <p className="text-caption text-fg-soft">{s.description}</p>}
      <dl className="space-y-2">
        {s.condition && <Row label={A.condition}>{s.condition}</Row>}
        {repeat && <Row label={A.kind[s.kind]}>{repeat}</Row>}
        {s.models && <Row label={A.model}>{s.models.join(' → ')}</Row>}
        {s.policy && <Row label={A.policy}>{s.policy}</Row>}
        {(s.handler || s.use) && <Row label="Code">{s.handler ?? s.use}</Row>}
        {s.workflow && <Row label={A.calls}>{wfName(s.workflow)}</Row>}
        {s.evaluators && <Row label={A.checks}>{s.evaluators.join(', ')}</Row>}
        {s.branches && <Row label={A.graph.outputs}>{s.branches.map((b, i) => <span key={i} className="block">{b.when ? `${b.when} → ` : ''}{b.to}</span>)}</Row>}
        {s.onFailure && <Row label={A.onFailure}>{s.onFailure}</Row>}
      </dl>
      <div className="flex flex-wrap gap-2">
        {onOpen && (
          <Button size="sm" variant="secondary" icon="workflow" onClick={onOpen}>
            {A.graph.open}
          </Button>
        )}
        {onEdit && (
          <Button size="sm" variant="ghost" icon="pencil" onClick={onEdit}>
            {A.graph.editYaml}
          </Button>
        )}
      </div>
    </aside>
  );
}

// ── Moved nodes, kept in this browser ──────────────────────────────────────────

type Moved = Record<string, { x: number; y: number }>;
const storeKey = (wfId: string) => `pjgen.atelier.graph.${wfId}`;
function readMoved(wfId: string): Moved {
  try {
    return JSON.parse(localStorage.getItem(storeKey(wfId)) ?? '{}') as Moved;
  } catch {
    return {};
  }
}
function writeMoved(wfId: string, m: Moved | null) {
  try {
    if (m) localStorage.setItem(storeKey(wfId), JSON.stringify(m));
    else localStorage.removeItem(storeKey(wfId));
  } catch {
    /* private mode: positions last until the page closes */
  }
}

function Canvas({ wf, prefix, runs, onOpen, onEdit }: { wf: WorkflowSummary; prefix: string; runs?: Map<string, NodeRun>; onOpen: (wfId: string, prefix: string) => void; onEdit?: (wfId: string, stepId: string) => void }) {
  const graph = useMemo(() => buildGraph(wf, prefix), [wf, prefix]);
  const [moved, setMoved] = useState<Moved>(() => readMoved(wf.id));
  const box = useRef<HTMLDivElement>(null);
  const flow = useRef<ReactFlowInstance<FlowNode, Edge> | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([]);
  const rel = useCallback((id: string) => id.slice(prefix.length), [prefix]);

  useEffect(() => {
    setNodes((old) => {
      const before = new Map(old.map((n) => [n.id, n]));
      return graph.nodes.map((g) => ({
        // keeps what React Flow measured, and the selection, across live refreshes
        ...before.get(g.id),
        id: g.id,
        type: g.type,
        parentId: g.parent,
        extent: g.parent ? ('parent' as const) : undefined,
        position: moved[rel(g.id)] ?? { x: g.x, y: g.y },
        width: g.width,
        height: g.height,
        selectable: g.type !== 'start',
        ariaLabel: g.step ? `${A.kind[g.step.kind] ?? g.step.kind} ${g.step.id}` : A.graph.trigger,
        data: { g, run: runs?.get(g.id), inRun: runs !== undefined },
      }));
    });
  }, [graph, runs, moved, rel, setNodes]);

  const edges = useMemo<Edge[]>(
    () =>
      graph.edges.map((e) => {
        const running = runs?.get(e.target)?.status === 'running';
        const color = e.failure ? 'var(--color-danger-solid)' : running ? 'var(--color-accent-fg)' : 'var(--color-line-strong)';
        return {
          id: e.id,
          source: e.source,
          sourceHandle: e.sourceHandle,
          target: e.target,
          targetHandle: e.targetHandle,
          animated: running,
          focusable: false,
          style: { stroke: color, strokeWidth: 2, strokeDasharray: e.failure ? '6 4' : undefined },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        };
      }),
    [graph, runs],
  );

  // A long workflow fitted whole is unreadable: start at a legible zoom, on the live step or the beginning.
  const home = useCallback(() => {
    const inst = flow.current;
    const el = box.current;
    if (!inst || !el) return;
    const roots = graph.nodes.filter((n) => !n.parent);
    const width = Math.max(...roots.map((n) => n.x + n.width));
    const height = Math.max(...roots.map((n) => n.y + n.height));
    const zoom = Math.min(1, Math.max(0.85, Math.min((el.clientWidth - 80) / width, (el.clientHeight - 80) / height)));
    const live = roots.find((n) => ['running', 'parked', 'failed'].includes(runs?.get(n.id)?.status ?? ''));
    const x = live && width * zoom > el.clientWidth ? Math.min(40, el.clientWidth / 2 - (live.x + live.width / 2) * zoom) : 40;
    void inst.setViewport({ x, y: Math.max(72, (el.clientHeight - height * zoom) / 2), zoom });
  }, [graph, runs]);

  const open = (g: GraphNode) => g.step?.workflow && onOpen(g.step.workflow, `${g.id}>${g.step.workflow}`);
  const current = nodes.find((n) => n.id === selected);
  const step = current?.data.g.step;

  return (
    <div ref={box} className="wf-canvas h-[70vh] min-h-96 overflow-hidden rounded-lg border border-line" role="region" aria-label={A.graph.label(wfName(wf.id))}>
      <ReactFlow<FlowNode, Edge>
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={onNodesChange}
        onInit={(i) => {
          flow.current = i;
          home();
        }}
        onSelectionChange={({ nodes: sel }) => setSelected(sel[0]?.id ?? null)}
        onNodeDoubleClick={(_, n) => open(n.data.g)}
        onNodeDragStop={(_, n) => {
          const next = { ...moved, [rel(n.id)]: n.position };
          setMoved(next);
          writeMoved(wf.id, next);
        }}
        nodesConnectable={false}
        deleteKeyCode={null}
        multiSelectionKeyCode={null}
        selectionKeyCode={null}
        zoomOnDoubleClick={false}
        panOnScroll
        minZoom={0.15}
        maxZoom={1.75}
      >
        <Background gap={20} size={1.5} />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable className="hidden sm:block" />
        <Panel position="top-left">
          <Button
            size="sm"
            variant="secondary"
            icon="refresh"
            onClick={() => {
              setMoved({});
              writeMoved(wf.id, null);
              home();
            }}
          >
            {A.graph.tidy}
          </Button>
        </Panel>
        {current && step && (
          <Panel position="top-right">
            <Detail
              data={current.data}
              onClose={() => setNodes((ns) => ns.map((n) => (n.selected ? { ...n, selected: false } : n)))}
              onOpen={step.workflow ? () => open(current.data.g) : undefined}
              onEdit={onEdit && (() => onEdit(wf.id, step.id))}
            />
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export function WorkflowGraph({
  workflows,
  root,
  runs,
  onEdit,
}: {
  workflows: WorkflowSummary[];
  /** Workflow shown first; sub-workflows open on top of it. */
  root: string;
  /** Statuses by node; absent = the definition alone. */
  runs?: Map<string, NodeRun>;
  onEdit?: (wfId: string, stepId: string) => void;
}) {
  const [trail, setTrail] = useState([{ wf: root, prefix: root }]);
  useEffect(() => setTrail([{ wf: root, prefix: root }]), [root]);
  const here = trail[trail.length - 1];
  const wf = workflows.find((w) => w.id === here.wf);
  if (!wf) return null;
  return (
    <div className="space-y-2">
      {trail.length > 1 && (
        <nav aria-label={A.graph.trail} className="flex flex-wrap items-center gap-1">
          {trail.map((t, i) => (
            <span key={t.prefix} className="flex items-center gap-1">
              {i > 0 && <Icon name="chevron-right" size={14} className="text-fg-muted" />}
              <Button size="sm" variant="ghost" disabled={i === trail.length - 1} onClick={() => setTrail(trail.slice(0, i + 1))}>
                {wfName(t.wf) === t.wf ? t.wf : `${wfName(t.wf)} (${t.wf})`}
              </Button>
            </span>
          ))}
        </nav>
      )}
      <Canvas key={here.prefix} wf={wf} prefix={here.prefix} runs={runs} onEdit={onEdit} onOpen={(id, prefix) => workflows.some((w) => w.id === id) && setTrail([...trail, { wf: id, prefix }])} />
      <p className="text-caption text-fg-muted">{A.graph.hint}</p>
    </div>
  );
}
