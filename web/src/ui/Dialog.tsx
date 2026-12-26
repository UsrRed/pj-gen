import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx.js';
import { Button, type ButtonVariant } from './Button.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  /** Buttons row (cancel first, then the confirm action). */
  footer?: ReactNode;
  size?: 'md' | 'lg';
  /** `alertdialog` for a confirmation: announced at once, title and question included. */
  role?: 'dialog' | 'alertdialog';
  children?: ReactNode;
}

/**
 * Modal dialog: focus moves inside (the element marked data-autofocus, else the first focusable),
 * Tab / Shift+Tab stay trapped, Escape and a backdrop click close it, focus returns to the
 * trigger on close.
 */
export function Dialog({ title, description, onClose, footer, size = 'md', role = 'dialog', children }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const box = ref.current;
    // True modal: everything outside the dialog becomes inert (unreachable by click, Tab or a
    // screen reader), so assistive tech only finds the dialog. Elements already inert (another
    // dialog underneath) are left as they are.
    const backdrop = backdropRef.current;
    const inerted = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== backdrop && !el.hasAttribute('inert') && !el.contains(backdrop),
    );
    for (const el of inerted) el.setAttribute('inert', '');
    const first = box?.querySelector<HTMLElement>('[data-autofocus]') ?? box?.querySelector<HTMLElement>(FOCUSABLE) ?? box;
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !box) return;
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const head = items[0];
      const tail = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === head || !box.contains(document.activeElement))) {
        e.preventDefault();
        tail.focus();
      } else if (!e.shiftKey && (document.activeElement === tail || !box.contains(document.activeElement))) {
        e.preventDefault();
        head.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      for (const el of inerted) el.removeAttribute('inert');
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div ref={backdropRef} className="fixed inset-0 z-50 flex items-end justify-center bg-scrim/60 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cx(
          'flex max-h-[92vh] w-full flex-col overflow-y-auto rounded-t-lg bg-surface-2 p-5 shadow-overlay sm:rounded-lg',
          size === 'lg' ? 'sm:max-w-xl' : 'sm:max-w-md',
        )}
      >
        <h2 id={titleId} className="text-title font-semibold text-fg">
          {title}
        </h2>
        {description && (
          <div id={descId} className="mt-1 text-fg-soft">
            {description}
          </div>
        )}
        {children && <div className="mt-4 space-y-3">{children}</div>}
        {footer && <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export interface ConfirmDialogProps {
  title: ReactNode;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmVariant?: Extract<ButtonVariant, 'primary' | 'danger'>;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Confirmation of a consequential action. Focus starts on cancel, never on the risky button. */
export function ConfirmDialog({ title, description, confirmLabel, cancelLabel, confirmVariant = 'primary', busy, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Dialog
      role="alertdialog"
      title={title}
      description={description}
      onClose={onClose}
      footer={
        <>
          <Button data-autofocus onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} busy={busy} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
