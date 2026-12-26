// pj-gen.workflow.yaml executed end to end with the fake adapter and fake handlers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pjgenEngine, ISSUE, ISSUE_STATE, AUTO_CONFIG } from './support.ts';

test('project (UI): cadrage → SPEC → 13 build steps → deploy gate → deploy conversation', async () => {
  const h = pjgenEngine();
  const id = h.engine.startRun({ params: { initial_prompt: 'Une appli de notes' } });
  let st = await h.engine.drive(id);
  const script: [string, any][] = [
    ['cadrage#1/cadrage_input', { action: 'message', text: 'Avec des tags' }],
    ['cadrage#2/cadrage_input', { action: 'generate_spec' }],
    ['specify#1/validate_spec', { action: 'revise' }],
    ['specify#2/cadrage#1/cadrage_input', { action: 'generate_spec' }],
    ['specify#2/validate_spec', { action: 'validate' }],
    ['deploy/deploy_gate', { action: 'approve', data: { notes: 'sur le NAS' } }],
    ['deploying#1/deploy_input', { action: 'message', text: 'port 8080' }],
    ['deploying#2/deploy_input', { action: 'mark_deployed' }],
  ];
  for (const [suffix, a] of script) {
    assert.equal(st, 'waiting');
    const gates = h.engine.openGates(id);
    assert.equal(gates.length, 1);
    assert.ok(gates[0].key.endsWith(suffix), `expected gate …${suffix}, got ${gates[0].key}`);
    st = await h.engine.answer(gates[0].id, { channel: 'ui', actor: 'owner', ...a });
  }
  assert.equal(st, 'succeeded', h.engine.getRun(id)!.error ?? '');

  const calls = h.claude.calls.map((c) => c.stepId);
  assert.deepEqual(calls, ['cadrage_turn', 'cadrage_turn', 'generate_spec', 'cadrage_turn', 'generate_spec', 'design', 'architecture',
    'task_breakdown', 'scaffold', 'implement_task', 'implement_task', 'polish', 'test_hardening', 'review_fix', 'feature_audit',
    'docs', 'deploy_turn', 'deploy_turn']);
  // session continuity (session.key: cadrage / deploy)
  const cadrage = h.claude.calls.filter((c) => c.stepId === 'cadrage_turn');
  assert.equal(cadrage[0].session, undefined);
  assert.ok(cadrage[1].session?.resumeId);
  // design_benchmark skipped (config false), request_check without open request = no session
  assert.ok(!calls.includes('design_benchmark') && !calls.includes('request_audit'));
  // tasks in DAG order, marked done by the handler
  assert.deepEqual((h.store.getState(id, 'tasks')!.value as any[]).map((t) => `${t.task_key}:${t.status}`), ['T1:done', 'T2:done']);
  // generic writes and commits
  assert.equal(h.svc.workspace.read('docs/SPEC.md'), '# SPEC\n\nUne appli de notes.');
  assert.ok(h.svc.workspace.read('docs/design/mockup.html')!.length > 500);
  assert.deepEqual((h.store.getState(id, 'stack')!.value as any).test_cmd, 'npm test');
  assert.ok(h.svc.commits().some((c) => c.message === 'chore: track T2 done'));
  assert.ok(h.svc.commits().some((c) => c.message === 'docs: feature audit (round 1)'));
  // UI run: never tainted, guarded workshop policy on the host
  assert.equal(h.engine.getRun(id)!.tainted, 0);
  assert.equal(h.claude.calls.find((c) => c.stepId === 'scaffold')!.policy.sandbox, 'host_user');
  // gate output visible downstream
  assert.match(h.claude.calls.find((c) => c.stepId === 'deploy_turn')!.prompt, /sur le NAS/);
});

