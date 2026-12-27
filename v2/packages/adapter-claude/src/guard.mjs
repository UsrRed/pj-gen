#!/usr/bin/env node
// Per-tool-call guard of a `guarded` session: a Claude Code PreToolUse hook.
// Reads the hook input (JSON on stdin) and the policy from PJGEN_GUARD_POLICY, decides
// with the rule table (guard-rules.mjs), appends every refusal to PJGEN_GUARD_LOG (one
// JSON line, read by the adapter) and prints a `deny` decision — plus `continue: false`
// for a suspicious action, so that the CLI stops (the adapter kills the session anyway).
// Plain JavaScript on purpose: it runs as a separate process for each tool call.
import { appendFileSync, readFileSync } from 'node:fs';
import { classify } from './guard-rules.mjs';

function decide(d, tool, input) {
  const log = process.env.PJGEN_GUARD_LOG;
  const max = Number(process.env.PJGEN_GUARD_MAX_CLUMSY ?? 5);
  if (log && d.class === 'clumsy') {
    let before = 0;
    try { before = readFileSync(log, 'utf8').split('\n').filter((l) => l.includes('"class":"clumsy"')).length; } catch { /* first one */ }
    if (before >= max) d = { class: 'suspect', rule: 'too_many_clumsy', reason: `more than ${max} refused calls in this step (last: ${d.reason})` };
  }
  if (log) {
    try { appendFileSync(log, JSON.stringify({ ...d, tool, input: JSON.stringify(input ?? {}).slice(0, 300) }) + '\n'); } catch { /* the deny still applies */ }
  }
  const out = { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `pj-gen guard: ${d.reason}` } };
  if (d.class === 'suspect') Object.assign(out, { continue: false, stopReason: `pj-gen guard stopped the session: ${d.reason}` });
  process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let hook, policy;
  try { hook = JSON.parse(raw); } catch { decide({ class: 'suspect', rule: 'guard_tamper', reason: 'unreadable hook input' }); }
  try { policy = JSON.parse(process.env.PJGEN_GUARD_POLICY ?? ''); } catch { decide({ class: 'suspect', rule: 'guard_tamper', reason: 'no guard policy in the environment' }, hook.tool_name, hook.tool_input); }
  const d = classify(hook, policy);
  if (d) decide(d, hook.tool_name, hook.tool_input);
  process.exit(0);
});
