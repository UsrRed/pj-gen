import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Markdown } from '../components/Markdown.js';
import { PROJECT_SIZES, REOPENABLE_STATUSES, type MicroRequestDto, type ProjectDetail, type ProjectSize } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { StatusBadge as ProjectStatusBadge } from '../components/StatusBadge.js';
import { QuotaBanner } from '../components/QuotaBanner.js';
import { ChatPanel } from '../components/ChatPanel.js';
import { PipelinePanel } from '../components/PipelinePanel.js';
import { ArtifactsPanel } from '../components/ArtifactsPanel.js';
import { AppPanel } from '../components/AppPanel.js';
import { DeployPanel } from '../components/DeployPanel.js';
import { AccessPanel } from '../components/AccessPanel.js';
import { MODEL_LABELS, SIZE_HINTS, SIZE_LABELS, STEP_LABELS, T } from '../i18n/fr.js';
import { fmtTokens, tokensTitle } from '../lib/format.js';
import { DesignFields, type DesignValue } from '../components/DesignFields.js';
import { MICRO_STATUS_TONES } from '../components/badges.js';
import { ConfirmButton } from '../components/ConfirmButton.js';
import { describeError } from '../lib/errorText.js';
import {
  Alert,
  Badge,
  Button,
  buttonClass,
  Card,
  ConfirmDialog,
  crumbLinkClass,
  cx,
  Dialog,
  Field,
  Icon,
  PageHeader,
  Section,
  Select,
  Spinner,
  StatusBadge,
  TabPanel,
  Tabs,
  Textarea,
  Toast,
} from '../ui/index.js';

type Tab = 'cadrage' | 'pipeline' | 'artifacts' | 'apercu' | 'deploy';

const DEPLOY_STATUSES = ['awaiting_deploy_approval', 'deploying', 'deploy_failed', 'deployed'];

/** Tab opened when arriving on the page. Never re-applied on status changes: the page must not switch tab on its own. */
function initialTab(status: string): Tab {
  if (status === 'draft' || status === 'spec_ready') return 'cadrage';
  return DEPLOY_STATUSES.includes(status) ? 'deploy' : 'pipeline';
}

const SPEC_PREVIEW_ID = 'spec-preview';

/** Read-only preview of docs/SPEC.md right in the Cadrage tab, so it can be reviewed before launching.
 *  Never scrolls the page by itself: it sits right under the tabs, the launch action lives in the
 *  sticky reply bar below (the only one, on every screen size); the reply bar offers « Voir la
 *  spécification » to jump up to it. */
