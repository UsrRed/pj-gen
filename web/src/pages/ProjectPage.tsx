import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Markdown } from '../components/Markdown.js';
import { PROJECT_SIZES, REOPENABLE_STATUSES, type MicroRequestDto, type ProjectDetail, type ProjectSize } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { StatusBadge } from '../components/StatusBadge.js';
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
import { MICRO_STATUS_STYLE } from '../components/badges.js';
import { ConfirmButton, ConfirmDialog, Spinner } from '../components/ConfirmButton.js';
import { describeError } from '../lib/errorText.js';

type Tab = 'cadrage' | 'pipeline' | 'artifacts' | 'apercu' | 'deploy';

const DEPLOY_STATUSES = ['awaiting_deploy_approval', 'deploying', 'deploy_failed', 'deployed'];

/** Tab opened when arriving on the page. Never re-applied on status changes: the page must not switch tab on its own. */
function initialTab(status: string): Tab {
  if (status === 'draft' || status === 'spec_ready') return 'cadrage';
  return DEPLOY_STATUSES.includes(status) ? 'deploy' : 'pipeline';
}

/** Read-only preview of docs/SPEC.md right in the Cadrage tab, so it can be reviewed before launching. */
function SpecPreview({
  projectId,
  version,
  onOpenArtifacts,
  validateAction,
  scrollIntoViewOnLoad,
  onScrolled,
}: {
  projectId: string;
  version: string;
  onOpenArtifacts: () => void;
  /** The next step, right where the SPEC is read: never out of sight at the top of the page. */
  validateAction?: React.ReactNode;
  /** Just generated in this visit: bring it on screen (on a phone the page sits at the chat input, below). */
  scrollIntoViewOnLoad?: boolean;
  onScrolled?: () => void;
}) {
  const [content, setContent] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    void api
      .artifactFile(projectId, 'docs/SPEC.md')
      .then((r) => setContent(r.content))
      .catch(() => setContent(null));
  }, [projectId, version]);
  useEffect(() => {
    const el = sectionRef.current;
    if (!content || !scrollIntoViewOnLoad || !el) return;
    const top = el.getBoundingClientRect().top;
    // Only when the heading is out of sight (above, or pushed below the fold).
    if (top < 64 || top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onScrolled?.();
  }, [content, scrollIntoViewOnLoad, onScrolled]);
  // SPEC unreadable for now: the next step must still be reachable.
  if (!content) return validateAction ? <div className="flex flex-col sm:flex-row">{validateAction}</div> : null;
  return (
    <section ref={sectionRef} className="card scroll-mt-20 p-4" aria-labelledby="spec-preview-title">
      <h2 id="spec-preview-title" className="text-base font-semibold text-zinc-100">
        <button className="min-h-11 text-left" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span aria-hidden="true" className="mr-1.5 text-zinc-400">{open ? '▾' : '▸'}</span>
          {T.specPreview}
        </button>
      </h2>
      <p className="text-sm text-zinc-300">{T.specPreviewHint}</p>
      {open && (
        <div className="prose-chat mt-3 max-h-[28rem] overflow-y-auto rounded-lg bg-zinc-950/50 px-4 py-3">
          <Markdown>{content}</Markdown>
        </div>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        {validateAction}
        <button className="btn-ghost min-h-11 justify-center" onClick={onOpenArtifacts}>
          {T.specPreviewOpen}
        </button>
      </div>
    </section>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="card w-full max-w-xl border-zinc-700 bg-zinc-900 p-5" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">{T.improveTitle}</h2>
        <p className="mt-1 text-sm text-zinc-400">{T.improveDesc}</p>
        <textarea className="input mt-3 min-h-36" placeholder={T.improvePlaceholder} value={request} onChange={(e) => setRequest(e.target.value)} autoFocus />
        <div className="mt-3">
          <DesignFields value={design} onChange={setDesign} />
        </div>
        {error && <div className="mt-2 text-sm text-red-400">{error}</div>}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            {T.cancel}
          </button>
          <button className="btn-primary" disabled={busy || !request.trim()} onClick={() => onSubmit(request.trim(), design)}>
            {busy ? T.loading : T.improveSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}

/** « Autres actions » menu of the header: the rare, destructive actions, one click away. */
function MoreActions({ disabled, busy, onAbandon }: { disabled: boolean; busy: boolean; onAbandon: () => void }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent | KeyboardEvent) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  return (
    <details ref={ref} className="relative">
      <summary title={T.abandon} className="btn-ghost min-h-11 w-full cursor-pointer list-none justify-center sm:w-auto [&::-webkit-details-marker]:hidden">
        {busy && <Spinner />} {T.moreActions} <span aria-hidden="true">▾</span>
      </summary>
      <div className="card absolute right-0 z-30 mt-1 w-full min-w-56 border-zinc-700 bg-zinc-900 p-1 shadow-lg shadow-black/30 sm:w-auto">
        <button
          className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm text-red-300 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={disabled}
          onClick={() => {
            if (ref.current) ref.current.open = false;
            onAbandon();
          }}
        >
          {T.abandon}…
        </button>
      </div>
    </details>
  );
}

/** Size and inspiration study: build choices, set during the cadrage, next to the conversation. */
function BuildOptions({ detail, onChange }: { detail: ProjectDetail; onChange: (d: ProjectDetail) => void }) {
  const selectCls = 'input !w-auto min-h-11 max-w-full !py-1.5 text-sm';
  return (
    <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end sm:gap-6" aria-labelledby="build-options-title">
      <h2 id="build-options-title" className="text-sm font-semibold text-zinc-300 sm:basis-full">
        {T.buildOptions}
      </h2>
      <label className="flex min-w-0 flex-col gap-1 text-sm text-zinc-300" title={detail.size ? SIZE_HINTS[detail.size] : T.sizeAutoHint}>
        {T.sizeLabel}
        <select
          className={selectCls}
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
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm text-zinc-300" title={T.sDesignBenchmarkHint}>
        {T.sDesignBenchmark}
        <select
          className={selectCls}
          value={detail.designBenchmark === null ? 'default' : detail.designBenchmark ? 'on' : 'off'}
          onChange={(e) => {
            const v = e.target.value;
            void api.patchProject(detail.id, { designBenchmark: v === 'default' ? null : v === 'on' }).then(onChange);
          }}
        >
          <option value="default">{T.modelDefault}</option>
          <option value="on">{T.projBenchmarkOn}</option>
          <option value="off">{T.projBenchmarkOff}</option>
        </select>
      </label>
    </section>
  );
}

function MicroPanel({ projectId, requests }: { projectId: string; requests: MicroRequestDto[] }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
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
    <details className="card group p-4" open={requests.some((r) => r.status === 'pending' || r.status === 'task_created') || undefined}>
      <summary className="cursor-pointer list-none text-sm font-semibold text-zinc-300">
        <span className="inline-block transition-transform group-open:rotate-90" aria-hidden="true">▸</span> {T.microTitle}
      </summary>
      <div className="mt-3 space-y-3">
      <p className="text-xs text-zinc-400">{T.microDesc}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <textarea
          className="input min-h-16 flex-1 resize-y"
          aria-label={T.microTitle}
          placeholder={T.microPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn-primary self-end whitespace-nowrap" title={T.microTitle} disabled={busy || !text.trim()} onClick={submit}>
          {busy ? (
            <>
              <Spinner /> {T.loading}
            </>
          ) : (
            T.microSubmit
          )}
        </button>
      </div>
      {feedback && <div className="text-xs text-zinc-300">{feedback}</div>}
      {requests.length > 0 && (
        <div className="space-y-1.5">
          {requests.slice(0, 8).map((r) => (
            <div key={r.id} className="flex items-center gap-2 text-xs">
              <span className={`shrink-0 rounded-full px-2 py-0.5 font-medium ${MICRO_STATUS_STYLE[r.status]}`}>
                {T.microStatus[r.status]}
              </span>
              {r.taskKey && <span className="shrink-0 font-mono text-zinc-500">{r.taskKey}</span>}
              {r.source === 'issue' && (
                <Link to={`/projects/${projectId}/issues/${r.issueId}`} className="shrink-0 text-zinc-600 underline hover:text-indigo-300">
                  issue #{r.issueId}
                </Link>
              )}
              <span className="truncate text-zinc-400" title={r.errorMessage ?? r.request}>
                {r.request}
              </span>
            </div>
          ))}
        </div>
      )}
      </div>
    </details>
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
  const patchDetail = useStore((s) => s.patchDetail);
  const appRunning = useStore((s) => s.app.running);
  // Short acknowledgement after « Relancer l'étape échouée », so the click never looks unheard.
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!retryNotice) return;
    const t = setTimeout(() => setRetryNotice(null), 8000);
    return () => clearTimeout(t);
  }, [retryNotice]);
  useSse(id);

  // A SPEC generated during this visit is brought on screen once it appears (it is inserted above
  // the chat, while the page is still scrolled down at the input on a phone).
  const specBusyNow = Boolean(detail?.id === id && detail.specGenerating) || busyAction === 'spec';
  const wasSpecBusy = useRef(false);
  const [specJustGenerated, setSpecJustGenerated] = useState(false);
  useEffect(() => {
    if (specBusyNow) wasSpecBusy.current = true;
    else if (wasSpecBusy.current) {
      wasSpecBusy.current = false;
      setSpecJustGenerated(true);
    }
  }, [specBusyNow]);
  const clearSpecJustGenerated = useCallback(() => setSpecJustGenerated(false), []);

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

  if (!detail || detail.id !== id) return <div className="p-10 text-center text-zinc-500">{T.loading}</div>;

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

  const specBusy = detail.specGenerating || busyAction === 'spec';
  const validateButton = (
    <button
      className="btn-primary min-h-11 justify-center"
      disabled={specBusy || busyAction !== null}
      onClick={() => setConfirm('validate')}
    >
      {busyAction === 'validate' ? (
        <>
          <Spinner /> Lancement…
        </>
      ) : (
        T.validateSpec
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Blocking banners only: the always-on quota gauge lives on the dashboard. */}
      <QuotaBanner gauge={false} />

      {/* One header grid in every state: title + status on one line, plain metadata under it,
          actions always in the same right-hand zone (full-width column on a phone). */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 break-words text-xl font-bold">{detail.title}</h1>
            <StatusBadge status={detail.status} />
            {detail.iteration > 1 && (
              <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-300">
                {T.iteration(detail.iteration)}
              </span>
            )}
          </div>
          {/* Spacing, not « · » separators: a wrapped line never ends on a lone dot. */}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm text-zinc-400">
            <span className="hidden break-all sm:inline">{detail.slug}</span>
            <span title={detail.size ? `${SIZE_HINTS[detail.size]}${['draft', 'spec_ready'].includes(detail.status) ? '' : `\n${T.sizeFrozen}`}` : T.sizeAutoHint}>
              {T.sizeTag} : {detail.size ? SIZE_LABELS[detail.size] : T.sizeAutoShort}
            </span>
            {detail.model && (
              <span title={T.modelForceHint}>
                {T.model} : {MODEL_LABELS[detail.model] ?? detail.model}
              </span>
            )}
            {Boolean(detail.tokens?.total) && (
              <span title={tokensTitle(detail.tokens)} className="cursor-help underline decoration-dotted underline-offset-2">
                {T.tokens} : {fmtTokens(detail.tokens)}
              </span>
            )}
            {detail.currentStepKey && (
              <span>
                {STEP_LABELS[detail.currentStepKey]}
                {detail.currentTaskKey ? ` ${detail.currentTaskKey}` : ''}
              </span>
            )}
          </div>
        </div>

        {/* Phone: one full-width column. From sm: a single aligned row, all buttons the same height. */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:shrink-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end [&>button]:min-h-11 [&>button]:justify-center">
          {(detail.status === 'failed' || detail.status === 'deploy_failed') && (
            <button className="btn-primary" title={T.retryHint} disabled={busyAction !== null} onClick={() => act('retry', async () => {
              const step = failure?.stepLabel ?? null;
              await api.retry(id);
              setTab('pipeline');
              setRetryNotice(T.retryStarted(step));
            })}>
              {busyAction === 'retry' ? <Spinner /> : <span aria-hidden="true">↻</span>} {T.retry}
            </button>
          )}
          {/* In the Cadrage tab it sits under the SPEC itself: one occurrence per screen. */}
          {canValidate && activeTab !== 'cadrage' && validateButton}
          {REOPENABLE_STATUSES.includes(detail.status) && (
            <button
              className="btn-ghost"
              title={T.improveHint}
              disabled={busyAction !== null}
              onClick={() => setShowImprove(true)}
            >
              {T.improve}
            </button>
          )}
          {(detail.status === 'building' || detail.status === 'queued') && (
            <button className="btn-ghost" disabled={busyAction !== null} onClick={() => act('pause', () => api.pause(id))}>
              {T.pause}
            </button>
          )}
          {(detail.status === 'paused_user' || detail.status === 'interrupted') && (
            <button className="btn-primary" disabled={busyAction !== null} onClick={() => act('resume', () => api.resume(id))}>
              {T.resume}
            </button>
          )}
          {detail.status === 'canceled' && (
            <span title={T.deleteProjectHint}>
              <ConfirmButton
                className="btn-danger"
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
          {/* Rare and destructive: one click away, in every state where it applies, never a red button. */}
          {!['deployed', 'canceled'].includes(detail.status) && (
            <MoreActions disabled={busyAction !== null} busy={busyAction === 'cancel'} onAbandon={() => setConfirm('abandon')} />
          )}
        </div>
      </div>

      {failure && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {failure.stepLabel && <div className="font-semibold">{T.failedTitle(failure.stepLabel)}</div>}
          <div className={failure.stepLabel ? 'mt-0.5' : ''}>{failure.cause}</div>
          {(detail.status === 'failed' || detail.status === 'deploy_failed') && <div className="mt-1 text-red-100/80">{T.failedNext}</div>}
          {failure.stepLabel && (
            <details className="mt-2 text-xs text-red-100">
              <summary className="-mx-1 inline-flex min-h-11 cursor-pointer items-center px-1 text-sm underline decoration-red-300/50 underline-offset-4">
                {T.details}
              </summary>
              <pre className="mt-1 whitespace-pre-wrap break-words font-mono">{failure.raw}</pre>
            </details>
          )}
        </div>
      )}
      {actionError && <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">{actionError}</div>}
      <div role="status" aria-live="polite" className="empty:hidden">
        {retryNotice && !failure && (
          <div className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-200">
            <Spinner /> {retryNotice}
          </div>
        )}
      </div>

      {/* Same state header on every tab; the button only where it leads somewhere else. */}
      {awaitingDeploy && (
        <div className="flex min-h-11 flex-wrap items-center gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
          <span>
            <span aria-hidden="true">✓</span> {T.buildDoneBanner}
          </span>
          {/* Leads to the approval, never duplicates it: « Approuver » exists once, in the Déploiement tab. */}
          {activeTab !== 'deploy' && (
            <button className="btn-primary ml-auto" onClick={() => setTab('deploy')}>
              {T.buildDoneGo} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}

      {/* One line on a 390 px phone (tighter padding and 13 px labels below sm, tabs share the width);
          still allowed to wrap as a last resort — a sideways-scrolled bar cut « Déploiement » to « Dé… ». */}
      <nav className="flex flex-wrap gap-y-1 border-b border-zinc-800 sm:gap-x-0.5 [&>button]:flex-1 sm:[&>button]:flex-none" role="tablist">
        {(['cadrage', 'pipeline', 'artifacts', 'apercu', 'deploy'] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={activeTab === t}
            onClick={() => setTab(t)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-t-lg border-b-2 px-1 py-2 text-[13px] font-medium transition-colors sm:px-4 sm:text-sm ${
              activeTab === t
                ? 'border-indigo-400 bg-zinc-900 text-zinc-100'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {T.tabs[t === 'artifacts' ? 'artifacts' : t]}
            {t === 'deploy' && detail.status === 'awaiting_deploy_approval' && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-emerald-400" />}
            {t === 'apercu' && appRunning && <span className="ml-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
          </button>
        ))}
      </nav>

      {activeTab === 'cadrage' && (
        <div className="space-y-4">
        {detail.status === 'spec_ready' && !specBusy && (
          <SpecPreview
            projectId={id}
            version={`${detail.status}-${detail.specGenerating}`}
            onOpenArtifacts={() => setTab('artifacts')}
            validateAction={canValidate ? validateButton : undefined}
            scrollIntoViewOnLoad={specJustGenerated}
            onScrolled={clearSpecJustGenerated}
          />
        )}
        <ChatPanel
          projectId={id}
          messages={detail.messages}
          kind="cadrage"
          sendSecondary={readyForSpec && detail.status === 'draft'}
          disabled={!['draft', 'spec_ready'].includes(detail.status) || quotaLimited}
          disabledHint={
            quotaLimited
              ? 'Quota épuisé — le chat reprendra après la remise à zéro du quota (fenêtre de 5 h).'
              : !['draft', 'spec_ready'].includes(detail.status)
                ? 'Le cadrage est clos (spécification validée).'
                : undefined
          }
          draftHint={['draft', 'spec_ready'].includes(detail.status) ? T.unsentDraftHint : undefined}
          headerActions={(hasDraft: boolean) =>
            ['draft', 'spec_ready'].includes(detail.status) ? (
              <button
                /* Primary when it is the next move; a typed, unsent reply hands that role to « Envoyer ». */
                className={`min-h-11 justify-center whitespace-nowrap ${detail.status === 'draft' && (readyForSpec || specBusy) && !hasDraft ? 'btn-primary' : 'btn-ghost'}`}
                title={specBusy ? T.specGenerating : T.specHint}
                onClick={() =>
                  act('spec', async () => {
                    await api.generateSpec(id);
                    patchDetail(id, { specGenerating: true });
                  })
                }
                disabled={specBusy || quotaLimited || detail.messages.filter((m) => m.sessionKind === 'cadrage' && m.role === 'assistant').length === 0}
              >
                {specBusy ? (
                  <>
                    <Spinner /> {T.specGenerating}
                  </>
                ) : (
                  T.generateSpec
                )}
              </button>
            ) : undefined
          }
        />
        {['draft', 'spec_ready'].includes(detail.status) && <BuildOptions detail={detail} onChange={setDetail} />}
        <AccessPanel projectId={id} />
        </div>
      )}
      {/* Part of the build/deploy tabs, not one more box between the header and the tabs. */}
      {(activeTab === 'pipeline' || activeTab === 'deploy') &&
        ['deployed', 'awaiting_deploy_approval', 'building', 'failed'].includes(detail.status) && (
          <MicroPanel projectId={id} requests={detail.microRequests} />
        )}
      {activeTab === 'pipeline' && <PipelinePanel detail={detail} />}
      {activeTab === 'artifacts' && <ArtifactsPanel projectId={id} workspacePath={detail.workspacePath} />}
      {activeTab === 'apercu' && <AppPanel detail={detail} />}
      {activeTab === 'deploy' && <DeployPanel detail={detail} />}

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
          confirmClassName="btn-primary"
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
          confirmClassName="btn-danger"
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
