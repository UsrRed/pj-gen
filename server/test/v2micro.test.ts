// Étape 5a (PLAN-V2): the micro pipeline on the v2 workflow engine (PJGEN_ENGINE_V2=micro)
// must behave like the legacy step loop — same step_runs, same request settling, same
// project transitions. Scenarios mirror micro.test.ts and requestCheck.test.ts.
import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Container } from '../src/container.js';
import type { FakeScript } from '../src/claude/fakeRunner.js';
import { REQUEST_CHECK_FIX_ROUNDS } from '../src/pipeline/steps.js';
import { fastScript, seedQueuedProject, testContainer, waitFor } from './helpers.js';

let cRef: Container | null = null;
afterEach(() => {
  cRef?.close();
  cRef = null;
});

const GAP = {
  needs: [
    {
      need: 'Les icônes s’affichent sur l’instance déployée',
      status: 'missing',
      evidence: 'mapper modifié mais IMPORTER_VERSION inchangée',
      fix_hint: 'incrémenter IMPORTER_VERSION pour déclencher le réimport',
    },
  ],
  summary: 'Le code est corrigé mais les données existantes ne le seront pas.',
};
const OK = {
  needs: [{ need: 'Les icônes s’affichent sur l’instance déployée', status: 'ok', evidence: 'réimport au démarrage', fix_hint: '' }],
  summary: 'Demande satisfaite.',
};
const isCheck = (spec: { jsonSchema?: unknown }) =>
  Object.keys((spec.jsonSchema as { properties?: object } | undefined)?.properties ?? {}).includes('needs');
const isFix = (spec: { tools: unknown; prompt: string }) => spec.tools === 'default' && spec.prompt.includes('Le contrôle de la demande a trouvé');

async function v2Container(script?: FakeScript) {
  const { c, base } = await testContainer({ script, config: { engineV2: ['micro'] } });
  cRef = c;
  return { c, base };
}

/** Built project (legacy full pipeline), ready to receive a micro request. */
async function builtProject(c: Container, title: string): Promise<string> {
  const id = await seedQueuedProject(c, title);
  c.scheduler.start();
  await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'build initial');
  return id;
}

function engineRuns(c: Container, projectId: string): { workflow: string; status: string }[] {
  const db = new DatabaseSync(path.join(c.config.dataDir, 'v2', `${projectId}.db`), { readOnly: true });
  try {
    return db.prepare('SELECT workflow, status FROM runs ORDER BY created_at').all() as { workflow: string; status: string }[];
  } finally {
    db.close();
  }
}

