import { cx } from './cx.js';
import { Icon } from './Icon.js';

/** Decorative spinner: pair it with a visible text or an aria-busy parent. */
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span className={cx('inline-flex animate-spin', className)} aria-hidden="true">
      <Icon name="loader" size={size} />
    </span>
  );
}
