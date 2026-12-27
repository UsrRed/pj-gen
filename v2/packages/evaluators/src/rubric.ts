// Scoring of a judge's notes against a declared rubric — by code, never by the model
// (same principle as pj-gen ux/score.py: fixed weights × mean of 0 / 0.5 / 1 notes).
import type { Finding } from '@pjgen/engine';

export interface Criterion {
  id: string;
  criterion: string;
  /** weight inside its axis (or in the whole rubric without axes), default 1 */
  weight?: number;
  /** a 0 on this criterion fails the verdict whatever the score */
  required?: boolean;
  /** what 0 / 0.5 / 1 mean for this criterion */
  levels?: Record<string, string>;
  axis?: string;
}
export interface Axis { id: string; label?: string; weight: number }
export interface Rubric { criteria: Criterion[]; axes?: Axis[] }
export interface Note { id: string; score: number; evidence?: string[]; comment?: string }

export const NOTES = [0, 0.5, 1];

export interface Scored {
  /** 0..1 */
  score: number;
  notes: (Note & { counted: number; why?: string })[];
  missing: string[];
  unproven: string[];
  requiredFailed: string[];
  axes?: Record<string, { label?: string; weight: number; score: number }>;
}

/**
 * Rules: a missing (or invalid) note counts 0.5 (« non observé ») ; a non-zero note
 * without any evidence is capped at 0.5 ; a required criterion at 0 fails.
 */
export function scoreRubric(r: Rubric, given: Note[]): Scored {
  const byId = new Map(given.filter((n) => n && typeof n.id === 'string').map((n) => [n.id, n]));
  const missing: string[] = [];
  const unproven: string[] = [];
  const requiredFailed: string[] = [];
  const notes = r.criteria.map((c) => {
    const n = byId.get(c.id);
    if (!n || !NOTES.includes(Number(n.score))) { missing.push(c.id); return { id: c.id, score: NaN, counted: 0.5, why: 'non noté' }; }
    let counted = Number(n.score);
    let why: string | undefined;
    if (counted > 0.5 && !(n.evidence ?? []).some((e) => String(e).trim())) { counted = 0.5; why = 'sans preuve'; unproven.push(c.id); }
    if (c.required && counted === 0) requiredFailed.push(c.id);
    return { ...n, score: Number(n.score), counted, why };
  });
  const counted = new Map(notes.map((n) => [n.id, n.counted]));
  if (r.axes?.length) {
    const axes: Scored['axes'] = {};
    let total = 0;
    let wsum = 0;
    for (const a of r.axes) {
      const cs = r.criteria.filter((c) => c.axis === a.id);
      const w = cs.reduce((s, c) => s + (c.weight ?? 1), 0);
      const mean = w ? cs.reduce((s, c) => s + (c.weight ?? 1) * counted.get(c.id)!, 0) / w : 0;
      axes[a.id] = { label: a.label, weight: a.weight, score: mean };
      total += a.weight * mean;
      wsum += a.weight;
    }
    return { score: wsum ? total / wsum : 0, notes, missing, unproven, requiredFailed, axes };
  }
  const w = r.criteria.reduce((s, c) => s + (c.weight ?? 1), 0);
  const score = w ? r.criteria.reduce((s, c) => s + (c.weight ?? 1) * counted.get(c.id)!, 0) / w : 0;
  return { score, notes, missing, unproven, requiredFailed };
}

export function rubricFindings(r: Rubric, s: Scored): Finding[] {
  const crit = new Map(r.criteria.map((c) => [c.id, c]));
  return s.notes.filter((n) => n.counted < 1).map((n) => ({
    id: n.id,
    severity: s.requiredFailed.includes(n.id) ? 'blocking' : n.counted === 0 ? 'major' : 'minor',
    message: `${crit.get(n.id)?.criterion ?? n.id} : ${Number.isNaN(n.score) ? 'non noté' : n.score}${n.why && !Number.isNaN(n.score) ? ` (${n.why})` : ''}${n.comment ? ` — ${n.comment}` : ''}`,
    evidence: n.evidence,
  }) as Finding);
}

export function rubricText(r: Rubric): string {
  return r.criteria.map((c) => {
    const lv = c.levels ? Object.entries(c.levels).map(([k, v]) => `    ${k} = ${v}`).join('\n') : '';
    return `- ${c.id}${c.required ? ' (obligatoire)' : ''} : ${c.criterion}${lv ? `\n${lv}` : ''}`;
  }).join('\n');
}

export const NOTES_SCHEMA = {
  type: 'object', additionalProperties: false, required: ['criteria', 'summary'],
  properties: {
    criteria: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['id', 'score', 'evidence'],
        properties: { id: { type: 'string' }, score: { enum: NOTES }, evidence: { type: 'array', items: { type: 'string' } }, comment: { type: 'string' } },
      },
    },
    summary: { type: 'string' },
  },
};
