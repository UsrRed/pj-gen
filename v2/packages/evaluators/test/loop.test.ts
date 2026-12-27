// Engine end to end: verdict routing — bounded correction loop with the findings fed back,
// exhaustion, human gate on an uncertain verdict, loop driven by an evaluate step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Engine, Store, FakeAdapter, type FakeReply, type RunRequest } from '@pjgen/engine';
import { EVALUATORS } from '../src/index.ts';

const tmp = () => mkdtempSync(join(tmpdir(), 'pjgen-loop-'));
const RUBRIC = { criteria: [{ id: 'C1', criterion: 'gère la liste vide', required: true }, { id: 'C2', criterion: 'messages en français' }] };
const POLICIES = {
  none: { tools: 'none' },
  workshop: { tools: 'workshop', bash: true, fs: { root: 'workspace', write: true }, network: { mode: 'default' }, permissions: 'guarded', sandbox: 'host_user' },
};
const bundle = (steps: any[]) => ({
  format: 'pjgen.workflow/v0', id: 'loop', version: '0.0.1', entry: 'main',
  models: { '@m': { prefer: ['fake/m'] } }, policies: POLICIES,
  evaluators: {
    quality: { kind: 'model_judge', impl: 'output_judge', model: { prefer: ['@m'] }, with: { rubric: { value: RUBRIC }, threshold: { value: 0.75 } } },
    tests: { kind: 'command', impl: 'command', with: { argv: { value: ['node', '-e', 'process.exit(require("fs").existsSync("fixed") ? 0 : 1)'] } } },
  },
  workflows: { main: { steps } },
});
const implement = (extra: any = {}) => ({
  id: 'implement', kind: 'agent', model: '@m', policy: 'workshop', prompt: { template: 'Implémente la liste.' }, outputs: { text: { type: 'text' } },
  evaluators: [{ use: 'quality', with: { subject: '$steps.implement.output.text' } }],
  retry: { max_attempts: 3, on: ['evaluator_rejected'], feed_failure: true }, ...extra,
});
const notes = (c1: number) => ({ structured: { criteria: [{ id: 'C1', score: c1, evidence: [c1 ? 'if (!items.length)' : 'plante sur []'] }, { id: 'C2', score: 1, evidence: ['« Aucune note »'] }], summary: 's' } });
function run(b: any, reply: (r: RunRequest) => FakeReply) {
  const ws = tmp();
  const adapter = new FakeAdapter({ id: 'fake', script: (r) => reply(r) });
  const e = new Engine({ bundle: b, store: new Store(join(tmp(), 'e.db')), adapters: [adapter], evaluators: EVALUATORS, workspaceDir: ws, lease: false });
  return { e, adapter, ws };
}

test('bounded correction loop: a rejecting judge fails the attempt, its findings are fed to the next one', async () => {
  let judged = 0;
  const h = run(bundle([implement()]), (r) => (r.stepId === 'implement/quality' ? notes(++judged >= 2 ? 1 : 0) : { text: `version ${judged + 1}` }));
  const id = h.e.startRun();
  assert.equal(await h.e.drive(id), 'succeeded', h.e.getRun(id)!.error ?? '');
  assert.deepEqual(h.adapter.calls.map((c) => c.stepId), ['implement', 'implement/quality', 'implement', 'implement/quality']);
  const second = h.adapter.calls[2].prompt;
  assert.match(second, /Previous attempt failed \(evaluator_rejected\): quality: critère\(s\) obligatoire\(s\) à 0 : C1/);
  assert.match(second, /\[blocking\] C1: gère la liste vide : 0 \(preuves : plante sur \[\]\)/);
  assert.match(h.adapter.calls[3].prompt, /<SORTIE>\nversion 2/); // the judge sees the new output
  assert.deepEqual(h.e.events(id).filter((e) => e.type === 'evaluator').map((e) => e.data.verdict), ['fail', 'pass']);
});

test('bounded: the judge never passes → the step fails after max_attempts', async () => {
  const h = run(bundle([implement()]), (r) => (r.stepId === 'implement/quality' ? notes(0) : { text: 'v' }));
  const id = h.e.startRun();
  assert.equal(await h.e.drive(id), 'failed');
  assert.equal(h.adapter.calls.filter((c) => c.stepId === 'implement').length, 3);
  assert.match(h.e.getRun(id)!.error!, /evaluator_rejected: quality/);
});

test('record mode: the score is kept for the bench, nothing blocks', async () => {
  const h = run(bundle([implement({ evaluators: [{ use: 'quality', mode: 'record', with: { subject: '$steps.implement.output.text' } }] })]), (r) => (r.stepId === 'implement/quality' ? notes(0) : { text: 'v' }));
  const id = h.e.startRun();
  assert.equal(await h.e.drive(id), 'succeeded');
  const ev = h.e.events(id).find((e) => e.type === 'evaluator')!;
  assert.deepEqual([ev.data.verdict, ev.data.mode, ev.data.score], ['fail', 'record', 0.5]);
});

test('uncertain verdict → human gate: accept keeps the output, retry runs again with the findings, reject fails', async () => {
  const uncertain = { structured: { criteria: [], summary: 'je ne peux pas juger' } };
  for (const [action, status] of [['accept', 'succeeded'], ['reject', 'failed'], ['retry', 'succeeded']] as const) {
    let judged = 0;
    const h = run(bundle([implement()]), (r) => (r.stepId === 'implement/quality' ? (++judged === 1 ? uncertain : notes(1)) : { text: 'v' }));
    const id = h.e.startRun();
    assert.equal(await h.e.drive(id), 'waiting');
    const [g] = h.e.openGates(id);
    assert.equal(g.kind, 'evaluator_uncertain');
    assert.deepEqual(g.spec.actions, ['accept', 'retry', 'reject']);
    assert.equal(await h.e.answer(g.id, { action, channel: 'ui', actor: 'owner' }), status, action);
    const implCalls = h.adapter.calls.filter((c) => c.stepId === 'implement').length;
    assert.equal(implCalls, action === 'retry' ? 2 : 1, action);
    if (action === 'accept') assert.equal(h.e.steps(id).find((s) => s.step_id === 'implement')!.output.text, 'v');
  }
});

test('loop driven by an evaluate step: fix → tests (command) until they pass, bounded by max_rounds', async () => {
  const steps = [{
    id: 'fix_loop', kind: 'loop', max_rounds: 3, until: { eq: ['$steps.check.output.verdict.pass', true] }, on_exhausted: '$fail',
    body: [
      { id: 'fix', kind: 'agent', model: '@m', policy: 'workshop', prompt: { template: 'Corrige.' } },
      { id: 'check', kind: 'evaluate', use: 'tests', outputs: { verdict: { type: 'verdict' } } },
    ],
  }];
  let round = 0;
  const h = run(bundle(steps), (r) => { if (++round === 2) writeFileSync(join(r.cwd!, 'fixed'), ''); return { text: 'ok' }; });
  const id = h.e.startRun();
  assert.equal(await h.e.drive(id), 'succeeded', h.e.getRun(id)!.error ?? '');
  assert.equal(h.adapter.calls.length, 2);
  assert.ok(existsSync(join(h.ws, 'fixed')));
  assert.deepEqual(h.e.events(id).filter((e) => e.type === 'evaluator').map((e) => e.data.verdict), ['fail', 'pass']);
});
