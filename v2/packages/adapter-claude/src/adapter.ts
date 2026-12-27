// ModelAdapter (docs/v2/ADAPTERS.md) for the Claude Code CLI: `claude -p`, stream-json.
// Runner taken from claude-core runner.ts (detached process group, prompt on stdin,
// self-imposed turn and time caps), mapped to normalized AdapterEvents and Failures.
import { spawn, execFile } from 'node:child_process';
import { unlinkSync, mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import type { ModelAdapter, RunRequest, RunOutcome, AdapterEvent, Capabilities, Usage, Failure, GuardReport } from '@pjgen/engine';
import { NdjsonSplitter, decodeEvent, blocksOf, textOf, structuredOf, type ClaudeEvent } from './ndjson.ts';
import { classifyFailure } from './failure.ts';
import { buildArgs, type ArgsOptions } from './args.ts';

const execFileP = promisify(execFile);
const STDERR_CAP = 32 * 1024;

export interface ClaudeAdapterOptions extends ArgsOptions {
  /** path of the claude binary (default: `claude` on PATH) */
  bin?: string;
  /** adapter id, the prefix of model ids in bundles (default claude-cli → claude-cli/opus) */
  id?: string;
  killGraceMs?: number;
  now?: () => number;
  /** clumsy refusals tolerated in one step before it is treated as suspect (policy.guard.max_clumsy wins) */
  maxClumsy?: number;
}

interface Probe { version: string; jsonSchema: boolean; maxBudget: boolean; forkSession: boolean; settingSources: boolean }

const FAMILY_CAPS: Record<string, Partial<Capabilities>> = {
  opus: { maxContextTokens: 200_000, agentic: 'long' },
  sonnet: { maxContextTokens: 200_000, agentic: 'long' },
  haiku: { maxContextTokens: 200_000, agentic: 'short' },
};

export class ClaudeCliAdapter implements ModelAdapter {
  readonly id: string;
  private readonly o: ClaudeAdapterOptions;
  private probed: Promise<Probe> | null = null;

  constructor(o: ClaudeAdapterOptions = {}) {
    this.o = o;
    this.id = o.id ?? 'claude-cli';
  }

  private bin() { return this.o.bin ?? 'claude'; }
  private now() { return this.o.now ? this.o.now() : Date.now(); }

  /** `claude --help` / `--version`, once: which flags this CLI has. */
  probe(): Promise<Probe> {
    this.probed ??= (async () => {
      try {
        const [h, v] = await Promise.all([
          execFileP(this.bin(), ['--help'], { timeout: 20_000, maxBuffer: 1 << 20 }),
          execFileP(this.bin(), ['--version'], { timeout: 20_000 }),
        ]);
        const help = h.stdout + h.stderr;
        return { version: (v.stdout + v.stderr).trim(), jsonSchema: help.includes('--json-schema'), maxBudget: help.includes('--max-budget-usd'),
          forkSession: help.includes('--fork-session'), settingSources: help.includes('--setting-sources') };
      } catch {
        return { version: 'unavailable', jsonSchema: false, maxBudget: false, forkSession: false, settingSources: false };
      }
    })();
    return this.probed;
  }

  async capabilities(model: string): Promise<Capabilities> {
    const p = await this.probe();
    const family = Object.keys(FAMILY_CAPS).find((f) => model.includes(f));
    const available = p.version !== 'unavailable';
    return {
      modes: available ? ['structured', 'agentic'] : [], tools: true, jsonStrict: p.jsonSchema, vision: true, web: true,
      maxContextTokens: 200_000, agentic: 'long', sessionResume: true,
      policies: available ? ['none', 'read_only', 'workshop'] : [], costModel: 'subscription_window',
      ...(family ? FAMILY_CAPS[family] : {}),
    };
  }

  async run(req: RunRequest, sink: (e: AdapterEvent) => void, signal: AbortSignal): Promise<RunOutcome> {
    const started = this.now();
    const model = req.model.startsWith(`${this.id}/`) ? req.model.slice(this.id.length + 1) : req.model;
    const zero: Usage = { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 };
    const failed = (failure: Failure, extra: Partial<RunOutcome> = {}): RunOutcome => ({
      ok: false, text: '', sessionId: null, usage: zero, costUsd: 0, turns: 0, durationMs: this.now() - started, attempts: 1, failure, ...extra,
    });
    // a tool-less call runs in a fresh empty directory (nothing to read, no project CLAUDE.md);
    // a session with tools needs the workspace the engine gives, never our own cwd
    let scratch: string | null = null;
    if (!req.cwd) {
      if (req.policy.tools !== 'none') return failed({ kind: 'policy_violation', message: 'a session with tools needs a workspace (cwd)', retryable: false });
      scratch = mkdtempSync(join(tmpdir(), 'pjgen-claude-empty-'));
      req = { ...req, cwd: scratch };
    }
    const cleanup = () => { if (scratch) { try { rmSync(scratch, { recursive: true, force: true }); } catch { /* best effort */ } } };
    try {
      return await this.spawnRun(req, model, sink, signal, failed, started);
    } finally {
      cleanup();
    }
  }

  private async spawnRun(req: RunRequest, model: string, sink: (e: AdapterEvent) => void, signal: AbortSignal,
    failed: (f: Failure, extra?: Partial<RunOutcome>) => RunOutcome, started: number): Promise<RunOutcome> {
    let built;
    try {
      built = buildArgs(req, model, randomUUID(), this.o);
    } catch (e: any) {
      if (e?.kind) return failed(e as Failure);
      throw e;
    }
    if (signal.aborted) return failed({ kind: 'aborted', message: 'aborted before start', retryable: false });
    // guard journal: one JSON line per refused call, written by the hook, read here
    const guardDir = mkdtempSync(join(tmpdir(), 'pjgen-guard-'));
    const guardLog = join(guardDir, 'guard.log');
    built.env.PJGEN_GUARD_LOG = guardLog;
    built.env.PJGEN_GUARD_MAX_CLUMSY = String(req.policy.guard?.max_clumsy ?? this.o.maxClumsy ?? 5);
    try {
      return await this.spawnGuarded(req, model, sink, signal, started, built, guardLog);
    } finally {
      rmSync(guardDir, { recursive: true, force: true });
    }
  }

  private async spawnGuarded(req: RunRequest, model: string, sink: (e: AdapterEvent) => void, signal: AbortSignal, started: number,
    built: ReturnType<typeof buildArgs>, guardLog: string): Promise<RunOutcome> {

    const child = spawn(this.bin(), built.argv, { cwd: req.cwd, env: built.env, detached: true, stdio: ['pipe', 'pipe', 'pipe'] });
    const pid = child.pid ?? null;
    let killed: 'timeout' | 'aborted' | 'max_turns' | 'guard' | null = null;
    let guardOffset = 0;
    let clumsy = 0;
    let suspect: GuardReport | null = null;
    const drainGuard = () => {
      if (!existsSync(guardLog)) return;
      const all = readFileSync(guardLog, 'utf8');
      const fresh = all.slice(guardOffset);
      const end = fresh.lastIndexOf('\n');
      if (end < 0) return;
      guardOffset += end + 1;
      for (const l of fresh.slice(0, end).split('\n').filter(Boolean)) {
        let d: any;
        try { d = JSON.parse(l); } catch { continue; }
        if (d.class === 'clumsy') clumsy++;
        sink({ type: 'guard', class: d.class, rule: d.rule, tool: d.tool ?? '', reason: d.reason ?? '', count: clumsy });
        if (d.class === 'suspect' && !suspect) {
          suspect = { class: 'suspect', rule: d.rule, tool: d.tool ?? '', reason: d.reason ?? '', input: d.input, clumsy };
          stop('guard');
        }
      }
    };
    let spawnError: string | null = null;
    let killTimer: NodeJS.Timeout | null = null;
    const killGroup = (sig: NodeJS.Signals) => {
      try { if (pid) process.kill(-pid, sig); else child.kill(sig); } catch { try { child.kill(sig); } catch { /* gone */ } }
    };
    const stop = (why: 'timeout' | 'aborted' | 'max_turns' | 'guard') => {
      if (killed) return;
      killed = why;
      killGroup('SIGTERM');
      killTimer = setTimeout(() => killGroup('SIGKILL'), this.o.killGraceMs ?? 10_000);
      killTimer.unref();
    };
    const timer = setTimeout(() => stop('timeout'), req.budget.timeoutMs);
    const onAbort = () => stop(signal.reason === 'timeout' ? 'timeout' : 'aborted');
    signal.addEventListener('abort', onAbort, { once: true });

    child.on('error', (e) => { spawnError = e.message; });
    child.stdin.on('error', () => { /* EPIPE: died before reading the prompt */ });
    child.stdin.end(req.prompt);

    let sessionId: string | null = built.sessionId;
    let resultEvt: ClaudeEvent | null = null;
    let lastText = '';
    let turns = 0;
    let stderr = '';
    let rateLimit: ClaudeEvent['rate_limit_info'] | null = null;
    const seen = new Set<string>();
    const usage: Usage = { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 };

    const handle = (line: string) => {
      drainGuard();
      const evt = decodeEvent(line);
      if (!evt) { sink({ type: 'log', level: 'debug', message: line.slice(0, 300) }); return; }
      if (evt.type === 'system' && evt.subtype === 'init') {
        if (typeof evt.session_id === 'string') sessionId = evt.session_id;
        sink({ type: 'init', sessionId, model: evt.model ?? model, tools: Array.isArray(evt.tools) ? evt.tools : [] });
      } else if (evt.type === 'assistant') {
        if (evt.parent_tool_use_id) return; // sub-agent traffic is not a turn of the main loop
        const id = (evt.message as any)?.id ?? null;
        if (id === null || !seen.has(id)) { if (id) seen.add(id); turns++; }
        for (const b of blocksOf(evt)) {
          if (b.type === 'text' && b.text) { lastText = b.text; sink({ type: 'text', text: b.text }); }
          else if (b.type === 'tool_use') sink({ type: 'tool_use', id: String(b.id ?? ''), name: String(b.name ?? ''), input: b.input });
        }
        if (req.budget.maxTurns !== undefined && turns > req.budget.maxTurns) stop('max_turns');
      } else if (evt.type === 'user') {
        if (evt.parent_tool_use_id) return;
        for (const b of blocksOf(evt)) if (b.type === 'tool_result') sink({ type: 'tool_result', toolUseId: String(b.tool_use_id ?? ''), isError: !!b.is_error, content: textOf(b.content).slice(0, 2000) });
      } else if (evt.type === 'rate_limit_event' && evt.rate_limit_info) {
        rateLimit = evt.rate_limit_info;
        const st = String(rateLimit.status ?? 'allowed');
        sink({ type: 'limit', status: st === 'allowed' ? 'allowed' : /warning/.test(st) ? 'warning' : 'rejected',
          resetAt: typeof rateLimit.resetsAt === 'number' ? rateLimit.resetsAt * 1000 : null, window: rateLimit.rateLimitType });
      } else if (evt.type === 'result') {
        resultEvt = evt;
        const u = (evt.usage ?? {}) as Record<string, number>;
        usage.input += u.input_tokens ?? 0;
        usage.output += u.output_tokens ?? 0;
        usage.cacheRead += u.cache_read_input_tokens ?? 0;
        usage.cacheCreation += u.cache_creation_input_tokens ?? 0;
        sink({ type: 'usage', usage: { ...usage } });
      }
    };
    const splitter = new NdjsonSplitter();
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (c: string) => { for (const l of splitter.push(c)) handle(l); });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (c: string) => {
      if (stderr.length < STDERR_CAP) stderr += c.slice(0, STDERR_CAP - stderr.length);
      sink({ type: 'log', level: 'warn', message: c.slice(0, 300) });
    });

    const exitCode = await new Promise<number | null>((res) => child.on('close', (code) => res(code)));
    clearTimeout(timer);
    if (killTimer) clearTimeout(killTimer);
    signal.removeEventListener('abort', onAbort);
    if (built.mcpConfigPath) { try { unlinkSync(built.mcpConfigPath); } catch { /* best effort */ } }
    for (const l of splitter.flush()) handle(l);
    drainGuard();
    if (suspect) {
      const g = suspect as GuardReport;
      return { ok: false, text: lastText, sessionId, usage, costUsd: (resultEvt as ClaudeEvent | null)?.total_cost_usd ?? null, turns, durationMs: this.now() - started, attempts: 1,
        failure: { kind: 'policy_violation', message: `guard stopped the session: ${g.reason}`, retryable: false, guard: g } };
    }

    const r = resultEvt as ClaudeEvent | null;
    const text = String(r?.result ?? lastText ?? '');
    const base = { sessionId, usage, costUsd: typeof r?.total_cost_usd === 'number' ? r.total_cost_usd : null, turns, durationMs: this.now() - started, attempts: 1 };
    if (r && !r.is_error && r.subtype !== 'error_max_turns' && r.subtype !== 'error_max_budget_usd' && !killed && !spawnError) {
      const structured = req.outputSchema ? structuredOf(r) : undefined;
      if (req.outputSchema && (structured === undefined || structured === null || typeof structured !== 'object'))
        return { ok: false, text, ...base, failure: { kind: 'schema_invalid', message: 'no structured output matching the schema', retryable: true } };
      return { ok: true, text, structured, ...base };
    }
    const failure = classifyFailure({
      resultText: text, resultIsError: !!r?.is_error, resultSubtype: r?.subtype, hasResultEvent: !!r, stderr, lastAssistantText: lastText,
      exitCode, killedReason: killed === 'guard' ? 'aborted' : killed, spawnError, rateLimit,
    }, this.now());
    return { ok: false, text, ...base, failure };
  }
}
