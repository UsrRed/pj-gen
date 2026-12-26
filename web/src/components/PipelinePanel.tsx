import { useEffect, useMemo, useRef, useState } from 'react';
import { PIPELINE_ORDER, phaseRank, type ProjectDetail, type StepKey, type StepRunDto, type TaskDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { STEP_LABELS, TASK_PHASE_HINTS, TASK_PHASE_LABELS, T } from '../i18n/fr.js';
import { fmtDuration, fmtTokens, tokensTitle } from '../lib/format.js';
import { describeError } from '../lib/errorText.js';
import { LogViewer } from './LogViewer.js';
import { TASK_PHASE_TONES } from './badges.js';
import { Badge, Button, Card, cx, Icon, ProgressBar, Section, StatusIcon } from '../ui/index.js';

/** Keys a pending task is still waiting on — contract deps, ordering relations, then the phase barrier. */
function blockersOf(task: TaskDto, all: TaskDto[]): string[] {
  const byKey = new Map(all.map((t) => [t.taskKey, t]));
  const edges = [...new Set([...task.dependsOn, ...(task.after ?? [])])].filter((k) => byKey.get(k)?.status !== 'done');
  if (edges.length) return edges;
  const earlier = all.filter((t) => t.status !== 'done' && phaseRank(t.phase) < phaseRank(task.phase));
  return earlier.length ? [TASK_PHASE_LABELS[earlier[0].phase]] : [];
}

type StepUiState = 'done' | 'active' | 'pending' | 'failed' | 'paused';

/** A frieze, not a stack of boxes: only the live, failed or paused step gets a tinted background. */
const STATE_COLORS: Record<StepUiState, string> = {
  done: 'text-fg-soft',
  active: 'bg-accent-bg text-fg',
  failed: 'bg-danger-bg text-fg',
  paused: 'bg-warning-bg text-fg',
  pending: 'text-fg-muted',
};

export function PipelinePanel({ detail }: { detail: ProjectDetail }) {
  const [selectedRun, setSelectedRun] = useState<number | null>(null);
  const [selectedStep, setSelectedStep] = useState<StepKey | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const logsRef = useRef<HTMLDivElement>(null);

  const runsByStep = useMemo(() => {
    const m = new Map<StepKey, StepRunDto[]>();
    for (const r of detail.stepRuns) {
      const arr = m.get(r.stepKey) ?? [];
      arr.push(r);
      m.set(r.stepKey, arr);
    }
    return m;
  }, [detail.stepRuns]);

  // A parallel batch has several runs alive at once: keep them all so the operator can
  // switch between live sessions instead of silently following whichever came first.
  const liveRuns = detail.stepRuns.filter((r) => r.status === 'running');
  const liveRun = liveRuns[0];
  // The last steps finished, newest first: recapped in the log frame while the live step is still silent.
  const recentDone = detail.stepRuns
    .filter((r) => r.status === 'succeeded')
    .sort((a, b) => b.id - a.id)
    .slice(0, 3);
  const latestRun = detail.stepRuns.reduce<StepRunDto | undefined>((a, r) => (!a || r.id > a.id ? r : a), undefined);
  const shownRun = selectedRun ?? liveRun?.id ?? latestRun?.id ?? null;
  // A new live session (relaunch, next step) takes over the log view: never keep showing a stale crash.
  useEffect(() => {
    if (liveRun?.id !== undefined) setSelectedRun(null);
  }, [liveRun?.id]);

  const stepState = (key: StepKey): StepUiState => {
    const runs = runsByStep.get(key) ?? [];
    const idx = PIPELINE_ORDER.indexOf(key);
    const curIdx = detail.currentStepKey ? PIPELINE_ORDER.indexOf(detail.currentStepKey) : -1;
    if (runs.some((r) => r.status === 'running')) return 'active';
    if (runs.some((r) => r.status === 'paused_limit') && detail.status === 'paused_limit') return 'paused';
    if (detail.status === 'failed' && detail.currentStepKey === key) return 'failed';
    if (curIdx >= 0 && idx < curIdx) return 'done';
    if (curIdx === idx && (detail.status === 'building' || detail.status === 'paused_limit')) return 'active';
    const doneStatuses = ['awaiting_deploy_approval', 'deploying', 'deploy_failed', 'deployed'];
    if (doneStatuses.includes(detail.status)) return 'done';
    if (runs.length > 0 && runs[runs.length - 1].status === 'succeeded') {
      if (key !== 'implement_task') return 'done';
      if (detail.tasksTotal > 0 && detail.tasksDone === detail.tasksTotal) return 'done';
    }
    return 'pending';
  };

  const total = PIPELINE_ORDER.length;
  const allDone = ['awaiting_deploy_approval', 'deploying', 'deploy_failed', 'deployed'].includes(detail.status);
  const curIdx = detail.currentStepKey ? PIPELINE_ORDER.indexOf(detail.currentStepKey) : -1;
  const doneCount = allDone ? total : Math.max(0, curIdx);
  const failedNow = detail.status === 'failed' || detail.status === 'deploy_failed';
  const counter = allDone
    ? `${total}/${total}`
    : curIdx >= 0
      ? T.stepCounter(curIdx + 1, total, STEP_LABELS[PIPELINE_ORDER[curIdx]]) +
        (PIPELINE_ORDER[curIdx] === 'implement_task' && detail.tasksTotal > 0 ? ` (${detail.tasksDone}/${detail.tasksTotal} tâches)` : '')
      : null;

  const focusStep = selectedStep;
  const focusRuns = focusStep ? (runsByStep.get(focusStep) ?? []) : [];
  const focusLast = focusRuns[focusRuns.length - 1];
  const focusState = focusStep ? stepState(focusStep) : null;
  const projectFailure = detail.errorMessage ? describeError(detail.errorMessage) : null;

  const openStep = (key: StepKey) => {
    setSelectedStep((cur) => (cur === key ? null : key));
    const runs = runsByStep.get(key) ?? [];
    const last = runs[runs.length - 1];
    if (last) setSelectedRun(last.id);
  };

  const pct = Math.round((doneCount / total) * 100);
  const summary = allDone ? T.buildDoneSummary(total) : failedNow && counter ? `${counter} — ${T.stepRunStatus.failed}` : counter;

  return (
    <div className="space-y-4">
      <Card>
        {counter && (
          <div className="mb-3">
            <div className={cx('flex justify-between gap-3', failedNow ? 'text-danger-fg' : 'text-fg-soft')}>
              {/* Announced on change: the current step is spoken without opening the logs. */}
              <span role="status" aria-live="polite" className="flex items-center gap-2 font-medium">
                {failedNow && <Icon name="circle-x" />}
                {summary}
              </span>
              <span className="shrink-0 whitespace-nowrap text-caption tabular-nums text-fg-muted">{pct}&nbsp;%</span>
            </div>
            <ProgressBar className="mt-1.5" value={pct} tone={failedNow ? 'danger' : allDone ? 'success' : 'accent'} label={`${T.progress} ${pct} %`} />
          </div>
        )}
        {/* Phone: one step per row (no ragged wrapping). From sm: a wrapping frieze. */}
        <ol className="grid grid-cols-1 gap-1 sm:flex sm:flex-wrap" aria-label={T.stepsListLabel}>
          {PIPELINE_ORDER.map((key) => {
            const state = stepState(key);
            const runs = runsByStep.get(key) ?? [];
            const last = runs[runs.length - 1];
            const clickable = Boolean(last) || state === 'failed';
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => clickable && openStep(key)}
                  disabled={!clickable}
                  aria-expanded={clickable ? selectedStep === key : undefined}
                  aria-current={state === 'active' ? 'step' : undefined}
                  className={cx(
                    'flex min-h-11 w-full items-center gap-2 rounded-md px-2.5 text-left sm:w-auto',
                    STATE_COLORS[state],
                    clickable ? 'hover:bg-surface-3' : 'cursor-default',
                    selectedStep === key && 'ring-2 ring-inset ring-accent-border',
                  )}
                  title={clickable ? T.stepDetail : state === 'done' ? T.stepDoneNoLog : T.stepNotRun}
                >
                  <StatusIcon state={state} label={`${T.stepStateLabels[state]} :`} />
                  <span>{STEP_LABELS[key]}</span>
                  {key === 'implement_task' && detail.tasksTotal > 0 && (
                    <span className="text-caption text-fg-muted">
                      {detail.tasksDone}/{detail.tasksTotal}
                    </span>
                  )}
                  {last && state !== 'pending' && <span className="text-caption text-fg-muted">{fmtDuration(last.startedAt, last.endedAt)}</span>}
                  {/* Checked without an AI session (or skipped by the template): say so, not a silent grey item. */}
                  {!last && state === 'done' && <span className="text-caption text-fg-muted">{T.stepDoneNoLogShort}</span>}
                  {clickable && <Icon name={selectedStep === key ? 'chevron-down' : 'chevron-right'} className="ml-auto text-fg-muted sm:ml-0" />}
                </button>
              </li>
            );
          })}
        </ol>
        {focusStep && (
          <div className={cx('mt-3 rounded-md p-3', focusState === 'failed' ? 'bg-danger-bg' : 'bg-surface-2')}>
            <div className="font-semibold text-fg">{STEP_LABELS[focusStep]}</div>
            {focusState === 'failed' && projectFailure && <div className="mt-1 text-fg-soft">{projectFailure.cause}</div>}
            {focusLast ? (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-caption text-fg-soft">
                <dt className="text-fg-muted">État</dt>
                <dd>{T.stepRunStatus[focusLast.status] ?? focusLast.status}</dd>
                <dt className="text-fg-muted">{T.stepDuration}</dt>
                <dd>{fmtDuration(focusLast.startedAt, focusLast.endedAt)}</dd>
                <dt className="text-fg-muted">{T.stepAttempts}</dt>
                <dd>{focusRuns.length}</dd>
                {focusLast.errorMessage && (
                  <>
                    <dt className="text-fg-muted">Erreur</dt>
                    <dd className="break-words">{focusLast.errorMessage}</dd>
                  </>
                )}
              </dl>
            ) : (
              <div className="mt-1 text-caption text-fg-muted">{T.stepNotRun}</div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {focusState === 'failed' && (
                <Button
                  variant="primary"
                  icon="retry"
                  title={T.retryHint}
                  busy={retrying}
                  onClick={() => {
                    setRetrying(true);
                    setRetryError(null);
                    api
                      .retry(detail.id)
                      .then(() => setSelectedStep(null))
                      .catch((e: Error) => setRetryError(e.message))
                      .finally(() => setRetrying(false));
                  }}
                >
                  {T.retry}
                </Button>
              )}
              {focusLast && (
                <Button variant="ghost" iconRight="arrow-down" onClick={() => logsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  {T.stepShowLogs}
                </Button>
              )}
            </div>
            {retryError && <div className="mt-2 text-danger-fg">{retryError}</div>}
          </div>
        )}
        {liveRuns.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-caption text-warning-fg">{T.parallelRuns(liveRuns.length)}</span>
            {liveRuns.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRun(r.id)}
                aria-pressed={shownRun === r.id}
                className={cx(
                  'min-h-9 rounded-sm px-2.5 font-mono text-caption pointer-coarse:min-h-11',
                  shownRun === r.id ? 'bg-accent-bg text-accent-fg' : 'bg-surface-2 text-fg-muted hover:bg-surface-3',
                )}
              >
                {r.taskKey ?? STEP_LABELS[r.stepKey]}
              </button>
            ))}
          </div>
        )}
      </Card>

      {detail.tasks.length > 0 && (
        <Section title={T.tasks} description={T.tasksHint}>
          <ul className="space-y-1">
            {detail.tasks.map((t) => {
              // Why a task hasn't started yet: the keys (or phase) it is still waiting on.
              const blockers = blockersOf(t, detail.tasks);
              const taskRuns = detail.stepRuns.filter((r) => r.taskKey === t.taskKey);
              const last = taskRuns[taskRuns.length - 1];
              const state: StepUiState = t.status === 'done' ? 'done' : t.status === 'in_progress' ? 'active' : t.status === 'failed' ? 'failed' : 'pending';
              return (
                <li key={t.taskKey} className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-0.5">
                  <StatusIcon state={state} label={`${T.taskStateLabels[state]} :`} />
                  <span className="font-mono text-caption text-fg-muted">{t.taskKey}</span>
                  <button
                    type="button"
                    className={cx('min-w-0 truncate text-left', last && 'hover:underline', t.status === 'in_progress' ? 'text-fg' : 'text-fg-soft')}
                    onClick={() => last && setSelectedRun(last.id)}
                    disabled={!last}
                  >
                    {t.title}
                  </button>
                  {t.phase !== 'core' && (
                    <Badge tone={TASK_PHASE_TONES[t.phase]} title={TASK_PHASE_HINTS[t.phase]}>
                      {TASK_PHASE_LABELS[t.phase]}
                    </Badge>
                  )}
                  {t.status === 'pending' && blockers.length > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-caption text-fg-muted" title={T.taskWaitingFor}>
                      <Icon name="clock" size={14} />
                      {T.taskWaitingShort(blockers.join(', '))}
                    </span>
                  )}
                  {t.commitSha && <span className="ml-auto font-mono text-caption text-fg-muted">{t.commitSha.slice(0, 8)}</span>}
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <div ref={logsRef} className="scroll-mt-24">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <h3 className="text-title font-semibold text-fg">{T.logs}</h3>
          {shownRun !== null && (
            <RunMeta run={detail.stepRuns.find((r) => r.id === shownRun)} live={liveRun?.id === shownRun} runs={detail.stepRuns} />
          )}
        </div>
        <LogViewer
          runId={shownRun}
          live={shownRun !== null && liveRuns.some((r) => r.id === shownRun)}
          emptyHint={(() => {
            const r = detail.stepRuns.find((x) => x.id === shownRun);
            return r && r.status === 'running' ? T.stepStarting(STEP_LABELS[r.stepKey]) : undefined;
          })()}
          emptyDetail={
            // While the live step has nothing to show yet, the frame recaps what was just finished.
            shownRun !== null && liveRuns.some((r) => r.id === shownRun) && recentDone.length > 0 ? (
              <ul className="mx-auto w-fit space-y-1 text-caption text-fg-muted" aria-label={T.recentDoneLabel}>
                {recentDone.map((r) => (
                  <li key={r.id} className="flex items-center gap-1.5">
                    <Icon name="circle-check" size={14} className="shrink-0 text-success-fg" />
                    {T.stepDoneIn(r.taskKey && /\d/.test(r.taskKey) ? `${STEP_LABELS[r.stepKey]} ${r.taskKey}` : STEP_LABELS[r.stepKey], fmtDuration(r.startedAt, r.endedAt))}
                  </li>
                ))}
              </ul>
            ) : undefined
          }
        />
      </div>
    </div>
  );
}

/** Attempt number counted over every run of the same step/task, so a relaunch reads « tentative 3 »
 *  after two failed ones instead of restarting at 1 (run.attempt is per execution). */
function attemptNumber(run: StepRunDto, runs: StepRunDto[] | undefined): number {
  if (!runs) return run.attempt;
  const same = runs.filter((r) => r.stepKey === run.stepKey && (r.taskKey ?? null) === (run.taskKey ?? null) && r.id <= run.id);
  return Math.max(run.attempt, same.length);
}

/** First line of a run's failure cause, kept short for the meta line (the full text is in the step detail). */
function shortCause(raw: string): string {
  const line = describeError(raw).cause.split('\n')[0].trim();
  return line.length > 80 ? `${line.slice(0, 79)}…` : line;
}

export function RunMeta({ run, live, runs }: { run?: StepRunDto; live: boolean; runs?: StepRunDto[] }) {
  if (!run) return null;
  const hasTokens = Boolean(run.tokens?.total);
  const attempt = attemptNumber(run, runs);
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-caption text-fg-muted">
      {live && <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-solid" />}
      {STEP_LABELS[run.stepKey]}
      {/* Only real task numbers (T01, M02…): an internal sub-key (« audit ») would just repeat the step name. */}
      {run.taskKey && /\d/.test(run.taskKey) ? ` ${run.taskKey}` : ''} · {T.stepRunStatus[run.status] ?? run.status}
      {/* A first attempt carries no information: the count only shows once the step was retried. */}
      {attempt > 1 && (
        <>
          {' · '}
          <span title={T.attemptHint} className="cursor-help underline decoration-dotted underline-offset-2">
            {T.attemptN(attempt)}
          </span>
        </>
      )}
      {run.numTurns > 0 ? ` · ${T.turns(run.numTurns)}` : ''}
      {hasTokens && (
        <>
          {' · '}
          <span title={tokensTitle(run.tokens)} className="decoration-dotted underline-offset-2 pointer-fine:cursor-help pointer-fine:underline">
            {T.tokens} : {fmtTokens(run.tokens)}
          </span>
        </>
      )}
      {/* The same cause as the failure banner (its message), the generic kind only when there is none. */}
      {run.errorMessage ? ` · ${shortCause(run.errorMessage)}` : run.errorKind ? ` · ${T.errorKinds[run.errorKind] ?? run.errorKind}` : ''}
    </span>
  );
}
