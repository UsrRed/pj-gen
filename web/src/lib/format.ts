import type { TokenUsage } from '@pjgen/shared';

export function fmtCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(1).replace('.', ',').replace(/,0$/, '')}k`;
  return `${(n / 1_000_000).toFixed(2).replace('.', ',').replace(/,?0+$/, '')}M`;
}

/** Effective consumption: fresh input + output + cache writes. Cache re-reads (~96 % of the raw
 *  cumulative total, recounted at every agent turn) are excluded — they don't reflect real usage. */
export function effectiveTokens(t: TokenUsage): number {
  return t.input + t.output + t.cacheCreation;
}

// `t` may be undefined: replayed SSE events recorded before the tokens migration carry old DTO shapes.
export function fmtTokens(t: TokenUsage | null | undefined): string {
  if (!t?.total) return '—';
  return `${fmtCount(effectiveTokens(t))} jetons`;
}

/** Native tooltip text with the in/out/cache breakdown. */
export function tokensTitle(t: TokenUsage | null | undefined): string {
  if (!t?.total) return 'Aucune donnée de consommation (exécutions antérieures à cette version)';
  return `Volume de texte traité par l’IA, décompté du quota Claude.\nlu ${fmtCount(t.input)} · écrit ${fmtCount(t.output)} · mis en cache ${fmtCount(t.cacheCreation)} · relu depuis le cache ${fmtCount(t.cacheRead)} — total brut : ${fmtCount(t.total)}`;
}

export function fmtTime(epochMs: number | null | undefined): string {
  if (!epochMs) return '—';
  return new Date(epochMs).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function fmtDateTime(epochMs: number | null | undefined): string {
  if (!epochMs) return '—';
  return new Date(epochMs).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

/** Formats a raw duration in ms (stats rows carry spans, not endpoints). */
export function fmtSpan(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return '—';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m}min${s % 60 ? ` ${s % 60}s` : ''}` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ''}`;
}

export function fmtDuration(startMs: number | null | undefined, endMs: number | null | undefined): string {
  if (!startMs) return '—';
  return fmtSpan((endMs ?? Date.now()) - startMs);
}

const ISO_UTC_STAMP = /\b(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?Z\b/g;

/**
 * Rewrites UTC ISO stamps found in a document (docs/PROGRESS.md: « 2026-12-26T09:48Z ») as
 * « 2026-12-26 10:48 » in the browser's time zone — the same clock as the chat and the toasts.
 */
export function localizeStamps(text: string): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return text.replace(ISO_UTC_STAMP, (whole, minute: string) => {
    const d = new Date(`${minute}:00Z`);
    if (Number.isNaN(d.getTime())) return whole;
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  });
}

/** One unit family (Ko / Mo, French decimal comma): never « 412 octets » next to « 1.2 Ko ». */
export function fmtSize(bytes: number | undefined): string {
  if (bytes === undefined) return '';
  if (bytes === 0) return '0 Ko';
  const fr = (n: number) => n.toFixed(1).replace('.', ',').replace(/,0$/, '');
  if (bytes < 1024 * 1024) return `${fr(Math.max(0.1, bytes / 1024))} Ko`;
  return `${fr(bytes / (1024 * 1024))} Mo`;
}
