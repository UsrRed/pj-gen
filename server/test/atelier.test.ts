// Atelier (PLAN-V2 module 6): editable workflow + engine gates answered from the UI.
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { Container } from '../src/container.js';
import { createApp } from '../src/http/app.js';
import { BUNDLE_PATH } from '../src/v2/workflows.js';
import { seedQueuedProject, testContainer, waitFor } from './helpers.js';

let cRef: Container | null = null;
let appRef: FastifyInstance | null = null;
afterEach(async () => {
  await appRef?.close();
  appRef = null;
  cRef?.close();
  cRef = null;
});

const BUILTIN = fs.readFileSync(BUNDLE_PATH, 'utf8');
/** build_micro with an owner review gate before the final commit. */
const WITH_GATE = BUILTIN.replace(
  '      - *final_verify\n      - *final_commit\n',
  '      - *final_verify\n      - id: owner_review\n        kind: gate\n        gate: { type: approval, actions: [approve], channels: [ui], message: "Relire le changement avant de le valider" }\n      - *final_commit\n',
);

async function setup(engineV2: ('micro')[] = ['micro']) {
  const { c } = await testContainer({ config: { engineV2 } });
  cRef = c;
  const app = await createApp(c);
  appRef = app;
  return { c, app };
}

describe('Atelier API', () => {
  it('reports the engine off when no pipeline runs on it', async () => {
    const { app } = await setup([]);
    const res = await app.inject({ method: 'GET', url: '/api/v2/status' });
    expect(res.json()).toEqual({ enabled: false, pipelines: [] });
    expect((await app.inject({ method: 'GET', url: '/api/v2/runs' })).statusCode).toBe(409);
  });

  it('serves the built-in workflow with a summary, and refuses invalid edits', async () => {
    const { app } = await setup();
    const wf = (await app.inject({ method: 'GET', url: '/api/v2/workflow' })).json();
    expect(wf.origin).toBe('builtin');
    expect(wf.check.ok).toBe(true);
    const micro = wf.check.summary.workflows.find((w: { id: string }) => w.id === 'build_micro');
    expect(micro.steps.map((s: { id: string }) => s.id)).toEqual(['implement', 'collect_requests', 'request_check', 'final_verify', 'final_commit', 'settle']);
    expect(micro.steps[0].children[0]).toMatchObject({ id: 'implement_task', kind: 'agent', evaluators: ['no_history_rewrite', 'new_commit', 'verify_stack'] });
    const issue = wf.check.summary.workflows.find((w: { id: string }) => w.id === 'issue');
    const security = issue.steps[0].children.find((s: { id: string }) => s.id === 'security');
    expect(security.branches[0]).toEqual({ to: expect.any(String), when: expect.stringMatching(/^security\.verdict\.decision (=|parmi) /) });
    expect(JSON.stringify(wf.check.summary)).not.toContain('[object Object]');

    const broken = (await app.inject({ method: 'POST', url: '/api/v2/workflow/check', payload: { source: 'workflows: [oops' } })).json();
    expect(broken.ok).toBe(false);
    const unknownHandler = BUILTIN.replace('  pjgen.spec.freeze:', '  pjgen.invented.thing: { does: "rien" }\n  pjgen.spec.freeze:');
    const r = (await app.inject({ method: 'PUT', url: '/api/v2/workflow', payload: { source: unknownHandler } })).json();
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toContain('pjgen.invented.thing');
    const noMicro = BUILTIN.replace('  build_micro:\n', '  build_micro_renamed:\n');
    expect((await app.inject({ method: 'POST', url: '/api/v2/workflow/check', payload: { source: noMicro } })).json().ok).toBe(false);
    expect((await app.inject({ method: 'GET', url: '/api/v2/workflow' })).json().origin).toBe('builtin');
  });

  it('refuses a cross-origin activation', async () => {
    const { app } = await setup();
    const res = await app.inject({ method: 'PUT', url: '/api/v2/workflow', headers: { 'sec-fetch-site': 'cross-site' }, payload: { source: WITH_GATE } });
    expect(res.statusCode).toBe(403);
  });

  it('an edited workflow with a gate: the project waits, the answer from the Atelier resumes it', async () => {
    const { c, app } = await setup();
    expect(WITH_GATE).not.toBe(BUILTIN);
    const act = (await app.inject({ method: 'PUT', url: '/api/v2/workflow', payload: { source: WITH_GATE } })).json();
    expect(act.errors).toEqual([]);
    expect(act.ok).toBe(true);
    const status = (await app.inject({ method: 'GET', url: '/api/v2/status' })).json();
    expect(status.bundle.origin).toBe('custom');

    const id = await seedQueuedProject(c, 'Atelier Gate');
    c.scheduler.start();
    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'build initial');
    await c.micro.create(id, 'Corrige le libellé du bouton principal.');
    await waitFor(() => c.repos.projects.byId(id)!.status === 'paused_user', 20_000, 'attente de la décision');
    expect(c.repos.projects.byId(id)!.error_message).toContain('Relire le changement');
    // waiting is not a failure: the request is still open
    expect(c.repos.micro.list(id)[0].status).toBe('task_created');

    const gates = (await app.inject({ method: 'GET', url: '/api/v2/gates' })).json().gates;
    expect(gates).toHaveLength(1);
    expect(gates[0]).toMatchObject({ projectId: id, workflow: 'build_micro' });
    expect(gates[0].spec.actions).toEqual(['approve']);
    const runs = (await app.inject({ method: 'GET', url: '/api/v2/runs' })).json().runs;
    expect(runs[0]).toMatchObject({ projectId: id, status: 'waiting', openGates: 1 });
    const detail = (await app.inject({ method: 'GET', url: `/api/v2/runs/${id}/${runs[0].id}` })).json();
    expect(detail.gates.map((g: { key: string }) => g.key)).toEqual([expect.stringContaining('owner_review')]);
    expect(detail.steps.some((s: { key: string }) => s.key.endsWith('/implement_task'))).toBe(true);
    expect(detail.events.length).toBeGreaterThan(5);
    // the graph of the run comes from the version it is pinned to, here the edited one
    const pinned = detail.workflows.find((w: { id: string }) => w.id === 'build_micro');
    expect(pinned.steps.map((s: { id: string }) => s.id)).toContain('owner_review');

    const bad = await app.inject({ method: 'POST', url: `/api/v2/gates/${id}/${gates[0].id}`, payload: { action: 'nope' } });
    expect(bad.statusCode).toBe(400);
    const ans = (await app.inject({ method: 'POST', url: `/api/v2/gates/${id}/${gates[0].id}`, payload: { action: 'approve' } })).json();
    expect(ans).toEqual({ ok: true, resumed: true });

    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'reprise et fin');
    expect(c.repos.micro.list(id)[0].status).toBe('done');
    expect(c.repos.projects.byId(id)!.error_message).toBeNull();
    const after = (await app.inject({ method: 'GET', url: '/api/v2/runs' })).json().runs;
    expect(after.filter((r: { projectId: string }) => r.projectId === id).map((r: { status: string }) => r.status)).toEqual(['succeeded']);

    // back to the built-in version; the edited one stays in the history
    await app.inject({ method: 'DELETE', url: '/api/v2/workflow' });
    const wf = (await app.inject({ method: 'GET', url: '/api/v2/workflow' })).json();
    expect(wf.origin).toBe('builtin');
    expect(wf.history).toHaveLength(1);
    const old = (await app.inject({ method: 'GET', url: `/api/v2/workflow/history/${wf.history[0].file}` })).json();
    expect(old.source).toBe(WITH_GATE);
    expect(fs.existsSync(path.join(c.config.dataDir, 'v2', 'workflow', 'active.yaml'))).toBe(false);
  });
});
