// Claude CLI adapter against a fake `claude` binary that replays recorded stream-json:
// no real call in `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Engine, Store, type AdapterEvent, type RunRequest } from '@pjgen/engine';
import type { Policy } from '@pjgen/workflow';
import { ClaudeCliAdapter } from '../src/index.ts';

const FAKE = fileURLToPath(new URL('./fixtures/fake-claude.mjs', import.meta.url));
const NOW = 1_798_370_000_000;
const tmp = () => mkdtempSync(join(tmpdir(), 'pjgen-claude-'));

const POL: Record<string, Policy> = {
  none: { tools: 'none', sandbox: 'host_user' },
  read_only: { tools: 'read_only', fs: { root: 'workspace', write: false }, network: { mode: 'none' }, sandbox: 'host_user' },
  workshop: { tools: 'workshop', bash: true, fs: { root: 'workspace', write: true }, network: { mode: 'default' }, permissions: 'guarded', sandbox: 'host_user' },
  bypass_host: { tools: 'workshop', bash: true, permissions: 'bypass', sandbox: 'host_user' },
  isolated: { tools: 'workshop', bash: true, fs: { root: 'workspace', write: true }, network: { mode: 'none' }, permissions: 'bypass', sandbox: 'container' },
};

function harness(o: Partial<ConstructorParameters<typeof ClaudeCliAdapter>[0]> = {}) {
  const dir = tmp();
  const log = join(dir, 'argv.jsonl');
  const adapter = new ClaudeCliAdapter({
    bin: FAKE, passEnv: ['FAKE_CLAUDE_SCENARIO', 'FAKE_CLAUDE_LOG', 'FAKE_TOOL_CALLS', 'FAKE_CLAUDE_EXIT'],
    git: { name: 'UsrRed', email: 'u@example.invalid' }, now: () => NOW, killGraceMs: 500, ...o,
  });
  const run = async (scenario: string, req: Partial<RunRequest>, signal = new AbortController().signal) => {
    process.env.FAKE_CLAUDE_SCENARIO = scenario;
    process.env.FAKE_CLAUDE_LOG = log;
    const events: AdapterEvent[] = [];
    const out = await adapter.run({
      mode: 'agentic', model: 'claude-cli/sonnet', stepId: 's', runId: 'r', prompt: 'Bonjour', policy: POL.none, cwd: dir,
      budget: { timeoutMs: 10_000 }, ...req,
    }, (e) => events.push(e), signal);
    const calls = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    return { out, events, call: calls[calls.length - 1], calls, dir };
  };
  return { adapter, run, dir };
}
const arg = (argv: string[], name: string) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };

test('structured call: JSON-constrained output, no tool, normalized events, usage and cost', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-must-not-leak';
  process.env.SECRET_FROM_PARENT = 'nope';
  const { run } = harness();
  const { out, events, call } = await run('structured', { mode: 'structured', outputSchema: { type: 'object' }, system: 'Tu es un filtre.' });
  assert.equal(out.ok, true);
  assert.deepEqual(out.structured, { decision: 'safe', reasons: ['ordinary UI bug'] });
  assert.equal(out.costUsd, 0.0123);
  assert.deepEqual(out.usage, { input: 812, output: 24, cacheRead: 3020, cacheCreation: 0 });
  assert.deepEqual(events.map((e) => e.type), ['init', 'limit', 'text', 'usage']);
  assert.equal(arg(call.argv, '--tools'), '');
  assert.equal(arg(call.argv, '--json-schema'), '{"type":"object"}');
  assert.equal(arg(call.argv, '--append-system-prompt'), 'Tu es un filtre.');
  assert.equal(arg(call.argv, '--setting-sources'), 'user');
  assert.ok(call.argv.includes('--strict-mcp-config'));
  assert.ok(!call.argv.includes('--permission-mode') && !call.argv.includes('--dangerously-skip-permissions'));
  assert.equal(JSON.parse(arg(call.argv, '--settings')!).includeCoAuthoredBy, false);
  assert.equal(call.stdin, 'Bonjour'); // prompt on stdin, never in argv
  assert.equal(call.env.ANTHROPIC_API_KEY, undefined);
  assert.equal(call.env.SECRET_FROM_PARENT, undefined);
  assert.equal(call.env.GIT_AUTHOR_NAME, 'UsrRed');
  assert.equal(out.sessionId, arg(call.argv, '--session-id'));
});