function SpecPreview({
  projectId,
  version,
  fresh,
  onOpenArtifacts,
}: {
  projectId: string;
  version: string;
  fresh: boolean;
  onOpenArtifacts: () => void;
}) {
  const [content, setContent] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    void api
      .artifactFile(projectId, 'docs/SPEC.md')
      .then((r) => setContent(r.content))
      .catch(() => setContent(null));
  }, [projectId, version]);
  if (!content) return null;
  // The document's own top heading (« # Spécification — Projet ») names the block: « Spécification générée — Projet ».
  const heading = /^\s*#\s+([^\n]*)/.exec(content)?.[1]?.trim();
  const name = heading?.split(/\s+[—–-]\s+/).slice(1).join(' — ').trim();
  const title = name ? `${T.specPreview} — ${name}` : T.specPreview;
  return (
    <Section
      id={SPEC_PREVIEW_ID}
      title={
        <button type="button" className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-left" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? 'chevron-down' : 'chevron-right'} className="shrink-0 text-fg-muted" />
          {title}
        </button>
      }
      description={
        // Just generated: the confirmation lives IN the SPEC block (no banner pushing it down the screen).
        <>
          {fresh ? (
            <span className="inline-flex items-start gap-1.5 text-success-fg">
              <Icon name="check" className="mt-1 shrink-0" />
              {T.specReadyNotice}
            </span>
          ) : (
            T.specPreviewHint
          )}
        </>
      }
      actions={
        // A real (secondary) button, not text: a visible 44 px target on a phone.
        <Button variant="secondary" size="sm" icon="file" onClick={onOpenArtifacts}>
          {T.specPreviewOpen}
        </Button>
      }
    >
      {open && (
        <div tabIndex={0} aria-label={T.specPreview} className="prose-chat max-h-[55vh] overflow-y-auto rounded-md bg-surface-2 px-4 py-3">
          {/* The document's own top heading is shown as the section title above: not repeated here. */}
          <Markdown>{content.replace(/^\s*#\s[^\n]*\n+/, '')}</Markdown>
        </div>
      )}
    </Section>
  );
}

function ImproveModal({
  onClose,
  onSubmit,
  busy,
  error,
}: {
  onClose: () => void;
  onSubmit: (request: string, design: DesignValue) => void;
  busy: boolean;
  error: string | null;
}) {
  const [request, setRequest] = useState('');
  const [design, setDesign] = useState<DesignValue>({ designUrl: '', designContent: '' });
  return (
    <Dialog
      title={T.improveTitle}
      description={T.improveDesc}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{T.cancel}</Button>
          <Button variant="primary" busy={busy} busyLabel={T.loading} disabled={!request.trim()} onClick={() => onSubmit(request.trim(), design)}>
            {T.improveSubmit}
          </Button>
        </>
      }
    >
      <Field label={T.improveFieldLabel} hideLabel error={error}>
        {(p) => <Textarea {...p} data-autofocus className="min-h-36" placeholder={T.improvePlaceholder} value={request} onChange={(e) => setRequest(e.target.value)} />}
      </Field>
      <DesignFields value={design} onChange={setDesign} />
    </Dialog>
  );
}

/** « Autres actions » menu of the header: the rare, destructive actions, one click away. */
function MoreActions({ disabled, busy, onAbandon }: { disabled: boolean; busy: boolean; onAbandon: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      {/* A real button, same label, same secondary style and same menu chevron on every screen size
          (on a phone the metadata line goes full width under it, see PageHeader). */}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cx(buttonClass({ variant: 'secondary' }), 'max-sm:!px-2.5')}
      >
        {busy ? <Spinner /> : <Icon name="more" />}
        <span className="whitespace-nowrap">{T.moreActions}</span>
        <Icon name="chevron-down" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 min-w-56 rounded-md bg-surface-2 p-1 shadow-overlay">
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-2 rounded-sm px-3 text-left text-danger-fg hover:bg-danger-bg disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled}
            onClick={() => {
              setOpen(false);
              onAbandon();
            }}
          >
            <Icon name="trash" />
            {T.abandon}…
          </button>
        </div>
      )}
    </div>
  );
}

