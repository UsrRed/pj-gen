import fs from 'node:fs';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import type { AppStateDto, StackInfo } from '@pjgen/shared';
import type { CoreDeps } from '../core/deps.js';
import { toolEnv } from '../core/toolEnv.js';
import { composeCommand, composePorts, findWebUrl, isolateCompose, runCompose, stopComposeDetached, type ComposeCtx } from './compose.js';

const RING_MAX = 500;
const LOG_FLUSH_MS = 300;
const AUTO_STOP_MS = 2 * 3600_000;
const KILL_GRACE_MS = 5_000;
const URL_RE = /https?:\/\/(?:localhost|127\.0\.0\.1):\d+/;

interface AppProc {
  child: ChildProcess;
  pid: number;
  url: string | null;
  startedAt: number;
  lines: string[];
  pending: string[];
  flushTimer: NodeJS.Timeout | null;
  autoStop: NodeJS.Timeout;
  stopping: boolean;
  /** `docker compose …` prefix when the app runs in containers: its address and its stop go through Docker. */
  compose: ComposeCtx | null;
}

/**
 * Runs a generated project's app (stack.run_cmd) inside its workspace so the user can try the
 * result from the UI. One process per project; pids tracked in app_runs for the boot sweep.
 */
export class AppRunner {
  private apps = new Map<string, AppProc>();

  constructor(private deps: CoreDeps) {}

  /** Kill leftovers from a previous pj-gen process (same guard style as pipeline/recovery.ts). */
  sweepOrphans(): number {
    const rows = this.deps.repos.appRuns.all();
    let killed = 0;
    for (const row of rows) {
      if (fs.existsSync(`/proc/${row.pid}`)) {
        try {
          process.kill(-row.pid, 'SIGTERM');
          killed += 1;
        } catch {
          try {
            process.kill(row.pid, 'SIGTERM');
            killed += 1;
          } catch {
            /* already gone */
          }
        }
      }
      this.deps.repos.appRuns.delete(row.project_id);
    }
    return killed;
  }

  state(projectId: string): AppStateDto {
    const app = this.apps.get(projectId);
    if (!app) return { running: false, url: null, startedAt: null, lines: [] };
    return { running: true, url: app.url, startedAt: app.startedAt, lines: app.lines.slice(-RING_MAX) };
  }

  /** Every app currently running, for the preview proxy's index page. */
  runningApps(): { projectId: string; title: string; url: string | null }[] {
    return [...this.apps].map(([projectId, app]) => ({
      projectId,
      title: this.deps.repos.projects.byId(projectId)?.title ?? projectId,
      url: app.url,
    }));
  }

  /** `duringBuild`: the UX loop of the build itself launches the app (v2 engine, pjgen.ux.appStart). */
  start(projectId: string, opts: { duringBuild?: boolean } = {}): AppStateDto {
    const { repos } = this.deps;
    if (this.apps.has(projectId)) throw new Error('L’application tourne déjà — arrête-la d’abord.');
    const row = repos.projects.byId(projectId);
    if (!row) throw new Error('Projet introuvable');
    if (!opts.duringBuild && (row.status === 'building' || row.status === 'deploying')) {
      throw new Error('Impossible de lancer l’aperçu pendant une construction.');
    }
    const stack = repos.projects.stackOf(row) as StackInfo | null;
    if (!stack?.run_cmd) throw new Error('Aucune commande de lancement (run_cmd) connue pour ce projet.');
    if (!fs.existsSync(row.workspace_path)) throw new Error(`Dossier du projet introuvable : ${row.workspace_path}`);

    // First run: install dependencies when the stack declares an install step and it clearly never ran.
    const needsInstall = Boolean(stack.install_cmd) && !fs.existsSync(path.join(row.workspace_path, 'node_modules'));
    // Shared caches speed up the first-run install; CI is left OFF on purpose —
    // the preview IS a watching dev server.
    let env: NodeJS.ProcessEnv = { ...process.env, ...toolEnv(this.deps.config, { ci: false }), FORCE_COLOR: '0', NO_COLOR: '1' };
    const up = composeCommand(stack.run_cmd);
    const compose = up && isolateCompose({ base: up.base, cwd: row.workspace_path, env }, row.slug, path.join(this.deps.config.dataDir, 'preview'));
    if (compose) env = compose.env;
    const runCmd = up && compose ? up.run(compose.base) : stack.run_cmd;
    const cmd = needsInstall ? `${stack.install_cmd} && ${runCmd}` : runCmd;

    const child = spawn('bash', ['-c', cmd], {
      cwd: row.workspace_path,
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
    });
    const pid = child.pid;
    if (!pid) throw new Error('Échec du lancement du process');
    repos.appRuns.set(projectId, pid);

    const app: AppProc = {
      child,
      pid,
      url: null,
      startedAt: Date.now(),
      lines: needsInstall ? [`$ ${stack.install_cmd}`, `$ ${runCmd}`] : [`$ ${runCmd}`],
      pending: [],
      flushTimer: null,
      autoStop: setTimeout(() => void this.stop(projectId).catch(() => undefined), AUTO_STOP_MS),
      stopping: false,
      compose,
    };
    app.autoStop.unref?.();
    this.apps.set(projectId, app);

    const onChunk = (chunk: Buffer) => {
      const text = chunk.toString('utf8');
      for (const line of text.split('\n')) {
        const clean = line.trimEnd();
        if (!clean) continue;
        app.lines.push(clean);
        app.pending.push(clean);
        if (app.lines.length > RING_MAX) app.lines.splice(0, app.lines.length - RING_MAX);
        // A container announces its INNER port: only Docker knows the published one.
        if (!app.url && !app.compose) {
          const m = URL_RE.exec(clean);
          if (m) {
            app.url = m[0];
            this.emitStatus(projectId, app);
          }
        }
      }
      this.scheduleFlush(projectId, app);
    };
    child.stdout?.on('data', onChunk);
    child.stderr?.on('data', onChunk);
    child.on('close', (code) => {
      this.finish(projectId, app, code);
    });
    child.on('error', (err) => {
      app.lines.push(`✗ ${err.message}`);
      this.finish(projectId, app, -1);
    });

    if (app.compose) void this.watchCompose(projectId, app);
    this.emitStatus(projectId, app);
    return this.state(projectId);
  }