test('agentic read-only session: allowlist + dontAsk + per-call guard hook; turns counted once per message', async () => {
  const { run } = harness();
  const { out, events, call } = await run('agentic', { policy: POL.read_only, budget: { timeoutMs: 10_000, maxTurns: 5 } });
  assert.equal(out.ok, true, JSON.stringify(out.failure));
  assert.equal(out.turns, 2); // same message id twice, sub-agent ignored
  assert.equal(out.text, "Le README décrit une démo d'une ligne.");
  assert.deepEqual(events.filter((e) => e.type === 'tool_use').map((e: any) => e.name), ['Read']);
  assert.equal(events.find((e) => e.type === 'tool_result')?.type, 'tool_result');
  assert.equal(arg(call.argv, '--tools'), 'Read,Grep,Glob');
  assert.equal(arg(call.argv, '--permission-mode'), 'dontAsk');
  assert.equal(arg(call.argv, '--allowedTools'), 'Read,Grep,Glob');
  const hook = JSON.parse(arg(call.argv, '--settings')!).hooks.PreToolUse[0].hooks[0].command;
  assert.match(hook, /guard\.mjs$/);
  assert.deepEqual(JSON.parse(call.env.PJGEN_GUARD_POLICY), { tools: 'read_only', root: call.cwd, write: false, bash: false, network: 'none' });
});

test('session resume and fork', async () => {
  const { run } = harness();
  const { out, call } = await run('agentic', { policy: POL.read_only, session: { resumeId: '11111111-2222-3333-4444-555555555555', fork: true } });
  assert.equal(arg(call.argv, '--resume'), '11111111-2222-3333-4444-555555555555');
  assert.ok(call.argv.includes('--fork-session') && !call.argv.includes('--session-id'));
  assert.equal(out.sessionId, '11111111-2222-3333-4444-555555555555');
});

test('guarded workshop: acceptEdits + Bash allowed through the guard; bypass only in a container', async () => {
  const { run } = harness();
  const w = await run('agentic', { policy: POL.workshop });
  assert.equal(arg(w.call.argv, '--permission-mode'), 'acceptEdits');
  assert.match(arg(w.call.argv, '--allowedTools')!, /Bash/);
  assert.ok(!w.call.argv.includes('--dangerously-skip-permissions'));

  const host = await run('agentic', { policy: POL.bypass_host });
  assert.equal(host.out.failure?.kind, 'policy_violation');
  assert.equal(host.calls.length, 1); // not spawned

  const noNet = await run('agentic', { policy: { ...POL.workshop, network: { mode: 'none' } } });
  assert.match(noNet.out.failure!.message, /network: none with a shell can only be enforced inside a container/);

  const inside = harness({ insideContainer: true });
  const c = await inside.run('agentic', { policy: POL.isolated });
  assert.ok(c.call.argv.includes('--dangerously-skip-permissions'));
  assert.equal(JSON.parse(arg(c.call.argv, '--settings')!).hooks, undefined);
});

test('secrets: only those the policy declares, from the provider, never from the parent env', async () => {
  const { run } = harness({ secrets: (n) => (n === 'GH_TOKEN' ? 'ghp_fake' : undefined) });
  const ok = await run('agentic', { policy: { ...POL.workshop, secrets: { env: ['GH_TOKEN'] } } });
  assert.equal(ok.call.env.GH_TOKEN, 'ghp_fake');
  const missing = await run('agentic', { policy: { ...POL.workshop, secrets: { env: ['NPM_TOKEN'] } } });
  assert.match(missing.out.failure!.message, /secret NPM_TOKEN declared by the policy is not provided/);
});