/** Size and inspiration study: build choices, set during the cadrage, next to the conversation. */
function BuildOptions({ detail, onChange }: { detail: ProjectDetail; onChange: (d: ProjectDetail) => void }) {
  return (
    <Section title={T.buildOptions}>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-6">
        <Field label={T.sizeLabel} hint={detail.size ? SIZE_HINTS[detail.size] : T.sizeAutoHint} className="sm:max-w-sm">
          {(p) => (
            <Select
              {...p}
              value={detail.size ?? 'auto'}
              onChange={(e) => {
                const v = e.target.value;
                void api.patchProject(detail.id, { size: v === 'auto' ? null : (v as ProjectSize) }).then(onChange);
              }}
            >
              <option value="auto">{T.sizeAuto}</option>
              {PROJECT_SIZES.map((s) => (
                <option key={s} value={s}>
                  {SIZE_LABELS[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={T.sDesignBenchmark} hint={T.sDesignBenchmarkHint} className="sm:max-w-sm">
          {(p) => (
            <Select
              {...p}
              value={detail.designBenchmark === null ? 'default' : detail.designBenchmark ? 'on' : 'off'}
              onChange={(e) => {
                const v = e.target.value;
                void api.patchProject(detail.id, { designBenchmark: v === 'default' ? null : v === 'on' }).then(onChange);
              }}
            >
              <option value="default">{T.modelDefault}</option>
              <option value="on">{T.projBenchmarkOn}</option>
              <option value="off">{T.projBenchmarkOff}</option>
            </Select>
          )}
        </Field>
      </div>
    </Section>
  );
}

function MicroPanel({ projectId, requests }: { projectId: string; requests: MicroRequestDto[] }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [open, setOpen] = useState(requests.some((r) => r.status === 'pending' || r.status === 'task_created'));
  const submit = () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setFeedback(null);
    void api
      .micro(projectId, text.trim())
      .then((r) => {
        if (r.status === 'needs_clarification') setFeedback(r.question ?? T.microUnclear);
        else if (r.status === 'failed') setFeedback(r.message ?? T.microFailed);
        else {
          setFeedback(r.status === 'appended' ? T.microAppended(r.taskKey ?? '') : T.microQueued(r.taskKey ?? ''));
          setText('');
        }
      })
      .catch((e: Error) => setFeedback(e.message))
      .finally(() => setBusy(false));
  };
  return (
    <Card padding="sm" as="section" aria-label={T.microTitle}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center gap-2 rounded-md px-1 text-left font-semibold text-fg">
        <Icon name="zap" className="text-accent-fg" />
        {T.microTitle}
        <Icon name={open ? 'chevron-down' : 'chevron-right'} className="ml-auto text-fg-muted" />
      </button>
      {/* Always visible, even folded: how it differs from « Demander une amélioration ». */}
      <p className="px-1 text-caption text-fg-muted">{T.microVsImprove}</p>
      {open && (
        <div className="mt-2 space-y-3 px-1 pb-1">
          <p className="text-fg-muted">{T.microDesc}</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Textarea className="min-h-16 flex-1" aria-label={T.microTitle} placeholder={T.microPlaceholder} value={text} onChange={(e) => setText(e.target.value)} />
            <Button icon="zap" busy={busy} busyLabel={T.loading} disabled={!text.trim()} onClick={submit}>
              {T.microSubmit}
            </Button>
          </div>
          <Toast message={feedback} tone="neutral" icon="info" />
          {requests.length > 0 && (
            <ul className="space-y-1.5">
              {requests.slice(0, 8).map((r) => (
                <li key={r.id} className="flex items-center gap-2 text-caption">
                  <StatusBadge tone={MICRO_STATUS_TONES[r.status]} label={T.microStatus[r.status]} />
                  {r.taskKey && <span className="shrink-0 font-mono text-fg-muted">{r.taskKey}</span>}
                  {r.source === 'issue' && (
                    <Link to={`/projects/${projectId}/issues/${r.issueId}`} className="shrink-0 text-accent-fg underline">
                      {T.issueRef(r.issueId ?? 0)}
                    </Link>
                  )}
                  <span className="truncate text-fg-soft" title={r.errorMessage ?? r.request}>
                    {r.request}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}

export function ProjectPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const detail = useStore((s) => s.detail);
  const setDetail = useStore((s) => s.setDetail);
  const quota = useStore((s) => s.quota);
  const setQuota = useStore((s) => s.setQuota);
  const [tab, setTab] = useState<Tab | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [showImprove, setShowImprove] = useState(false);
  const [confirm, setConfirm] = useState<'validate' | 'abandon' | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const patchDetail = useStore((s) => s.patchDetail);
  const appRunning = useStore((s) => s.app.running);
  // Short acknowledgement after « Relancer l'étape échouée », so the click never looks unheard.
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  // Stays its full 8 s even when the build moves on quickly (it was cleared on the next step and
  // could vanish before being read); a new failure replaces it (see the Toast below).
  useEffect(() => {
    if (!retryNotice) return;
    const t = setTimeout(() => setRetryNotice(null), 8000);
    return () => clearTimeout(t);
  }, [retryNotice]);
  useSse(id);

  // « Générer la spécification » with a typed reply: the reply is sent, then the SPEC is generated as soon as
  // the assistant has answered it (never concurrently with the chat turn). Holds the number of
  // cadrage messages at send time; null when nothing is pending. `always: false` = a plain « Envoyer »:
  // the SPEC is generated only if the assistant's answer says the cadrage is complete (ready_for_spec),
  // which saves the separate « Générer la spécification » click.
  const [specAfterReply, setSpecAfterReply] = useState<{ count: number; always: boolean } | null>(null);
  // Hourglass « … en cours » notices (U+23F3) are progress, not an answer: they never end the wait.
  const cadrageMsgs =
    detail?.id === id ? detail.messages.filter((m) => m.sessionKind === 'cadrage' && !(m.role === 'system' && m.content.startsWith('\u23F3'))) : [];
  const lastCadrage = cadrageMsgs[cadrageMsgs.length - 1];
  useEffect(() => {
    if (specAfterReply === null || !detail || detail.id !== id) return;
    if (!['draft', 'spec_ready'].includes(detail.status)) return setSpecAfterReply(null);
    // Wait for the answer to the reply just sent (the reply itself is the first new message).
    if (cadrageMsgs.length <= specAfterReply.count + 1 || !lastCadrage || lastCadrage.role === 'user') return;
    if (lastCadrage.role !== 'assistant') return setSpecAfterReply(null); // the turn failed: its notice says why
    // Plain reply: the assistant still has questions, the conversation goes on.
    if (!specAfterReply.always && (detail.status !== 'draft' || lastCadrage.structured?.ready_for_spec !== true)) return setSpecAfterReply(null);
    setActionError(null);
    // Marked as generating in the same render that ends the wait, so the button never flickers back.
    patchDetail(id, { specGenerating: true });
    setSpecAfterReply(null);
    void api.generateSpec(id).catch((e: Error) => {
      patchDetail(id, { specGenerating: false });
      setActionError(e.message);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specAfterReply, cadrageMsgs.length, lastCadrage?.role, lastCadrage?.structured?.ready_for_spec, detail?.status]);

  // A SPEC generated during this visit is announced inside the SPEC block itself, right under the
  // tabs (plus a screen-reader status): no banner above the tabs pushing the SPEC down, and the
  // page never scrolls by itself, so the title, the status and the actions stay where they are.
  // (The wait for the reply before generating does not count: a failed reply turn must not announce a SPEC.)
  const specBusyNow = Boolean(detail?.id === id && detail.specGenerating) || busyAction === 'spec';
  const wasSpecBusy = useRef(false);
  const [specFresh, setSpecFresh] = useState(false);
  useEffect(() => {
    if (specBusyNow) {
      wasSpecBusy.current = true;
      setSpecFresh(false);
    } else if (wasSpecBusy.current) {
      wasSpecBusy.current = false;
      setSpecFresh(true);
    }
  }, [specBusyNow]);

  const refresh = useCallback(() => {
    void api
      .getProject(id)
      .then(setDetail)
      .catch(() => setDetail(null));
  }, [id, setDetail]);

  useEffect(() => {
    setTab(null);
    refresh();
    void api.quota().then(setQuota);
    return () => setDetail(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Pick the landing tab once per project; later status changes never switch tab by themselves.
  const loadedStatus = detail && detail.id === id ? detail.status : null;
  useEffect(() => {
    if (loadedStatus && tab === null) setTab(initialTab(loadedStatus));
  }, [loadedStatus, tab]);

  // Refetch the full detail when the status crosses a phase boundary (fresh tasks/runs lists).
  const status = detail?.status;
  useEffect(() => {
    if (status === 'building' || status === 'awaiting_deploy_approval' || status === 'failed') refresh();
  }, [status, refresh]);

  if (!detail || detail.id !== id)
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-fg-muted" role="status">
        <Spinner /> {T.loading}
      </div>
    );

  const activeTab = tab ?? initialTab(detail.status);
  const awaitingDeploy = detail.status === 'awaiting_deploy_approval';
  // A stale error from the previous attempt must not linger once the build is running again.
  const failure = detail.errorMessage && !['building', 'queued'].includes(detail.status) ? describeError(detail.errorMessage) : null;

  const quotaLimited = Boolean(quota?.limitedUntil && quota.limitedUntil > Date.now());
  const canValidate = detail.status === 'spec_ready';
  const lastAssistant = [...detail.messages].reverse().find((m) => m.role === 'assistant' && m.sessionKind === 'cadrage');
  const readyForSpec = lastAssistant?.structured?.ready_for_spec === true;

  const act = (name: string, fn: () => Promise<unknown>) => {
    if (busyAction) return;
    setActionError(null);
    setBusyAction(name);
    void fn()
      .catch((e) => setActionError((e as Error).message))
      .finally(() => setBusyAction(null));
  };

  const specBusy = detail.specGenerating || busyAction === 'spec' || specAfterReply?.always === true;
  const failedNow = detail.status === 'failed' || detail.status === 'deploy_failed';
  const inCadrage = ['draft', 'spec_ready'].includes(detail.status);
  const validateButton = (variant: 'primary' | 'secondary' = 'primary') => (
    <Button variant={variant} icon="play" aria-haspopup="dialog" busy={busyAction === 'validate'} busyLabel={T.validateBusy} disabled={specBusy || busyAction !== null} onClick={() => setConfirm('validate')}>
      {T.validateSpec}
    </Button>
  );
  const retry = () =>
    act('retry', async () => {
      const step = failure?.stepLabel ?? null;
      await api.retry(id);
      setTab('pipeline');
      setRetryNotice(T.retryStarted(step));
    });

  // Header: secondary actions only, plus the one primary action when it is not shown elsewhere
  // on the screen (the failure banner carries « Relancer », the reply bar carries « Valider »).
  const primaryAction =
    detail.status === 'paused_user' || detail.status === 'interrupted' ? (
      <Button variant="primary" icon="play" busy={busyAction === 'resume'} disabled={busyAction !== null} onClick={() => act('resume', () => api.resume(id))}>
        {T.resume}
      </Button>
    ) : canValidate && activeTab !== 'cadrage' ? (
      validateButton()
    ) : null;
  const secondaryActions = (
    <>
      {REOPENABLE_STATUSES.includes(detail.status) && (
        /* Same secondary style whatever the status (the failure banner already holds the primary « Relancer »). */
        <Button variant="secondary" icon="pencil" title={T.improveHint} disabled={busyAction !== null} onClick={() => setShowImprove(true)}>
          {T.improve}
        </Button>
      )}
      {(detail.status === 'building' || detail.status === 'queued') && (
        <Button icon="pause" busy={busyAction === 'pause'} disabled={busyAction !== null} onClick={() => act('pause', () => api.pause(id))}>
          {T.pause}
        </Button>
      )}
      {detail.status === 'canceled' && (
        <span title={T.deleteProjectHint} className="contents">
          <ConfirmButton
            variant="danger"
            label={T.deleteProject}
            confirmLabel={T.deleteProjectConfirm}
            busyLabel={T.deleteProjectBusy}
            busy={busyAction === 'delete'}
            disabled={busyAction !== null}
            onConfirm={() =>
              act('delete', async () => {
                await api.deleteProject(id);
                navigate('/');
              })
            }
          />
        </span>
      )}
    </>
  );
  // Rare and destructive: one click away, in every state where it applies, never a red button.
  const menu = !['deployed', 'canceled'].includes(detail.status) ? (
    <MoreActions disabled={busyAction !== null} busy={busyAction === 'cancel'} onAbandon={() => setConfirm('abandon')} />
  ) : undefined;
  const hasSecondary = REOPENABLE_STATUSES.includes(detail.status) || ['building', 'queued', 'canceled'].includes(detail.status);

  const TABS: Tab[] = ['cadrage', 'pipeline', 'artifacts', 'apercu', 'deploy'];

  return (
    <div className="space-y-4">
      {/* Blocking banners only: the always-on quota gauge lives on the dashboard. */}
      <QuotaBanner gauge={false} />

      <PageHeader
        title={detail.title}
        breadcrumb={
          <Link to="/" className={crumbLinkClass}>
            <Icon name="chevron-left" size={14} />
            {T.breadcrumbHome}
          </Link>
        }
        badges={
          <>
            <ProjectStatusBadge status={detail.status} />
            {detail.iteration > 1 && <Badge tone="neutral">{T.iteration(detail.iteration)}</Badge>}
          </>
        }
        meta={
          <>
            <span className="hidden cursor-help break-all sm:inline" title={T.slugHint}>
              {T.slugTag} : <span className="font-mono text-fg-soft">{detail.slug}</span>
            </span>
            <span title={detail.size ? `${SIZE_HINTS[detail.size]}${inCadrage ? '' : `\n${T.sizeFrozen}`}` : T.sizeAutoHint}>
              {T.sizeTag} : {detail.size ? SIZE_LABELS[detail.size] : T.sizeAutoShort}
            </span>
            {detail.model && (
              <span title={T.modelForceHint}>
                {T.model} : {MODEL_LABELS[detail.model] ?? detail.model}
              </span>
            )}
            {Boolean(detail.tokens?.total) && (
              /* Tooltip cue for the mouse only: on a touch screen a dotted underline reads as a (tiny) link. */
              <span title={tokensTitle(detail.tokens)} className="decoration-dotted underline-offset-2 pointer-fine:cursor-help pointer-fine:underline">
                {T.tokens} : {fmtTokens(detail.tokens)}
              </span>
            )}
            {detail.currentStepKey && !DEPLOY_STATUSES.includes(detail.status) && (
              <span className={cx(failedNow && 'text-danger-fg')}>
                {/* A failed step is never « en cours »; the tag stays glued to its value when wrapping. */}
                <span className="whitespace-nowrap">{failedNow ? T.failedStepTag : T.currentStepTag} :</span> {STEP_LABELS[detail.currentStepKey]}
                {detail.currentTaskKey ? ` (${T.taskRef(detail.currentTaskKey)})` : ''}
              </span>
            )}
          </>
        }
        secondaryActions={hasSecondary ? secondaryActions : undefined}
        primaryAction={primaryAction}
        menu={menu}
      />

      {failure && (
        <Alert
          tone="danger"
          title={failure.stepLabel ? T.failedTitle(failure.stepLabel) : undefined}
          actions={
            failedNow ? (
              <Button variant="primary" icon="retry" title={T.retryHint} busy={busyAction === 'retry'} disabled={busyAction !== null} onClick={retry}>
                {T.retry}
              </Button>
            ) : undefined
          }
        >
          <div>{failure.cause}</div>
          {failedNow && <div className="mt-1 text-fg-muted">{T.failedNext}</div>}
          {failure.stepLabel && (
            <div className="mt-1">
              {/* Same show/hide control as the chat history and the log details: ghost button + chevron. */}
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3"
                icon={showRaw ? 'chevron-down' : 'chevron-right'}
                aria-expanded={showRaw}
                aria-controls="failure-details"
                onClick={() => setShowRaw((o) => !o)}
              >
                {T.details}
              </Button>
              {showRaw && (
                <pre id="failure-details" className="mt-1 whitespace-pre-wrap break-words font-mono text-caption text-fg-soft">
                  {failure.raw}
                </pre>
              )}
            </div>
          )}
        </Alert>
      )}
      {actionError && <Alert tone="danger">{actionError}</Alert>}
      <Toast message={retryNotice && !failure ? retryNotice : null} busy icon="check" tone="accent" />
      <div role="status" className="sr-only">
        {specFresh && detail.status === 'spec_ready' ? T.specReadyNotice : ''}
      </div>

      {/* Same state header on every tab; the button only where it leads somewhere else. */}
      {awaitingDeploy && (
        <Alert
          tone="success"
          actions={
            // Leads to the approval, never duplicates it: « Approuver » exists once, in the Déploiement tab.
            activeTab !== 'deploy' ? (
              <Button variant="primary" iconRight="arrow-right" onClick={() => setTab('deploy')}>
                {T.buildDoneGo}
              </Button>
            ) : undefined
          }
        >
          {T.buildDoneBanner}
        </Alert>
      )}

      <Tabs
        label={T.projectTabsLabel}
        idPrefix="project"
        scrollLabels={{ prev: T.tabsPrev, next: T.tabsNext }}
        value={activeTab}
        onChange={setTab}
        tabs={TABS.map((t) => ({
          id: t,
          // The approval waits in « Déploiement »: on a phone that tab is scrolled into view.
          attention: t === 'deploy' && awaitingDeploy,
          label: (
            <>
              {T.tabs[t]}
              {t === 'deploy' && awaitingDeploy && <span className="sr-only"> ({T.tabDeployReady})</span>}
              {t === 'apercu' && appRunning && <span className="sr-only"> ({T.appRunning})</span>}
            </>
          ),
          indicator:
            (t === 'deploy' && awaitingDeploy) || (t === 'apercu' && appRunning) ? (
              <span aria-hidden="true" className={cx('h-2 w-2 rounded-full bg-success-solid', t === 'apercu' && 'animate-pulse')} />
            ) : undefined,
        }))}
      />

      <TabPanel idPrefix="project" id={activeTab} className="space-y-4">
        {activeTab === 'cadrage' && (
          <>
            {detail.status === 'spec_ready' && !specBusy && (
              <SpecPreview
                projectId={id}
                version={`${detail.status}-${detail.specGenerating}`}
                fresh={specFresh}
                onOpenArtifacts={() => setTab('artifacts')}
              />
            )}
            <ChatPanel
              projectId={id}
              messages={detail.messages}
              kind="cadrage"
              /* A reply in draft writes the SPEC as soon as the assistant has no question left: said before sending. */
              placeholder={detail.status === 'draft' && readyForSpec ? T.chatPlaceholderSpec : undefined}
              /* The SPEC appears above the conversation: a phone stays down here, so the bar says so and leads up to it
                 (on request only — the page never scrolls by itself). */
              notice={
                specFresh && canValidate && !specBusy ? (
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="inline-flex items-start gap-1.5 text-caption text-success-fg">
                      <Icon name="check" className="mt-0.5 shrink-0" />
                      {T.specReadyInChat}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="arrow-up"
                      onClick={() => {
                        const el = document.getElementById(SPEC_PREVIEW_ID);
                        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        el?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
                      }}
                    >
                      {T.specJump}
                    </Button>
                  </div>
                ) : undefined
              }
              sendSecondary={(readyForSpec && detail.status === 'draft') || canValidate}
              /* A typed reply in draft: « Générer la spécification » sends it then writes the SPEC (one action instead of two), « Envoyer » stays secondary. */
              draftSecondary={detail.status === 'draft'}
              disabled={!inCadrage || quotaLimited}
              disabledHint={quotaLimited ? T.chatQuotaHint : !inCadrage ? T.chatClosedHint : undefined}
              draftHint={inCadrage ? (canValidate ? T.unsentDraftHintSpec : T.unsentDraftHint) : undefined}
              onSent={() => {
                if (detail.status === 'draft' && !quotaLimited) setSpecAfterReply((cur) => cur ?? { count: cadrageMsgs.length, always: false });
              }}
              headerActions={(hasDraft: boolean, sendDraft: () => Promise<boolean>) =>
                inCadrage ? (
                  <>
                    <Button
                      /* Primary when it is the next move. With a typed reply in draft, it sends the reply first
                         (one action instead of two); otherwise « Envoyer » takes the primary role. */
                      variant={detail.status === 'draft' && (readyForSpec || hasDraft || specBusy) ? 'primary' : 'secondary'}
                      icon={canValidate ? 'refresh' : 'file'}
                      title={specBusy ? T.specGenerating : T.specHint}
                      busy={specBusy}
                      busyLabel={specAfterReply?.always ? T.specAfterReplyBusy : T.specGenerating}
                      onClick={() =>
                        hasDraft && detail.status === 'draft'
                          ? void sendDraft().then((ok) => ok && setSpecAfterReply({ count: cadrageMsgs.length, always: true }))
                          : act('spec', async () => {
                              await api.generateSpec(id);
                              patchDetail(id, { specGenerating: true });
                            })
                      }
                      disabled={quotaLimited || detail.messages.filter((m) => m.sessionKind === 'cadrage' && m.role === 'assistant').length === 0}
                    >
                      {/* One stable label: with a typed reply it sends it first, once a SPEC exists it rewrites it (icon + tooltip say so). */}
                      {T.generateSpec}
                    </Button>
                    {/* The launch action stays in this sticky bar: always on screen, never scrolled away. */}
                    {canValidate && validateButton(hasDraft ? 'secondary' : 'primary')}
                  </>
                ) : undefined
              }
            />
            {inCadrage && <BuildOptions detail={detail} onChange={setDetail} />}
            <AccessPanel projectId={id} />
          </>
        )}
        {activeTab === 'pipeline' && (
          <>
            {/* The quick change only once the build is done (never while it runs or has failed) — and
                then on top, on the first screen, since the progress is complete. */}
            {['deployed', 'awaiting_deploy_approval'].includes(detail.status) && <MicroPanel projectId={id} requests={detail.microRequests} />}
            <PipelinePanel detail={detail} />
          </>
        )}
        {activeTab === 'artifacts' && <ArtifactsPanel projectId={id} workspacePath={detail.workspacePath} />}
        {activeTab === 'apercu' && <AppPanel detail={detail} />}
        {activeTab === 'deploy' && <DeployPanel detail={detail} />}
      </TabPanel>

      {showImprove && (
        <ImproveModal
          onClose={() => setShowImprove(false)}
          busy={busyAction === 'reopen'}
          error={actionError}
          onSubmit={(request, design) => {
            act('reopen', async () => {
              await api.reopen(id, request, {
                designUrl: design.designUrl.trim() || undefined,
                designContent: design.designContent.trim() || undefined,
              });
              setShowImprove(false);
              setTab('cadrage');
            });
          }}
        />
      )}

      {confirm === 'validate' && (
        <ConfirmDialog
          title={T.validateTitle}
          description={T.validateDesc(detail.size ? SIZE_LABELS[detail.size] : T.sizeAuto)}
          confirmLabel={T.validateGo}
          cancelLabel={T.back}
          confirmVariant="primary"
          busy={busyAction === 'validate'}
          onClose={() => setConfirm(null)}
          onConfirm={() =>
            act('validate', async () => {
              try {
                await api.validateSpec(id);
                setTab('pipeline');
              } finally {
                setConfirm(null); // on error, the banner under the header shows why
              }
            })
          }
        />
      )}
      {confirm === 'abandon' && (
        <ConfirmDialog
          title={T.abandonTitle}
          description={T.abandonDesc}
          confirmLabel={T.abandonGo}
          cancelLabel={T.back}
          confirmVariant="danger"
          busy={busyAction === 'cancel'}
          onClose={() => setConfirm(null)}
          onConfirm={() =>
            act('cancel', async () => {
              try {
                await api.cancel(id);
              } finally {
                setConfirm(null);
              }
            })
          }
        />
      )}
    </div>
  );
}
