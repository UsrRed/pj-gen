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
  // Wider screens: title (+ meta under it) | actions | menu, one column per element present.
  const smCols =
    menu && hasActions ? 'sm:grid-cols-[minmax(0,1fr)_auto_auto]' : menu || hasActions ? 'sm:grid-cols-[minmax(0,1fr)_auto]' : 'sm:grid-cols-1';
  if (breadcrumb && menu) {
    /* Phone: the back link and the overflow menu share the first row, so the title gets the FULL
       width below (it is never squeezed next to the menu and cut over two lines); then the metadata,
       then the actions. Wider screens: breadcrumb, title and meta stacked in the first column,
       actions then menu on the right. */
    return (
      <header className={cx('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 sm:gap-x-3', smCols)}>
        <div className="col-start-1 row-start-1 min-w-0 self-center text-caption text-fg-muted sm:self-start">{breadcrumb}</div>
        <div className="col-span-2 col-start-1 row-start-2 mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 sm:col-span-1 sm:mt-1">
          <h1 className="min-w-0 break-words text-display font-bold text-fg">{title}</h1>
          {badges}
        </div>
        {meta && (
          <div className="col-span-2 col-start-1 row-start-3 mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted sm:col-span-1">
            {meta}
          </div>
        )}
        <div className={cx('col-start-2 row-start-1 sm:row-span-3', hasActions && 'sm:col-start-3')}>{menu}</div>
        {hasActions && (
          <div className="col-span-2 col-start-1 row-start-4 mt-3 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-span-3 sm:row-start-1 sm:mt-0 sm:justify-end">
            {secondaryActions}
            {primaryAction && <div className="w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{primaryAction}</div>}
          </div>
        )}
      </header>
    );
  }
  return (
    /* Phone: the title block and the overflow menu share the first row; the metadata line then
       takes the FULL width under both (never squeezed into the column left of the menu), and the
       actions span the full width below. Wider screens: one row, menu last, meta under the title. */
    <header className={cx('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 sm:gap-x-3', smCols)}>
      <div className={cx('col-start-1 row-start-1 min-w-0', !menu && 'col-span-2 sm:col-span-1')}>
        {breadcrumb && <div className="mb-1 text-caption text-fg-muted">{breadcrumb}</div>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 break-words text-display font-bold text-fg">{title}</h1>
          {badges}
        </div>
      </div>
      {meta && (
        <div className="col-span-2 col-start-1 row-start-2 mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted sm:col-span-1">
          {meta}
        </div>
      )}
      {menu && (
        <div className={cx('col-start-2 row-start-1 sm:row-span-2', hasActions && 'sm:col-start-3')}>{menu}</div>
      )}
      {hasActions && (
        /* Phone: secondary actions share one row, the primary one takes the full width below. */
        <div className="col-span-2 col-start-1 row-start-3 mt-3 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:justify-end">
          {secondaryActions}
          {primaryAction && <div className="w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{primaryAction}</div>}
        </div>
      )}
    </header>
  );
}
