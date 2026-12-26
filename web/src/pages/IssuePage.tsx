import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { StepRunDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useSse } from '../api/sse.js';
import { useStore } from '../store/useStore.js';
import { LogViewer } from '../components/LogViewer.js';
import { RunMeta } from '../components/PipelinePanel.js';
import { DECISION_TONES, MICRO_STATUS_TONES } from '../components/badges.js';
import { buttonClass, Card, cx, EmptyState, Icon, PageHeader, Section, Spinner, StatusBadge, StatusIcon, type StepState } from '../ui/index.js';
import { STEP_LABELS, T } from '../i18n/fr.js';
import { fmtDuration } from '../lib/format.js';

/** Run status → step state icon (spoken by screen readers through StatusIcon). */
const RUN_STATE: Record<string, StepState> = {
  running: 'active',
  succeeded: 'done',
  failed: 'failed',
  failed_retryable: 'failed',
  paused_limit: 'paused',
};

export function IssuePage() {
  const { id = '', issueId = '' } = useParams();
  const detail = useStore((s) => s.detail);
  const setDetail = useStore((s) => s.setDetail);
  const setIssues = useStore((s) => s.setIssues);
  const issue = useStore((s) => s.issues[Number(issueId)]);
  const [selectedRun, setSelectedRun] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  useSse(id);

  useEffect(() => {
    setLoading(true);
    void Promise.all([
      api.getProject(id).then(setDetail).catch(() => setDetail(null)),
      api.issues(id).then((r) => setIssues(r.issues)).catch(() => undefined),
    ]).finally(() => setLoading(false));
    return () => setDetail(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading && (!detail || detail.id !== id))
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-fg-muted" role="status">
        <Spinner /> {T.loading}
      </div>
    );
  if (!detail || detail.id !== id || !issue || issue.projectId !== id) {
    return (
      <EmptyState
        icon="info"
        title={T.issueNotFound}
        action={
          <Link to={detail ? `/projects/${detail.id}` : '/github'} className={buttonClass({ variant: 'secondary' })}>
            <Icon name="arrow-left" />
            {detail ? detail.title : T.github}
          </Link>
        }
      />
    );
  }

  const micro = detail.microRequests
    .filter((r) => r.issueId === issue.id)
    .reduce<(typeof detail.microRequests)[number] | undefined>((acc, r) => (acc && acc.id > r.id ? acc : r), undefined);
  const task = micro?.taskKey ? detail.tasks.find((t) => t.taskKey === micro.taskKey) : undefined;

  // Micro pipeline = implement_task (carries taskKey) then final_verify (no taskKey): pick up the
  // verify runs started after the task's first run so the whole fix cycle is visible.
  const taskRuns = micro?.taskKey ? detail.stepRuns.filter((r) => r.taskKey === micro.taskKey) : [];
  const firstStart = taskRuns.reduce<number | null>((min, r) => (r.startedAt !== null && (min === null || r.startedAt < min) ? r.startedAt : min), null);
  // Bounded by the next task's start so verify runs of later fix cycles don't leak into this issue.
  const nextTaskStart =
    firstStart === null
      ? null
      : detail.stepRuns
          .filter((r) => r.stepKey === 'implement_task' && r.taskKey !== micro?.taskKey && r.startedAt !== null && r.startedAt > firstStart)
          .reduce<number | null>((min, r) => (min === null || r.startedAt! < min ? r.startedAt : min), null);
  const verifyRuns =
    firstStart === null
      ? []
      : detail.stepRuns.filter(
          (r) =>
            r.stepKey === 'final_verify' &&
            r.startedAt !== null &&
            r.startedAt >= firstStart &&
            (nextTaskStart === null || r.startedAt < nextTaskStart),
        );
  const runs: StepRunDto[] = [...taskRuns, ...verifyRuns].sort((a, b) => a.id - b.id);

  const liveRun = runs.find((r) => r.status === 'running');
  const shownRun = selectedRun ?? liveRun?.id ?? runs[runs.length - 1]?.id ?? null;
  const ghUrl = detail.github ? `https://github.com/${detail.github.repo}/issues/${issue.number}` : null;

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumb={
          <nav aria-label={T.breadcrumbLabel} className="flex flex-wrap items-center gap-1">
            <Link to={`/projects/${id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-fg hover:underline sm:min-h-0">
              {detail.title}
            </Link>
            <Icon name="chevron-right" size={12} />
            <span aria-current="page">{T.issuePageTitle(issue.number)}</span>
          </nav>
        }
        title={
          <>
            <span className="mr-2 font-mono text-fg-muted">#{issue.number}</span>
            {issue.title}
          </>
        }
        badges={
          <>
            <StatusBadge tone={DECISION_TONES[issue.decision] ?? 'neutral'} label={T.ghIssueDecision[issue.decision]} />
            {issue.ghState === 'closed' && <span className="text-caption text-fg-muted">{T.ghClosed}</span>}
          </>
        }
        meta={<span>@{issue.author}</span>}
        secondaryActions={
          <>
            <Link to="/github" className={buttonClass({ variant: 'ghost' })}>
              <Icon name="github" />
              {T.github}
            </Link>
            {ghUrl && (
              <a href={ghUrl} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'secondary' })}>
                {T.issueOpenGh}
                <Icon name="external" />
              </a>
            )}
          </>
        }
      />
      {issue.body && (
        <Card>
          <p className="whitespace-pre-wrap text-fg-soft">{issue.body}</p>
        </Card>
      )}

      <Section title={<span className="inline-flex items-center gap-2"><Icon name="zap" className="text-accent-fg" />{T.issueMicroSection}</span>}>
        {micro ? (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={MICRO_STATUS_TONES[micro.status]} label={T.microStatus[micro.status]} />
              {micro.taskKey && <span className="font-mono text-caption text-fg-muted">{micro.taskKey}</span>}
            </div>
            <p className="whitespace-pre-wrap text-fg-soft">{micro.request}</p>
            {micro.errorMessage && <p className="text-danger-fg">{micro.errorMessage}</p>}
          </div>
        ) : (
          <p className="text-fg-muted">{T.issueNoMicro}</p>
        )}
      </Section>

      {task && (
        <Section title={T.issueTaskSection}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-caption text-fg-muted">{task.taskKey}</span>
            <span className="text-fg">{task.title}</span>
            {task.commitSha && <span className="ml-auto font-mono text-caption text-fg-muted">{task.commitSha.slice(0, 8)}</span>}
          </div>
          {task.description && <p className="mt-1 whitespace-pre-wrap text-fg-muted">{task.description}</p>}
        </Section>
      )}

      {runs.length > 0 && (
        <Section title={T.issueRunsSection}>
          <ol className="flex flex-wrap gap-2">
            {runs.map((r) => {
              const state = RUN_STATE[r.status] ?? 'pending';
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedRun(r.id)}
                    aria-pressed={shownRun === r.id}
                    className={cx('flex min-h-11 items-center gap-2 rounded-md px-3', shownRun === r.id ? 'bg-surface-3 text-fg' : 'bg-surface-2 text-fg-soft hover:bg-surface-3')}
                    title={`${T.attempt} ${r.attempt} — ${T.stepRunStatus[r.status] ?? r.status}`}
                  >
                    <StatusIcon state={state} label={`${T.stepRunStatus[r.status] ?? r.status} :`} />
                    <span>{STEP_LABELS[r.stepKey]}</span>
                    <span className="text-caption text-fg-muted">{fmtDuration(r.startedAt, r.endedAt)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <h2 className="text-title font-semibold text-fg">{T.logs}</h2>
          {shownRun !== null && <RunMeta run={runs.find((r) => r.id === shownRun)} live={liveRun?.id === shownRun} runs={runs} />}
        </div>
        <LogViewer runId={shownRun} />
      </div>
    </div>
  );
}
