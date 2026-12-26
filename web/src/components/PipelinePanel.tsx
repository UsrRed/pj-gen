import { useEffect, useMemo, useRef, useState } from 'react';
import { PIPELINE_ORDER, phaseRank, type ProjectDetail, type StepKey, type StepRunDto, type TaskDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { STEP_LABELS, TASK_PHASE_HINTS, TASK_PHASE_LABELS, TASK_PHASE_STYLE, T } from '../i18n/fr.js';
import { fmtDuration, fmtTokens, tokensTitle } from '../lib/format.js';
import { describeError } from '../lib/errorText.js';
import { LogViewer } from './LogViewer.js';
import { Spinner } from './ConfirmButton.js';

/** Keys a pending task is still waiting on — contract deps, ordering relations, then the phase barrier. */
function blockersOf(task: TaskDto, all: TaskDto[]): string[] {
  const byKey = new Map(all.map((t) => [t.taskKey, t]));
  const edges = [...new Set([...task.dependsOn, ...(task.after ?? [])])].filter((k) => byKey.get(k)?.status !== 'done');
  if (edges.length) return edges;
  const earlier = all.filter((t) => t.status !== 'done' && phaseRank(t.phase) < phaseRank(task.phase));
  return earlier.length ? [TASK_PHASE_LABELS[earlier[0].phase]] : [];
}

function stepIcon(state: 'done' | 'active' | 'pending' | 'failed' | 'paused'): string {
  switch (state) {
    case 'done':
      return '✓';
    case 'active':
      return '●';
    case 'failed':
      return '✗';
    case 'paused':
      return '‖'; // text glyph: ⏸ renders as a coloured emoji
    default:
      return '○';
  }
}

/** A frieze, not a stack of boxes: only the live, failed or paused step gets a tinted background. */
const STATE_COLORS = {
  done: 'text-emerald-400',
  active: 'bg-indigo-500/10 text-indigo-300',
  failed: 'bg-red-500/10 text-red-400',
  paused: 'bg-amber-500/10 text-amber-300',
  pending: 'text-zinc-400',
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
  const latestRun = detail.stepRuns.reduce<StepRunDto | undefined>((a, r) => (!a || r.id > a.id ? r : a), undefined);
  const shownRun = selectedRun ?? liveRun?.id ?? latestRun?.id ?? null;
  // A new live session (relaunch, next step) takes over the log view: never keep showing a stale crash.
  useEffect(() => {
    if (liveRun?.id !== undefined) setSelectedRun(null);
  }, [liveRun?.id]);

  const stepState = (key: StepKey): keyof typeof STATE_COLORS => {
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

  return (
    <div className="space-y-4">
      <div className="card p-4">
        {counter && (
          <div className="mb-3">
            <div className={`flex justify-between gap-3 text-sm ${failedNow ? 'text-red-300' : 'text-zinc-300'}`}>
              <span>
                {/* Neutral summary: the call to action lives once, in the green banner above the tabs. */}
                {allDone ? T.buildDoneSummary(total) : failedNow ? `✗ ${counter} — ${T.stepRunStatus.failed}` : counter}
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-zinc-400">{Math.round((doneCount / total) * 100)}&nbsp;%</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-800" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-all ${failedNow ? 'bg-red-500' : allDone ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                style={{ width: `${(doneCount / total) * 100}%` }}
              />
            </div>
          </div>
        )}
        <ol className="flex flex-wrap gap-x-1 gap-y-1">
          {PIPELINE_ORDER.map((key) => {
            const state = stepState(key);
            const runs = runsByStep.get(key) ?? [];
            const last = runs[runs.length - 1];
            const clickable = Boolean(last) || state === 'failed';
            return (
              <li key={key}>
                <button
                  onClick={() => clickable && openStep(key)}
                  disabled={!clickable}
                  aria-expanded={clickable ? selectedStep === key : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm sm:min-h-9 ${STATE_COLORS[state]} ${
                    clickable ? 'hover:bg-zinc-800/60' : 'cursor-default'
                  } ${selectedStep === key ? 'ring-1 ring-indigo-400/60' : ''}`}
                  title={clickable ? T.stepDetail : state === 'done' ? T.stepDoneNoLog : T.stepNotRun}
                >
                  <span aria-hidden="true">{stepIcon(state)}</span>
                  <span>{STEP_LABELS[key]}</span>
                  {key === 'implement_task' && detail.tasksTotal > 0 && (
                    <span className="text-zinc-400">
                      {detail.tasksDone}/{detail.tasksTotal}
                    </span>
                  )}
                  {last && state !== 'pending' && <span className="text-zinc-400">{fmtDuration(last.startedAt, last.endedAt)}</span>}
                  {/* Checked without an AI session (or skipped by the template): say so, not a silent grey item. */}
                  {!last && state === 'done' && <span className="text-zinc-400">{T.stepDoneNoLogShort}</span>}
                  {clickable && <span aria-hidden="true" className="text-zinc-500">{selectedStep === key ? '▾' : '▸'}</span>}
                </button>
              </li>
            );
          })}
        </ol>
        {focusStep && (
          <div
            className={`mt-3 rounded-lg border p-3 text-sm ${
              focusState === 'failed' ? 'border-red-500/40 bg-red-500/10 text-red-100' : 'border-zinc-800 bg-zinc-950/50 text-zinc-200'
            }`}
          >
            <div className="font-semibold">{STEP_LABELS[focusStep]}</div>
            {focusState === 'failed' && projectFailure && <div className="mt-1">{projectFailure.cause}</div>}
            {focusLast ? (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs text-zinc-300">
                <dt className="text-zinc-400">État</dt>
                <dd>{T.stepRunStatus[focusLast.status] ?? focusLast.status}</dd>
                <dt className="text-zinc-400">{T.stepDuration}</dt>
                <dd>{fmtDuration(focusLast.startedAt, focusLast.endedAt)}</dd>
                <dt className="text-zinc-400">{T.stepAttempts}</dt>
                <dd>{focusRuns.length}</dd>
                {focusLast.errorMessage && (
                  <>
                    <dt className="text-zinc-400">Erreur</dt>
                    <dd className="break-words">{focusLast.errorMessage}</dd>
                  </>
                )}
              </dl>
            ) : (
              <div className="mt-1 text-xs text-zinc-400">{T.stepNotRun}</div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {focusState === 'failed' && (
                <button
                  className="btn-primary"
                  title={T.retryHint}
                  disabled={retrying}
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
                  {retrying ? <Spinner /> : '↻'} {T.retry}
                </button>
              )}
              {focusLast && (
                <button className="btn-ghost" onClick={() => logsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  {T.stepShowLogs} ↓
                </button>
              )}
            </div>
            {retryError && <div className="mt-2 text-xs text-red-300">{retryError}</div>}
          </div>
        )}
        {liveRuns.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3 text-xs">
            <span className="text-amber-300">{T.parallelRuns(liveRuns.length)}</span>
            {liveRuns.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRun(r.id)}
                className={`rounded-full border px-2 py-0.5 font-mono ${
                  shownRun === r.id ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300' : 'border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                {r.taskKey ?? STEP_LABELS[r.stepKey]}
              </button>
            ))}
          </div>
        )}
      </div>

      {detail.tasks.length > 0 && (
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-300">{T.tasks}</h3>
          <ul className="space-y-1">
            {detail.tasks.map((t) => {
              // Why a task hasn't started yet: the keys (or phase) it is still waiting on.
              const blockers = blockersOf(t, detail.tasks);
              const taskRuns = detail.stepRuns.filter((r) => r.taskKey === t.taskKey);
              const last = taskRuns[taskRuns.length - 1];
              const icon = t.status === 'done' ? '✓' : t.status === 'in_progress' ? '●' : t.status === 'failed' ? '✗' : '○';
              const color =
                t.status === 'done' ? 'text-emerald-400' : t.status === 'in_progress' ? 'text-indigo-300' : t.status === 'failed' ? 'text-red-400' : 'text-zinc-400';
              return (
                <li key={t.taskKey} className="flex items-center gap-2 text-sm">
                  <span className={`w-4 ${color}`}>{icon}</span>
                  <span className="font-mono text-xs text-zinc-400">{t.taskKey}</span>
                  <button
                    className={`truncate text-left ${last ? 'hover:underline' : ''} ${t.status === 'in_progress' ? 'text-zinc-100' : 'text-zinc-400'}`}
                    onClick={() => last && setSelectedRun(last.id)}
                    disabled={!last}
                  >
                    {t.title}
                  </button>
                  {t.phase !== 'core' && (
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${TASK_PHASE_STYLE[t.phase]}`} title={TASK_PHASE_HINTS[t.phase]}>
                      {TASK_PHASE_LABELS[t.phase]}
                    </span>
                  )}
                  {t.status === 'pending' && blockers.length > 0 && (
                    <span className="shrink-0 font-mono text-[10px] text-zinc-400" title={T.taskWaitingFor}>
                      ⤺ {blockers.join(' ')}
                    </span>
                  )}
                  {t.commitSha && <span className="ml-auto font-mono text-[10px] text-zinc-400">{t.commitSha.slice(0, 8)}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div ref={logsRef} className="scroll-mt-20">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 text-sm text-zinc-400">
          <h3 className="font-semibold text-zinc-300">{T.logs}</h3>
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

export function RunMeta({ run, live, runs }: { run?: StepRunDto; live: boolean; runs?: StepRunDto[] }) {
  if (!run) return null;
  const hasTokens = Boolean(run.tokens?.total);
  const attempt = attemptNumber(run, runs);
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
      {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />}
      {STEP_LABELS[run.stepKey]}
      {run.taskKey ? ` ${run.taskKey}` : ''} · {T.stepRunStatus[run.status] ?? run.status}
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
          <span title={tokensTitle(run.tokens)} className="cursor-help underline decoration-dotted underline-offset-2">
            {T.tokens} : {fmtTokens(run.tokens)}
          </span>
        </>
      )}
      {run.errorKind ? ` · ${T.errorKinds[run.errorKind] ?? run.errorKind}` : ''}
    </span>
  );
}
