// Bundle versions: every version is kept by sha; a run finishes on the version it started with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { mini, miniEngine } from './mini.ts';
import { tmp } from './support.ts';

const version = (tag: string) => mini({ main: { steps: [
  { id: 'review', kind: 'gate', gate: { type: 'approval', actions: ['approve'], channels: ['ui'] } },
  { id: `after_${tag}`, kind: 'command', handler: 't.mark' },
] } }, { version: tag === 'v1' ? '0.0.1' : '0.0.2' });

test('a bundle change during a gate wait: the run ends on its version, new runs take the new one', async () => {
  const dbPath = join(tmp(), 'engine.db');
  const v1 = miniEngine(version('v1'), { dbPath });
  const old = v1.engine.startRun();
  assert.equal(await v1.engine.drive(old), 'waiting');
  v1.engine.close();
  v1.store.close();

  const v2 = miniEngine(version('v2'), { dbPath });
  assert.equal(v2.store.listBundles().length, 2);
  assert.equal(await v2.engine.answer(v2.engine.openGates(old)[0].id, { action: 'approve', channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.deepEqual(v2.marks, ['after_v1']);
  assert.ok(v2.engine.events(old).some((e) => e.type === 'bundle_pinned'));

  const fresh = v2.engine.startRun();
  await v2.engine.drive(fresh);
  assert.equal(await v2.engine.answer(v2.engine.openGates(fresh)[0].id, { action: 'approve', channel: 'ui', actor: 'owner' }), 'succeeded');
  assert.deepEqual(v2.marks, ['after_v1', 'after_v2']);
  assert.notEqual(v2.engine.getRun(old)!.bundle_sha, v2.engine.getRun(fresh)!.bundle_sha);
});
