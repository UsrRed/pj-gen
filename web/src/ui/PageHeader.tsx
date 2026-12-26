import type { ReactNode } from 'react';
import { cx } from './cx.js';

export interface PageHeaderProps {
  title: ReactNode;
  /** Breadcrumb or back link, above the title. */
  breadcrumb?: ReactNode;
  /** Badges next to the title (status, iteration). */
  badges?: ReactNode;
  /** Plain metadata line under the title. */
  meta?: ReactNode;
  /** The ONE primary action of the screen (a Button variant="primary"). */
  primaryAction?: ReactNode;
  /** Secondary / ghost actions, before the primary one. */
  secondaryActions?: ReactNode;
  /** Keep the actions on the title row even on a phone (short title, one short action): saves a row. */
  compact?: boolean;
  /** Overflow menu (« Autres actions »): next to the title on a phone, after the actions on wider screens. */
  menu?: ReactNode;
}

/** Title + status + actions, the same grid on every page (actions in one column on a phone). */
export function PageHeader({ title, breadcrumb, badges, meta, primaryAction, secondaryActions, compact, menu }: PageHeaderProps) {
  const hasActions = Boolean(primaryAction || secondaryActions);
  if (compact) {
    return (
      <header>
        {breadcrumb && <div className="mb-1 text-caption text-fg-muted">{breadcrumb}</div>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="min-w-0 flex-1 break-words text-display font-bold text-fg">{title}</h1>
          {badges}
          {hasActions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {secondaryActions}
              {primaryAction}
            </div>
          )}
        </div>
        {meta && <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted">{meta}</div>}
      </header>
    );
  }
  return (
    /* Phone: a two-column grid — the title block and the overflow menu share the first row, the
       actions span the full width below. Wider screens: one row, menu last. */
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-3 sm:flex sm:gap-3">
      <div className={cx('min-w-0 sm:flex-1', !menu && 'col-span-2')}>
        {breadcrumb && <div className="mb-1 text-caption text-fg-muted">{breadcrumb}</div>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 break-words text-display font-bold text-fg">{title}</h1>
          {badges}
        </div>
        {meta && <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted">{meta}</div>}
      </div>
      {menu && <div className="sm:order-last sm:shrink-0">{menu}</div>}
      {hasActions && (
        /* Phone: secondary actions share one row, the primary one takes the full width below. */
        <div className="col-span-2 flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          {secondaryActions}
          {primaryAction && <div className="w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{primaryAction}</div>}
        </div>
      )}
    </header>
  );
}
