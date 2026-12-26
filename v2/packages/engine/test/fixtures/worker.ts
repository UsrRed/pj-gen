// Child process for the durability tests: runs the issue flow of pj-gen against a DB
// and a directory shared with the parent. The parent kills it with SIGKILL (by PID).
//   HANG_STEP=<stepId>      the fake adapter never answers for that step (prints "HANG")
//   HANG_AFTER_EFFECT=<op>  the fake GitHub hangs right AFTER writing the effect to its ledger
//   HANG_BEFORE_EFFECT=<op> … right BEFORE writing it
//   LEASE_MS=<ms>           engine lease ttl (default 300)
import { join } from 'node:path';
import { pjgenEngine, ISSUE, ISSUE_STATE, AUTO_CONFIG } from '../support.ts';

const dir = process.argv[2];
const hangStep = process.env.HANG_STEP;
const block = (what: string) => {
  process.stdout.write(`HANG ${what}\n`);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120_000); // synchronous: the parent kills us here
};
let h: ReturnType<typeof pjgenEngine>;
try {
h = pjgenEngine({
  dir, config: AUTO_CONFIG, callLog: join(dir, 'calls.jsonl'),
  reply: (req) => {
    if (req.stepId === hangStep) { process.stdout.write(`HANG ${req.stepId}\n`); return { hang: true }; }
    return undefined;
  },
  services: {
    ci: () => ({ has_workflows: true, state: 'success' }),
    afterEffect: (op) => { if (op === process.env.HANG_AFTER_EFFECT) block(`after ${op}`); },
    beforeEffect: (op) => { if (op === process.env.HANG_BEFORE_EFFECT) block(`before ${op}`); },
  },
  engine: { now: () => Date.now(), lease: { ttlMs: Number(process.env.LEASE_MS ?? 300) } },
});
} catch (e) {
  process.stdout.write(`REFUSED ${(e as Error).message}\n`);
  process.exit(3);
}
const existing = h.store.listRuns();
let id: string;
if (!existing.length) {
  id = h.engine.startRun({ workflow: 'issue', params: { project_id: 'p1', issue: ISSUE, auto_eligible: true }, state: ISSUE_STATE });
  await h.engine.drive(id);
} else {
  id = existing[0].id;
  await h.engine.recover();
}
const run = h.engine.getRun(id)!;
process.stdout.write(`RESULT ${JSON.stringify({ status: run.status, error: run.error })}\n`);
h.engine.close();
h.store.close();
