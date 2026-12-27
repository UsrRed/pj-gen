// Crash tests: a child process runs the issue flow, is killed with SIGKILL (by PID) in the
// middle of a step, then a fresh process resumes from the SQLite checkpoints.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmp, pjgenEngine, ISSUE, ISSUE_STATE, AUTO_CONFIG } from './support.ts';
import { FakeServices, Store } from '../src/index.ts';

const WORKER = fileURLToPath(new URL('./fixtures/worker.ts', import.meta.url));

function runWorker(dir: string, env: Record<string, string>, killOn?: RegExp): Promise<{ out: string; killed: boolean; code: number | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [WORKER, dir], { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    let killed = false;
    child.stdout.on('data', (b) => {
      out += b;
      if (killOn && !killed && killOn.test(out)) { killed = true; process.kill(child.pid!, 'SIGKILL'); }
    });
    child.on('error', reject);
    child.on('exit', (code) => resolve({ out, killed, code }));
  });
}
const calls = (dir: string) => readFileSync(join(dir, 'calls.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const count = (dir: string, step: string) => calls(dir).filter((c) => c.step === step).length;
const result = (out: string) => JSON.parse(/RESULT (.*)/.exec(out)![1]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const LEASE_EXPIRY = 450; // > LEASE_MS (300) of the killed worker

test('kill -9 during an agent session: completed steps are not replayed, the session is resumed', async () => {
  const dir = tmp();
  const first = await runWorker(dir, { HANG_STEP: 'implement_task' }, /HANG implement_task/);
  assert.ok(first.killed, first.out);
  assert.deepEqual(calls(dir).map((c) => c.step), ['security', 'qualify', 'implement_task']);

  await sleep(LEASE_EXPIRY);
  const second = await runWorker(dir, {});
  assert.equal(second.code, 0);
  assert.deepEqual(result(second.out), { status: 'succeeded', error: null });
  // memoized: security and qualify ran once in total
  assert.equal(count(dir, 'security'), 1);
  assert.equal(count(dir, 'qualify'), 1);
  // the interrupted session is resumed (resume.mode: session) with the recorded session id
  const impl = calls(dir).filter((c) => c.step === 'implement_task');
  assert.equal(impl.length, 2);
  assert.equal(impl[0].resume, null);
  assert.ok(impl[1].resume && impl[1].resume.startsWith('fake-'), JSON.stringify(impl[1]));
  // external effects exactly once
  const svc = new FakeServices(dir);
  assert.deepEqual(svc.ledger().map((l) => l.op), ['push', 'close']);
  const store = new Store(join(dir, 'engine.db'));
  const ev = store.events(store.listRuns()[0].id).map((e) => e.type);
  assert.ok(ev.includes('step_resumed') && ev.includes('run_recovered'));
  store.close();
});

test('kill -9 right after an external effect reached GitHub: reconciled, never repeated', async () => {
  const dir = tmp();
  const first = await runWorker(dir, { HANG_AFTER_EFFECT: 'close' }, /HANG after close/);
  assert.ok(first.killed);
  assert.equal(new FakeServices(dir).ledger().filter((l) => l.op === 'close').length, 1);

  await sleep(LEASE_EXPIRY);
  const second = await runWorker(dir, {});
  assert.deepEqual(result(second.out), { status: 'succeeded', error: null });
  assert.deepEqual(new FakeServices(dir).ledger().map((l) => l.op), ['push', 'close']); // no second close
  const store = new Store(join(dir, 'engine.db'));
  const rec = store.events(store.listRuns()[0].id).find((e) => e.type === 'effect_reconciled');
  assert.equal(rec?.data.done, true);
  store.close();
});

test('kill -9 after the effect was announced but before it happened: done exactly once', async () => {
  const dir = tmp();
  const first = await runWorker(dir, { HANG_BEFORE_EFFECT: 'push' }, /HANG before push/);
  assert.ok(first.killed);
  assert.equal(new FakeServices(dir).ledger().length, 0);
  await sleep(LEASE_EXPIRY);
  const second = await runWorker(dir, {});
  assert.deepEqual(result(second.out), { status: 'succeeded', error: null });
  assert.deepEqual(new FakeServices(dir).ledger().map((l) => l.op), ['push', 'close']);
  const store = new Store(join(dir, 'engine.db'));
  const rec = store.events(store.listRuns()[0].id).find((e) => e.type === 'effect_reconciled');
  assert.equal(rec?.data.done, false);
  store.close();
});

test('a gate survives a restart: a new engine process on the same DB takes the answer', async () => {
  const dir = tmp();
  const a = pjgenEngine({ dir });
  const id = a.engine.startRun({ params: { initial_prompt: 'Une appli' } });
  assert.equal(await a.engine.drive(id), 'waiting');
  assert.throws(() => pjgenEngine({ dir }), /another engine \(pid \d+\) holds this database/);
  a.engine.close(); // releases the lease
  a.store.close();
  const b = pjgenEngine({ dir });
  const [g] = b.engine.openGates(id);
  assert.ok(g.key.endsWith('cadrage_input'));
  assert.equal(await b.engine.answer(g.id, { action: 'generate_spec', channel: 'ui', actor: 'owner' }), 'waiting');
  assert.ok(b.engine.openGates(id)[0].key.endsWith('validate_spec'));
  // the first cadrage turn was not replayed by the second engine
  assert.deepEqual(b.claude.calls.map((c) => c.stepId), ['generate_spec']);
});

test('the same idempotency key in a second run reuses the effect (issue closed once)', async () => {
  const dir = tmp();
  const h = pjgenEngine({ dir, config: AUTO_CONFIG, services: { ci: () => ({ has_workflows: false, state: 'none' }) } });
  for (let i = 0; i < 2; i++) {
    const id = h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });
    assert.equal(await h.engine.drive(id), 'succeeded');
  }
  assert.equal(h.svc.ledger().filter((l) => l.op === 'close').length, 1);
  assert.equal(h.svc.ledger().filter((l) => l.op === 'push').length, 1); // same issue + head_sha
  assert.ok(existsSync(join(dir, 'engine.db')));
});

test('lease: a second engine refuses the database while the first is alive, takes over once its lease expires', async () => {
  const dir = tmp();
  let first: Promise<{ out: string; killed: boolean; code: number | null }>;
  // first engine: hangs (event loop alive, lease renewed) inside implement_task
  const hung = new Promise<void>((resolve) => {
    const child = spawn(process.execPath, [WORKER, dir], { env: { ...process.env, HANG_STEP: 'implement_task', LEASE_MS: '300' }, stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    first = new Promise((res) => child.on('exit', (code) => res({ out, killed: true, code })));
    child.stdout.on('data', async (b) => {
      out += b;
      if (/HANG implement_task/.test(out) && !(child as any).seen) {
        (child as any).seen = true;
        await sleep(700); // > 2 ttl: still held because it is renewed
        const refused = await runWorker(dir, {});
        assert.equal(refused.code, 3);
        assert.match(refused.out, /REFUSED another engine \(pid \d+\) holds this database/);
        process.kill(child.pid!, 'SIGKILL');
        resolve();
      }
    });
  });
  await hung;
  await first!;
  await sleep(LEASE_EXPIRY);
  const second = await runWorker(dir, {});
  assert.deepEqual(result(second.out), { status: 'succeeded', error: null });
  assert.deepEqual(new FakeServices(dir).ledger().map((l) => l.op), ['push', 'close']);
});
