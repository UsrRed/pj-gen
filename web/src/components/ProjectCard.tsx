import { Link } from 'react-router-dom';
import { PIPELINE_ORDER, type ProjectSummary } from '@pjgen/shared';
import { StatusBadge } from './StatusBadge.js';
import { STEP_LABELS, T } from '../i18n/fr.js';
import { fmtTokens, tokensTitle } from '../lib/format.js';
import { describeError } from '../lib/errorText.js';

/** What the user is expected to do next, for statuses that wait on them. */
const ACTION_HINTS: Partial<Record<ProjectSummary['status'], string>> = {
  draft: 'Ta réponse est attendue',
  spec_ready: 'Spécification à valider',
  failed: 'À relancer',
  deploy_failed: 'À relancer',
  awaiting_deploy_approval: 'Déploiement à approuver',
  interrupted: 'À reprendre',
  paused_user: 'À reprendre',
};

const DONE_STATUSES = ['awaiting_deploy_approval', 'deploying', 'deploy_failed', 'deployed'];

export function ProjectCard({ p, compact }: { p: ProjectSummary; compact?: boolean }) {
  // Same measure as the project page (steps done / total), so the two never disagree.
  const total = PIPELINE_ORDER.length;
  const curIdx = p.currentStepKey ? PIPELINE_ORDER.indexOf(p.currentStepKey) : -1;
  const allDone = DONE_STATUSES.includes(p.status);
  const stepsDone = allDone ? total : Math.max(0, curIdx);
  const progress = Math.round((stepsDone / total) * 100);
  const showProgress = allDone || curIdx >= 0;
  const failed = p.status === 'failed' || p.status === 'deploy_failed';
  return (
    <Link to={`/projects/${p.id}`} className="card card-hover block p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-semibold text-zinc-100">{p.title}</div>
          <div className="truncate text-sm text-zinc-400">{p.slug}</div>
        </div>
        <StatusBadge status={p.status} />
      </div>
      {!compact && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-zinc-400">
            {p.currentStepKey && (
              <span>
                {STEP_LABELS[p.currentStepKey]}
                {p.currentTaskKey ? ` · ${p.currentTaskKey}` : ''}
              </span>
            )}
            {p.queuePosition !== null && <span>{T.queuePosition(p.queuePosition)}</span>}
            {Boolean(p.tokens?.total) && (
              <span className="ml-auto" title={tokensTitle(p.tokens)}>
                {T.tokens} : {fmtTokens(p.tokens)}
              </span>
            )}
          </div>
          {showProgress && (
            <div className="mt-2">
              <div className={`flex justify-between text-sm ${failed ? 'text-red-300' : 'text-zinc-400'}`}>
                <span>
                  {allDone ? `${total}/${total}` : `Étape ${curIdx + 1}/${total}`}
                  {p.tasksTotal > 0 && ` · ${T.tasks} ${p.tasksDone}/${p.tasksTotal}`}
                </span>
                <span>{progress} %</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all ${failed ? 'bg-red-500' : allDone ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          {p.errorMessage &&
            (() => {
              // Tooltip = the readable text in full (the line is clamped), never the internal step key.
              const e = describeError(p.errorMessage);
              const text = e.stepLabel ? `${T.failedTitle(e.stepLabel)} : ${e.cause}` : e.cause;
              return (
                <div className="mt-2 line-clamp-2 text-sm text-red-300" title={text}>
                  {text}
                </div>
              );
            })()}
          {ACTION_HINTS[p.status] && (
            // Amber = « waiting on you »: stands out from the card's links and neutral text.
            <div className="mt-2 text-sm font-medium text-amber-300">→ {ACTION_HINTS[p.status]}</div>
          )}
        </>
      )}
    </Link>
  );
}
