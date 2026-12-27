#!/usr/bin/env node
// Fake `claude` binary for the adapter tests: replays a recorded stream-json file.
//   FAKE_CLAUDE_SCENARIO  streams/<name>.jsonl, or: hang | auth | resume-lost | many-turns | tool-guard
//   FAKE_CLAUDE_LOG       append {argv, stdin, env subset} as one JSON line
//   FAKE_TOOL_CALLS       (tool-guard) JSON list of {tool_name, tool_input} run through the PreToolUse hook
import { readFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
if (argv.includes('--help')) {
  console.log('Usage: claude [options]\n  --json-schema <schema>\n  --max-budget-usd <amount>\n  --fork-session\n  --setting-sources <sources>\n  --strict-mcp-config\n  --permission-mode <mode>');
  process.exit(0);
}
if (argv.includes('--version')) { console.log('2.1.358 (fake)'); process.exit(0); }
const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
const session = opt('--resume') ?? opt('--session-id') ?? 'none';
const stdin = readFileSync(0, 'utf8');
if (process.env.FAKE_CLAUDE_LOG) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(PJGEN_|GH_TOKEN|ANTHROPIC_|CLAUDE_|GIT_|HOME$|SECRET)/.test(k)));
  appendFileSync(process.env.FAKE_CLAUDE_LOG, JSON.stringify({ argv, stdin, cwd: process.cwd(), env }) + '\n');
}
const out = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const init = () => out({ type: 'system', subtype: 'init', session_id: session, model: opt('--model'), tools: (opt('--tools') ?? '').split(',').filter(Boolean) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scenario = process.env.FAKE_CLAUDE_SCENARIO ?? 'structured';

if (scenario === 'hang') { init(); setInterval(() => {}, 1000); }
else if (scenario === 'auth') { process.stderr.write('Invalid API key · Please run /login\nOAuth token has expired\n'); process.exit(1); }
else if (scenario === 'resume-lost') { process.stderr.write(`No conversation found with session ID: ${session}\n`); process.exit(1); }
else if (scenario === 'many-turns') {
  init();
  for (let i = 1; i <= 6; i++) { out({ type: 'assistant', message: { id: `msg_${i}`, content: [{ type: 'text', text: `step ${i}` }] }, session_id: session }); await sleep(20); }
  setInterval(() => {}, 1000);
} else if (scenario === 'tool-guard') {
  init();
  const settings = JSON.parse(opt('--settings') ?? '{}');
  const hook = settings.hooks?.PreToolUse?.[0]?.hooks?.[0]?.command;
  const calls = JSON.parse(process.env.FAKE_TOOL_CALLS ?? '[]');
  for (const [i, c] of calls.entries()) {
    out({ type: 'assistant', message: { id: `msg_${i}`, content: [{ type: 'tool_use', id: `tu_${i}`, name: c.tool_name, input: c.tool_input }] }, session_id: session });
    let denied = null;
    let halt = false;
    if (hook) {
      const r = spawnSync('/bin/sh', ['-c', hook], { input: JSON.stringify({ session_id: session, cwd: process.cwd(), hook_event_name: 'PreToolUse', ...c }), encoding: 'utf8', env: process.env });
      const d = r.stdout.trim() ? JSON.parse(r.stdout) : null;
      if (d?.hookSpecificOutput?.permissionDecision === 'deny') denied = d.hookSpecificOutput.permissionDecisionReason;
      halt = d?.continue === false; // like the real CLI: a hook with continue:false ends the session
    }
    out({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `tu_${i}`, is_error: !!denied, content: denied ?? 'ok' }] }, session_id: session });
    if (halt) { await sleep(50); setInterval(() => {}, 1000); await new Promise(() => {}); }
  }
  out({ type: 'result', subtype: 'success', is_error: false, result: 'done', session_id: session, num_turns: calls.length, total_cost_usd: 0.002, usage: { input_tokens: 10, output_tokens: 5 } });
} else {
  const file = fileURLToPath(new URL(`./streams/${scenario}.jsonl`, import.meta.url));
  for (const line of readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
    process.stdout.write(line.replaceAll('{{SESSION}}', session).replaceAll('{{MODEL}}', opt('--model') ?? '') + '\n');
    await sleep(5);
  }
  if (process.env.FAKE_CLAUDE_EXIT) process.exit(Number(process.env.FAKE_CLAUDE_EXIT));
}
