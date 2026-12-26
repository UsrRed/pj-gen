import type { ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon, type IconName } from './Icon.js';
import { TONE_SURFACE, type Tone } from './Badge.js';

const DEFAULT_ICON: Record<Tone, IconName> = {
  neutral: 'info',
  info: 'info',
  accent: 'info',
  success: 'circle-check',
  warning: 'alert',
  danger: 'alert',
};

export interface AlertProps {
  tone?: Tone;
  title?: ReactNode;
  icon?: IconName | null;
  /** Buttons shown with the message (the way out of the situation, right where it is described). */
  actions?: ReactNode;
  /** danger defaults to role="alert", the others to role="status". */
  role?: 'alert' | 'status' | 'note';
  className?: string;
  children?: ReactNode;
}

/** Inline banner: a tinted surface, no border. */
export function Alert({ tone = 'info', title, icon, actions, role, className, children }: AlertProps) {
  const ic = icon === null ? null : (icon ?? DEFAULT_ICON[tone]);
  return (
    <div role={role ?? (tone === 'danger' ? 'alert' : 'status')} className={cx('flex flex-col gap-3 rounded-md px-4 py-3 sm:flex-row sm:items-center', TONE_SURFACE[tone], className)}>
      <div className="flex min-w-0 flex-1 gap-3">
        {ic && <Icon name={ic} size={18} className="mt-0.5" />}
        <div className="min-w-0 flex-1 text-fg-soft">
          {title && <div className="font-semibold text-fg">{title}</div>}
          {children && <div className={cx('break-words', title ? 'mt-0.5' : '')}>{children}</div>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end [&>*]:flex-auto sm:[&>*]:flex-none">{actions}</div>}
    </div>
  );
}