describe('micro pipeline on the v2 engine', () => {
  it('manual request: implement_task then request_check, back to the deploy gate, run recorded', async () => {
    const { c } = await v2Container();
    const id = await builtProject(c, 'V2 Flow');
    const before = new Set(c.repos.stepRuns.listForProject(id).map((r) => r.id));

    const outcome = await c.micro.create(id, 'Corrige le libellé du bouton principal.');
    expect(outcome).toEqual({ status: 'queued', taskKey: 'T04' });
    await waitFor(() => c.repos.micro.list(id)[0].status === 'done', 20_000, 'requête soldée');
    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'retour à la porte');

    const after = c.repos.projects.byId(id)!;
    expect(after.pipeline_mode).toBe('full');
    expect(after.error_message).toBeNull();
    const fresh = c.repos.stepRuns.listForProject(id).filter((r) => !before.has(r.id));
    expect(fresh.map((r) => [r.step_key, r.task_key])).toEqual([
      ['implement_task', 'T04'],
      ['request_check', 'classify'],
      ['request_check', 'check-t04'],
    ]);
    expect(c.repos.tasks.get(id, 'T04')!.status).toBe('done');
    const tasksJson = JSON.parse(fs.readFileSync(path.join(after.workspace_path, 'docs', 'tasks.json'), 'utf8'));
    expect(tasksJson.tasks.find((t: { taskKey: string }) => t.taskKey === 'T04').status).toBe('done');
    expect(engineRuns(c, id)).toEqual([{ workflow: 'build_micro', status: 'succeeded' }]);
  });

  it('request check finds a gap: one read-only check, one fix, a second check, request done', async () => {
    let checks = 0;
    let checkTools: unknown = null;
    let fixPrompt: string | null = null;
    const { c } = await v2Container(
      fastScript((spec) => {
        if (isCheck(spec)) {
          checks += 1;
          checkTools = spec.tools;
          return { delayMs: 10, result: { outcome: 'success', structured: checks === 1 ? GAP : OK } };
        }
        if (isFix(spec)) {
          fixPrompt = spec.prompt;
          return { delayMs: 10, result: { outcome: 'success', resultText: 'corrigé' } };
        }
        return undefined;
      }),
    );
    const id = await builtProject(c, 'V2 Check Fix');

    await c.micro.create(id, 'Images invalides: les icônes renvoient access denied.', 'issue', 7);
    await waitFor(() => c.repos.micro.list(id)[0].status === 'done', 20_000, 'requête soldée');

    expect(checks).toBe(2);
    expect(checkTools).toEqual(['Read', 'Grep', 'Glob']);
    expect(fixPrompt).toContain('IMPORTER_VERSION');
    const runs = c.repos.stepRuns.listForProject(id).filter((r) => r.step_key === 'request_check');
    expect(runs.filter((r) => r.task_key === 'check-t04')).toHaveLength(2);
    expect(runs.filter((r) => r.task_key === 'fix-t04-1')).toHaveLength(1);
    const ws = c.repos.projects.byId(id)!.workspace_path;
    const report = fs.readFileSync(path.join(ws, 'docs', 'request-checks', 't04.md'), 'utf8');
    expect(report).toContain('Demande satisfaite.');
    expect(report).toContain('T04');
  });

  it('gives up after the fix rounds: only the request fails, the cycle still ends at the deploy gate', async () => {
    let checks = 0;
    let fixes = 0;
    const { c } = await v2Container(
      fastScript((spec) => {
        if (isCheck(spec)) {
          checks += 1;
          return { delayMs: 10, result: { outcome: 'success', structured: GAP } };
        }
        if (isFix(spec)) {
          fixes += 1;
          return { delayMs: 10, result: { outcome: 'success', resultText: 'tenté' } };
        }
        return undefined;
      }),
    );
    const id = await builtProject(c, 'V2 Give Up');

    await c.micro.create(id, 'Corrige les icônes.');
    await waitFor(() => c.repos.micro.list(id)[0].status === 'failed', 20_000, 'requête en échec');
    expect(checks).toBe(REQUEST_CHECK_FIX_ROUNDS + 1);
    expect(fixes).toBe(REQUEST_CHECK_FIX_ROUNDS);
    const mr = c.repos.micro.list(id)[0];
    expect(mr.error_message).toContain('request_check');
    expect(mr.error_message).toContain('IMPORTER_VERSION');
    expect(c.repos.tasks.get(id, 'T04')!.status).toBe('done');
    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'cycle terminé');
    expect(c.repos.projects.byId(id)!.error_message).toBeNull();
  });

  it('issue fix on an auto-mode project returns straight to deployed', async () => {
    const { c } = await v2Container();
    const id = await builtProject(c, 'V2 Auto');
    c.repos.projects.casStatus(id, ['awaiting_deploy_approval'], 'deployed');
    c.repos.projects.patch(id, { github_repo: 'usrred/v2-auto', github_private: 1, github_auto_mode: 1 });

    await c.micro.create(id, 'Issue: le bouton export est cassé.', 'issue', 42);
    await waitFor(() => c.repos.projects.byId(id)!.status === 'deployed', 20_000, 'retour direct deployed');
    expect(c.repos.micro.list(id)[0].status).toBe('done');
  });

  it('a task that keeps failing fails the cycle with its step, the request settles failed', async () => {
    let implementCalls = 0;
    const { c } = await v2Container(
      fastScript((spec) => {
        if (spec.tools === 'default' && spec.prompt.includes('T04')) {
          implementCalls += 1;
          return { delayMs: 10, result: { outcome: 'failure', failure: { kind: 'crash', message: 'session morte' } } };
        }
        return undefined;
      }),
    );
    const id = await builtProject(c, 'V2 Fail');

    await c.micro.create(id, 'Corrige le libellé du bouton.');
    await waitFor(() => c.repos.projects.byId(id)!.status === 'failed', 20_000, 'cycle en échec');
    const p = c.repos.projects.byId(id)!;
    expect(p.error_message).toMatch(/^implement_task: /);
    expect(implementCalls).toBe(3);
    expect(c.repos.tasks.get(id, 'T04')!.status).toBe('failed');
    expect(c.repos.micro.list(id)[0].status).toBe('failed');
    expect(engineRuns(c, id).at(-1)!.status).toBe('failed');
  });

  it('usage limit during the task: project parks, then the same engine run resumes the session', async () => {
    let calls = 0;
    let resumedSession: string | null = null;
    const { c } = await v2Container(
      fastScript((spec) => {
        if (spec.tools === 'default' && spec.prompt.includes('T04')) {
          calls += 1;
          if (calls === 1) {
            return {
              delayMs: 10,
              result: { outcome: 'failure', failure: { kind: 'usage_limit', message: 'usage limit reached', resetAt: Date.now() + 400, matchedPattern: 'usage limit' } },
            };
          }
        }
        if (spec.resume) resumedSession = spec.sessionId;
        return undefined;
      }),
    );
    const id = await builtProject(c, 'V2 Limit');

    await c.micro.create(id, 'Corrige le libellé du bouton.');
    await waitFor(() => c.repos.projects.byId(id)!.status === 'paused_limit', 10_000, 'park quota');
    const paused = c.repos.stepRuns.latestPaused(id, 'implement_task', 'T04');
    expect(paused).toBeDefined();
    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'reprise et fin');
    expect(resumedSession).toBe(paused!.session_id);
    expect(c.repos.micro.list(id)[0].status).toBe('done');
    expect(engineRuns(c, id)).toEqual([{ workflow: 'build_micro', status: 'succeeded' }]);
  });

  it('pause during the task halts the engine run; resume finishes it without a second run', async () => {
    let calls = 0;
    const { c } = await v2Container(
      fastScript((spec) => {
        if (spec.tools === 'default' && spec.prompt.includes('T04')) {
          calls += 1;
          if (calls === 1) return { delayMs: 3_000, result: { outcome: 'success', resultText: 'lent' } };
        }
        return undefined;
      }),
    );
    const id = await builtProject(c, 'V2 Pause');

    await c.micro.create(id, 'Corrige le libellé du bouton.');
    await waitFor(() => calls === 1, 10_000, 'session T04 lancée');
    c.scheduler.pauseAll();
    await waitFor(() => c.repos.projects.byId(id)!.status === 'paused_user', 10_000, 'pause effective');
    expect(engineRuns(c, id)).toEqual([{ workflow: 'build_micro', status: 'paused' }]);

    // what POST /api/control/resume-all does
    c.repos.settings.setGlobalPaused(false);
    c.repos.projects.casStatus(id, ['paused_user'], 'queued');
    c.scheduler.poke();
    await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'reprise et fin');
    expect(calls).toBe(2);
    expect(c.repos.micro.list(id)[0].status).toBe('done');
    expect(engineRuns(c, id)).toEqual([{ workflow: 'build_micro', status: 'succeeded' }]);
  });
});
