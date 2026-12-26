import type { StepKey } from '@pjgen/shared';
import { STEP_LABELS } from '../i18n/fr.js';

/**
 * Server failure messages are `"<stepKey>: <cause>"` (engine.ts). Split them so the UI can show
 * the step's display name and a readable cause, keeping the raw text for a "details" fold.
 */
export function describeError(raw: string): { stepLabel: string | null; cause: string; raw: string } {
  const m = /^([a-z_]+):\s*(.*)$/s.exec(raw);
  if (m && m[1] in STEP_LABELS) {
    return { stepLabel: STEP_LABELS[m[1] as StepKey], cause: m[2], raw };
  }
  return { stepLabel: null, cause: raw, raw };
}
