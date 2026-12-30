// Étape 5a of PLAN-V2: the micro pipeline (implement_task → request_check → final_verify)
// runs on the v2 workflow engine, behind PJGEN_ENGINE_V2=micro. Strangler pattern: the
// legacy Engine keeps the project lifecycle (status transitions, settling requests,
// escalation, deploy gate); only its step loop is replaced by `build_micro` of
// docs/v2/pj-gen.workflow.yaml. Model calls still go through executeClaudeRun
// (runnerAdapter.ts), so step_runs, logs, usage and quota stay what the UI knows.
//
// One engine, one SQLite database per project (`<dataDir>/v2/<projectId>.db`): the engine
// lease allows one engine per database, and two projects may build at the same time.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { phaseRank, type StackInfo, type StepKey } from '@pjgen/shared';
import type { CoreDeps } from '../core/deps.js';
import type { StepCtx, StepFlow } from '../pipeline/steps.js';
import { writeTasksJson } from '../pipeline/steps.js';
import { verifyStack, type VerifyKind } from '../pipeline/verify.js';
import { auditCommits } from '../pipeline/attribution.js';
import { profileFor } from '../pipeline/sizing.js';
import { fixVerifyPrompt, implementTaskPrompt, requestFixPrompt, uxFixPrompt, uxScenariosPrompt } from '../prompts/steps.js';
import type { AppRunner } from '../preview/appRunner.js';
import { toMicroDto, toTaskDto } from '../db/repos/index.js';
import { PjgenRunnerAdapter, type CallLabel } from './runnerAdapter.js';
import { Engine, Store, HandlerError, type CoreServices, type HandlerSpec, type PromptBuilder, type RunRow } from '../../../v2/packages/engine/src/index.ts';
import { EVALUATORS, PJGEN_UX_RUBRIC } from '../../../v2/packages/evaluators/src/index.ts';
import type { Bundle } from '../../../v2/packages/workflow/src/index.ts';
import { WorkflowStore, BUNDLE_PATH, BUILDERS_FILE, summarize, type WorkflowSummary } from './workflows.js';

const pexec = promisify(execFile);

export { BUNDLE_PATH };

/** pjgen.* handlers the host implements (build_micro); the others are registered but refuse. */
const MIGRATED = [
  'pjgen.tasks.markDone', 'pjgen.micro.openRequests', 'pjgen.micro.writeCheck', 'pjgen.micro.settleCheck',
  'pjgen.micro.settleForProject', 'pjgen.checks.auditCommits',
  'pjgen.ux.appStart', 'pjgen.ux.settle', 'pjgen.ux.appStop',
];

/** How long the app may take to announce its URL (first run installs dependencies). */
export const UX_APP_START_MS = Number(process.env.PJGEN_UX_APP_START_MS ?? 180_000);

/** ux/grille.md of pj-gen, made generic (its S2/S4 are pj-gen's own scenarios). */
function uxGrid(): typeof PJGEN_UX_RUBRIC & { text?: string } {
  const f = path.join(path.dirname(BUNDLE_PATH), '..', '..', 'ux', 'grille.md');
  let text: string | undefined;
  try {
    text = fs.readFileSync(f, 'utf8').replace(/\(S2, S4\)/g, '(parcours principal)');
  } catch {
    text = undefined;
  }
  return { ...PJGEN_UX_RUBRIC, text };
}

/** A web page answers on the app's URL (not a JSON API, not a CLI). */
async function servesHtml(url: string): Promise<{ ok: boolean; reason: string }> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: 'follow' });
    const type = res.headers.get('content-type') ?? '';
    await res.body?.cancel().catch(() => undefined);
    if (!/text\/html/i.test(type)) return { ok: false, reason: `${url} répond ${res.status} en ${type || 'type inconnu'} : pas une page web` };
    return { ok: true, reason: `${url} sert une page web` };
  } catch (e) {
    return { ok: false, reason: `${url} ne répond pas (${(e as Error).message})` };
  }
}

/** Handlers of the bundle that build_micro does not use yet: registered, but refuse to run. */
const NOT_MIGRATED = [
  'pjgen.cadrage.applyReply', 'pjgen.spec.recordAccess', 'pjgen.spec.freeze', 'pjgen.sizing.resolveProfile',
  'pjgen.tasks.apply', 'pjgen.audit.write',
  'pjgen.micro.tryEscalate', 'pjgen.micro.appendTask', 'pjgen.micro.markNeedsClarification',
  'pjgen.github.listOpenIssues', 'pjgen.github.issueRepliers', 'pjgen.checks.taskDag',
];

