// Fake CoreServices backed by a directory, so they survive a killed process.
// `ledger.jsonl` is the fake "outside world" (GitHub): one line per real external effect.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { CoreServices, Verdict } from './builtins.ts';

export interface FakeServicesOptions {
  ci?: () => { has_workflows: boolean; state: string };
  verify?: (kinds: string[]) => Verdict;
  remote?: () => boolean;
  push?: () => unknown;
  issueRequest?: (issue: any) => string;
  /** called inside an external effect, after it reached the ledger (crash injection) */
  afterEffect?: (op: string) => void | Promise<void>;
  beforeEffect?: (op: string) => void;
}

export class FakeServices implements CoreServices {
  readonly dir: string;
  private readonly o: FakeServicesOptions;
  constructor(dir: string, opts: FakeServicesOptions = {}) {
    this.dir = dir;
    this.o = opts;
    mkdirSync(join(dir, 'ws'), { recursive: true });
    this.workspace.root = join(dir, 'ws');
  }

  private lines(file: string): any[] {
    const p = join(this.dir, file);
    return existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  }
  private append(file: string, o: unknown) { appendFileSync(join(this.dir, file), JSON.stringify(o) + '\n'); }

  ledger(): { op: string; key: string; [k: string]: unknown }[] { return this.lines('ledger.jsonl'); }
  commits(): { sha: string; message: string }[] { return this.lines('commits.jsonl'); }

  private effect(op: string, key: string, data: Record<string, unknown>, result: unknown) {
    this.o.beforeEffect?.(op);
    this.append('ledger.jsonl', { op, key, ...data });
    this.o.afterEffect?.(op);
    return result;
  }

  workspace: CoreServices['workspace'] = {
    root: undefined,
    read: (path: string) => {
      const p = join(this.dir, 'ws', path);
      return existsSync(p) ? readFileSync(p, 'utf8') : undefined;
    },
    write: (path: string, content: string) => {
      const p = join(this.dir, 'ws', path);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, content);
    },
  };

  git = {
    commit: (message: string, opts: { allowEmpty: boolean }) => {
      const sha = (this.commits().length + 1).toString(16).padStart(7, '0');
      this.append('commits.jsonl', { sha, message, allowEmpty: opts.allowEmpty });
      return sha;
    },
    commitCount: () => this.commits().length,
    historyIntact: () => true,
    push: (key: string) => this.effect('push', key, {}, this.o.push ? this.o.push() : 'ok'),
    saveBranch: (key: string) => this.effect('save_branch', key, {}, 'saved'),
    fastForwardPush: (key: string) => this.effect('fast_forward_push', key, {}, 'ok'),
    remoteHasCommit: () => ({ on_remote: this.o.remote ? this.o.remote() : true }),
  };

  github = {
    comment: (issue: any, body: Record<string, unknown>, key: string) => this.effect('comment', key, { issue: issue?.id, decision: body.decision }, { posted: true }),
    close: (issue: any, caveat: string | undefined, key: string) => this.effect('close', key, { issue: issue?.id, caveat }, { closed: true }),
    ciState: () => (this.o.ci ? this.o.ci() : { has_workflows: false, state: 'none' }),
    issueContext: (issue: any) => (this.o.issueRequest ? this.o.issueRequest(issue) : `${issue?.title ?? ''}\n\n${issue?.body ?? ''}`),
    effectDone: (key: string) => {
      const hit = this.ledger().find((l) => l.key === key);
      return hit ? { done: true, result: { reconciled: true } } : { done: false };
    },
  };

  verify(kinds: string[]): Verdict { return this.o.verify ? this.o.verify(kinds) : { pass: true }; }
}
