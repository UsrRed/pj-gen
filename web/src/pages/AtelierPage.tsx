// Atelier (PLAN-V2 module 6): what the v2 workflow engine runs, what waits for the user,
// and the workflow file itself (view as a diagram, edit, validate, activate, roll back).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { atelierApi, type CheckResult, type Gate, type RunDetail, type RunInfo, type V2Status, type WorkflowDoc } from '../api/atelier.js';
import { STEP_STATE, WorkflowGraph } from '../components/WorkflowGraph.js';
import { fmtDateTime } from '../lib/format.js';
import { executedWorkflows, findStepInYaml, runByNode } from '../lib/workflowGraph.js';
import { A, WORKFLOW_LABELS } from '../i18n/fr.js';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  crumbLinkClass,
  cx,
  EmptyState,
  Field,
  Icon,
  interactiveCardClass,
  PageHeader,
  Section,
  Select,
  Spinner,
  StatusBadge,
  StatusIcon,
  TabPanel,
  Tabs,
  Textarea,
  Toast,
  attentionCardClass,
  type Tone,
} from '../ui/index.js';

type TabKey = 'runs' | 'gates' | 'workflow';
const ACTIVE = new Set(['queued', 'running', 'sleeping']);

const RUN_TONE: Record<string, Tone> = {
  succeeded: 'success',
  failed: 'danger',
  waiting: 'warning',
  running: 'accent',
  paused: 'info',
  sleeping: 'info',
  queued: 'neutral',
  stopped: 'neutral',
};
function Loading() {
  return (
    <div className="flex items-center gap-2 text-fg-muted" role="status">
      <Spinner /> {A.loading}
    </div>
  );
}

function RunBadge({ status }: { status: string }) {
  return <StatusBadge tone={RUN_TONE[status] ?? 'neutral'} label={A.runStatus[status] ?? status} srPrefix="Statut : " pulse={status === 'running'} />;
}

// ── Gates ──────────────────────────────────────────────────────────────────────

