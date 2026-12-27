// Atelier (PLAN-V2 module 6): runs of the v2 engine, its human decisions (gates) and the
// editable workflow. Only served when a pipeline runs on the engine (PJGEN_ENGINE_V2).
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import type { Container } from '../../container.js';
import { ProjectStateMachine } from '../../core/stateMachine.js';
import { HttpError, badRequest, conflict, notFound } from '../../core/httpError.js';
import { assertSameOrigin } from './console.js';

const SourceZ = z.object({ source: z.string().min(1).max(512 * 1024) });
const AnswerZ = z.object({ action: z.string().min(1).max(40), text: z.string().max(4000).optional() });

export function registerAtelierRoutes(app: FastifyInstance, c: Container): void {
  const sm = new ProjectStateMachine(c.repos.projects);
  // Activating a workflow changes what runs in every project, answering a gate lifts a stop:
  // never from another origin (Aperçu relay pages), never while pj-gen is open on the LAN.
  const guard = (req: Parameters<typeof assertSameOrigin>[0]) => {
    assertSameOrigin(req, 'Atelier');
    if (c.lan.status().enabled) throw new HttpError(403, "Atelier : modifications désactivées tant que pj-gen est exposé sur le réseau local (aucune authentification)");
  };
  const bridge = () => {
    if (!c.v2) throw conflict('Moteur v2 désactivé (PJGEN_ENGINE_V2 vide)');
    return c.v2;
  };

  app.get('/api/v2/status', async () => {
    if (!c.v2) return { enabled: false, pipelines: [] as string[] };
    const cur = c.v2.workflows.current();
    return {
      enabled: true,
      pipelines: c.config.engineV2,
      bundle: { id: cur.bundle.id, version: cur.bundle.version, sha256: cur.sha256, origin: cur.origin, fallback: cur.fallback ?? null },
      openGates: c.v2.openGates().length,
    };
  });

  app.get('/api/v2/runs', async () => ({ runs: bridge().listRuns(200) }));

  app.get('/api/v2/runs/:projectId/:runId', async (req) => {
    const { projectId, runId } = req.params as { projectId: string; runId: string };
    const d = bridge().runDetail(projectId, runId);
    if (!d) throw notFound('Exécution introuvable');
    return d;
  });

  app.get('/api/v2/gates', async () => ({ gates: bridge().openGates() }));

  app.post('/api/v2/gates/:projectId/:gateId', async (req) => {
    guard(req);
    const { projectId, gateId } = req.params as { projectId: string; gateId: string };
    const body = AnswerZ.safeParse(req.body ?? {});
    if (!body.success) throw badRequest('Réponse invalide');
    try {
      await bridge().answerGate(projectId, gateId, { action: body.data.action, text: body.data.text, actor: 'owner' });
    } catch (e) {
      throw badRequest((e as Error).message);
    }
    // the project waits in paused_user while a gate is open: re-queue it so the run goes on
    const row = c.repos.projects.byId(projectId);
    let resumed = false;
    if (row && row.status === 'paused_user' && c.v2!.openGates().every((g) => g.projectId !== projectId)) {
      resumed = sm.tryTransition(projectId, ['paused_user'], 'queued', { enqueued_at: row.enqueued_at ?? Date.now(), error_message: null });
      const fresh = c.repos.projects.byId(projectId);
      if (fresh) c.bus.emit('project.updated', projectId, { project: c.repos.projects.summary(fresh) });
      c.scheduler.poke();
    }
    return { ok: true, resumed };
  });

  app.get('/api/v2/workflow', async () => {
    const b = bridge();
    const cur = b.workflows.current();
    return {
      source: cur.text,
      origin: cur.origin,
      fallback: cur.fallback ?? null,
      sha256: cur.sha256,
      check: b.workflows.check(cur.text),
      history: b.workflows.history(),
    };
  });

  app.get('/api/v2/workflow/builtin', async () => ({ source: bridge().workflows.builtinText() }));

  app.get('/api/v2/workflow/history/:file', async (req) => {
    const text = bridge().workflows.historyText((req.params as { file: string }).file);
    if (text === null) throw notFound('Version introuvable');
    return { source: text };
  });

  app.post('/api/v2/workflow/check', async (req) => {
    const body = SourceZ.safeParse(req.body ?? {});
    if (!body.success) throw badRequest('Texte du workflow manquant');
    return bridge().workflows.check(body.data.source);
  });

  app.put('/api/v2/workflow', async (req) => {
    guard(req);
    const body = SourceZ.safeParse(req.body ?? {});
    if (!body.success) throw badRequest('Texte du workflow manquant');
    const b = bridge();
    const r = b.workflows.activate(body.data.source);
    if (r.ok) b.reload();
    return r;
  });

  app.delete('/api/v2/workflow', async (req) => {
    guard(req);
    const b = bridge();
    b.workflows.reset();
    b.reload();
    return { ok: true };
  });
}
