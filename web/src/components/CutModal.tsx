import { useState } from 'react';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { T } from '../i18n/fr.js';
import { Button, Dialog, Field, Input } from '../ui/index.js';

/** Local datetime string (datetime-local input format) for tomorrow 09:00. */
function tomorrowAt9(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CutModal({ onClose }: { onClose: () => void }) {
  const quota = useStore((s) => s.quota);
  const setQuota = useStore((s) => s.setQuota);
  const [target, setTarget] = useState(tomorrowAt9());
  const [full, setFull] = useState(true);
  const [pct, setPct] = useState(60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ceilingUnknown = quota?.window.estimatedCeiling == null;

  const submit = async () => {
    const targetAt = new Date(target).getTime();
    if (!Number.isFinite(targetAt) || targetAt <= Date.now()) {
      setError(T.cutInPast);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await api.setCut({ targetAt, reservePct: full ? 100 : pct });
      setQuota(res.quota);
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={T.cutTitle}
      description={T.cutDesc}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{T.cancel}</Button>
          <Button variant="primary" busy={busy} onClick={() => void submit()}>
            {T.cutSubmit}
          </Button>
        </>
      }
    >
      <Field label={T.cutTargetLabel} error={error}>
        {(p) => <Input {...p} type="datetime-local" value={target} onChange={(e) => setTarget(e.target.value)} />}
      </Field>
      <fieldset className="space-y-1">
        <legend className="sr-only">{T.cutReserveLegend}</legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="radio" className="h-5 w-5" checked={full} onChange={() => setFull(true)} />
          {T.cutReserveAll}
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="radio" className="h-5 w-5" checked={!full} onChange={() => setFull(false)} />
          {T.cutReserveSome}
          <span className={full ? 'text-fg-muted' : 'text-fg'}>{T.cutReservePct(pct)}</span>
        </label>
        {!full && (
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={pct}
            aria-label={T.cutReservePct(pct)}
            onChange={(e) => setPct(Number(e.target.value))}
            className="h-11 w-full"
          />
        )}
        {!full && ceilingUnknown && <p className="text-warning-fg">{T.cutCeilingUnknownWarn}</p>}
      </fieldset>
    </Dialog>
  );
}
