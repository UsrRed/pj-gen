import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './cx.js';
import { Icon } from './Icon.js';

export interface TabItem<K extends string> {
  id: K;
  label: ReactNode;
  /** Small indicator after the label (dot, count). Decorative: describe it in `label` if it matters. */
  indicator?: ReactNode;
  /** The tab holds the user's next action: on a narrow screen it is scrolled into view too (with the active one). */
  attention?: boolean;
}

export interface TabsProps<K extends string> {
  tabs: TabItem<K>[];
  value: K;
  onChange: (id: K) => void;
  /** Accessible name of the tab list. */
  label: string;
  /** Prefix of the tab / panel ids (`${idPrefix}-tab-${id}`, `${idPrefix}-panel-${id}`). */
  idPrefix: string;
  /** Names of the edge chevrons. Given: they are real buttons (touch + screen readers). Absent: the
   *  chevrons are a purely decorative cue (hidden, not clickable). */
  scrollLabels?: { prev: string; next: string };
  className?: string;
}

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`;

/**
 * WAI-ARIA tabs (automatic activation): ← → Home End move and select, only the active tab is in
 * the Tab order. Flat (underline on the active tab, no card around the bar). Always ONE row: on a
 * narrow screen the bar scrolls sideways, keeps the active (and `attention`) tab in view, and a
 * fade + chevron on the edge shows that more tabs follow.
 */
export function Tabs<K extends string>({ tabs, value, onChange, label, idPrefix, scrollLabels, className }: TabsProps<K>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const left = list.scrollLeft > 1;
    const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 1;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, tabs.length]);

  // Keep the active tab in view — and the tab that waits on the user as well, when both fit.
  const attentionId = tabs.find((t) => t.attention)?.id;
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !el) return;
    const span = (n: HTMLElement) => [n.offsetLeft - list.offsetLeft, n.offsetLeft - list.offsetLeft + n.offsetWidth];
    let [left, right] = span(el);
    const attId = attentionId !== undefined ? tabId(idPrefix, attentionId) : null;
    const att = attId ? Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).find((n) => n.id === attId) : undefined;
    if (att && att !== el) {
      const [aLeft, aRight] = span(att);
      if (Math.max(right, aRight) - Math.min(left, aLeft) + 16 <= list.clientWidth) {
        left = Math.min(left, aLeft);
        right = Math.max(right, aRight);
      }
    }
    if (left < list.scrollLeft) list.scrollLeft = left - 8;
    else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth + 8;
    measure();
  }, [value, attentionId, idPrefix, measure]);

  const scrollBy = (dir: 1 | -1) => {
    const list = listRef.current;
    if (list) list.scrollBy({ left: dir * list.clientWidth * 0.6, behavior: 'smooth' });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className={cx('relative border-b border-line', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        onScroll={measure}
        className="-mb-px flex flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((t) => {
          const selected = t.id === value;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={tabId(idPrefix, t.id)}
              aria-selected={selected}
              aria-controls={panelId(idPrefix, t.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.id)}
              /* Phone: caption size, tight padding and an even share of the width, so five short tabs fit
                 a 360 px screen without scrolling; wider: body size, roomy padding, left-aligned. */
              className={cx(
                'inline-flex min-h-11 min-w-11 shrink-0 grow items-center justify-center gap-1 whitespace-nowrap border-b-2 px-1.5 text-caption font-medium transition-colors sm:grow-0 sm:gap-1.5 sm:px-4 sm:text-body',
                selected ? 'border-accent-solid text-fg' : 'border-transparent text-fg-muted hover:border-line-strong hover:text-fg',
              )}
            >
              {t.label}
              {t.indicator}
            </button>
          );
        })}
      </div>
      {/* Edge cues: a fade plus a chevron show that the row scrolls. With `scrollLabels` each one is a
          named button (out of the Tab order — the arrow keys already reach every tab); without, a
          decorative, non-clickable cue. */}
      {(['left', 'right'] as const).map((side) => {
        if (!more[side]) return null;
        const cls = cx(
          'absolute inset-y-0 flex w-11 items-center text-fg-soft',
          side === 'left' ? 'left-0 justify-start bg-linear-to-r from-page from-50%' : 'right-0 justify-end bg-linear-to-l from-page from-50%',
        );
        const icon = <Icon name={side === 'left' ? 'chevron-left' : 'chevron-right'} />;
        return scrollLabels ? (
          <button
            key={side}
            type="button"
            tabIndex={-1}
            aria-label={side === 'left' ? scrollLabels.prev : scrollLabels.next}
            onClick={() => scrollBy(side === 'left' ? -1 : 1)}
            className={cls}
          >
            {icon}
          </button>
        ) : (
          <span key={side} aria-hidden="true" className={cx(cls, 'pointer-events-none')}>
            {icon}
          </span>
        );
      })}
    </div>
  );
}

export function TabPanel({ idPrefix, id, children, className }: { idPrefix: string; id: string; children: ReactNode; className?: string }) {
  return (
    <div role="tabpanel" id={panelId(idPrefix, id)} aria-labelledby={tabId(idPrefix, id)} className={className}>
      {children}
    </div>
  );
}
