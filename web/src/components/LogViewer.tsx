import { useEffect, useRef, useState } from 'react';
import type { LogLineDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { T } from '../i18n/fr.js';

/** Stable empty reference — an inline `?? []` makes the zustand snapshot unstable (render loop). */
const EMPTY_LINES: LogLineDto[] = [];

function lineClass(display: string): string {
  if (display.startsWith('⚠') || display.startsWith('✗')) return 'text-red-400';
  if (display.startsWith('→')) return 'text-cyan-300/90';
  if (display.startsWith('✓')) return 'text-zinc-300';
  if (display.startsWith('■')) return 'text-emerald-300';
  if (display.startsWith('▶')) return 'text-indigo-300';
  if (display.startsWith('●')) return 'text-zinc-200';
  return 'text-zinc-400';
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
    return <div className="card flex h-64 items-center justify-center text-sm text-zinc-400">{T.logs} — aucune exécution sélectionnée</div>;
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          autoScroll.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="card h-64 overflow-y-auto p-3 text-sm leading-relaxed"
      >
        {shown.length === 0 && (
          <div className="flex h-full items-center justify-center gap-2 text-center text-sm text-zinc-300" role="status">
            {live && <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-indigo-400" aria-hidden="true" />}
            {emptyHint ?? T.logsEmpty}
          </div>
        )}
        {shown.map((l) => (
          // Sentences read in the UI font; only commands and session ids stay monospaced.
          <div
            key={l.seq}
            className={`whitespace-pre-wrap ${isTechnical(l.display) ? 'break-all font-mono text-xs' : 'break-words'} ${lineClass(l.display)}`}
          >
            {l.display}
          </div>
        ))}
      </div>
      {(hiddenCount > 0 || showTech) && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs text-zinc-400">
          <input type="checkbox" className="h-5 w-5" checked={showTech} onChange={(e) => setShowTech(e.target.checked)} />
          {T.logsTechToggle}
          {!showTech && <span className="text-zinc-400">— {T.logsTechHidden(hiddenCount)}</span>}
        </label>
      )}
    </div>
  );
}