function GateCard({ gate, projectId, onAnswered }: { gate: Gate; projectId: string; onAnswered: (msg: string) => void }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const answer = (action: string) => {
    setBusy(action);
    setError(null);
    atelierApi
      .answer(projectId, gate.id, action, note.trim() || undefined)
      .then((r) => onAnswered(A.gateAnswered(r.resumed)))
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };
  return (
    <li className={cx(attentionCardClass, 'space-y-3')}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="warning" icon="user">
          {A.gateKind[gate.kind] ?? gate.kind}
        </Badge>
        {gate.projectTitle && <span className="text-caption text-fg-muted">{A.gateFor(gate.projectTitle)}</span>}
        {gate.workflow && <span className="text-caption text-fg-muted">· {WORKFLOW_LABELS[gate.workflow] ?? gate.workflow}</span>}
        <span className="text-caption text-fg-muted">· {fmtDateTime(gate.created_at)}</span>
      </div>
      {gate.spec.message && <p className="whitespace-pre-wrap text-body text-fg">{gate.spec.message}</p>}
      <Field label={A.gateNote}>
        {(p) => <Textarea {...p} rows={2} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      {error && <Alert tone="danger">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        {gate.spec.actions.map((a) => (
          <Button key={a} variant="secondary" busy={busy === a} busyLabel={A.action[a] ?? a} disabled={busy !== null} onClick={() => answer(a)}>
            {A.action[a] ?? a}
          </Button>
        ))}
      </div>
    </li>
  );
}

function GatesTab({ onChange }: { onChange: () => void }) {
  const [gates, setGates] = useState<Gate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string>('');
  const load = useCallback(() => {
    atelierApi
      .gates()
      .then((r) => setGates(r.gates))
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!gates) return <Loading />;
  return (
    <div className="space-y-3">
      <Toast message={toast} tone="success" />
      {gates.length === 0 ? (
        <EmptyState icon="circle-check" title={A.noGates} description={A.noGatesHint} />
      ) : (
        <ul className="space-y-3">
          {gates.map((g) => (
            <GateCard
              key={g.id}
              gate={g}
              projectId={g.projectId!}
              onAnswered={(m) => {
                setToast(m);
                load();
                onChange();
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Runs ───────────────────────────────────────────────────────────────────────

function RunsTab() {
  const [runs, setRuns] = useState<RunInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    atelierApi
      .runs()
      .then((r) => {
        setRuns(r.runs);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  const live = runs?.some((r) => ACTIVE.has(r.status)) ?? false;
  useEffect(() => {
    if (!live) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [live, load]);
  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!runs) return <Loading />;
  if (!runs.length) return <EmptyState icon="workflow" title={A.noRuns} description={A.noRunsHint} />;
  return (
    <ul className="space-y-2" aria-live="polite">
      {runs.map((r) => (
        <li key={`${r.projectId}/${r.id}`}>
          <Link to={`/atelier/runs/${encodeURIComponent(r.projectId)}/${encodeURIComponent(r.id)}`} className={cx(interactiveCardClass, 'flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between')}>
            <div className="min-w-0">
              <p className="truncate text-body font-semibold text-fg">{r.projectTitle}</p>
              <p className="text-caption text-fg-muted">
                {A.runOf(r.workflow)} · {fmtDateTime(r.updatedAt)} · {A.cost(r.costUsd)}
              </p>
              {r.error && <p className="mt-1 line-clamp-2 text-caption text-danger-fg">{r.error}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {r.openGates > 0 && (
                <Badge tone="warning" icon="user">
                  {A.openGates(r.openGates)}
                </Badge>
              )}
              <RunBadge status={r.status} />
              <Icon name="chevron-right" className="hidden text-fg-muted sm:block" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ── Workflow ───────────────────────────────────────────────────────────────────

function CheckReport({ r }: { r: CheckResult }) {
  if (r.ok)
    return (
      <Alert tone="success" title={A.wfOk}>
        {r.warnings.length > 0 && <span>{A.wfWarnings(r.warnings.length)}</span>}
      </Alert>
    );
  return (
    <Alert tone="danger" title={A.wfErrors(r.errors.length)}>
      <ul className="mt-1 list-disc space-y-1 pl-5 font-mono text-caption">
        {r.errors.slice(0, 30).map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </Alert>
  );
}

function WorkflowTab({ pipelines, onActivated }: { pipelines: string[]; onActivated: () => void }) {
  const [doc, setDoc] = useState<WorkflowDoc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [wfId, setWfId] = useState<string>('build_micro');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState<'check' | 'activate' | 'reset' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null);
  const [jump, setJump] = useState<number | null>(null);

  // « Modifier dans le YAML » : open the editor with the step's line selected and in view
  useEffect(() => {
    const el = editor.current;
    if (jump === null || !el) return;
    const eol = el.value.indexOf('\n', jump);
    const line = el.value.slice(0, jump).split('\n').length - 1;
    el.focus();
    el.setSelectionRange(jump, eol < 0 ? el.value.length : eol);
    el.scrollTop = Math.max(0, line - 4) * parseFloat(getComputedStyle(el).lineHeight);
    setJump(null);
  }, [jump, editing]);
  const editStep = (id: string, step: string) => {
    const at = findStepInYaml(draft, id, step);
    setEditing(true);
    if (at >= 0) setJump(at);
  };

  const load = useCallback(() => {
    atelierApi
      .workflow()
      .then((d) => {
        setDoc(d);
        setDraft(d.source);
        setCheck(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const summary = (check?.ok ? check.summary : undefined) ?? doc?.check.summary;
  const wf = summary?.workflows.find((w) => w.id === wfId) ?? summary?.workflows[0];
  const dirty = doc !== null && draft !== doc.source;

  const runCheck = () => {
    setBusy('check');
    atelierApi
      .check(draft)
      .then(setCheck)
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };
  const activate = () => {
    setBusy('activate');
    atelierApi
      .activate(draft)
      .then((r) => {
        setCheck(r);
        if (r.ok) {
          setToast(A.wfActivated);
          setEditing(false);
          load();
          onActivated();
        }
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };
  const reset = () => {
    setBusy('reset');
    atelierApi
      .reset()
      .then(() => {
        setToast(A.wfResetDone);
        setConfirmReset(false);
        load();
        onActivated();
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(null));
  };

  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!doc) return <Loading />;
  return (
    <div className="space-y-4">
      <Toast message={toast} tone="success" />
      {doc.fallback && <Alert tone="warning">{A.wfFallback(doc.fallback)}</Alert>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={doc.origin === 'custom' ? 'accent' : 'neutral'} icon={doc.origin === 'custom' ? 'pencil' : 'lock'}>
            {doc.origin === 'custom' ? A.wfCustom : A.wfBuiltin}
          </Badge>
          {summary && (
            <span className="font-mono text-caption text-fg-muted">
              {summary.id} {summary.version} · {doc.sha256.slice(0, 12)}
            </span>
          )}
          {dirty && <Badge tone="warning">{A.wfDirty}</Badge>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={editing ? 'workflow' : 'pencil'} onClick={() => setEditing((e) => !e)}>
            {editing ? A.wfView : A.wfEdit}
          </Button>
          {doc.origin === 'custom' && (
            <Button variant="ghost" icon="retry" onClick={() => setConfirmReset(true)}>
              {A.wfReset}
            </Button>
          )}
        </div>
      </div>

      {editing ? (
        <Section title={A.wfSource} description={A.wfSourceHint}>
          <div className="space-y-3">
            <Field label={A.wfSource} hideLabel>
              {(p) => (
                <Textarea
                  {...p}
                  ref={editor}
                  value={draft}
                  spellCheck={false}
                  wrap="off"
                  rows={28}
                  className="font-mono text-caption"
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setCheck(null);
                  }}
                />
              )}
            </Field>
            {check && <CheckReport r={check} />}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon="check" busy={busy === 'check'} busyLabel={A.wfCheck} onClick={runCheck}>
                {A.wfCheck}
              </Button>
              <Button variant={dirty ? 'primary' : 'secondary'} icon="upload" disabled={!dirty || check?.ok === false} busy={busy === 'activate'} busyLabel={A.wfActivate} onClick={activate}>
                {A.wfActivate}
              </Button>
              {dirty && (
                <Button
                  variant="ghost"
                  icon="x"
                  onClick={() => {
                    setDraft(doc.source);
                    setCheck(null);
                  }}
                >
                  {A.wfDiscard}
                </Button>
              )}
            </div>
            {doc.history.length > 0 && (
              <div>
                <h3 className="text-body font-semibold text-fg">{A.wfHistory}</h3>
                <ul className="mt-2 space-y-1">
                  {doc.history.map((h) => (
                    <li key={h.file} className="flex flex-wrap items-center gap-3 text-caption text-fg-muted">
                      <span>{fmtDateTime(h.at)}</span>
                      <span className="font-mono">{h.sha256}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon="download"
                        onClick={() =>
                          void atelierApi.historyVersion(h.file).then((r) => {
                            setDraft(r.source);
                            setCheck(null);
                          })
                        }
                      >
                        {A.wfLoad}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      ) : (
        summary &&
        wf && (
          <>
          <Section
            title={WORKFLOW_LABELS[wf.id] ? `${WORKFLOW_LABELS[wf.id]} (${wf.id})` : wf.id}
            description={wf.description}
            actions={
              <Field label={A.wfPick} hideLabel>
                {(p) => (
                  <Select {...p} value={wf.id} onChange={(e) => setWfId(e.target.value)}>
                    {summary.workflows.map((w) => (
                      <option key={w.id} value={w.id}>
                        {WORKFLOW_LABELS[w.id] ? `${WORKFLOW_LABELS[w.id]} — ${w.id}` : w.id}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            }
          >
            <p className="text-caption text-fg-muted">{A.wfParams(wf.params)}</p>
            <div className="mt-2">
              {executedWorkflows(summary.workflows, pipelines).has(wf.id) ? <Badge tone="success" icon="play">{A.executed}</Badge> : <p className="text-caption text-warning-fg">{A.describedOnly}</p>}
            </div>
          </Section>
          <div className="wf-wide">
            <WorkflowGraph workflows={summary.workflows} root={wf.id} onEdit={editStep} />
          </div>
          </>
        )
      )}
      {confirmReset && (
        <ConfirmDialog
          title={A.wfReset}
          description={A.wfResetConfirm}
          confirmLabel={A.wfReset}
          cancelLabel="Annuler"
          busy={busy === 'reset'}
          onConfirm={reset}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────

function useStatus() {
  const [status, setStatus] = useState<V2Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    atelierApi
      .status()
      .then(setStatus)
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  return { status, error, reload: load };
}

export function AtelierPage() {
  const { status, error, reload } = useStatus();
  const [params, setParams] = useSearchParams();
  const tab = (['runs', 'gates', 'workflow'] as const).find((t) => t === params.get('tab')) ?? 'runs';
  const setTab = (t: TabKey) => setParams(t === 'runs' ? {} : { tab: t }, { replace: true });
  const gates = status?.openGates ?? 0;
  const tabs = useMemo(
    () => [
      { id: 'runs' as const, label: A.tabRuns },
      { id: 'gates' as const, label: gates ? `${A.tabGates} (${gates})` : A.tabGates, attention: gates > 0 },
      { id: 'workflow' as const, label: A.tabWorkflow },
    ],
    [gates],
  );

  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!status) return <Loading />;
  if (!status.enabled)
    return (
      <div className="space-y-6">
        <PageHeader title={A.title} />
        <EmptyState icon="workflow" title={A.off} description={A.offHint} />
      </div>
    );
  return (
    <div className="space-y-6">
      <PageHeader title={A.title} meta={<span className="max-w-prose">{A.pipelines(status.pipelines)}</span>} />
      <p className="max-w-prose text-body text-fg-soft">{A.intro}</p>
      <Tabs tabs={tabs} value={tab} onChange={setTab} label={A.tabsLabel} idPrefix="atelier" />
      <TabPanel id={tab} idPrefix="atelier">
        {tab === 'runs' && <RunsTab />}
        {tab === 'gates' && <GatesTab onChange={reload} />}
        {tab === 'workflow' && <WorkflowTab pipelines={status.pipelines} onActivated={reload} />}
      </TabPanel>
    </div>
  );
}

// ── One run ────────────────────────────────────────────────────────────────────

/** `build_micro/request_check[3]/request_rounds#2/request_audit` → depth 3, label + context. */
function stepLabel(key: string): { depth: number; label: string; context: string } {
  const parts = key.split('/').slice(1);
  const last = parts[parts.length - 1] ?? key;
  const context = parts
    .slice(0, -1)
    .map((p) => {
      const m = /\[(.+)\]|#(\d+)/.exec(p);
      return m ? (m[1] ?? `tour ${m[2]}`) : null;
    })
    .filter(Boolean)
    .join(' · ');
  return { depth: Math.max(0, parts.length - 1), label: last.replace(/\[.*\]|#\d+/g, ''), context };
}

function eventText(e: { type: string; data: Record<string, unknown> | null }): string {
  const d = e.data ?? {};
  const bits = ['message', 'error', 'kind', 'verdict', 'model', 'attempt', 'text']
    .filter((k) => d[k] !== undefined && d[k] !== null)
    .map((k) => `${k}=${typeof d[k] === 'string' ? (d[k] as string).slice(0, 200) : JSON.stringify(d[k])}`);
  return bits.join(' ');
}

export function AtelierRunPage() {
  const { projectId = '', runId = '' } = useParams();
  const [d, setD] = useState<RunDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [journal, setJournal] = useState(false);
  const [toast, setToast] = useState('');
  const load = useCallback(() => {
    atelierApi
      .run(projectId, runId)
      .then((r) => {
        setD(r);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  }, [projectId, runId]);
  useEffect(load, [load]);
  const byNode = useMemo(() => runByNode(d?.steps ?? [], d?.gates.map((g) => g.key)), [d]);
  // the 2 s refresh returns a new object each time: same version, same graph
  const sha = d?.run.bundle_sha;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const workflows = useMemo(() => d?.workflows ?? [], [sha]);
  const live = d ? ACTIVE.has(d.run.status) : false;
  useEffect(() => {
    if (!live) return;
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [live, load]);

  const crumb = (
    <Link to="/atelier" className={crumbLinkClass}>
      <Icon name="arrow-left" /> {A.back}
    </Link>
  );
  if (error)
    return (
      <div className="space-y-4">
        {crumb}
        <Alert tone="danger">{error}</Alert>
      </div>
    );
  if (!d) return <Loading />;
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={crumb}
        title={A.runTitle(d.run.workflow, d.projectTitle)}
        badges={<RunBadge status={d.run.status} />}
        meta={
          <span>
            {fmtDateTime(d.run.created_at)} → {fmtDateTime(d.run.updated_at)} · {A.cost(d.run.costUsd)} · <span className="font-mono">{d.run.bundle_sha.slice(0, 12)}</span>
          </span>
        }
      />
      <Toast message={toast} tone="success" />
      {d.run.error && <Alert tone="danger">{d.run.error}</Alert>}
      {d.gates.length > 0 && (
        <ul className="space-y-3">
          {d.gates.map((g) => (
            <GateCard
              key={g.id}
              gate={g}
              projectId={projectId}
              onAnswered={(m) => {
                setToast(m);
                load();
              }}
            />
          ))}
        </ul>
      )}
      {workflows.length > 0 && (
        <div className="wf-wide">
          <WorkflowGraph workflows={workflows} root={d.run.workflow} runs={byNode} />
        </div>
      )}
      <Section title={A.steps}>
        <ol className="space-y-1" aria-live="polite">
          {d.steps.map((s) => {
            const l = stepLabel(s.key);
            const state = STEP_STATE[s.status] ?? 'pending';
            return (
              <li key={s.key} className="flex items-start gap-2 py-1" style={{ paddingLeft: `${l.depth * 16}px` }}>
                <span className="mt-0.5">
                  <StatusIcon state={state} label={A.stepStatus[s.status] ?? s.status} />
                </span>
                <div className="min-w-0">
                  <p className="text-body text-fg">
                    <span className="font-mono">{l.label}</span>
                    {l.context && <span className="ml-2 text-caption text-fg-muted">{l.context}</span>}
                    {s.attempt > 1 && <span className="ml-2 text-caption text-fg-muted">{A.attempt(s.attempt)}</span>}
                  </p>
                  {s.failure?.message && s.status !== 'succeeded' && <p className="text-caption text-danger-fg">{s.failure.message.slice(0, 400)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </Section>
      <div>
        <Button variant="ghost" size="sm" icon={journal ? 'chevron-down' : 'chevron-right'} aria-expanded={journal} onClick={() => setJournal((j) => !j)}>
          {journal ? A.hideJournal : A.showJournal}
        </Button>
        {journal && (
          <Section title={A.journal} className="mt-2">
            <ol className="space-y-1 font-mono text-caption">
              {d.events.map((e) => (
                <li key={e.seq} className="break-words text-fg-soft">
                  <span className="text-fg-muted">{new Date(e.at).toLocaleTimeString('fr-FR')}</span> <span className="text-accent-fg">{e.type}</span>
                  {e.step_key && <span className="text-fg-muted"> {e.step_key.split('/').slice(1).join('/')}</span>} {eventText(e)}
                </li>
              ))}
            </ol>
          </Section>
        )}
      </div>
    </div>
  );
}
