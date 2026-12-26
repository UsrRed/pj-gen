import type { ProjectStatus } from '@pjgen/shared';
import { StatusBadge as UiStatusBadge } from '../ui/index.js';
import { STATUS_LABELS } from '../i18n/fr.js';
import { STATUS_TONES } from './badges.js';

/** Project status badge (tone + plain-language label); live states pulse. */
export function StatusBadge({ status, pulse }: { status: ProjectStatus; pulse?: boolean }) {
  const active = status === 'building' || status === 'deploying';
  return <UiStatusBadge tone={STATUS_TONES[status]} label={STATUS_LABELS[status]} srPrefix="Statut : " pulse={pulse ?? active} />;
}