  /** Polls the published ports until one serves a web page, for as long as the app runs. */
  private async watchCompose(projectId: string, app: AppProc): Promise<void> {
    while (this.apps.get(projectId) === app && !app.stopping && !app.url) {
      app.url = await findWebUrl(await composePorts(app.compose!));
      if (app.url && this.apps.get(projectId) === app) this.emitStatus(projectId, app);
      else await new Promise((r) => setTimeout(r, 1500));
    }
  }

  /** Local URL the app announced on its output, or null if it exits or stays silent until the deadline. */
  async waitForUrl(projectId: string, timeoutMs: number): Promise<string | null> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const app = this.apps.get(projectId);
      if (!app) return null;
      if (app.url) return app.url;
      if (Date.now() >= deadline) return null;
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  async stop(projectId: string): Promise<void> {
    const app = this.apps.get(projectId);
    if (!app) return;
    app.stopping = true;
    // Containers outlive the CLI that started them: stop them first (data volumes are kept).
    if (app.compose) await runCompose(app.compose, 'stop').catch(() => undefined);
    if (!this.apps.has(projectId)) return;
    try {
      process.kill(-app.pid, 'SIGTERM');
    } catch {
      try {
        app.child.kill('SIGTERM');
      } catch {
        /* already gone */
      }
    }
    await new Promise<void>((resolve) => {
      const force = setTimeout(() => {
        try {
          process.kill(-app.pid, 'SIGKILL');
        } catch {
          /* gone */
        }
        resolve();
      }, KILL_GRACE_MS);
      app.child.once('close', () => {
        clearTimeout(force);
        resolve();
      });
    });
  }

  stopAll(): void {
    for (const [projectId, app] of this.apps) {
      app.stopping = true;
      if (app.compose) stopComposeDetached(app.compose);
      try {
        process.kill(-app.pid, 'SIGTERM');
      } catch {
        /* gone */
      }
      this.deps.repos.appRuns.delete(projectId);
    }
    this.apps.clear();
  }

  private finish(projectId: string, app: AppProc, code: number | null): void {
    if (!this.apps.has(projectId)) return;
    clearTimeout(app.autoStop);
    if (app.flushTimer) clearTimeout(app.flushTimer);
    this.apps.delete(projectId);
    this.deps.repos.appRuns.delete(projectId);
    const label = app.stopping ? '■ application arrêtée' : `■ process terminé (code ${code ?? '?'})`;
    this.deps.bus.emitTransient('app.log', projectId, { lines: [...app.pending, label] });
    this.deps.bus.emit('app.status', projectId, { running: false, url: null, startedAt: null });
  }

  private scheduleFlush(projectId: string, app: AppProc): void {
    if (app.flushTimer) return;
    app.flushTimer = setTimeout(() => {
      app.flushTimer = null;
      if (!app.pending.length) return;
      const lines = app.pending.splice(0, app.pending.length);
      this.deps.bus.emitTransient('app.log', projectId, { lines });
    }, LOG_FLUSH_MS);
  }

  private emitStatus(projectId: string, app: AppProc): void {
    this.deps.bus.emit('app.status', projectId, { running: true, url: app.url, startedAt: app.startedAt });
  }
}
