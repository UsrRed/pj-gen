// Durable state of runs in SQLite (node:sqlite, WAL, synchronous=FULL).
// One row per executed step key = the checkpoint; decisions = recorded choices
// (gate answers, bound decisions, foreach picks) so a replay is deterministic;
// effects = idempotency keys of external side effects; events = append-only journal.
import { DatabaseSync } from 'node:sqlite';

export type RunStatus = 'queued' | 'running' | 'waiting' | 'sleeping' | 'paused' | 'succeeded' | 'failed' | 'stopped';
export interface RunRow {
  id: string; workflow: string; bundle_sha: string; params: Record<string, unknown>; param_taint: Record<string, boolean>;
  status: RunStatus; tainted: number; untrusted_origin: number; wake_at: number | null; concurrency_key: string | null;
  error: string | null; output: unknown; created_at: number; updated_at: number;
}
export type StepStatus = 'running' | 'succeeded' | 'failed' | 'skipped' | 'parked';
export interface StepRow {
  run_id: string; key: string; step_id: string; status: StepStatus; attempt: number; resumes: number;
  output: any; failure: any; tainted: number; session_id: string | null; cost_usd: number;
  target: string | null; started_at: number; ended_at: number | null;
}
export interface GateRow {
  id: string; run_id: string; key: string; kind: 'gate' | 'bound' | 'effect_uncertain' | 'guard_suspect' | 'evaluator_uncertain';
  spec: any; correlate: string | null; deadline: number | null; status: 'open' | 'answered'; answer: any; created_at: number;
}
export interface EventRow { seq: number; run_id: string; at: number; type: string; step_key: string | null; data: any }

const j = (v: unknown) => (v === undefined ? null : JSON.stringify(v));
const p = (v: unknown) => (v == null ? null : JSON.parse(String(v)));