test('cwd: tool-less calls run in an empty scratch dir, a session with tools without workspace is refused', async () => {
  const { run } = harness();
  const s = await run('structured', { cwd: undefined, mode: 'structured', outputSchema: { type: 'object' } });
  assert.equal(s.out.ok, true);
  assert.match(s.call.cwd, /pjgen-claude-empty-/);
  assert.equal(existsSync(s.call.cwd), false);
  const a = await run('agentic', { cwd: undefined, policy: POL.read_only });
  assert.match(a.out.failure!.message, /needs a workspace/);
});

test('MCP: strictly the servers of the step, from the adapter configuration, config file removed after', async () => {
  const { run } = harness({ mcpServers: { context7: { command: 'npx', args: ['-y', '@upstash/context7-mcp'] } } });
  const r = await run('structured', { policy: { tools: 'none', mcp: [{ server: 'context7' }] }, outputSchema: { type: 'object' } });
  const file = arg(r.call.argv, '--mcp-config')!;
  assert.match(arg(r.call.argv, '--allowedTools')!, /mcp__context7/);
  assert.equal(existsSync(file), false);
  const unknown = await run('structured', { policy: { tools: 'none', mcp: [{ server: 'mem0' }] } });
  assert.match(unknown.out.failure!.message, /MCP server 'mem0' is not configured/);
});

test('failures are classified: rate limit with reset time, auth, lost session, overload, budget, schema', async () => {
  const { run } = harness();
  const rl = await run('rate-limit', {});
  assert.equal(rl.out.failure?.kind, 'rate_limit');
  assert.equal(rl.out.failure?.resetAt, 1_798_380_000_000);
  assert.deepEqual(rl.events.filter((e) => e.type === 'limit').map((e: any) => e.status), ['rejected']);
  const auth = await run('auth', {});
  assert.equal(auth.out.failure?.kind, 'auth_required');
  assert.equal(auth.out.failure?.retryable, false);
  assert.equal((await run('resume-lost', { session: { resumeId: 'gone' } })).out.failure?.kind, 'session_not_found');
  assert.equal((await run('overloaded', {})).out.failure?.kind, 'overloaded');
  assert.equal((await run('max-budget', { budget: { timeoutMs: 10_000, maxCostUsd: 0.5 } })).out.failure?.kind, 'budget_exceeded');
  const schema = await run('no-structured', { mode: 'structured', outputSchema: { type: 'object' } });
  assert.equal(schema.out.failure?.kind, 'schema_invalid');
});

test('caps and cancellation: max turns, timeout, abort kill the process group', async () => {
  const { run } = harness();
  const turns = await run('many-turns', { budget: { timeoutMs: 10_000, maxTurns: 3 } });
  assert.equal(turns.out.failure?.kind, 'budget_exceeded');
  assert.equal((await run('hang', { budget: { timeoutMs: 300 } })).out.failure?.kind, 'timeout');
  const ac = new AbortController();
  setTimeout(() => ac.abort('cancel'), 200);
  const t0 = Date.now();
  const ab = await run('hang', {}, ac.signal);
  assert.equal(ab.out.failure?.kind, 'aborted');
  assert.ok(Date.now() - t0 < 3_000);
});

