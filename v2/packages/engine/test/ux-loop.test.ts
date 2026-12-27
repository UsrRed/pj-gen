// The UX loop of build_full (2026-12-27): only for an app that serves a web page; tester +
// judge(s) of ux_judge, fix rounds, ratchet (a worse round is undone), never blocks the build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pjgenEngine, pjgenHandlers } from './support.ts';
import { PJGEN_UX_RUBRIC } from '@pjgen/evaluators';
import type { RunRequest } from '../src/index.ts';

const PROJECT_GATES: [string, any][] = [
  ['cadrage#1/cadrage_input', { action: 'generate_spec' }],
  ['specify#1/validate_spec', { action: 'validate' }],
  ['deploy/deploy_gate', { action: 'approve', data: { notes: 'NAS' } }],
  ['deploying#1/deploy_input', { action: 'mark_deployed' }],
];

/** Judge notes per judgment, in call order: round 1 = 0.5, round 2 = 0 (worse), round 3 = 1 (×3, median). */
function uxReplies(notes: number[]) {
  let judge = 0;
  return (req: RunRequest) => {
    if (req.stepId === 'ux_scenarios') return { structured: { desktop: '## S1 — Ajouter une note', mobile: '## M1 — Lire une note' } };
    if (req.stepId !== 'ux_check') return undefined;
    if (req.prompt.includes('TESTEUR')) {
      mkdirSync(req.cwd!, { recursive: true });
      writeFileSync(join(req.cwd!, 'S1-01-accueil.png'), 'png');
      return { text: '# Journal testeur\n## S1 — réussi' };
    }
    if (req.prompt.includes('JUGE COMPARATIF')) return { structured: { verdicts: [], regressions: [] } };
    const note = notes[judge++] ?? 1;
    return { structured: { synthese: `note ${note}`, criteres: PJGEN_UX_RUBRIC.criteria.map((c) => ({ id: c.id, note, preuves: ['S1-01-accueil.png'] })), problemes: note < 1 ? [{ titre: 'Bouton peu visible', impact: 'majeur', constat: 'le bouton se confond', suggestion: 'contraste' }] : [] } };
  };
}

async function runProject(h: ReturnType<typeof pjgenEngine>) {
  const id = h.engine.startRun({ params: { initial_prompt: 'Une appli de notes' } });
  let st = await h.engine.drive(id);
  for (const [suffix, a] of PROJECT_GATES) {
    assert.equal(st, 'waiting', h.engine.getRun(id)!.error ?? '');
    const g = h.engine.openGates(id);
    assert.ok(g[0].key.endsWith(suffix), `expected gate …${suffix}, got ${g[0].key}`);
    st = await h.engine.answer(g[0].id, { channel: 'ui', actor: 'owner', ...a });
  }
  assert.equal(st, 'succeeded', h.engine.getRun(id)!.error ?? '');
  return id;
}

test('UX loop: below the threshold → fix; a worse round is rejected; 90+ confirmed by 3 judges → done', async () => {
  const ux = { web: true, calls: [] as string[] };
  const h = pjgenEngine({ handlers: pjgenHandlers({ ux }), reply: uxReplies([0.5, 0, 1, 1, 1]) });
  await runProject(h);
  assert.deepEqual(ux.calls, ['probe', 'start', 'settle#1:first:false', 'start', 'settle#2:rejected:false', 'start', 'settle#3:kept:true', 'stop']);
  const steps = h.claude.calls.map((c) => c.stepId);
  assert.equal(steps.filter((s) => s === 'ux_scenarios').length, 1);
  assert.equal(steps.filter((s) => s === 'ux_fix').length, 2);   // after rounds 1 and 2, none after the passing round
  // between polish/feature_audit and docs
  assert.ok(steps.indexOf('ux_scenarios') > steps.indexOf('feature_audit') && steps.lastIndexOf('ux_check') < steps.indexOf('docs'));
  // the tester gets the app URL and the scenarios, under the browser-only policy
  const tester = h.claude.calls.find((c) => c.stepId === 'ux_check' && c.prompt.includes('TESTEUR'))!;
  assert.match(tester.prompt, /http:\/\/localhost:5173/);
  assert.match(tester.prompt, /S1 — Ajouter une note/);
  assert.deepEqual(tester.policy.mcp?.map((m: any) => m.server), ['navigateur']);
  // the fix session receives the judge's findings and score
  const fix = h.claude.calls.find((c) => c.stepId === 'ux_fix')!;
  assert.match(fix.prompt, /Bouton peu visible/);
});

test('UX loop: never more than 3 rounds and never blocks the build', async () => {
  const ux = { web: true, calls: [] as string[] };
  const h = pjgenEngine({ handlers: pjgenHandlers({ ux }), reply: uxReplies([0.5, 0.5, 0.5]) });
  await runProject(h);
  assert.equal(ux.calls.filter((c) => c === 'start').length, 3);
  assert.equal(h.claude.calls.filter((c) => c.stepId === 'ux_fix').length, 2);
  assert.ok(h.claude.calls.some((c) => c.stepId === 'docs'));
});

test('UX loop: no web page (CLI, JSON API) → probe only, no scenario, no browser', async () => {
  const ux = { web: false, calls: [] as string[] };
  const h = pjgenEngine({ handlers: pjgenHandlers({ ux }) });
  await runProject(h);
  assert.deepEqual(ux.calls, ['probe']);
  assert.ok(!h.claude.calls.some((c) => c.stepId === 'ux_scenarios' || c.stepId === 'ux_check'));
});

test('UX loop: off in config → not even probed', async () => {
  const ux = { web: true, calls: [] as string[] };
  const h = pjgenEngine({ handlers: pjgenHandlers({ ux }), config: { ux_loop: false } });
  await runProject(h);
  assert.deepEqual(ux.calls, []);
});