export class Store {
  readonly db: DatabaseSync;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = FULL;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS runs (
        id TEXT PRIMARY KEY, workflow TEXT NOT NULL, bundle_sha TEXT NOT NULL,
        params TEXT NOT NULL, param_taint TEXT NOT NULL, status TEXT NOT NULL,
        tainted INTEGER NOT NULL DEFAULT 0, untrusted_origin INTEGER NOT NULL DEFAULT 0, wake_at INTEGER, concurrency_key TEXT,
        error TEXT, output TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS steps (
        run_id TEXT NOT NULL, key TEXT NOT NULL, step_id TEXT NOT NULL, status TEXT NOT NULL,
        attempt INTEGER NOT NULL, resumes INTEGER NOT NULL DEFAULT 0, output TEXT, failure TEXT, tainted INTEGER NOT NULL DEFAULT 0,
        session_id TEXT, cost_usd REAL NOT NULL DEFAULT 0, target TEXT,
        started_at INTEGER NOT NULL, ended_at INTEGER, PRIMARY KEY (run_id, key)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS decisions (
        run_id TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (run_id, key)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS effects (
        idem_key TEXT PRIMARY KEY, run_id TEXT NOT NULL, step_key TEXT NOT NULL,
        status TEXT NOT NULL, result TEXT, started_at INTEGER NOT NULL, ended_at INTEGER
      ) STRICT;
      CREATE TABLE IF NOT EXISTS gates (
        id TEXT PRIMARY KEY, run_id TEXT NOT NULL, key TEXT NOT NULL, kind TEXT NOT NULL,
        spec TEXT NOT NULL, correlate TEXT, deadline INTEGER, status TEXT NOT NULL,
        answer TEXT, created_at INTEGER NOT NULL, UNIQUE (run_id, key)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS run_state (
        run_id TEXT NOT NULL, field TEXT NOT NULL, value TEXT, PRIMARY KEY (run_id, field)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS bundles (
        sha TEXT PRIMARY KEY, content TEXT NOT NULL, created_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS lease (
        id INTEGER PRIMARY KEY CHECK (id = 1), owner TEXT NOT NULL, pid INTEGER NOT NULL, expires_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS eval_memory (
        scope TEXT NOT NULL, key TEXT NOT NULL, value TEXT, PRIMARY KEY (scope, key)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS events (
        seq INTEGER PRIMARY KEY AUTOINCREMENT, run_id TEXT NOT NULL, at INTEGER NOT NULL,
        type TEXT NOT NULL, step_key TEXT, data TEXT
      ) STRICT;
    `);
  }

  close(): void { this.db.close(); }

  // bundle versions: every bundle a run may still need, by sha256
  putBundle(sha: string, bundle: unknown, now: number): void {
    this.db.prepare('INSERT INTO bundles (sha, content, created_at) VALUES (?, ?, ?) ON CONFLICT (sha) DO NOTHING').run(sha, j(bundle), now);
  }
  getBundle<T = any>(sha: string): T | null {
    const r = this.db.prepare('SELECT content FROM bundles WHERE sha = ?').get(sha) as any;
    return r ? p(r.content) : null;
  }
  listBundles(): { sha: string; created_at: number }[] {
    return this.db.prepare('SELECT sha, created_at FROM bundles ORDER BY created_at').all() as any[];
  }

  // lease: one engine process per database
  /** Take the lease if it is free, expired, or already ours. Returns the current holder when refused. */
  acquireLease(owner: string, pid: number, ttlMs: number, now: number): { ok: true } | { ok: false; pid: number; expires_at: number } {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const cur = this.db.prepare('SELECT owner, pid, expires_at FROM lease WHERE id = 1').get() as any;
      if (cur && cur.owner !== owner && cur.expires_at > now) {
        this.db.exec('COMMIT');
        return { ok: false, pid: cur.pid, expires_at: cur.expires_at };
      }
      this.db.prepare(`INSERT INTO lease (id, owner, pid, expires_at) VALUES (1, ?, ?, ?)
        ON CONFLICT (id) DO UPDATE SET owner = excluded.owner, pid = excluded.pid, expires_at = excluded.expires_at`).run(owner, pid, now + ttlMs);
      this.db.exec('COMMIT');
      return { ok: true };
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
  renewLease(owner: string, ttlMs: number, now: number): boolean {
    return Number(this.db.prepare('UPDATE lease SET expires_at = ? WHERE id = 1 AND owner = ?').run(now + ttlMs, owner).changes) === 1;
  }
  releaseLease(owner: string): void {
    this.db.prepare('DELETE FROM lease WHERE id = 1 AND owner = ?').run(owner);
  }

  // runs
  insertRun(r: Omit<RunRow, 'error' | 'output' | 'updated_at' | 'tainted' | 'untrusted_origin'>): void {
    this.db.prepare(`INSERT INTO runs (id, workflow, bundle_sha, params, param_taint, status, wake_at, concurrency_key, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(r.id, r.workflow, r.bundle_sha, j(r.params), j(r.param_taint), r.status,
      r.wake_at, r.concurrency_key, r.created_at, r.created_at);
  }
  activeWithKey(key: string, exceptId: string): number {
    return (this.db.prepare(`SELECT COUNT(*) AS n FROM runs WHERE concurrency_key = ? AND id <> ?
      AND status IN ('running', 'waiting', 'sleeping', 'paused')`).get(key, exceptId) as any).n;
  }
  getRun(id: string): RunRow | null {
    const r = this.db.prepare('SELECT * FROM runs WHERE id = ?').get(id) as any;
    return r ? { ...r, params: p(r.params), param_taint: p(r.param_taint), output: p(r.output) } : null;
  }
  listRuns(statuses?: RunStatus[]): RunRow[] {
    const rows = (statuses
      ? this.db.prepare(`SELECT * FROM runs WHERE status IN (${statuses.map(() => '?').join(',')}) ORDER BY created_at`).all(...statuses)
      : this.db.prepare('SELECT * FROM runs ORDER BY created_at').all()) as any[];
    return rows.map((r) => ({ ...r, params: p(r.params), param_taint: p(r.param_taint), output: p(r.output) }));
  }
  updateRun(id: string, f: Partial<Pick<RunRow, 'status' | 'tainted' | 'untrusted_origin' | 'wake_at' | 'error' | 'output'>>, now: number): void {
    const sets: string[] = []; const vals: any[] = [];
    for (const [k, v] of Object.entries(f)) { sets.push(`${k} = ?`); vals.push(k === 'output' ? j(v) : v ?? null); }
    sets.push('updated_at = ?'); vals.push(now);
    this.db.prepare(`UPDATE runs SET ${sets.join(', ')} WHERE id = ?`).run(...vals, id);
  }
  runCost(id: string): number {
    return (this.db.prepare('SELECT COALESCE(SUM(cost_usd), 0) AS c FROM steps WHERE run_id = ?').get(id) as any).c;
  }

  // steps (checkpoints)
  getStep(run: string, key: string): StepRow | null {
    const r = this.db.prepare('SELECT * FROM steps WHERE run_id = ? AND key = ?').get(run, key) as any;
    return r ? { ...r, output: p(r.output), failure: p(r.failure) } : null;
  }
  putStep(s: StepRow): void {
    this.db.prepare(`INSERT INTO steps (run_id, key, step_id, status, attempt, resumes, output, failure, tainted, session_id, cost_usd, target, started_at, ended_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (run_id, key) DO UPDATE SET status = excluded.status, attempt = excluded.attempt, resumes = excluded.resumes, output = excluded.output,
        failure = excluded.failure, tainted = excluded.tainted, session_id = excluded.session_id,
        cost_usd = steps.cost_usd + excluded.cost_usd, target = excluded.target, ended_at = excluded.ended_at`)
      .run(s.run_id, s.key, s.step_id, s.status, s.attempt, s.resumes, j(s.output), j(s.failure), s.tainted, s.session_id, s.cost_usd,
        s.target, s.started_at, s.ended_at);
  }
  setStepSession(run: string, key: string, sessionId: string): void {
    this.db.prepare('UPDATE steps SET session_id = ? WHERE run_id = ? AND key = ?').run(sessionId, run, key);
  }
  listSteps(run: string): StepRow[] {
    return (this.db.prepare('SELECT * FROM steps WHERE run_id = ? ORDER BY started_at, key').all(run) as any[])
      .map((r) => ({ ...r, output: p(r.output), failure: p(r.failure) }));
  }

  // decisions
  getDecision<T = any>(run: string, key: string): T | undefined {
    const r = this.db.prepare('SELECT value FROM decisions WHERE run_id = ? AND key = ?').get(run, key) as any;
    return r ? p(r.value) : undefined;
  }
  putDecision(run: string, key: string, value: unknown): void {
    this.db.prepare('INSERT INTO decisions (run_id, key, value) VALUES (?, ?, ?) ON CONFLICT (run_id, key) DO UPDATE SET value = excluded.value')
      .run(run, key, j(value));
  }

  // effects
  getEffect(key: string): { status: 'started' | 'done' | 'failed'; result: any; run_id: string } | null {
    const r = this.db.prepare('SELECT * FROM effects WHERE idem_key = ?').get(key) as any;
    return r ? { status: r.status, result: p(r.result), run_id: r.run_id } : null;
  }
  startEffect(key: string, run: string, stepKey: string, now: number): void {
    this.db.prepare(`INSERT INTO effects (idem_key, run_id, step_key, status, started_at) VALUES (?, ?, ?, 'started', ?)
      ON CONFLICT (idem_key) DO UPDATE SET status = 'started', started_at = excluded.started_at`).run(key, run, stepKey, now);
  }
  finishEffect(key: string, result: unknown, now: number): void {
    this.db.prepare(`UPDATE effects SET status = 'done', result = ?, ended_at = ? WHERE idem_key = ?`).run(j(result), now, key);
  }

  failEffect(key: string, now: number): void {
    this.db.prepare(`UPDATE effects SET status = 'failed', ended_at = ? WHERE idem_key = ?`).run(now, key);
  }

  // gates
  getGateByKey(run: string, key: string): GateRow | null {
    const r = this.db.prepare('SELECT * FROM gates WHERE run_id = ? AND key = ?').get(run, key) as any;
    return r ? { ...r, spec: p(r.spec), answer: p(r.answer) } : null;
  }
  getGate(id: string): GateRow | null {
    const r = this.db.prepare('SELECT * FROM gates WHERE id = ?').get(id) as any;
    return r ? { ...r, spec: p(r.spec), answer: p(r.answer) } : null;
  }
  insertGate(g: Omit<GateRow, 'status' | 'answer'>): void {
    this.db.prepare(`INSERT INTO gates (id, run_id, key, kind, spec, correlate, deadline, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)`)
      .run(g.id, g.run_id, g.key, g.kind, j(g.spec), g.correlate, g.deadline, g.created_at);
  }
  answerGate(id: string, answer: unknown): void {
    this.db.prepare(`UPDATE gates SET status = 'answered', answer = ? WHERE id = ?`).run(j(answer), id);
  }
  openGates(run?: string): GateRow[] {
    const rows = (run
      ? this.db.prepare(`SELECT * FROM gates WHERE status = 'open' AND run_id = ? ORDER BY created_at`).all(run)
      : this.db.prepare(`SELECT * FROM gates WHERE status = 'open' ORDER BY created_at`).all()) as any[];
    return rows.map((r) => ({ ...r, spec: p(r.spec), answer: p(r.answer) }));
  }

  // run state ($run fields published by steps)
  getState(run: string, field: string): { value: any } | null {
    const r = this.db.prepare('SELECT value FROM run_state WHERE run_id = ? AND field = ?').get(run, field) as any;
    return r ? { value: p(r.value) } : null;
  }
  /** evaluator memory, kept across runs (scope = bundle id + evaluator name) */
  getMemory(scope: string, key: string): unknown {
    const r = this.db.prepare('SELECT value FROM eval_memory WHERE scope = ? AND key = ?').get(scope, key) as any;
    return r ? p(r.value) : undefined;
  }
  putMemory(scope: string, key: string, value: unknown): void {
    this.db.prepare('INSERT INTO eval_memory (scope, key, value) VALUES (?, ?, ?) ON CONFLICT (scope, key) DO UPDATE SET value = excluded.value')
      .run(scope, key, j(value));
  }
  putState(run: string, field: string, value: unknown): void {
    this.db.prepare('INSERT INTO run_state (run_id, field, value) VALUES (?, ?, ?) ON CONFLICT (run_id, field) DO UPDATE SET value = excluded.value')
      .run(run, field, j(value));
  }

  // events
  addEvent(run: string, at: number, type: string, stepKey: string | null, data?: unknown): void {
    this.db.prepare('INSERT INTO events (run_id, at, type, step_key, data) VALUES (?, ?, ?, ?, ?)').run(run, at, type, stepKey, j(data));
  }
  events(run: string, afterSeq = 0): EventRow[] {
    return (this.db.prepare('SELECT * FROM events WHERE run_id = ? AND seq > ? ORDER BY seq').all(run, afterSeq) as any[])
      .map((r) => ({ ...r, data: p(r.data) }));
  }
}
