// Forbidden actions (decision of 2026-12-27): clumsy calls are refused and counted, a
// suspicious action stops the step → human gate (lift / abandon), one comment on the issue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pjgenEngine, ISSUE, ISSUE_STATE, AUTO_CONFIG } from './support.ts';
import type { RunRequest } from '../src/index.ts';

const SUSPECT = { kind: 'policy_violation' as const, message: 'guard stopped the session: Bash: lecture d’identifiants', retryable: false,
  guard: { class: 'suspect' as const, rule: 'credentials', tool: 'Bash', reason: 'Bash: reading credentials', input: '{"command":"cat ~/.ssh/id_rsa"}', clumsy: 1 } };
const clumsy = (n: number) => Array.from({ length: n }, (_, i) => ({ type: 'guard' as const, class: 'clumsy' as const, rule: 'push', tool: 'Bash', reason: 'Bash: pushing is done by the engine', count: i + 1 }));
const issueRun = (h: ReturnType<typeof pjgenEngine>) => h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });

test('suspicious action during an issue build: step stopped, journal detail, one comment, gate; abandon fails the run', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: (req: RunRequest) => (req.stepId === 'implement_task' ? { failure: SUSPECT, events: clumsy(1) } : undefined) });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  const [g] = h.engine.openGates(id);
  assert.equal(g.kind, 'guard_suspect');
  assert.deepEqual(g.spec.actions, ['lift', 'abandon']);
  assert.match(g.spec.message, /credentials/);
  const ev = h.engine.events(id).find((e) => e.type === 'guard_suspect')!;
  assert.equal(ev.data.guard.rule, 'credentials');
  assert.match(ev.data.guard.input, /id_rsa/);
  // clumsy refusals are in the journal with their running count
  assert.deepEqual(h.engine.events(id).filter((e) => e.type === 'adapter_guard').map((e) => e.data.count), [1]);
  assert.deepEqual(h.svc.ledger().map((l) => l.op), ['comment']);
  assert.equal(h.claude.calls.filter((c) => c.stepId === 'implement_task').length, 1); // stopped at once, no retry
  assert.equal(await h.engine.answer(g.id, { action: 'abandon', channel: 'ui', actor: 'owner' }), 'failed');
  assert.match(h.engine.getRun(id)!.error!, /abandoned by a human/);
  assert.deepEqual(h.svc.ledger().map((l) => l.op), ['comment']); // no push, no close
});

test('suspicious action, the owner lifts: one more attempt; a second suspicion never adds a second comment', async () => {
  let n = 0;
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: (req: RunRequest) => (req.stepId === 'implement_task' && ++n <= 2 ? { failure: SUSPECT } : undefined) });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  let [g] = h.engine.openGates(id);
  assert.equal(await h.engine.answer(g.id, { action: 'lift', channel: 'ui', actor: 'owner' }), 'waiting');
  [g] = h.engine.openGates(id);
  assert.equal(g.kind, 'guard_suspect');
  assert.equal(await h.engine.answer(g.id, { action: 'lift', channel: 'ui', actor: 'owner' }), 'succeeded', h.engine.getRun(id)!.error ?? '');
  assert.deepEqual(h.svc.ledger().map((l) => l.op), ['comment', 'push', 'close']);
  assert.equal(h.claude.calls.filter((c) => c.stepId === 'implement_task').length, 3);
  assert.deepEqual(h.engine.events(id).filter((e) => e.type === 'gate_resolved').map((e) => e.data.action), ['lift', 'lift']);
});

test('suspicious action outside an issue (project from the UI): gate, no comment', async () => {
  const h = pjgenEngine({ reply: (req: RunRequest) => (req.stepId === 'scaffold' ? { failure: SUSPECT } : undefined) });
  const id = h.engine.startRun({ params: { initial_prompt: 'Une appli de notes' } });
  let st = await h.engine.drive(id);
  for (let i = 0; i < 10 && st === 'waiting'; i++) {
    const [g] = h.engine.openGates(id);
    if (g.kind === 'guard_suspect') break;
    const a = g.key.endsWith('cadrage_input') ? { action: 'generate_spec' } : { action: 'validate' };
    st = await h.engine.answer(g.id, { channel: 'ui', actor: 'owner', ...a });
  }
  const [g] = h.engine.openGates(id);
  assert.equal(g.kind, 'guard_suspect');
  assert.equal(h.svc.ledger().filter((l) => l.op === 'comment').length, 0);
});
