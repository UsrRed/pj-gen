import { useEffect, useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant, type IconName } from '../ui/index.js';

// Former home of the dialog and spinner, kept as re-exports for older imports.
export { ConfirmDialog, Spinner } from '../ui/index.js';

/** In-app two-click confirmation for light actions (native confirm() blocks and is ugly). */
export function ConfirmButton({
  label,
  confirmLabel,
  busyLabel,
  busy,
  disabled,
  variant = 'secondary',
  size = 'md',
  fullWidth,
  icon,
  onConfirm,
}: {
  label: string;
  icon?: IconName;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  onConfirm: () => void;
}) {
  const [arming, setArming] = useState(false);
  useEffect(() => {
    if (!arming) return;
    const t = setTimeout(() => setArming(false), 4000);
    return () => clearTimeout(t);
  }, [arming]);
  return (
    <Button
      variant={arming ? 'danger' : variant}
      size={size}
      fullWidth={fullWidth}
      icon={arming ? 'alert' : icon}
      busy={busy}
      busyLabel={busyLabel}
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
    </Button>
  );
}
