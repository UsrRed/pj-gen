import { useEffect, useState } from 'react';
import type { StatsDto } from '@pjgen/shared';
import { api } from '../api/client.js';
import { effectiveTokens, fmtCount, fmtSpan, tokensTitle } from '../lib/format.js';
import { STEP_LABELS, T } from '../i18n/fr.js';
import type { StepKey } from '@pjgen/shared';
import { Alert, cx, EmptyState, PageHeader, Section, Spinner, TONE_SOLID } from '../ui/index.js';

export function StatsPage() {
  const [stats, setStats] = useState<StatsDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void api.stats().then(setStats).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <Alert tone="danger">{error}</Alert>;
  if (!stats)
    return (
      <div className="flex items-center gap-2 text-fg-muted" role="status">
        <Spinner /> {T.loading}
      </div>
    );

  const empty = !stats.days.length && !stats.perStep.length;
  const maxDay = Math.max(1, ...stats.days.map((d) => effectiveTokens(d.tokens)));
  const maxStep = Math.max(1, ...stats.perStep.map((s) => s.totalTokens));
  const maxStepTime = Math.max(1, ...stats.timePerStep.map((s) => s.totalMs));

  const bar = (value: number, max: number, tone: 'accent' | 'info' | 'warning') => (
    <div className="h-2 min-w-16 flex-1 overflow-hidden rounded-sm bg-surface-3" aria-hidden="true">
      <div className={cx('h-full rounded-sm', TONE_SOLID[tone])} style={{ width: `${Math.max(2, Math.round((value / max) * 100))}%` }} />
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={T.statsTitle} />
      {empty && <EmptyState icon="chart" title={T.statsEmpty} />}

      {stats.cacheRate !== null && (
        <Section
          title={T.statsCacheRate}
          description={T.statsCacheRateHint}
          actions={<span className="text-display font-bold text-success-fg">{Math.round(stats.cacheRate * 100)} %</span>}
        />
      )}

      {stats.days.length > 0 && (
        <Section title={T.statsDays}>
          <div className="flex h-40 items-end gap-1.5" role="list" aria-label={T.statsDays}>
            {stats.days.map((d) => (
              <div
                key={d.day}
                role="listitem"
                aria-label={`${d.day} : ${fmtCount(effectiveTokens(d.tokens))} ${T.tokensUnit}`}
                className="group flex min-w-0 flex-1 flex-col items-center gap-1"
                title={`${d.day} — ${tokensTitle(d.tokens)}`}
              >
                <span className="text-caption text-fg-muted opacity-0 transition-opacity group-hover:opacity-100">{fmtCount(effectiveTokens(d.tokens))}</span>
                <div
                  className="w-full rounded-t-sm bg-accent-solid transition-colors group-hover:bg-accent-fg"
                  style={{ height: `${Math.max(3, Math.round((effectiveTokens(d.tokens) / maxDay) * 110))}px` }}
                />
                <span className="truncate text-caption text-fg-muted">{d.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {stats.perStep.length > 0 && (
        <Section title={T.statsPerStep}>
          <ul className="space-y-2">
            {stats.perStep.map((s) => (
              <li key={s.stepKey} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-full truncate text-fg-soft sm:w-44 sm:shrink-0">{STEP_LABELS[s.stepKey as StepKey] ?? s.stepKey}</span>
                {bar(s.totalTokens, maxStep, 'accent')}
                <span className="shrink-0 text-caption text-fg-muted sm:w-56 sm:text-right">
                  {s.runs} {T.statsRuns} · {T.statsTotal} {fmtCount(s.totalTokens)} · {T.statsAvg} {fmtCount(s.avgTokens)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {stats.timePerStep.length > 0 && (
        <Section title={T.statsTimePerStep} description={T.statsTimePerStepHint}>
          <ul className="space-y-2">
            {stats.timePerStep.map((s) => (
              <li key={s.stepKey} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-full truncate text-fg-soft sm:w-44 sm:shrink-0">{STEP_LABELS[s.stepKey as StepKey] ?? s.stepKey}</span>
                {bar(s.totalMs, maxStepTime, 'warning')}
                <span className="shrink-0 text-caption text-fg-muted sm:w-72 sm:text-right">
                  {s.runs} {T.statsRuns} · {T.statsTotal} {fmtSpan(s.totalMs)} · {T.statsMedian} {fmtSpan(s.medianMs)} · {T.statsP90} {fmtSpan(s.p90Ms)}
                  {s.verifyMs > 0 && ` · ${T.statsVerify} ${fmtSpan(s.verifyMs)}`}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {stats.timePerProject.length > 0 && (
        <Section title={T.statsTimePerProject}>
          <ul className="space-y-1.5">
            {stats.timePerProject.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3">
                <span className="truncate text-fg-soft">
                  {p.title} <span className="font-mono text-caption text-fg-muted">({p.slug})</span>
                </span>
                <span className="shrink-0 font-mono text-caption text-fg-soft">
                  {fmtSpan(p.totalMs)} <span className="text-fg-muted">· {p.runs} {T.statsRuns}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {stats.perProject.length > 0 && (
        <Section title={T.statsPerProject}>
          <ul className="space-y-1.5">
            {stats.perProject.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3">
                <span className="truncate text-fg-soft">
                  {p.title} <span className="font-mono text-caption text-fg-muted">({p.slug})</span>
                </span>
                <span className="shrink-0 font-mono text-caption text-fg-soft">
                  {fmtCount(p.total)} {T.tokensUnit}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
