import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from './cx.js';
import { Icon } from './Icon.js';

const CONTROL =
  'w-full min-h-11 rounded-md bg-surface-2 px-3 py-2 text-body text-fg ring-1 ring-inset ring-line-strong placeholder:text-fg-muted transition-shadow focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:text-fg-disabled aria-[invalid=true]:ring-danger-fg';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cx(CONTROL, className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cx(CONTROL, 'resize-y', className)} {...rest} />;
});

/** Native select (keyboard, mobile pickers) without the system arrow: the design-system chevron instead. */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, ...rest }, ref) {
  return (
    <span className="relative inline-flex max-w-full">
      <select ref={ref} className={cx(CONTROL, 'w-auto max-w-full cursor-pointer appearance-none pr-10', className)} {...rest} />
      <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted" />
    </span>
  );
});

export interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

export interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Visually hide the label (it stays the accessible name). */
  hideLabel?: boolean;
  /** Label and control side by side from sm (settings rows). */
  inline?: boolean;
  className?: string;
  /** Receives the id / aria-describedby / aria-invalid to spread on the control. */
  children: (props: ControlProps) => ReactNode;
}

/** Label + hint + error, tied to the control by id and aria-describedby. */
export function Field({ label, hint, error, hideLabel, inline, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx(inline ? 'flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6' : 'flex flex-col gap-1.5', className)}>
      <div className={cx('min-w-0', inline && 'sm:flex-1', hideLabel && 'sr-only')}>
        <label htmlFor={id} className="font-medium text-fg">
          {label}
        </label>
        {hint && (
          <p id={hintId} className="mt-0.5 text-fg-muted">
            {hint}
          </p>
        )}
      </div>
      <div className={cx('min-w-0', inline && 'sm:shrink-0')}>
        {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
        {error && (
          <p id={errId} className="mt-1 text-danger-fg">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  hint?: ReactNode;
}

/** Whole row is the hit target (≥ 44 px), the box sits on the right. */
export const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(function CheckboxField({ label, hint, className, id, ...rest }, ref) {
  const auto = useId();
  const cid = id ?? auto;
  const hintId = hint ? `${cid}-hint` : undefined;
  return (
    <label htmlFor={cid} className={cx('flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-md py-1', rest.disabled && 'cursor-not-allowed opacity-60', className)}>
      <span className="min-w-0">
        <span className="font-medium text-fg">{label}</span>
        {hint && (
          <span id={hintId} className="mt-0.5 block text-fg-muted">
            {hint}
          </span>
        )}
      </span>
      <input ref={ref} id={cid} type="checkbox" aria-describedby={hintId} className="h-5 w-5 shrink-0 cursor-pointer" {...rest} />
    </label>
  );
});
