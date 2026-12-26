import { useEffect, useRef, useState } from 'react';
import type { ProjectDetail } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { T } from '../i18n/fr.js';
import { Alert, Button, buttonClass, Card, EmptyState, Icon, Input } from '../ui/index.js';

/** Aperçu tab: run the generated project's app (run_cmd) and watch it live. */
export function AppPanel({ detail }: { detail: ProjectDetail }) {
  const app = useStore((s) => s.app);
  const setApp = useStore((s) => s.setApp);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [relayPort, setRelayPort] = useState<number | null>(null);
  const [otherPort, setOtherPort] = useState('');
  const logRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    void api.appState(detail.id).then(setApp).catch(() => undefined);
  }, [detail.id, setApp]);

  useEffect(() => {
    void api.previewInfo().then((r) => setRelayPort(r.port)).catch(() => undefined);
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [app.lines.length]);

  if (!detail.stack?.run_cmd) {
    return <EmptyState icon="play" title={T.appNoRun} />;
  }
  const building = detail.status === 'building' || detail.status === 'deploying';
  // Same host pj-gen is reached on (tailnet name, LAN IP…), relay port instead of the dev server's.
  const relayBase = relayPort ? `${window.location.protocol}//${window.location.hostname}:${relayPort}/__pjgen` : null;

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <Card className="flex flex-wrap items-center gap-3">
        {app.running ? (
          <>
            <span className="flex items-center gap-2 text-success-fg" role="status">
              <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-success-solid" />
              {T.appRunning}
            </span>
            {app.url && relayBase && (
              <a href={`${relayBase}/preview/${encodeURIComponent(detail.id)}`} target="_blank" rel="noreferrer" title={T.appOpenRelayHint} className={buttonClass({ variant: 'primary' })}>
                <Icon name="globe" />
                {T.appOpenRelay}
              </a>
            )}
            {app.url && (
              <a href={app.url} target="_blank" rel="noreferrer" className={buttonClass({ variant: relayBase ? 'secondary' : 'primary' })}>
                <Icon name="external" />
                <span className="truncate">
                  {T.appOpen} — {app.url}
                </span>
              </a>
            )}
            <Button variant="ghost" icon="stop" className="sm:ml-auto" busy={busy} onClick={() => void act(() => api.appStop(detail.id))}>
              {T.appStop}
            </Button>
          </>
        ) : (
          <>
            <Button variant="primary" icon="play" busy={busy} disabled={building} onClick={() => void act(async () => setApp(await api.appStart(detail.id)))}>
              {T.appStart}
            </Button>
            <span className="text-fg-muted">{building ? T.appUnavailableBuilding : T.appHint}</span>
          </>
        )}
      </Card>
      <div className="px-1 font-mono text-caption text-fg-muted">$ {detail.stack.run_cmd}</div>
      {relayBase && (
        <form
          className="flex flex-wrap items-center gap-2 px-1"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(otherPort);
            if (Number.isInteger(n) && n > 0 && n <= 65535) window.open(`${relayBase}/port/${n}`, '_blank', 'noreferrer');
          }}
        >
          <label htmlFor="app-other-port" className="text-fg-muted">
            {T.appOtherPort}
          </label>
          <Input id="app-other-port" type="number" min={1} max={65535} value={otherPort} onChange={(e) => setOtherPort(e.target.value)} placeholder="5173" className="!w-28" />
          <Button type="submit" size="sm" icon="external" disabled={!otherPort}>
            {T.appOtherPortOpen}
          </Button>
        </form>
      )}
      {error && <Alert tone="danger">{error}</Alert>}
      {app.lines.length > 0 && (
        <pre ref={logRef} tabIndex={0} aria-label={T.logs} className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-surface-1 p-4 font-mono text-caption text-fg-muted">
          {app.lines.join('\n')}
        </pre>
      )}
    </div>
  );
}
