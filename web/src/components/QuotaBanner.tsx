import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore.js';
import { api } from '../api/client.js';
import { fmtCount, fmtDateTime, fmtTime, tokensTitle } from '../lib/format.js';
import { T } from '../i18n/fr.js';
import { ConfirmButton } from './ConfirmButton.js';
import { CutModal } from './CutModal.js';
import { Alert, Badge, Button, Card, ProgressBar } from '../ui/index.js';

const REFRESH_MS = 60_000;

/** Compact always-visible gauge of the current 5h subscription window. */
function WindowGauge({ onScheduleCut }: { onScheduleCut: () => void }) {
  const quota = useStore((s) => s.quota);
  const setQuota = useStore((s) => s.setQuota);

  // The window fills from runs finishing elsewhere too — refresh periodically, not only on SSE.
  useEffect(() => {
    const t = setInterval(() => void api.quota().then(setQuota).catch(() => undefined), REFRESH_MS);
    return () => clearInterval(t);
  }, [setQuota]);

  const w = quota?.window;
  if (!w) return null;
  // Raw total (cache reads included) on purpose: estimatedCeiling is the median of the same
  // raw total observed at limit hits — the gauge must compare like with like.
  const consumed = w.tokensInWindow.total;

  const pct = w.estimatedCeiling ? Math.min(100, Math.round((consumed / w.estimatedCeiling) * 100)) : null;
  const tone = pct === null ? 'accent' : pct < 60 ? 'success' : pct < 85 ? 'warning' : 'danger';

  return (
    <Card padding="sm" className="px-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="min-w-0 text-fg-soft" title={`${T.windowHint}\n${tokensTitle(w.tokensInWindow)}`}>
          {consumed ? T.windowGauge(fmtCount(consumed)) : T.windowNoData}
          {pct !== null && w.estimatedCeiling && <span className="text-fg-muted"> · {T.windowCeiling(fmtCount(w.estimatedCeiling), pct)}</span>}
        </span>
        <span className="flex flex-wrap items-center gap-3">
          {w.resetsAt && <span className="text-caption text-fg-muted">{T.windowReset(fmtTime(w.resetsAt))}</span>}
          {!quota?.scheduledCut && (
            <Button variant="ghost" size="sm" icon="clock" title={T.cutScheduleHint} onClick={onScheduleCut}>
              {T.cutSchedule}
            </Button>
          )}
        </span>
      </div>
      {pct !== null && <ProgressBar className="mt-2" value={pct} tone={tone} label={T.windowCeiling(fmtCount(w.estimatedCeiling ?? 0), pct)} />}
      {/* « jetons » and « quota » said in plain words, visible (not only in a tooltip). */}
      <p className="mt-1.5 text-caption text-fg-muted">{T.windowExplain}</p>
    </Card>
  );
}

/** Scheduled-cut status line: target time, reserve, binding state, cancel. */
function CutBanner() {
  const quota = useStore((s) => s.quota);
  const cut = quota?.scheduledCut;
  if (!cut) return null;
  return (
    <Alert
      tone={cut.binding ? 'danger' : 'accent'}
      icon="clock"
      role="status"
      actions={<ConfirmButton label={T.cutCancel} confirmLabel={T.cutCancelConfirm} variant="secondary" size="sm" onConfirm={() => void api.deleteCut().catch(() => undefined)} />}
    >
      <span className="text-fg">{T.cutScheduled(fmtDateTime(cut.targetAt))}</span>
      <span> · {cut.reservePct >= 100 ? T.cutReserveFull : T.cutReserveInfo(cut.reservePct)} </span>
      <Badge tone={cut.binding ? 'danger' : 'accent'}>{cut.binding ? T.cutBindingBadge : T.cutPendingBadge}</Badge>
      {cut.ceilingUnknown && <div className="mt-1 text-warning-fg">{T.cutCeilingUnknownWarn}</div>}
    </Alert>
  );
}

/** Always-on usage bar + its « reserve quota » dialog, placeable on its own (dashboard). */
export function QuotaGauge() {
  const [showCutModal, setShowCutModal] = useState(false);
  return (
    <>
      <WindowGauge onScheduleCut={() => setShowCutModal(true)} />
      {showCutModal && <CutModal onClose={() => setShowCutModal(false)} />}
    </>
  );
}

/** `gauge={false}` (project page, dashboard top): only the blocking banners, never the always-on usage bar. */
export function QuotaBanner({ gauge = true }: { gauge?: boolean } = {}) {
  const quota = useStore((s) => s.quota);
  const notices = useStore((s) => s.notices);
  const lastError = [...notices].reverse().find((n) => n.level === 'error');

  const limited = quota?.limitedUntil && quota.limitedUntil > Date.now();

  return (
    <div className="space-y-2 empty:hidden">
      {quota?.globalPaused && (
        <Alert tone="warning" icon="pause" actions={<Button size="sm" icon="play" onClick={() => void api.resumeAll().catch(() => undefined)}>{T.resumeAll}</Button>}>
          {T.globalPausedBanner}
        </Alert>
      )}
      <CutBanner />
      {limited && (
        <Alert tone="warning" icon="clock" actions={<Button size="sm" icon="retry" onClick={() => void api.quotaProbe().catch(() => undefined)}>{T.quotaProbe}</Button>}>
          {T.quotaBanner(fmtTime(quota!.limitedUntil))}
        </Alert>
      )}
      {quota?.authOk === false && (
        <Alert tone="danger">
          {T.authBanner} {quota.authDetail && <span className="text-fg-muted">({quota.authDetail})</span>}
        </Alert>
      )}
      {lastError && quota?.authOk !== false && <Alert tone="danger">{lastError.message}</Alert>}
      {gauge && <QuotaGauge />}
    </div>
  );
}
