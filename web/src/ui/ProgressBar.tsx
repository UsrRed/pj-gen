import { cx } from './cx.js';
import { TONE_SOLID, type Tone } from './Badge.js';

/** Thin progress bar; `label` is its accessible name, the value is read as « NN % » (aria-valuetext),
 *  so inside a link the name reads « … Progression 31 % » once, never « 31 % 31 ». */
export function ProgressBar({ value, tone = 'accent', label, className }: { value: number; tone?: Tone; label: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuetext={`${v} %`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cx('h-1.5 overflow-hidden rounded-sm bg-surface-3', className)}
    >
      <div className={cx('h-full rounded-sm transition-[width] duration-300', TONE_SOLID[tone])} style={{ width: `${v}%` }} />
    </div>
  );
}
