import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { acquireLock } from '../src/core/lockfile.js';

const onLinux = fs.existsSync('/proc/self/stat');

function tmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'pjgen-lock-'));
}

describe('acquireLock', () => {
  it('writes its own identity and removes the lock on release', () => {
    const dir = tmpDir();
    const release = acquireLock(dir);
    const lock = path.join(dir, 'pj-gen.lock');
    const content = fs.readFileSync(lock, 'utf8');
    expect((JSON.parse(content) as { pid: number }).pid).toBe(process.pid);
    release();
    expect(fs.existsSync(lock)).toBe(false);
  });

  it.runIf(onLinux)('treats a reused pid (different start time) as stale', () => {
    const dir = tmpDir();
    const lock = path.join(dir, 'pj-gen.lock');
    const boot = fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    // pid 1 is alive in any namespace, but its start time is not the recorded one.
    fs.writeFileSync(lock, JSON.stringify({ pid: 1, boot, start: '999999999999' }));
    const release = acquireLock(dir);
    expect(JSON.parse(fs.readFileSync(lock, 'utf8')).pid).toBe(process.pid);
    release();
  });

  it.runIf(onLinux)('treats a lock from a previous boot as stale', () => {
    const dir = tmpDir();
    const lock = path.join(dir, 'pj-gen.lock');
    fs.writeFileSync(lock, JSON.stringify({ pid: 1, boot: 'autre-boot', start: '1' }));
    acquireLock(dir)();
  });

  it.runIf(onLinux)('treats a legacy bare-pid lock as stale (pid reused after container restart)', () => {
    const dir = tmpDir();
    fs.writeFileSync(path.join(dir, 'pj-gen.lock'), '1');
    acquireLock(dir)();
  });

  it.runIf(onLinux)('refuses when the recorded identity matches a live process', () => {
    const dir = tmpDir();
    const lock = path.join(dir, 'pj-gen.lock');
    const boot = fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const stat = fs.readFileSync(`/proc/${process.ppid}/stat`, 'utf8');
    const start = stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
    fs.writeFileSync(lock, JSON.stringify({ pid: process.ppid, boot, start }));
    expect(() => acquireLock(dir)).toThrow(/tourne déjà/);
  });
});
