// core.* builtins (WORKFLOW-FORMAT.md § Builtins) on top of an injected CoreServices.
// The engine owns the semantics (inputs, outputs, idempotency); the services own the
// side effects. Real services (git, gh, verify in a sandbox) arrive with the migration.
import type { HandlerFn, HandlerSpec } from './handlers.ts';

export interface Verdict { pass: boolean; detail?: string }

export interface CoreServices {
  workspace: {
    /** directory of the project workspace: the cwd of agentic sessions */
    root?: string;
    read(path: string): string | undefined;
    write(path: string, content: string): void;
  };
  git: {
    commit(message: string, opts: { allowEmpty: boolean }): string | null;
    commitCount(): number;
    historyIntact(): boolean;
    push(key: string): unknown;
    saveBranch(key: string): unknown;
    fastForwardPush(key: string): unknown;
    remoteHasCommit(): { on_remote: boolean };
  };
  github: {
    comment(issue: unknown, body: Record<string, unknown>, key: string): unknown;
    close(issue: unknown, caveat: string | undefined, key: string): unknown;
    ciState(): { has_workflows: boolean; state: string };
    issueContext(issue: unknown, limits: Record<string, unknown>): string;
    /** has the effect with this idempotency key already reached GitHub? (reconciliation after a crash) */
    effectDone(key: string): { done: boolean; result?: unknown };
  };
  verify(kinds: string[], opts: { forceInstall: boolean }): Verdict;
}

const str = (v: unknown, name: string) => {
  if (typeof v !== 'string') throw Object.assign(new Error(`${name} must be a string`), { kind: 'app_error' });
  return v;
};

export function coreBuiltins(svc: CoreServices): Record<string, HandlerSpec> {
  const ghReconcile = (ctx: { idempotencyKey?: string }) => svc.github.effectDone(ctx.idempotencyKey ?? '');
  const h = (run: HandlerFn, reconcile?: HandlerSpec['reconcile']): HandlerSpec => ({ run, reconcile });
  return {
    'core.write_artifact': h((c) => { svc.workspace.write(str(c.inputs.path, 'path'), str(c.inputs.content, 'content')); return {}; }),
    'core.git.commit': h((c) => ({ output: { sha: svc.git.commit(str(c.inputs.message, 'message'), { allowEmpty: c.inputs.allow_empty === true }) } })),
    // evaluators: compare to the count recorded when the step started
    'core.git.new_commit': h((c) => ({ pass: svc.git.commitCount() > Number(c.stepStart.commitCount ?? 0), detail: 'no new commit' })),
    'core.git.no_history_rewrite': h(() => ({ pass: svc.git.historyIntact(), detail: 'history rewritten' })),
    'core.git.push': h((c) => ({ output: svc.git.push(c.idempotencyKey ?? '') }), ghReconcile),
    'core.git.save_branch': h((c) => ({ output: svc.git.saveBranch(c.idempotencyKey ?? '') }), ghReconcile),
    'core.git.fast_forward_push': h((c) => ({ output: svc.git.fastForwardPush(c.idempotencyKey ?? '') }), ghReconcile),
    'core.git.remote_has_commit': h(() => ({ output: svc.git.remoteHasCommit() })),
    'core.github.comment': h((c) => ({ output: svc.github.comment(c.params.issue, c.inputs, c.idempotencyKey ?? '') }), ghReconcile),
    'core.github.close': h((c) => ({ output: svc.github.close(c.params.issue, c.inputs.caveat as string | undefined, c.idempotencyKey ?? '') }), ghReconcile),
    'core.github.ci_state': h(() => ({ output: svc.github.ciState() })),
    'core.github.issue_context': h((c) => ({ output: svc.github.issueContext(c.inputs.issue, c.inputs) })),
    'core.check.min_length': h((c) => {
      const v = c.inputs.value;
      const len = typeof v === 'string' ? v.length : 0;
      return { pass: len >= Number(c.inputs.min ?? 1), detail: `length ${len} < ${c.inputs.min}` };
    }),
    'core.check.nonempty': h((c) => {
      const v = c.inputs.value;
      return { pass: v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length), detail: 'empty value' };
    }),
    'core.verify_stack': h((c) => {
      const r = svc.verify((c.inputs.kinds as string[]) ?? ['test'], { forceInstall: c.inputs.force_install === true });
      return { pass: r.pass, detail: r.detail, output: r };
    }),
  };
}
