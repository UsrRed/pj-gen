import type { ReactNode } from 'react';
import { cx } from './cx.js';

/**
 * Action bar pinned to the bottom of the viewport: the main action of a long screen is never
 * scrolled out of sight (and never hidden under the sticky top header).
 * `fixed`: always at the bottom (settings save bar). Default: sticky inside its container.
 */
export function StickyActionBar({ children, status, fixed, className }: { children: ReactNode; status?: ReactNode; fixed?: boolean; className?: string }) {
  return (
    <div
      className={cx(
        // Opaque card fill + top rule: the bar never blends into the content it covers.
        'z-30 border-t border-line-strong bg-surface-1 shadow-overlay',
        fixed ? 'fixed inset-x-0 bottom-0' : 'sticky bottom-0',
        className,
      )}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className={cx('flex flex-wrap items-center justify-end gap-3 py-3', fixed && 'mx-auto max-w-2xl px-4')}>
        {status !== undefined && (
          <div role="status" aria-live="polite" className="mr-auto min-w-0">
            {status}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
