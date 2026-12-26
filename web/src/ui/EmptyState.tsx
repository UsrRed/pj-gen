import type { ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon, type IconName } from './Icon.js';

export function EmptyState({
  icon = 'info',
  title,
  description,
  action,
  compact,
  className,
}: {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** One line, for a section that is empty for now (no big centred block). */
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <div className={cx('flex items-center gap-3 rounded-md bg-surface-1 px-4 py-3 text-fg-muted', className)}>
        <Icon name={icon} size={18} />
        <div className="min-w-0 flex-1">
          <span className="text-fg-soft">{title}</span>
          {/* A real space (not a margin): the two sentences must not run together in the text read aloud. */}
          {description && <>{' '}<span>{description}</span></>}
        </div>
        {action}
      </div>
    );
  }
  return (
    <div className={cx('flex flex-col items-center gap-3 rounded-lg bg-surface-1 px-6 py-10 text-center', className)}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-fg-muted">
        <Icon name={icon} size={20} />
      </span>
      <div className="text-title font-semibold text-fg">{title}</div>
      {description && <p className="max-w-md text-fg-muted">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
