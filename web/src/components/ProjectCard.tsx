import { Link } from 'react-router-dom';
import { PIPELINE_ORDER, type ProjectSummary } from '@pjgen/shared';
import { StatusBadge } from './StatusBadge.js';
import { STEP_LABELS, T } from '../i18n/fr.js';
import { fmtTokens, tokensTitle } from '../lib/format.js';
import { describeError } from '../lib/errorText.js';
import { Icon, interactiveCardClass, ProgressBar } from '../ui/index.js';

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

/** The project waits on the user (an action label is shown on its card). */
export const needsAction = (s: ProjectSummary['status']) => ACTION_HINTS[s] !== undefined;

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
  const tone = failed ? 'danger' : allDone ? 'success' : 'accent';
  return (
    // No coloured edge: the « À traiter » section already groups these cards, the status badge carries the colour.
    <Link to={`/projects/${p.id}`} className={interactiveCardClass}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {/* Card title one level under the section titles (text-title bold): body size, semi-bold. */}
          <div className="truncate text-body font-semibold text-fg">{p.title}</div>
          <div className="truncate font-mono text-caption text-fg-muted">{p.slug}</div>
        </div>
        <StatusBadge status={p.status} />
      </div>
      {!compact && (
        <>
          {/* One left-aligned column of metadata: nothing floats alone on the right. */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted">
            {p.currentStepKey && (
              <span>
                {STEP_LABELS[p.currentStepKey]}
                {p.currentTaskKey ? ` · ${p.currentTaskKey}` : ''}
              </span>
            )}
            {p.queuePosition !== null && <span>{T.queuePosition(p.queuePosition)}</span>}
            {Boolean(p.tokens?.total) && (
              <span title={tokensTitle(p.tokens)}>
                {T.tokens} : {fmtTokens(p.tokens)}
              </span>
            )}
          </div>
          {showProgress && (
            <div className="mt-3">
              <div className={`flex justify-between text-caption ${failed ? 'text-danger-fg' : 'text-fg-muted'}`}>
                <span>
                  {/* Same wording on every card, finished or not. */}
                  {`Étape ${allDone ? total : curIdx + 1}/${total}`}
                  {p.tasksTotal > 0 && ` · ${T.tasks} ${p.tasksDone}/${p.tasksTotal}`}
                </span>
                {/* The bar below carries the value for screen readers (named « Progression NN % »). */}
                <span aria-hidden="true" className="tabular-nums">
                  {progress} %
                </span>
              </div>
              <ProgressBar className="mt-1" value={progress} tone={tone} label={`${T.progress} ${progress} %`} />
            </div>
          )}
          {p.errorMessage &&
            (() => {
              // Tooltip = the readable text in full (the line is clamped), never the internal step key.
              const e = describeError(p.errorMessage);
              const text = e.stepLabel ? `${T.failedTitle(e.stepLabel)} : ${e.cause}` : e.cause;
              return (
                <div className="mt-2 line-clamp-2 text-danger-fg" title={text}>
                  {text}
                </div>
              );
            })()}
          {ACTION_HINTS[p.status] && (
            // Text colour, semi-bold, with an arrow: an instruction, not one more accent (DESIGN-SYSTEM rule 7).
            <div className="mt-3 flex items-center gap-1.5 font-semibold text-fg">
              <Icon name="arrow-right" className="text-fg-muted" />
              {ACTION_HINTS[p.status]}
            </div>
          )}
        </>
      )}
    </Link>
  );
}
