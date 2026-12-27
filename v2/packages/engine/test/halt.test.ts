// Host pause/cancel: halt() aborts the model call in progress without consuming a retry,
// a later drive() resumes the step; stop() ends a halted run for good.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mini, miniEngine } from './mini.ts';

const bundle = () => mini({ main: { steps: [
  { id: 'before', kind: 'command', handler: 't.count' },
  { id: 'work', kind: 'agent', model: { prefer: ['@m'] }, policy: 'workshop', prompt: { template: 'travaille' }, resume: { mode: 'session' }, retry: { max_attempts: 1 } },
  { id: 'after', kind: 'command', handler: 't.count' },
] } });

test('halt during a model call: run paused, attempt not consumed, resumed by a later drive', async () => {
  let n = 0;
  const resumed: (string | null)[] = [];
  const h = miniEngine(bundle(), { reply: (r) => { resumed.push(r.session?.resumeId ?? null); return ++n === 1 ? { hang: true } : { text: 'fait' }; } });
  const id = h.engine.startRun();
  const driving = h.engine.drive(id);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(h.engine.halt(id), true);
  assert.equal(await driving, 'paused');
  const work = h.engine.steps(id).find((s) => s.key.endsWith('/work'))!;
  assert.equal(work.status, 'parked');
  assert.equal(work.attempt, 1);
  assert.ok(h.engine.events(id).some((e) => e.type === 'run_halted'));
  // a timer tick never wakes a halted run (no wake time)
  await h.engine.tick();
  assert.equal(h.engine.getRun(id)!.status, 'paused');

  assert.equal(await h.engine.drive(id), 'succeeded');
  assert.equal(h.calls.before, 1, 'the step before the halt is not replayed');
  assert.equal(h.calls.after, 1);
  assert.equal(n, 2);
  assert.equal(resumed[0], null);
  assert.ok(resumed[1], 'the interrupted session is resumed');
});

test('parked on a usage limit: the next drive resumes the same session', async () => {
  let n = 0;
  const resumed: (string | null)[] = [];
  const h = miniEngine(bundle(), {
    reply: (r) => {
      resumed.push(r.session?.resumeId ?? null);
      return ++n === 1 ? { failure: { kind: 'rate_limit', message: 'limite', resetAt: Date.UTC(2026, 11, 27, 10) } } : { text: 'fait' };
    },
  });
  const id = h.engine.startRun();
  assert.equal(await h.engine.drive(id), 'paused');
  assert.equal(await h.engine.drive(id), 'succeeded');
  assert.equal(resumed.length, 2);
  assert.ok(resumed[1]);
});

test('halt then stop: the run ends as stopped and drive() no longer runs it', async () => {
  const h = miniEngine(bundle(), { reply: () => ({ hang: true }) });
  const id = h.engine.startRun();
  const driving = h.engine.drive(id);
  await new Promise((r) => setTimeout(r, 20));
  assert.throws(() => h.engine.stop(id), /halt\(\) it first/);
  h.engine.halt(id);
  assert.equal(await driving, 'paused');
  h.engine.stop(id, 'annulé');
  assert.equal(h.engine.getRun(id)!.status, 'stopped');
  assert.equal(await h.engine.drive(id), 'stopped');
  assert.equal(h.engine.halt(id), false, 'not driven any more');
});
