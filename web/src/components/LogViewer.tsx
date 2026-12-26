import { useEffect, useRef, useState } from 'react';
import type { LogLineDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { T } from '../i18n/fr.js';
import { EmptyState } from '../ui/index.js';

/** Stable empty reference — an inline `?? []` makes the zustand snapshot unstable (render loop). */
const EMPTY_LINES: LogLineDto[] = [];

function lineClass(display: string): string {
  if (display.startsWith('⚠') || display.startsWith('✗')) return 'text-danger-fg';
  if (display.startsWith('→')) return 'text-info-fg';
  if (display.startsWith('✓')) return 'text-fg-soft';
  if (display.startsWith('■')) return 'text-success-fg';
  if (display.startsWith('▶')) return 'text-accent-fg';
  if (display.startsWith('●')) return 'text-fg';
  return 'text-fg-muted';
}

/** Session ids, model names and raw tool calls (« → Bash npm test »): useful to debug, noise otherwise. */
function isTechnical(display: string): boolean {
  return display.startsWith('▶ session') || display.startsWith('→');
}

export function LogViewer({ runId, emptyHint, live }: { runId: number | null; emptyHint?: string; live?: boolean }) {
  const lines = useStore((s) => (runId !== null ? (s.logs[runId] ?? EMPTY_LINES) : EMPTY_LINES));
  const seedLogs = useStore((s) => s.seedLogs);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoScroll = useRef(true);
  const [showTech, setShowTech] = useState(false);
  const nonEmpty = lines.filter((l) => l.display.trim().length > 0);
  const shown = showTech ? nonEmpty : nonEmpty.filter((l) => !isTechnical(l.display));
  const hiddenCount = nonEmpty.length - shown.length;

  useEffect(() => {
    if (runId === null) return;
    void api
      .runLogs(runId)
      .then((r) => seedLogs(runId, r.lines))
      .catch(() => undefined);
  }, [runId, seedLogs]);

  useEffect(() => {
    if (autoScroll.current && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [shown.length]);

  if (runId === null) {
    return <EmptyState compact icon="file" title={T.logsNoRun} />;
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          autoScroll.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        tabIndex={0}
        aria-label={T.logs}
        className="h-72 overflow-y-auto rounded-lg bg-surface-1 p-3"
      >
        {shown.length === 0 && (
          <div className="flex h-full items-center justify-center gap-2 text-center text-fg-soft" role="status">
            {live && <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent-solid" aria-hidden="true" />}
            {emptyHint ?? T.logsEmpty}
          </div>
        )}
        {shown.map((l) => (
          // Sentences read in the UI font; only commands and session ids stay monospaced.
          <div
            key={l.seq}
            className={`whitespace-pre-wrap ${isTechnical(l.display) ? 'break-all font-mono text-caption' : 'break-words'} ${lineClass(l.display)}`}
          >
            {l.display}
          </div>
        ))}
      </div>
      {(hiddenCount > 0 || showTech) && (
        <label className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-2 text-caption text-fg-muted">
          <input type="checkbox" className="h-5 w-5" checked={showTech} onChange={(e) => setShowTech(e.target.checked)} />
          {T.logsTechToggle}
          {!showTech && <span>— {T.logsTechHidden(hiddenCount)}</span>}
        </label>
      )}
    </div>
  );
}
