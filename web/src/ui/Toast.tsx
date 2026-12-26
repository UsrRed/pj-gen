import type { ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon, type IconName } from './Icon.js';
import { Spinner } from './Spinner.js';
import { TONE_SURFACE, type Tone } from './Badge.js';

export interface ToastProps {
  /** Nothing shown when empty, but the live region stays mounted so the next message is announced. */
  message?: ReactNode;
  tone?: Tone;
  icon?: IconName;
  busy?: boolean;
  className?: string;
}

/** Transient feedback in a polite live region (aria-live="polite"). */
export function Toast({ message, tone = 'accent', icon, busy, className }: ToastProps) {
  return (
    <div role="status" aria-live="polite" className={cx('empty:hidden', className)}>
      {message ? (
        <div className={cx('flex items-center gap-2 rounded-md px-4 py-2.5', TONE_SURFACE[tone])}>
          {busy ? <Spinner /> : icon ? <Icon name={icon} /> : null}
          <span className="min-w-0 break-words">{message}</span>
        </div>
      ) : null}
    </div>
  );
}
