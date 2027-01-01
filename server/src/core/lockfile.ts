import fs from 'node:fs';
import path from 'node:path';

/**
 * Identity of a process that survives pid reuse: the kernel boot id plus the
 * process start time (field 22 of /proc/<pid>/stat, in clock ticks since boot).
 * A bare pid is not enough in a container: after a reboot or a restart the pid
 * namespace starts over, and the pid written in the lockfile (43, say) is
 * handed to another process of the new container — npm, sh, tsx — which made
 * pj-gen refuse to start ("tourne déjà") and crash-loop until the pids drifted.
 * Null when /proc is unavailable (non-Linux dev machines).
 */
function procIdentity(pid: number): { boot: string; start: string } | null {
  try {
    const boot = fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    // comm (field 2) may contain spaces and parentheses: split after the last ')'.
    const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
    const start = fields[19]; // field 22 overall; fields[0] is field 3
    if (!boot || !start) return null;
    return { boot, start };
  } catch {
    return null;
  }
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

interface LockContent {
  pid: number;
  boot?: string;
  start?: string;
}

function parseLock(raw: string): LockContent | null {
  const text = raw.trim();
  if (/^\d+$/.test(text)) return { pid: parseInt(text, 10) }; // format before 2027-01-01
  try {
    const data = JSON.parse(text) as LockContent;
    return typeof data.pid === 'number' ? data : null;
  } catch {
    return null;
  }
}

/** True when the process recorded in the lock is still the one running under that pid. */
export function lockHolderAlive(lock: LockContent): boolean {
  if (lock.pid === process.pid) return false;
  if (!pidAlive(lock.pid)) return false;
  const current = procIdentity(lock.pid);
  if (!current) return true; // cannot tell (no /proc): trust the pid, as before
  // Legacy lock (bare pid) on a system that has /proc: written by a previous
  // version, whose container has been replaced since — the pid is a reuse.
  if (!lock.boot || !lock.start) return false;
  return lock.boot === current.boot && lock.start === current.start;
}

/** Exclusive pid lockfile: prevents two orchestrators from double-scheduling. */
export function acquireLock(dataDir: string): () => void {
  fs.mkdirSync(dataDir, { recursive: true });
  const lockPath = path.join(dataDir, 'pj-gen.lock');
  const content = JSON.stringify({ pid: process.pid, ...(procIdentity(process.pid) ?? {}) });
  try {
    fs.writeFileSync(lockPath, content, { flag: 'wx' });
  } catch {
    const existing = parseLock(fs.readFileSync(lockPath, 'utf8'));
    if (existing && lockHolderAlive(existing)) {
      throw new Error(`pj-gen tourne déjà (pid ${existing.pid}) — lockfile: ${lockPath}`);
    }
    fs.writeFileSync(lockPath, content);
  }
  return () => {
    try {
      if (fs.readFileSync(lockPath, 'utf8') === content) fs.unlinkSync(lockPath);
    } catch {
      /* best effort */
    }
  };
}
