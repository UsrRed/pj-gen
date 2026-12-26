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
  const crumb = Boolean(breadcrumb);
  // Rows of the left column: breadcrumb (if any), title, meta. Menu and actions span all of them on wide screens.
  const spanAll = crumb ? 'sm:row-span-3' : 'sm:row-span-2';
  return (
    /* Phone: the overflow menu sits on the FIRST row — the breadcrumb's when there is one — so the
       title gets the full width below (never wrapped at half width beside the menu); the metadata
       line and the actions then span the full width too. Wider screens: one row, menu last, meta
       under the title. */
    <header className={cx('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 sm:gap-x-3', smCols)}>
      {crumb && (
        <div className={cx('col-start-1 row-start-1 mb-1 min-w-0 self-center text-caption text-fg-muted', !menu && 'col-span-2 sm:col-span-1')}>{breadcrumb}</div>
      )}
      <div
        className={cx(
          'col-start-1 min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1',
          crumb ? 'col-span-2 row-start-2 sm:col-span-1' : cx('row-start-1', !menu && 'col-span-2 sm:col-span-1'),
        )}
      >
        <h1 className="min-w-0 break-words text-display font-bold text-fg">{title}</h1>
        {badges}
      </div>
      {meta && (
        <div
          className={cx(
            'col-span-2 col-start-1 mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-caption text-fg-muted sm:col-span-1',
            crumb ? 'row-start-3' : 'row-start-2',
          )}
        >
          {meta}
        </div>
      )}
      {menu && <div className={cx('col-start-2 row-start-1', spanAll, hasActions && 'sm:col-start-3')}>{menu}</div>}
      {hasActions && (
        /* Phone: secondary actions share one row, the primary one takes the full width below. */
        <div
          className={cx(
            'col-span-2 col-start-1 mt-3 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-end',
            crumb ? 'row-start-4' : 'row-start-3',
            spanAll,
          )}
        >
          {secondaryActions}
          {primaryAction && <div className="w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{primaryAction}</div>}
        </div>
      )}
    </header>
  );
}