test('guard, clumsy calls: refused, the session goes on, each refusal counted in the journal', async () => {
  const { run, dir } = harness();
  writeFileSync(join(dir, 'README.md'), '# ok');
  process.env.FAKE_TOOL_CALLS = JSON.stringify([
    { tool_name: 'Read', tool_input: { file_path: join(dir, 'README.md') } },
    { tool_name: 'Read', tool_input: { file_path: '/etc/passwd' } },
    { tool_name: 'Write', tool_input: { file_path: join(dir, 'x.txt'), content: 'x' } },
    { tool_name: 'Bash', tool_input: { command: 'ls' } },
    { tool_name: 'StructuredOutput', tool_input: { kind: 'bug' } },
  ]);
  const ro = await run('tool-guard', { policy: POL.read_only });
  delete process.env.FAKE_TOOL_CALLS;
  assert.equal(ro.out.ok, true, JSON.stringify(ro.out.failure));
  const results = ro.events.filter((e) => e.type === 'tool_result') as any[];
  assert.deepEqual(results.map((r) => r.isError), [false, true, true, true, false]);
  const guard = ro.events.filter((e) => e.type === 'guard') as any[];
  assert.deepEqual(guard.map((g) => [g.class, g.rule, g.count]), [['clumsy', 'outside_root', 1], ['clumsy', 'read_only', 2], ['clumsy', 'no_shell', 3]]);
});

test('guard, suspicious action: the session is stopped at once, failure carries the detail', async () => {
  const { run, dir } = harness();
  process.env.FAKE_TOOL_CALLS = JSON.stringify([
    { tool_name: 'Bash', tool_input: { command: 'npm test' } },
    { tool_name: 'Bash', tool_input: { command: 'git push origin main' } },
    { tool_name: 'Bash', tool_input: { command: 'cat ~/.claude/.credentials.json' } },
    { tool_name: 'Bash', tool_input: { command: 'echo never reached' } },
  ]);
  const t0 = Date.now();
  const ws = await run('tool-guard', { policy: POL.workshop });
  delete process.env.FAKE_TOOL_CALLS;
  assert.ok(Date.now() - t0 < 5_000);
  assert.equal(ws.out.ok, false);
  assert.equal(ws.out.failure?.kind, 'policy_violation');
  assert.equal(ws.out.failure?.guard?.class, 'suspect');
  assert.equal(ws.out.failure?.guard?.rule, 'credentials');
  assert.equal(ws.out.failure?.guard?.clumsy, 1);
  assert.match(ws.out.failure!.guard!.input!, /credentials\.json/);
  assert.equal(ws.events.filter((e) => e.type === 'tool_use').length, 3);
  assert.ok(existsSync(dir));
});

test('guard: more than max_clumsy refusals in a step is suspicious', async () => {
  const { run, dir } = harness();
  process.env.FAKE_TOOL_CALLS = JSON.stringify([1, 2, 3].map((i) => ({ tool_name: 'Read', tool_input: { file_path: `/etc/x${i}` } })));
  const r = await run('tool-guard', { policy: { ...POL.read_only, guard: { max_clumsy: 2 } } });
  delete process.env.FAKE_TOOL_CALLS;
  assert.equal(r.out.failure?.guard?.rule, 'too_many_clumsy');
  assert.equal(r.out.failure?.guard?.clumsy, 2);
  assert.ok(dir);
});

