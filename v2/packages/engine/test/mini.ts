// Small hand-written bundles for focused tests.
import { Engine, Store, FakeAdapter, FakeServices, type FakeReply, type RunRequest, type EngineOptions, type HandlerSpec } from '../src/index.ts';
import { tmp } from './support.ts';
import { join } from 'node:path';

export const POLICIES = {
  none: { tools: 'none' },
  workshop: { tools: 'workshop', bash: true, fs: { root: 'workspace', write: true }, network: { mode: 'default' }, permissions: 'guarded', sandbox: 'host_user' },
  isolated: { tools: 'workshop', bash: true, fs: { root: 'workspace', write: true }, network: { mode: 'none' }, permissions: 'bypass', sandbox: 'container' },
  read_only: { tools: 'read_only', fs: { root: 'workspace', write: false }, network: { mode: 'none' }, sandbox: 'host_user' },
};

export function mini(workflows: Record<string, any>, extra: Record<string, any> = {}): any {
  return {
    format: 'pjgen.workflow/v0', id: 'mini', version: '0.0.1', entry: Object.keys(workflows)[0],
    models: { '@m': { prefer: ['fake/m'] } },
    schemas: { free: { inline: { type: 'object' } } },
    policies: POLICIES,
    handlers: {
      't.count': { does: 'counts calls' },
      't.mark': { does: 'records a marker' },
      't.poll': { does: 'poll probe' },
      't.effect': { does: 'external effect', effects: 'external' },
      't.publish': { does: 'writes $run.tasks', writes_run: ['tasks'] },
      't.sneaky': { does: 'writes an undeclared $run field' },
    },
    ...extra,
    workflows,
  };
}

export function miniEngine(bundle: any, o: {
  reply?: (req: RunRequest, call: { index: number; stepCall: number }) => FakeReply;
  handlers?: Record<string, HandlerSpec | HandlerSpec['run']>;
  engine?: Partial<EngineOptions>;
  dbPath?: string;
} = {}) {
  const dir = tmp();
  const store = new Store(o.dbPath ?? join(dir, 'engine.db'));
  const clock = { t: Date.UTC(2026, 11, 27, 9, 0, 0) };
  const calls: Record<string, number> = {};
  const marks: string[] = [];
  // generate steps declare a free-form object schema: answer one unless the test scripts a failure
  const script = (r: RunRequest, c: { index: number; stepCall: number }) => {
    const x = o.reply ? o.reply(r, c) : { text: 'ok' };
    return x.failure || x.structured !== undefined || r.mode === 'agentic' ? x : { ...x, structured: { text: x.text } };
  };
  const adapter = new FakeAdapter({ id: 'fake', script });
  const svc = new FakeServices(dir);
  const handlers: Record<string, any> = {
    't.count': (c: any) => { calls[c.stepId] = (calls[c.stepId] ?? 0) + 1; return { output: { n: calls[c.stepId] } }; },
    't.mark': (c: any) => { marks.push(c.stepId); return {}; },
    't.poll': () => ({ output: { ready: false } }),
    't.effect': (c: any) => { marks.push(`effect:${c.idempotencyKey}`); return { output: { done: true } }; },
    't.publish': () => ({ run: { tasks: [1] } }),
    't.sneaky': () => ({ run: { head_sha: 'forged' } }),
    ...o.handlers,
  };
  const engine = new Engine({ bundle, store, adapters: [adapter], handlers, services: svc, now: () => clock.t, ...o.engine });
  return { engine, store, adapter, clock, calls, marks, svc };
}
