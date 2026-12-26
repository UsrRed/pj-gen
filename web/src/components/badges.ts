import type { AccessStatus, MicroRequestDto, ProjectStatus, TaskPhase } from '@pjgen/shared';
import type { Tone } from '../ui/index.js';

/** Semantic tone of each project status: same colour in the list, the project page and GitHub. */
export const STATUS_TONES: Record<ProjectStatus, Tone> = {
  draft: 'info',
  spec_ready: 'info',
  queued: 'neutral',
  building: 'accent',
  paused_limit: 'warning',
  paused_user: 'warning',
  interrupted: 'warning',
  failed: 'danger',
  awaiting_deploy_approval: 'success',
  deploying: 'accent',
  deploy_failed: 'danger',
  deployed: 'success',
  canceled: 'neutral',
};

/** GitHub issue decisions (GithubPage, IssuePage). */
export const DECISION_TONES: Record<string, Tone> = {
  pending: 'neutral',
  skipped: 'neutral',
  queued: 'info',
  fixing: 'accent',
  ci_running: 'accent',
  fixed: 'success',
  failed: 'danger',
  needs_clarification: 'warning',
  escalated: 'info',
  awaiting_reply: 'warning',
  blocked_security: 'danger',
};

/** Micro-request statuses (ProjectPage, IssuePage). */
export const MICRO_STATUS_TONES: Record<MicroRequestDto['status'], Tone> = {
  pending: 'neutral',
  task_created: 'accent',
  done: 'success',
  failed: 'danger',
  needs_clarification: 'warning',
  escalated: 'info',
};

export const ACCESS_STATUS_TONES: Record<AccessStatus, Tone> = {
  needed: 'warning',
  provided: 'success',
  skipped: 'neutral',
};

/** Task phases are information, not states: always neutral (the cyan `info` belongs to statuses). */
export const TASK_PHASE_TONES: Record<TaskPhase, Tone> = {
  foundation: 'neutral',
  core: 'neutral',
  polish: 'neutral',
};
