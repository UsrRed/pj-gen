import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon, type IconName } from './Icon.js';
import { Spinner } from './Spinner.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link-danger';
/** md = 44 px everywhere (default). sm = 36 px with a fine pointer, 44 px on touch screens. */
export type ButtonSize = 'md' | 'sm';

const BASE =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors duration-150 ease-out disabled:cursor-not-allowed';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent shadow-raised hover:bg-accent-hover disabled:bg-surface-3 disabled:text-fg-disabled disabled:shadow-none',
  secondary: 'bg-surface-2 text-fg hover:bg-surface-3 disabled:text-fg-disabled disabled:hover:bg-surface-2',
  ghost: 'text-fg-soft hover:bg-surface-2 hover:text-fg disabled:text-fg-disabled disabled:hover:bg-transparent',
  danger: 'bg-danger-bg text-danger-fg hover:bg-danger-border/60 disabled:opacity-50',
  'link-danger': 'text-fg-muted underline-offset-4 hover:text-danger-fg hover:underline disabled:opacity-50',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-11 px-4 text-body',
  sm: 'min-h-9 px-3 text-body pointer-coarse:min-h-11',
};

/** Class string of a button, for links and summaries that must look like one. */
export function buttonClass({ variant = 'secondary', size = 'md', fullWidth }: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean } = {}): string {
  return cx(BASE, VARIANTS[variant], SIZES[size], variant === 'link-danger' && '!px-2', fullWidth && 'w-full');
}

/** Breadcrumb / back link. Phone or touch screen: a 44 px secondary-looking button (the only way back
 *  must look tappable); wide screen with a mouse: plain caption text, underlined on hover. */
export const crumbLinkClass = cx(
  'inline-flex items-center gap-1 rounded-md underline-offset-4 transition-colors hover:text-fg sm:hover:underline',
  'max-sm:-ml-1 max-sm:min-h-11 max-sm:bg-surface-2 max-sm:px-3 max-sm:text-body max-sm:text-fg-soft max-sm:hover:bg-surface-3',
  'pointer-coarse:min-h-11',
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  /** Shows a spinner in place of the icon, disables the button and sets aria-busy. */
  busy?: boolean;
  /** Label while busy (defaults to children). */
  busyLabel?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon, iconRight, busy, busyLabel, fullWidth, className, disabled, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(buttonClass({ variant, size, fullWidth }), className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy ? <Spinner /> : icon ? <Icon name={icon} /> : null}
      {busy && busyLabel !== undefined ? busyLabel : children}
      {iconRight && !busy && <Icon name={iconRight} />}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  icon: IconName;
  /** Required accessible name, also shown as a tooltip. */
  label: string;
  variant?: Exclude<ButtonVariant, 'link-danger'>;
  size?: ButtonSize;
  busy?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'ghost', size = 'md', busy, className, disabled, type = 'button', title, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={title ?? label}
      className={cx(buttonClass({ variant, size }), size === 'md' ? 'w-11 !px-0' : 'w-9 !px-0 pointer-coarse:w-11', className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy ? <Spinner /> : <Icon name={icon} size={18} />}
    </button>
  );
});
