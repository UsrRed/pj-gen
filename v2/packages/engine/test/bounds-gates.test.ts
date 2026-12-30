// Bounds (« borne atteinte » = human decision, never a silent failure) and durable gates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mini, miniEngine } from './mini.ts';
import { pjgenEngine, pjgenHandlers } from './support.ts';

const loopBundle = (bound: any, extra: any = {}) => mini({
  main: {
    steps: [
      {
        id: 'rounds', kind: 'loop', max_rounds: 2,
        until: { eq: [$('work', 'n'), 99] }, // never satisfied
        ...(bound ? { bound } : {}), ...extra,
        body: [{ id: 'work', kind: 'command', handler: 't.count', outputs: { n: { type: 'json' } } }],
      },
      { id: 'done', kind: 'command', handler: 't.mark', next: '$end' },
      { id: 'stopped', kind: 'command', handler: 't.mark' },
    ],
  },
});
function $(step: string, field: string) { return `$steps.${step}.output.${field}`; }

test('bound reached → the run waits for a human (continue N more / stop), it does not fail', async () => {
  const h = miniEngine(loopBundle({ extend_by: 1, channels: ['ui'], on_stop: 'stopped' }));
  const id = h.engine.startRun();
  assert.equal(await h.engine.drive(id), 'waiting');
  assert.equal(h.calls.work, 2);
  let [g] = h.engine.openGates(id);
  assert.equal(g.kind, 'bound');
  assert.deepEqual(g.spec.actions, ['continue', 'stop']);
  assert.ok(h.engine.events(id).some((e) => e.type === 'bound_reached'));

  assert.equal(await h.engine.answer(g.id, { action: 'continue', channel: 'ui', actor: 'owner' }), 'waiting');
  assert.equal(h.calls.work, 3); // extend_by: 1
  [g] = h.engine.openGates(id);
  assert.equal(await h.engine.answer(g.id, { action: 'stop', channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.deepEqual(h.marks, ['stopped']); // on_stop target, not `done`
});

test('bound: max_extensions turns the next bound into a stop, without asking again', async () => {
  const h = miniEngine(loopBundle({ extend_by: 1, max_extensions: 1, on_stop: 'stopped' }));
  const id = h.engine.startRun();
  await h.engine.drive(id);
  const [g] = h.engine.openGates(id);
  assert.equal(await h.engine.answer(g.id, { action: 'continue', channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.equal(h.calls.work, 3);
  assert.deepEqual(h.marks, ['stopped']);
});

test('bound without on_stop: stop fails the run with an explicit reason', async () => {
  const h = miniEngine(loopBundle({ extend_by: 3 }));
  const id = h.engine.startRun();
  await h.engine.drive(id);
  const [g] = h.engine.openGates(id);
  assert.equal(await h.engine.answer(g.id, { action: 'stop', channel: 'ui', actor: 'owner' }), 'failed');
  assert.match(h.engine.getRun(id)!.error!, /bound reached, stopped by a human decision/);
});

test('loop without bound: on_exhausted decides (pj-gen semantics kept where no bound was added)', async () => {
  const h = miniEngine(loopBundle(null, { on_exhausted: 'stopped' }));
  const id = h.engine.startRun();
  assert.equal(await h.engine.drive(id), 'succeeded');
  assert.equal(h.calls.work, 2);
  assert.deepEqual(h.marks, ['stopped']);
  assert.equal(h.engine.openGates(id).length, 0);
});

test('poll timeout with a bound → human decision; continue extends the wait by one timeout', async () => {
  let ready = false;
  const b = mini({ main: { steps: [
    { id: 'wait', kind: 'command', handler: 't.poll', outputs: { state: { type: 'json' } },
      poll: { every: '1m', until: { eq: ['$steps.wait.output.state.ready', true] }, timeout: '5m', bound: { channels: ['ui'], on_stop: 'gave_up' } } },
    { id: 'ok', kind: 'command', handler: 't.mark', next: '$end' },
    { id: 'gave_up', kind: 'command', handler: 't.mark' },
  ] } });
  const h = miniEngine(b, { handlers: { 't.poll': () => ({ output: { state: { ready } } }) } });
  const id = h.engine.startRun();
  assert.equal(await h.engine.drive(id), 'sleeping');
  for (let i = 0; i < 5; i++) { h.clock.t += 60_000; await h.engine.tick(); }
  assert.equal(h.engine.getRun(id)!.status, 'waiting');
  const [g] = h.engine.openGates(id);
  assert.equal(g.kind, 'bound');
  assert.equal(await h.engine.answer(g.id, { action: 'continue', channel: 'ui', actor: 'owner' }), 'sleeping');
  ready = true;
  h.clock.t += 60_000;
  await h.engine.tick();
  assert.equal(h.engine.getRun(id)!.status, 'succeeded');
  assert.deepEqual(h.marks, ['ok']);
});

test('pj-gen: the gate timeout (cadrage_input 24h) applies its action once the deadline passes', async () => {
  const h = pjgenEngine();
  const id = h.engine.startRun({ params: { initial_prompt: 'x' } });
  await h.engine.drive(id);
  h.clock.t += 23 * 3_600_000;
  await h.engine.tick();
  assert.ok(h.engine.openGates(id)[0].key.endsWith('cadrage#1/cadrage_input'));
  h.clock.t += 2 * 3_600_000;
  await h.engine.tick();
  const [g] = h.engine.openGates(id);
  assert.ok(g.key.endsWith('validate_spec'), g.key); // on_timeout: { action: generate_spec }
  assert.ok(h.engine.events(id).some((e) => e.type === 'gate_timeout'));
});

test('gate answers are checked: action, channel, input schema, precheck, accept_from', async () => {
  let complete = false;
  const h = pjgenEngine({
    handlers: pjgenHandlers({ repliers: ['author'] }),
    reply: (req) => (req.stepId === 'cadrage_turn' ? { structured: { message: 'Quelle base ?', ready_for_spec: false, open_questions: ['base'] } } : undefined),
  });
  const id = h.engine.startRun({ params: { initial_prompt: 'x', source: 'issue', issue: { id: 7, title: 't', body: 'b' } }, untrusted: ['initial_prompt'] });
  await h.engine.drive(id);
  let [g] = h.engine.openGates(id);
  assert.equal(g.correlate, '7');
  await assert.rejects(h.engine.answer(g.id, { action: 'deploy', channel: 'ui', actor: 'owner' }), /not allowed/);
  await assert.rejects(h.engine.answer(g.id, { action: 'message', channel: 'email', actor: 'owner' }), /channel 'email' not allowed/);
  await assert.rejects(h.engine.answer(g.id, { action: 'message', data: { txt: 1 }, channel: 'ui', actor: 'owner' }), /does not match chat_message/);
  await assert.rejects(h.engine.answer(g.id, { action: 'message', text: 'hi', channel: 'github_issue', actor: 'random' }), /may not answer/);
  // the issue author may answer on GitHub: the answer is untrusted text → the run is tainted
  await h.engine.answer(g.id, { action: 'message', text: 'merci', channel: 'github_issue', actor: 'author' });
  assert.equal(h.engine.getRun(id)!.tainted, 1);

  // precheck of a gate: a handler may refuse the answer
  const dep = miniEngine(mini({
    main: { steps: [
      { id: 'ok', kind: 'gate', gate: { type: 'approval', actions: ['approve'], channels: ['ui'], precheck: 't.poll' } },
      { id: 'done', kind: 'command', handler: 't.mark' },
    ] },
  }), { handlers: { 't.poll': () => ({ pass: complete, detail: 'not ready' }) } });
  const r2 = dep.engine.startRun();
  await dep.engine.drive(r2);
  [g] = dep.engine.openGates(r2);
  await assert.rejects(dep.engine.answer(g.id, { action: 'approve', channel: 'ui', actor: 'owner' }), /precheck refused/);
  complete = true;
  assert.equal(await dep.engine.answer(g.id, { action: 'approve', channel: 'ui', actor: 'owner' }), 'succeeded');
});