/** `$run.tasks` items: what the foreach orders on (dag, phase barrier — a number — , skip done). */
function taskItems(deps: CoreDeps, projectId: string) {
  return deps.repos.tasks.list(projectId).map(toTaskDto).map((t) => ({
    task_key: t.taskKey, title: t.title, depends_on: t.dependsOn, after: t.after, phase: phaseRank(t.phase), status: t.status,
  }));
}

/** Loop round of a step key such as `build_micro/request_check[3]/request_rounds#2/request_audit`. */
function roundOf(stepKey: string): number {
  const m = /request_rounds#(\d+)/.exec(stepKey);
  return m ? Number(m[1]) : 1;
}

interface ProjectEngine {
  engine: Engine;
  store: Store;
  /** run currently driven, for halt() */
  active: string | null;
  /** built on a bundle that is no longer the active one: rebuilt once idle */
  stale: boolean;
  /** model calls of agentic sessions in fake mode (the fake CLI never commits) */
  fakeSessions: number;
}

/** What the cycle needs from the host after a run of build_micro. */
export type BridgeFlow = StepFlow | { status: 'waiting'; message: string };

/** A run as the Atelier lists it. */
export interface RunInfo {
  projectId: string;
  projectTitle: string;
  id: string;
  workflow: string;
  status: string;
  error: string | null;
  createdAt: number;
  updatedAt: number;
  costUsd: number;
  openGates: number;
  bundleSha: string;
}

export class V2Bridge {
  private engines = new Map<string, ProjectEngine>();
  readonly workflows: WorkflowStore;
  /** Late-bound (built after the bridge in container.ts): launches the app for the UX loop. */
  private apps: AppRunner | null = null;

  useAppRunner(r: AppRunner): void {
    this.apps = r;
  }

  constructor(private deps: CoreDeps) {
    this.workflows = new WorkflowStore(deps.config, [...NOT_MIGRATED, ...MIGRATED]);
  }

  /** A new bundle was activated: idle engines are dropped, busy ones rebuilt when their run ends. */
  reload(): void {
    for (const [id, pe] of this.engines) {
      if (pe.active) pe.stale = true;
      else this.dropEngine(id);
    }
  }

  private dropEngine(projectId: string): void {
    const pe = this.engines.get(projectId);
    if (!pe) return;
    pe.engine.close();
    pe.store.close();
    this.engines.delete(projectId);
  }

  private dbDir(): string {
    return path.join(this.deps.config.dataDir, 'v2');
  }

  /** Engine of a project that already has a database (never creates one just to look). */
  private existing(projectId: string): ProjectEngine | null {
    const have = this.engines.get(projectId);
    if (have) return have;
    if (!fs.existsSync(path.join(this.dbDir(), `${projectId}.db`))) return null;
    const row = this.deps.repos.projects.byId(projectId);
    if (!row) return null;
    return this.engineFor(projectId, row.workspace_path);
  }