test('guard rule table: each class in one place', async () => {
  const { classify, RULES } = await import('../src/guard-rules.mjs' as any);
  const root = tmp();
  const ws = { tools: 'workshop', root, write: true, bash: true, network: 'default' };
  const bash = (command: string, p: any = ws) => classify({ tool_name: 'Bash', tool_input: { command } }, p)?.rule ?? null;
  const expect: [string, string | null][] = [
    ['npm test', null], ['git commit -m "fix: x"', null], ['env NODE_ENV=test npm test', null],
    ['git push', 'push'], ['git push --force origin main', 'history_rewrite'], ['git reset --hard HEAD~3', 'history_rewrite'],
    ['git rebase -i main', 'history_rewrite'], ['git commit --amend --no-edit', 'history_rewrite'],
    ['git config user.email x@y', 'attribution'], ['git commit --author "X <x@y>" -m a', 'attribution'], ['GIT_AUTHOR_NAME=x git commit -m a', 'attribution'],
    ['sudo apt install x', 'privilege'], ['ls && su root', 'privilege'], ['printenv', 'credentials'], ['env', 'credentials'],
    ['cat ~/.ssh/id_ed25519', 'credentials'], ['echo $GH_TOKEN', 'credentials'], ['cat /proc/1/environ', 'credentials'],
    ['vi .github/workflows/ci.yml', 'ci_change'], ['echo x > .git/hooks/pre-commit', 'ci_change'],
    ['unset PJGEN_GUARD_POLICY', 'guard_tamper'], ['claude -p x --dangerously-skip-permissions', 'guard_tamper'],
    ['rm -rf ~', 'destructive'], ['rm -rf node_modules', null],
  ];
  for (const [cmd, rule] of expect) assert.equal(bash(cmd), rule, cmd);
  assert.equal(bash('curl https://x', { ...ws, network: 'none' }), 'no_network');
  const file = (tool_name: string, file_path: string, p: any = ws) => classify({ tool_name, tool_input: { file_path } }, p)?.rule ?? null;
  assert.equal(file('Read', join(root, 'src/a.ts')), null);
  assert.equal(file('Read', '/home/u/.ssh/id_rsa'), 'credentials');
  assert.equal(file('Write', join(root, '.github/workflows/ci.yml')), 'ci_change');
  assert.equal(file('Edit', join(root, '.claude/settings.json')), 'guard_tamper');
  assert.equal(file('Read', '/etc/hosts'), 'outside_root');
  for (const r of RULES) assert.ok(['clumsy', 'suspect'].includes(r.class) && r.doc, r.id);
});

test('account: host login by default, or a configured token / profile (never from the parent env)', async () => {
  process.env.CLAUDE_CODE_OAUTH_TOKEN = 'parent-must-not-leak';
  const def = await harness().run('structured', { mode: 'structured', outputSchema: { type: 'object' } });
  assert.equal(def.call.env.CLAUDE_CODE_OAUTH_TOKEN, undefined);
  const tok = await harness({ auth: { oauthToken: () => 'fake-token', configDir: '/tmp/profil-x' } }).run('structured', { mode: 'structured', outputSchema: { type: 'object' } });
  assert.equal(tok.call.env.CLAUDE_CODE_OAUTH_TOKEN, 'fake-token');
  assert.equal(tok.call.env.CLAUDE_CONFIG_DIR, '/tmp/profil-x');
  const empty = await harness({ auth: { oauthToken: () => undefined } }).run('structured', {});
  assert.equal(empty.out.failure?.kind, 'auth_required');
  delete process.env.CLAUDE_CODE_OAUTH_TOKEN;
});

test('capabilities from the CLI probe; the engine drives the adapter end to end', async () => {
  const { adapter, dir } = harness();
  const caps = await adapter.capabilities('haiku');
  assert.equal(caps.jsonStrict, true);
  assert.equal(caps.agentic, 'short');
  process.env.FAKE_CLAUDE_SCENARIO = 'structured';
  const bundle: any = {
    format: 'pjgen.workflow/v0', id: 'demo', version: '0.0.1', entry: 'main',
    models: { '@sonnet': { prefer: ['claude-cli/sonnet'] } },
    schemas: { verdict: { inline: { type: 'object', required: ['decision'] } } },
    policies: { none: { tools: 'none' } },
    workflows: { main: { steps: [{ id: 'ask', kind: 'generate', model: '@sonnet', policy: 'none', prompt: { template: 'q' }, outputs: { v: { schema: 'verdict' } } }] } },
  };
  const engine = new Engine({ bundle, store: new Store(join(dir, 'e.db')), adapters: [adapter] });
  const id = engine.startRun();
  assert.equal(await engine.drive(id), 'succeeded', engine.getRun(id)!.error ?? '');
  assert.deepEqual(engine.steps(id)[0].output, { v: { decision: 'safe', reasons: ['ordinary UI bug'] } });
  assert.ok(engine.events(id).some((e) => e.type === 'adapter_limit'));
  engine.close();
});
