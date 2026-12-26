import type { ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon, type IconName } from './Icon.js';

export type Tone = 'neutral' | 'info' | 'accent' | 'success' | 'warning' | 'danger';

export const TONE_TEXT: Record<Tone, string> = {
  neutral: 'text-neutral-fg',
  info: 'text-info-fg',
  accent: 'text-accent-fg',
  success: 'text-success-fg',
  warning: 'text-warning-fg',
  danger: 'text-danger-fg',
};

export const TONE_SURFACE: Record<Tone, string> = {
  neutral: 'bg-neutral-bg text-neutral-fg',
  info: 'bg-info-bg text-info-fg',
  accent: 'bg-accent-bg text-accent-fg',
  success: 'bg-success-bg text-success-fg',
  warning: 'bg-warning-bg text-warning-fg',
  danger: 'bg-danger-bg text-danger-fg',
};

export const TONE_SOLID: Record<Tone, string> = {
  neutral: 'bg-neutral-solid',
  info: 'bg-info-solid',
  accent: 'bg-accent-solid',
  success: 'bg-success-solid',
  warning: 'bg-warning-solid',
  danger: 'bg-danger-solid',
};

export interface BadgeProps {
  tone?: Tone;
  icon?: IconName;
  /** Small pulsing dot (live state). */
  pulse?: boolean;
  /** Monospace content (keys, ids). */
  mono?: boolean;
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', icon, pulse, mono, title, className, children }: BadgeProps) {
  return (
    <span
      title={title}
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-caption font-medium',
        TONE_SURFACE[tone],
        mono && 'font-mono',
        className,
      )}
    >
      {pulse && <span aria-hidden="true" className={cx('h-1.5 w-1.5 animate-pulse rounded-full', TONE_SOLID[tone])} />}
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}

export interface StatusBadgeProps {
  tone: Tone;
  label: string;
  /** Read before the label by screen readers, e.g. « Statut : ». */
  srPrefix?: string;
  icon?: IconName;
  pulse?: boolean;
  title?: string;
}

/** A state, not a tag: the label is always text (never colour alone). */
export function StatusBadge({ tone, label, srPrefix, icon, pulse, title }: StatusBadgeProps) {
  return (
    <Badge tone={tone} icon={icon} pulse={pulse} title={title}>
      {srPrefix && <span className="sr-only">{srPrefix}</span>}
      {label}
    </Badge>
  );
}

export type StepState = 'done' | 'active' | 'failed' | 'paused' | 'pending';

const STEP_ICON: Record<StepState, { icon: IconName; tone: string }> = {
  done: { icon: 'circle-check', tone: 'text-success-fg' },
  active: { icon: 'circle-dot', tone: 'text-accent-fg' },
  failed: { icon: 'circle-x', tone: 'text-danger-fg' },
  paused: { icon: 'circle-pause', tone: 'text-warning-fg' },
  pending: { icon: 'circle', tone: 'text-fg-muted' },
};

/** Icon of a step/task state with its spoken text (« terminée », « en cours »…) for screen readers. */
export function StatusIcon({ state, label, size = 16 }: { state: StepState; label: string; size?: number }) {
  const s = STEP_ICON[state];
  return (
    <span className={cx('inline-flex', s.tone)}>
      <Icon name={s.icon} size={size} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