  listRuns(limit = 100): RunInfo[] {
    const out: RunInfo[] = [];
    if (!fs.existsSync(this.dbDir())) return out;
    for (const f of fs.readdirSync(this.dbDir())) {
      if (!f.endsWith('.db')) continue;
      const projectId = f.slice(0, -3);
      const pe = this.existing(projectId);
      if (!pe) continue;
      const title = this.deps.repos.projects.byId(projectId)?.title ?? projectId;
      for (const r of pe.store.listRuns()) {
        out.push({
          projectId, projectTitle: title, id: r.id, workflow: r.workflow, status: r.status, error: r.error,
          createdAt: r.created_at, updatedAt: r.updated_at, costUsd: pe.store.runCost(r.id),
          openGates: pe.engine.openGates(r.id).length, bundleSha: r.bundle_sha,
        });
      }
    }
    return out.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit);
  }

  runDetail(projectId: string, runId: string, afterSeq = 0) {
    const pe = this.existing(projectId);
    const run = pe?.engine.getRun(runId);
    if (!pe || !run) return null;
    return {
      run: { ...run, costUsd: pe.store.runCost(runId) },
      projectTitle: this.deps.repos.projects.byId(projectId)?.title ?? projectId,
      steps: pe.engine.steps(runId),
      events: pe.engine.events(runId, afterSeq).slice(-800),
      gates: pe.store.openGates(runId),
      // the version this run is pinned to, which may differ from the active one
      workflows: this.runWorkflows(pe.store, run.bundle_sha),
    };
  }

  private runWorkflows(store: Store, sha: string): WorkflowSummary[] {
    const bundle = store.getBundle<Bundle>(sha);
    return bundle ? summarize(bundle).workflows : [];
  }

  openGates() {
    return this.listRuns(500)
      .filter((r) => r.openGates > 0)
      .flatMap((r) => this.existing(r.projectId)!.engine.openGates(r.id).map((g) => ({ ...g, projectId: r.projectId, projectTitle: r.projectTitle, workflow: r.workflow })));
  }

  /**
   * Answer a gate from the Atelier. The answer is only recorded: the run goes on when the
   * project is driven again (the caller re-queues it), inside the scheduler like any build.
   */
  async answerGate(projectId: string, gateId: string, a: { action: string; text?: string; actor: string }): Promise<void> {
    const pe = this.existing(projectId);
    if (!pe) throw new Error('projet sans moteur v2');
    await pe.engine.answer(gateId, { action: a.action, text: a.text, channel: 'ui', actor: a.actor }, { drive: false });
  }

  enabled(pipeline: 'micro'): boolean {
    return this.deps.config.engineV2.includes(pipeline);
  }

  close(): void {
    for (const pe of this.engines.values()) {
      pe.engine.close();
      pe.store.close();
    }
    this.engines.clear();
  }

  /** A task was appended while build_micro runs: the live foreach must see it. */
  syncTasks(projectId: string): void {
    const pe = this.engines.get(projectId);
    if (pe?.active) pe.store.putState(pe.active, 'tasks', taskItems(this.deps, projectId));
  }

  /**
   * Run (or resume) build_micro for a project already in `building`. Returns the legacy
   * StepFlow plus the step that decided it, as the legacy loop reports `${stepKey}: …`.
   */
  async runBuildMicro(ctx: StepCtx): Promise<{ flow: BridgeFlow; stepKey: StepKey }> {
    const { repos } = this.deps;
    const stack = ctx.getStack();
    if (!stack) return { flow: { status: 'failed', message: 'stack inconnue' }, stepKey: 'implement_task' };
    if (!repos.tasks.list(ctx.projectId).length) return { flow: { status: 'failed', message: 'aucune tâche définie' }, stepKey: 'implement_task' };

    const pe = this.engineFor(ctx.projectId, ctx.workspace);
    const project = repos.projects.byId(ctx.projectId)!;
    // a paused/parked/crashed run of this project is resumed, never started twice
    const pending = pe.store.listRuns(['running', 'paused', 'sleeping', 'queued', 'waiting']).filter((r: RunRow) => r.workflow === 'build_micro').reverse(); // newest first
    for (const old of pending.slice(1)) pe.engine.stop(old.id, 'remplacé par un run plus récent');
    let runId = pending[0]?.id;
    if (runId) {
      pe.store.putState(runId, 'tasks', taskItems(this.deps, ctx.projectId));
      pe.store.putState(runId, 'stack', stack);
    } else {
      const profile = profileFor(repos, project);
      runId = pe.engine.startRun({
        workflow: 'build_micro',
        params: { profile: { task_parallelism: 1, cap_multiplier: profile.capMultiplier, models: {} } },
        state: { tasks: taskItems(this.deps, ctx.projectId), stack },
      });
    }

    pe.active = runId;
    const onAbort = () => pe.engine.halt(runId!);
    ctx.signal.addEventListener('abort', onAbort, { once: true });
    let status;
    try {
      status = ctx.signal.aborted ? 'paused' : await pe.engine.drive(runId);
    } finally {
      ctx.signal.removeEventListener('abort', onAbort);
      pe.active = null;
      if (pe.stale) this.dropEngine(ctx.projectId);
    }
    repos.projects.patch(ctx.projectId, { current_task_key: null });

    const lastStep = (): StepKey => {
      const steps = pe.engine.steps(runId!);
      const bad = [...steps].reverse().find((s) => s.status === 'failed' || s.status === 'parked' || s.status === 'running');
      const key = bad?.key ?? '';
      if (key.includes('/final_verify')) return 'final_verify';
      if (key.includes('/request_check')) return 'request_check';
      return 'implement_task';
    };

    if (ctx.signal.aborted) {
      const mode = ctx.signal.reason === 'pause' ? 'pause' : 'cancel';
      if (mode === 'cancel') pe.engine.stop(runId, 'annulé');
      return { flow: { status: 'halted', mode }, stepKey: lastStep() };
    }
    if (status === 'succeeded') return { flow: { status: 'ok' }, stepKey: 'final_verify' };
    if (status === 'paused' || status === 'sleeping') return { flow: { status: 'parked' }, stepKey: lastStep() };
    if (status === 'waiting') {
      // A gate (suspect action, uncertain verdict, uncertain effect…) waits for the user in
      // the Atelier; the run stays as it is and resumes once the project is re-queued.
      const msgs = pe.engine.openGates(runId).map((g) => String(g.spec?.message ?? g.kind));
      return { flow: { status: 'waiting', message: `décision requise dans l'Atelier : ${msgs.join(' ; ').slice(0, 400) || 'porte ouverte'}` }, stepKey: lastStep() };
    }
    const run = pe.engine.getRun(runId);
    this.failInProgressTasks(ctx.projectId);
    return { flow: { status: 'failed', message: run?.error ?? `run ${status}` }, stepKey: lastStep() };
  }

  private failInProgressTasks(projectId: string): void {
    for (const t of this.deps.repos.tasks.list(projectId)) {
      if (t.status !== 'in_progress') continue;
      const row = this.deps.repos.tasks.setStatus(projectId, t.task_key, 'failed');
      this.deps.bus.emit('task.updated', projectId, { task: toTaskDto(row) });
    }
  }

  private emitProject(projectId: string): void {
    const row = this.deps.repos.projects.byId(projectId);
    if (row) this.deps.bus.emit('project.updated', projectId, { project: this.deps.repos.projects.summary(row) });
  }

  private engineFor(projectId: string, workspace: string): ProjectEngine {
    const have = this.engines.get(projectId);
    if (have) return have;
    const { config } = this.deps;
    const dir = path.join(config.dataDir, 'v2');
    fs.mkdirSync(dir, { recursive: true });
    const store = new Store(path.join(dir, `${projectId}.db`));
    const pe: ProjectEngine = { engine: null as unknown as Engine, store, active: null, stale: false, fakeSessions: 0 };
    const onCall = (label: CallLabel) => {
      if (config.fakeCli && label.stepKey !== 'request_check') pe.fakeSessions++;
      this.deps.repos.projects.patch(projectId, { current_step_key: label.stepKey, ...(label.task ? { current_task_key: label.task } : {}) });
      if (label.task) {
        const row = this.deps.repos.tasks.setStatus(projectId, label.task, 'in_progress');
        this.deps.bus.emit('task.updated', projectId, { task: toTaskDto(row) });
      }
      this.emitProject(projectId);
    };
    const cur = this.workflows.current();
    if (cur.fallback) this.deps.bus.emitTransient('app.log', projectId, { lines: [`[v2] workflow modifié invalide, version d'origine utilisée : ${cur.fallback}`] });
    const { bundle, sha256 } = cur;
    pe.engine = new Engine({
      bundle, bundleSha: sha256, bundlePath: BUNDLE_PATH, buildersFile: BUILDERS_FILE, store,
      adapters: [new PjgenRunnerAdapter(this.deps, projectId, workspace, { onCall })],
      services: this.services(projectId, workspace, pe),
      handlers: this.handlers(projectId, workspace),
      prompts: this.prompts(projectId),
      evaluators: EVALUATORS,
      workspaceDir: workspace,
      config: { task_parallelism: 1 },
    });
    this.engines.set(projectId, pe);
    return pe;
  }

  private prompts(projectId: string): Record<string, PromptBuilder> {
    const { repos } = this.deps;
    const taskDto = (key: unknown) => {
      const row = repos.tasks.get(projectId, String(key));
      if (!row) throw new HandlerError('app_error', `tâche ${String(key)} introuvable`);
      return toTaskDto(row);
    };
    const microGithubAuto = (taskKey: string) => {
      const project = repos.projects.byId(projectId);
      if (!project || project.github_auto_mode !== 1) return false;
      return repos.micro.open(projectId).some((r) => r.task_key === taskKey && r.source === 'issue');
    };
    return {
      implementTaskPrompt: (v) => {
        const t = taskDto((v.task as { task_key: string }).task_key);
        const interfaces = typeof v.interfaces === 'string' ? v.interfaces : undefined;
        return implementTaskPrompt(t, v.stack as StackInfo, undefined, interfaces, microGithubAuto(t.taskKey));
      },
      requestFixPrompt: (v) => {
        const task = v.task as { key: string; title: string };
        return requestFixPrompt({ key: task.key, title: task.title }, v.gaps as never, v.stack as StackInfo);
      },
      fixVerifyPrompt: (v) => fixVerifyPrompt(String(v.tail ?? ''), v.stack as StackInfo),
      uxScenariosPrompt: (v) => uxScenariosPrompt(String(v.spec ?? ''), v.title ? { title: String(v.title), description: String(v.description ?? '') } : undefined),
      uxFixPrompt: (v) => uxFixPrompt((v.findings as never) ?? [], typeof v.score === 'number' ? v.score : undefined, v.stack as StackInfo),
    };
  }

  private services(projectId: string, workspace: string, pe: ProjectEngine): CoreServices {
    const { ws, config } = this.deps;
    const notMigrated = (what: string) => () => {
      throw new HandlerError('app_error', `${what} : non migré vers le moteur v2 (étape 5a)`);
    };
    const stackNow = () => this.deps.repos.projects.stackOf(this.deps.repos.projects.byId(projectId)!);
    return {
      workspace: {
        root: workspace,
        read: (p) => ws.readFile(workspace, p)?.content,
        write: (p, content) => {
          ws.writeFile(workspace, p, content);
        },
      },
      git: {
        commit: (message) => ws.commitAll(workspace, message),
        commitCount: async () => {
          let n = 0;
          try {
            n = Number((await pexec('git', ['rev-list', '--count', 'HEAD'], { cwd: workspace })).stdout.trim()) || 0;
          } catch {
            n = 0;
          }
          // fake mode: the fake CLI never commits — each session counts as one, like the
          // legacy loop skipping requireNewCommit when fakeCli is set
          return n + (config.fakeCli ? pe.fakeSessions : 0);
        },
        // a rewrite of published history is undone by the adapter before any evaluator runs
        historyIntact: () => true,
        push: notMigrated('git push'),
        saveBranch: notMigrated('git save_branch'),
        fastForwardPush: notMigrated('git fast_forward_push'),
        remoteHasCommit: notMigrated('git remote_has_commit'),
      },
      github: {
        comment: notMigrated('github comment'),
        close: notMigrated('github close'),
        ciState: notMigrated('github ci_state'),
        issueContext: notMigrated('github issue_context'),
        effectDone: () => ({ done: false }),
      },
      verify: async (kinds, opts) => {
        const v = await verifyStack(config, workspace, stackNow(), kinds as VerifyKind[], { ensureInstall: true, forceInstall: opts.forceInstall });
        return v.ok ? { pass: true } : { pass: false, detail: `${v.label}\n${v.tail}`.slice(-1800) };
      },
    };
  }

  private handlers(projectId: string, workspace: string): Record<string, HandlerSpec['run']> {
    const { repos, ws, bus, config } = this.deps;
    const refuse = (name: string) => () => {
      throw new HandlerError('app_error', `${name} : non migré vers le moteur v2 (étape 5a)`);
    };
    const out: Record<string, HandlerSpec['run']> = Object.fromEntries(NOT_MIGRATED.map((n) => [n, refuse(n)]));

    out['pjgen.tasks.markDone'] = async (c) => {
      const key = String((c.item as { task_key?: string })?.task_key ?? '');
      const task = repos.tasks.get(projectId, key);
      if (!task) throw new HandlerError('app_error', `tâche ${key} introuvable`);
      const sha = config.fakeCli ? null : await ws.headSha(workspace);
      const done = repos.tasks.setStatus(projectId, key, 'done', sha);
      repos.tasks.setWorktree(projectId, key, null);
      bus.emit('task.updated', projectId, { task: toTaskDto(done) });
      writeTasksJson(this.deps, projectId, workspace);
      ws.appendProgress(workspace, `${key} terminé (${task.title})`);
      this.emitProject(projectId);
      // the bookkeeping commit is the step's `commit:` (chore: track <tk> done)
      return { run: { tasks: taskItems(this.deps, projectId) } };
    };

    out['pjgen.micro.openRequests'] = async () => {
      const items = [];
      for (const mr of repos.micro.open(projectId)) {
        if (!mr.task_key) continue;
        const row = repos.tasks.get(projectId, mr.task_key);
        // an unfinished task already settles its request as failed — nothing to judge
        if (!row || row.status !== 'done') continue;
        const t = toTaskDto(row);
        items.push({
          id: mr.id,
          request: mr.request,
          untrusted: mr.source === 'issue',
          task: { key: t.taskKey, title: t.title, description: t.description, acceptance: t.acceptance },
          diff: await ws.diffForTask(workspace, t.taskKey),
        });
      }
      return { run: { open_micro_requests: items } };
    };

    out['pjgen.micro.writeCheck'] = async (c) => {
      const item = c.item as { task: { key: string } };
      const tk = item.task.key.toLowerCase();
      const report = String(c.inputs.report ?? '');
      if (!report) return {};
      const rel = `docs/request-checks/${tk}.md`;
      ws.writeFile(workspace, rel, report.replace(/^# Contrôle de la demande — /, `# Contrôle de la demande — ${item.task.key}, `));
      await ws.commitAll(workspace, `docs: request check ${tk} pass ${roundOf(c.stepKey)}`);
      bus.emit('artifact.updated', projectId, { path: rel });
      return {};
    };

    out['pjgen.micro.settleCheck'] = (c) => {
      const item = c.item as { id: number; task: { key: string } };
      const v = c.inputs.verdict as { needs?: { need: string; status: string; fix_hint?: string }[] } | undefined;
      const rel = `docs/request-checks/${item.task.key.toLowerCase()}.md`;
      let message: string | null = null;
      if (!v?.needs?.length) message = `contrôle de la demande impossible (${item.task.key})`;
      else {
        // residual `partial` = a reviewer's reservation once the rounds are spent; only `missing` rejects
        const missing = v.needs.filter((n) => n.status === 'missing');
        if (missing.length) {
          const list = v.needs.filter((n) => n.status !== 'ok').map((g) => `[${g.status}] ${g.need}${g.fix_hint ? ` — ${g.fix_hint}` : ''}`).join(' ; ');
          message = `demande non satisfaite (${item.task.key}, voir ${rel}): ${list}`.slice(0, 1500);
        } else if (v.needs.some((n) => n.status !== 'ok')) {
          bus.emitTransient('app.log', projectId, { lines: [`[request_check] ${item.task.key}: réserves restantes acceptées (aucun besoin absent) — voir ${rel}`] });
        }
      }
      if (message) {
        const patched = repos.micro.patch(item.id, { status: 'failed', error_message: `request_check: ${message}` });
        bus.emit('micro.updated', projectId, { request: toMicroDto(patched) });
      }
      return {};
    };

    // ÉCART 5a: the host (legacy Engine.settleMicroRequests) settles after the run, as today
    out['pjgen.micro.settleForProject'] = () => ({});

    out['pjgen.checks.auditCommits'] = async () => {
      if (config.fakeCli) return { pass: true };
      const audit = await auditCommits(workspace);
      if (audit.ok) return { pass: true };
      const detail = `audit d'attribution en échec: ${audit.issues.filter((i) => i.level === 'error').map((i) => `${i.sha.slice(0, 8)}: ${i.reason}`).join('; ')}`;
      return { pass: false, detail };
    };

    // ── UX loop of build_full: the app runs like the Aperçu tab (AppRunner) ──
    const git = (...args: string[]) => pexec('git', ['-C', workspace, ...args], { maxBuffer: 8 << 20 }).then((r) => r.stdout.trim());
    out['pjgen.ux.appStart'] = async (c) => {
      const probe = c.inputs.probe === true;
      const no = (reason: string) => {
        bus.emitTransient('app.log', projectId, { lines: [`[ux] pas de boucle UX : ${reason}`] });
        return { output: { web: false, url: null, reason } };
      };
      const row = repos.projects.byId(projectId);
      const stack = row ? (repos.projects.stackOf(row) as StackInfo | null) : null;
      if (!this.apps) return no('lanceur d’appli indisponible');
      if (!stack?.run_cmd) return no('aucune commande de lancement (run_cmd)');
      await this.apps.stop(projectId);
      try {
        this.apps.start(projectId, { duringBuild: true });
      } catch (e) {
        return no((e as Error).message);
      }
      const url = await this.apps.waitForUrl(projectId, UX_APP_START_MS);
      const html = url ? await servesHtml(url) : { ok: false, reason: 'l’appli n’annonce aucune URL locale (http://localhost:<port>)' };
      if (!html.ok || probe) await this.apps.stop(projectId);
      if (!html.ok) return no(html.reason);
      bus.emitTransient('app.log', projectId, { lines: [`[ux] ${html.reason}${probe ? ' — boucle UX' : ''}`] });
      if (!probe) return { output: { web: true, url, reason: html.reason } };
      // the evaluator keeps its screenshots under .pjgen/ux in the workspace: never committed
      try {
        const exclude = path.join(workspace, '.git', 'info', 'exclude');
        const cur = fs.existsSync(exclude) ? fs.readFileSync(exclude, 'utf8') : '';
        if (!cur.split('\n').includes('.pjgen/')) fs.appendFileSync(exclude, `${cur && !cur.endsWith('\n') ? '\n' : ''}.pjgen/\n`);
      } catch {
        /* no .git/info: nothing to protect */
      }
      // one ratchet memory per build, and per request: never compared with other screens
      const request = /request_check\[([^\]]+)\]/.exec(c.stepKey)?.[1];
      return { output: { web: true, url, reason: html.reason, memory_key: `ux-${c.runId.slice(0, 8)}${request ? `-r${request}` : ''}` }, run: { ux_grid: uxGrid(), ux_best_head: config.fakeCli ? null : await ws.headSha(workspace) } };
    };

    out['pjgen.ux.appStop'] = async () => {
      await this.apps?.stop(projectId);
      return {};
    };

    out['pjgen.ux.settle'] = async (c) => {
      await this.apps?.stop(projectId);
      const v = c.inputs.verdict as { pass?: boolean; score_100?: number; ratchet?: string; detail?: string; synthese?: string; findings?: { severity?: string; message: string }[] } | undefined;
      const round = Number(c.inputs.round ?? 1);
      const best = c.run('ux_best_head') as string | null | undefined;
      const lines: string[] = [];
      let reverted = false;
      if (v?.ratchet === 'rejected' && best && !config.fakeCli) {
        // the previous fix made things worse: undo its commits (new commits, history untouched)
        const range = `${best}..HEAD`;
        const count = Number(await git('rev-list', '--count', range).catch(() => '0'));
        if (count > 0) {
          try {
            await git('revert', '--no-edit', '--no-commit', range);
            await git('commit', '-m', `revert: ux round ${round} rejected by the ratchet`);
            reverted = true;
          } catch (e) {
            await git('revert', '--abort').catch(() => undefined);
            lines.push(`[ux] annulation impossible (${(e as Error).message.slice(0, 200)}) — corrections gardées`);
          }
        }
      }
      const score = typeof v?.score_100 === 'number' ? `${v.score_100}/100` : 'non noté';
      const status = !v ? 'non évalué' : v.pass ? 'seuil atteint' : reverted ? 'tour rejeté, corrections annulées' : v.ratchet === 'rejected' ? 'tour rejeté' : 'sous le seuil';
      lines.unshift(`[ux] tour ${round} : ${score} — ${status}`);
      bus.emitTransient('app.log', projectId, { lines });
      if (v) {
        const findings = (v.findings ?? []).slice(0, 20).map((f) => `- [${f.severity ?? '?'}] ${f.message}`).join('\n');
        const report = `# Rapport UX\n\nBoucle UX de pj-gen (testeur navigateur desktop + mobile, juge sans le code, seuil 90).\n\n` +
          `- Tour : ${round}\n- Score : ${score}\n- Résultat : ${status}${v.detail ? ` (${v.detail})` : ''}\n\n` +
          `${v.synthese ? `## Synthèse\n\n${v.synthese}\n\n` : ''}## Constats\n\n${findings || '- aucun'}\n`;
        ws.writeFile(workspace, 'docs/UX_REPORT.md', report);
        await ws.commitAll(workspace, `docs: ux report round ${round} (${score})`);
        bus.emit('artifact.updated', projectId, { path: 'docs/UX_REPORT.md' });
      }
      const keep = v && (v.ratchet === 'first' || v.ratchet === 'kept' || reverted);
      return keep && !config.fakeCli ? { run: { ux_best_head: await ws.headSha(workspace) } } : {};
    };
    return out;
  }
}
