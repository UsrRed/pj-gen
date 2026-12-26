import { useEffect, useState } from 'react';

/** In-app two-click confirmation (native confirm() blocks and is ugly). */
export function ConfirmButton({
  label,
  confirmLabel,
  busyLabel,
  busy,
  disabled,
  className,
  onConfirm,
}: {
  label: string;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  className: string;
  onConfirm: () => void;
}) {
  const [arming, setArming] = useState(false);
  useEffect(() => {
    if (!arming) return;
    const t = setTimeout(() => setArming(false), 4000);
    return () => clearTimeout(t);
  }, [arming]);
  if (busy) {
    return (
      <button className={className} disabled>
        <Spinner /> {busyLabel ?? label}
      </button>
    );
  }
  return (
    <button
      className={`${className} ${arming ? '!border-amber-500/60 !text-amber-300' : ''}`}
      disabled={disabled}
      onClick={() => {
        if (arming) {
          setArming(false);
          onConfirm();
        } else {
          setArming(true);
        }
      }}
    >
      {arming ? confirmLabel : label}
    </button>
  );
}

/** Modal confirmation for consequential actions: the confirm button is not where the trigger was. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel,
  confirmClassName,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  confirmClassName: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="card w-full max-w-md border-zinc-700 bg-zinc-900 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p className="mt-2 text-sm text-zinc-300">{description}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button className="btn-ghost" onClick={onClose} autoFocus>
            {cancelLabel}
          </button>
          <button className={confirmClassName} disabled={busy} onClick={onConfirm}>
            {busy ? <Spinner /> : null} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Spinner() {
  return <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent align-[-2px]" />;
}