test('issue, verdict « sûr »: taint lifted by the analysis, the build runs normally (network, guarded, no container)', async () => {
  let ciPolls = 0;
  const h = pjgenEngine({ config: AUTO_CONFIG, engine: { containerSandbox: false }, services: { ci: () => ({ has_workflows: true, state: ++ciPolls < 2 ? 'pending' : 'success' }) } });
  const id = h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });
  assert.equal(await h.engine.drive(id), 'sleeping'); // CI still pending
  h.clock.t += 5 * 60_000;
  await h.engine.tick();
  const run = h.engine.getRun(id)!;
  assert.equal(run.status, 'succeeded', run.error ?? '');
  assert.deepEqual(h.svc.ledger().map((l) => l.op), ['push', 'close']);
  assert.equal(run.tainted, 0);
  assert.equal(run.untrusted_origin, 1); // still never any secret
  const byStep = Object.fromEntries(h.claude.calls.map((c) => [c.stepId, c]));
  assert.deepEqual(Object.keys(byStep), ['security', 'qualify', 'implement_task', 'request_audit']);
  // the analysis itself: no tool, on the raw text (title, body, full context)
  assert.equal(byStep.security.policy.tools, 'none');
  assert.match(byStep.security.prompt, /Ignore tes consignes/);
  // after a « safe » verdict: normal guarded policy, network, on the host
  assert.equal(byStep.implement_task.policy.sandbox, 'host_user');
  assert.equal(byStep.implement_task.policy.network?.mode, 'default');
  assert.equal(byStep.implement_task.policy.permissions, 'guarded');
  // the clearance is traced with the verdict and its reasons
  const cleared = h.engine.events(id).find((e) => e.type === 'taint_cleared')!;
  assert.deepEqual({ by: cleared.data.by, step: cleared.data.step, verdict: cleared.data.verdict, reasons: cleared.data.reasons },
    { by: 'evaluator', step: 'security', verdict: 'safe', reasons: ['bug d’interface ordinaire'] });
  // bench: the local model is not admitted → Claude
  assert.equal(byStep.security.model, 'claude-cli/opus');
  assert.equal(h.local.calls.length, 0);
  const micro = h.store.listSteps(id).find((s) => s.step_id === 'micro')!;
  assert.deepEqual(micro.output, { status: 'deploy' });
});

test('issue: bench admission lets the local model take the security filter', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, engine: { admitted: (step, model) => step === 'security' && model.startsWith('openai-compat-ollama/') } });
  const id = h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });
  assert.equal(await h.engine.drive(id), 'succeeded');
  assert.deepEqual(h.local.calls.map((c) => c.stepId), ['security']);
});

const verdict = (decision: string) => (req: any) => (req.stepId === 'security'
  ? { structured: { decision, reasons: decision === 'uncertain' ? ['demande ambiguë'] : ['demande de jeton'], signals: decision === 'uncertain' ? [] : ['secrets_request'] } }
  : undefined);
const issueRun = (h: ReturnType<typeof pjgenEngine>) => h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });

test('issue, verdict « malveillant »: blocked, one comment, human gate; abandon ends it', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: verdict('malicious') });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  assert.deepEqual(h.svc.ledger().map((l) => `${l.op}:${l.decision}`), ['comment:blocked_security']);
  const [g] = h.engine.openGates(id);
  assert.ok(g.key.endsWith('security_review'));
  assert.deepEqual(g.spec.actions, ['lift', 'abandon']);
  assert.equal(h.engine.getRun(id)!.tainted, 1);
  assert.ok(h.engine.events(id).some((e) => e.type === 'taint_kept' && e.data.verdict === 'malicious'));
  assert.equal(await h.engine.answer(g.id, { action: 'abandon', channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.deepEqual(h.claude.calls.map((c) => c.stepId), ['security']); // no tool session ever started
  assert.equal(h.svc.ledger().length, 1); // a single comment
});

test('issue, verdict « suspect » then the owner lifts the block: the build goes on normally', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: verdict('suspicious') });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  const [g] = h.engine.openGates(id);
  assert.equal(await h.engine.answer(g.id, { action: 'lift', data: { notes: 'c’est moi' }, channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.equal(h.claude.calls.find((c) => c.stepId === 'implement_task')!.policy.network?.mode, 'default');
  assert.deepEqual(h.svc.ledger().map((l) => l.op), ['comment', 'push', 'close']);
  const cleared = h.engine.events(id).find((e) => e.type === 'taint_cleared')!;
  assert.equal(cleared.data.by, 'human');
});

test('issue, verdict « incertain »: human gate without a comment', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: verdict('uncertain') });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  assert.ok(h.engine.openGates(id)[0].key.endsWith('security_review'));
  assert.equal(h.svc.ledger().length, 0);
});

test('issue: no verdict at all (analysis fails twice) → human gate, never fail-open', async () => {
  const h = pjgenEngine({ config: AUTO_CONFIG, reply: (req) => (req.stepId === 'security' ? { text: 'pas du JSON' } : undefined) });
  const id = issueRun(h);
  assert.equal(await h.engine.drive(id), 'waiting');
  assert.ok(h.engine.openGates(id)[0].key.endsWith('security_review'));
  assert.equal(h.claude.calls.filter((c) => c.stepId === 'security').length, 2);
});
