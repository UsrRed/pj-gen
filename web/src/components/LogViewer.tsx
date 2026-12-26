import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { LogLineDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { useStore } from '../store/useStore.js';
import { T } from '../i18n/fr.js';
import { Button, cx, EmptyState, Icon, type IconName } from '../ui/index.js';

/** Stable empty reference — an inline `?? []` makes the zustand snapshot unstable (render loop). */
const EMPTY_LINES: LogLineDto[] = [];

/** The server prefixes log lines with a status glyph: the UI shows the matching icon instead. */
const GLYPH_ICONS: [string, IconName][] = [
  ['⚠', 'alert'],
  ['✗', 'circle-x'],
  ['✓', 'circle-check'],
  ['■', 'circle-check'],
  ['▶', 'play'],
  ['●', 'circle-dot'],
  ['→', 'arrow-right'],
];

function splitGlyph(display: string): { icon: IconName | null; text: string } {
  const hit = GLYPH_ICONS.find(([g]) => display.startsWith(g));
  return hit ? { icon: hit[1], text: display.slice(hit[0].length).trimStart() } : { icon: null, text: display };
}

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

export function LogViewer({
  runId,
  emptyHint,
  live,
  emptyDetail,
}: {
  runId: number | null;
  emptyHint?: string;
  live?: boolean;
  /** Shown under the hint while the run has no line yet (e.g. a recap of the finished steps). */
  emptyDetail?: ReactNode;
}) {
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
        // No line yet: the frame shrinks to its content instead of a tall empty box.
        className={cx('overflow-y-auto rounded-lg bg-surface-1 p-3', shown.length === 0 ? 'max-h-72' : 'h-72')}
      >
        {shown.length === 0 && (
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center gap-2 text-center text-fg-soft" role="status">
              {live && <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent-solid" aria-hidden="true" />}
              {emptyHint ?? T.logsEmpty}
            </div>
            {emptyDetail}
          </div>
        )}
        {shown.map((l) => {
          // Sentences read in the UI font; only commands and session ids stay monospaced.
          const { icon, text } = splitGlyph(l.display);
          return (
            <div key={l.seq} className={cx('flex gap-2', lineClass(l.display))}>
              {icon && <Icon name={icon} size={14} className="mt-1 shrink-0" />}
              <span className={cx('min-w-0 whitespace-pre-wrap', isTechnical(l.display) ? 'break-all font-mono text-caption' : 'break-words')}>{text}</span>
            </div>
          );
        })}
      </div>
      {(hiddenCount > 0 || showTech) && (
        /* Same show/hide control as « Détails techniques » and the chat history: ghost button + chevron,
           its explanation right after it on the same line. */
        <div className="flex flex-wrap items-center gap-x-2">
          <Button variant="ghost" size="sm" className="-ml-3" icon={showTech ? 'chevron-down' : 'chevron-right'} aria-expanded={showTech} onClick={() => setShowTech((o) => !o)}>
            {showTech ? T.logsTechHide : T.logsTechToggle}
          </Button>
          {!showTech && <span className="text-caption text-fg-muted">{T.logsTechHidden(hiddenCount)}</span>}
        </div>
      )}
    </div>
  );
}
