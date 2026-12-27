import type { Config } from './config.js';
import { openDb, type DB } from './db/db.js';
import { createRepos, type Repos } from './db/repos/index.js';
import { Bus } from './core/bus.js';
import { KeyedMutex } from './core/mutex.js';
import type { CoreDeps, SchedulerHooks } from './core/deps.js';
import { WorkspaceManager } from './pipeline/workspace.js';
import { WorktreeManager } from './pipeline/worktree.js';
import { ensureCacheDir } from './core/toolEnv.js';
import { FAKE_CAPABILITIES, probeCapabilities, type Capabilities } from './claude/capabilities.js';
import { createRealRunner } from './claude/runner.js';
import { createFakeRunner } from './claude/fakeRunner.js';
import type { RunnerFn } from './claude/types.js';
import { Engine } from './pipeline/engine.js';
import { V2Bridge } from './v2/bridge.js';
import { Scheduler } from './pipeline/scheduler.js';
import { ChatService } from './cadrage/chatService.js';
import { SpecService } from './cadrage/specService.js';
import { DeployService } from './deploy/deployService.js';
import { MicroService } from './micro/microService.js';
import { GithubService } from './github/githubService.js';
import { IssuePoller } from './github/issuePoller.js';
import { RepoSync } from './github/repoSync.js';
import { Notifier, type SendFn } from './core/notifier.js';
import { AppRunner } from './preview/appRunner.js';
import { LanExposure } from './core/lanExposure.js';
import { SessionPool } from './core/sessionPool.js';
import { ConsoleService, type PtySpawn } from './console/consoleService.js';
import { checkAuth } from './claude/capabilities.js';

export interface Container extends CoreDeps {
  db: DB;
  caps: Capabilities;
  engine: Engine;
  scheduler: Scheduler;
  chat: ChatService;
  spec: SpecService;
  deploy: DeployService;
  micro: MicroService;
  github: GithubService;
  issuePoller: IssuePoller;
  repoSync: RepoSync;
  notifier: Notifier;
  appRunner: AppRunner;
  lan: LanExposure;
  console: ConsoleService;
  close(): void;
}

export interface ContainerOverrides {
  runner?: RunnerFn;
  caps?: Capabilities;
  notifySend?: SendFn;
  ptySpawn?: PtySpawn;
}

export async function buildContainer(config: Config, overrides: ContainerOverrides = {}): Promise<Container> {
  const db = openDb(config.dbPath);
  const repos: Repos = createRepos(db);
  const bus = new Bus(repos.events);
  const mutex = new KeyedMutex();
  const ws = new WorkspaceManager(config);
  const wt = new WorktreeManager(config);
  ensureCacheDir(config);

  const caps = overrides.caps ?? (config.fakeCli ? FAKE_CAPABILITIES : await probeCapabilities(config.claudeBin));
  const runner = overrides.runner ?? (config.fakeCli ? createFakeRunner() : createRealRunner(config, caps));

  // The scheduler needs deps and deps need the scheduler — late-bound proxy breaks the cycle.
  let scheduler: Scheduler | null = null;
  const schedProxy: SchedulerHooks = {
    poke: () => scheduler?.poke(),
    notifyQuotaLimit: (resetAt, pattern) => scheduler?.notifyQuotaLimit(resetAt, pattern),
    notifyQuotaCleared: () => scheduler?.notifyQuotaCleared(),
    emitQuota: () => scheduler?.emitQuota(),
  };

  // Reads the limit lazily so a settings change takes effect without a restart.
  const pool = new SessionPool(
    () => repos.settings.getAll().maxConcurrentSessions,
    () => scheduler?.poke()
  );

  const deps: CoreDeps = { config, repos, bus, runner, mutex, ws, wt, sched: schedProxy, pool };
  // Only built when a pipeline is switched to the v2 engine: otherwise nothing of v2 runs.
  if (config.engineV2.length) deps.v2 = new V2Bridge(deps);
  const engine = new Engine(deps);
  scheduler = new Scheduler(deps, engine, pool);
  const chat = new ChatService(deps);
  const spec = new SpecService(deps, chat);
  engine.attachSpec(spec);
  const deploy = new DeployService(deps, chat);
  const micro = new MicroService(deps);
  const github = new GithubService(deps);
  const issuePoller = new IssuePoller(deps, github, micro, spec);
  const repoSync = new RepoSync(deps, github);
  const notifier = new Notifier(repos, overrides.notifySend);
  notifier.attach(bus);
  const appRunner = new AppRunner(deps);
  appRunner.sweepOrphans();
  deps.v2?.useAppRunner(appRunner);
  const lan = new LanExposure(config.port, config.host);
  // A shell that ends is usually a finished `claude auth login`: re-check now rather than
  // waiting for the 6-hourly recheck, so builds stop being refused for a stale "KO".
  const webConsole = new ConsoleService(config, {
    spawn: overrides.ptySpawn,
    onExit: () => {
      if (!config.fakeCli) void checkAuth(config.claudeBin).then((auth) => scheduler?.setAuth(auth));
    },
  });

  return {
    ...deps,
    db,
    caps,
    engine,
    scheduler,
    chat,
    spec,
    deploy,
    micro,
    github,
    issuePoller,
    repoSync,
    notifier,
    appRunner,
    lan,
    console: webConsole,
    close: () => {
      webConsole.kill();
      issuePoller.stop();
      repoSync.stop();
      scheduler?.stop();
      appRunner.stopAll();
      void lan.disable();
      deps.v2?.close();
      db.close();
    },
  };
}
