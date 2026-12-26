// The real pj-gen bundle must validate; each deliberate mutation must be rejected
// with the expected message (WORKFLOW-FORMAT.md § Validation).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { validateBundle } from '../src/index.ts';

const BUNDLE = fileURLToPath(new URL('../../../../docs/v2/pj-gen.workflow.yaml', import.meta.url));
const BUILDERS = fileURLToPath(new URL('../../../../server/src/prompts/steps.ts', import.meta.url));
const SRC = readFileSync(BUNDLE, 'utf8');

function check(text: string) {
  const b = YAML.parseDocument(text, { uniqueKeys: true }).toJS({ maxAliasCount: 100 });
  return validateBundle(b, { bundlePath: BUNDLE, buildersFile: BUILDERS });
}

test('pj-gen.workflow.yaml is valid', () => {
  const r = check(SRC);
  assert.deepEqual(r.errors, []);
  assert.equal(r.stats.workflows, 6);
  assert.equal(r.stats.handlers, 19);
});

const MUTATIONS: [string, string, string, RegExp][] = [
  ['backward transition', '        on_failure: fail_comment   # ÉCART', '        on_failure: triage   # ÉCART', /forward-only/],
  ['unknown step ref', '$steps.security.output.verdict.reasons', '$steps.securty.output.verdict.reasons', /unknown step 'securty'/],
  ['untrusted → workshop', '            policy: no_tools\n            prompt:\n              builder: pjgen.prompts.issueSecurityPrompt   # ÉCART : catégories', '            policy: workshop\n            prompt:\n              builder: pjgen.prompts.issueSecurityPrompt   # ÉCART : catégories', /untrusted input reaches/],
  ['external effect without key', `        handler: core.github.close
        effects: external
        idempotency: { key: [$params.issue.id] }
        next: $end
      - id: close_unconfirmed`, `        handler: core.github.close
        effects: external
        next: $end
      - id: close_unconfirmed`, /requires an idempotency key/],
  ['loop without max_rounds', '        max_rounds: 50        # borne', '        # removed', /max_rounds/],
  ['unknown model alias', 'prefer: ["@haiku"]', 'prefer: ["@haikou"]', /unknown model alias/],
  ['unknown loop field', 'force_install: $loop.retrying', 'force_install: $loop.rounds', /unknown loop field/],
  ['[d1] bound.on_stop backwards', 'bound: { extend_by: 5, channels: [ui], on_stop: fail_comment }', 'bound: { extend_by: 5, channels: [ui], on_stop: eligibility }', /not a later step/],
  ['[d1] bound + on_exhausted', 'bound: { extend_by: 25, channels: [ui] }', 'bound: { extend_by: 25, channels: [ui] }\n        on_exhausted: $fail', /exclusive/],
  ['[d1] extend_by 0', 'bound: { extend_by: 50, channels: [ui, github_issue] }', 'bound: { extend_by: 0, channels: [ui, github_issue] }', /must be >= 1/],
  ['[d4] security verdict removed: derived data → tool steps', `            clears_taint:
              when: { eq: [$steps.security.output.verdict.decision, safe] }
              verdict: $steps.security.output.verdict.decision
              reasons: $steps.security.output.verdict.reasons
`, '', /derived from untrusted text reaches a tool-ful step/],
  ['[d4] security analysis with tools', '            policy: no_tools\n            prompt:\n              builder: pjgen.prompts.issueSecurityPrompt   # ÉCART : catégories', '            policy: read_only_repo\n            prompt:\n              builder: pjgen.prompts.issueSecurityPrompt   # ÉCART : catégories', /a security analysis must be a tool-less generate step/],
  ['[d4] tainted cadrage keeps memory MCP', '                tainted_policy: no_tools\n', '', /untrusted input reaches/],
  ['[d4] clears_taint on an automatic gate', '          clears_taint: true', '          clears_taint: true\n          auto_when: { eq: [$params.source, issue] }\n          auto_action: approve', /clears_taint requires a human answer/],
  ['[d4] secrets for a step of an issue-derived run', `    permissions: guarded
    sandbox: host_user
    description: "garde`, `    permissions: guarded
    sandbox: host_user
    secrets: { env: [GH_TOKEN] }
    description: "garde`, /secrets are never given/],
  ['[d5] bypass outside a container', `    permissions: guarded
    sandbox: host_user
    description: "garde`, `    permissions: bypass
    sandbox: host_user
    description: "garde`, /bypass is only allowed with sandbox: container/],
];

for (const [name, from, to, expected] of MUTATIONS) {
  test(`mutation rejected: ${name}`, () => {
    assert.ok(SRC.includes(from), `mutation anchor not found: ${name}`);
    const r = check(SRC.replace(from, to));
    assert.equal(r.ok, false, `${name} was accepted`);
    assert.ok(r.errors.some((e) => expected.test(e)), `${name}: got ${r.errors.join(' | ')}`);
  });
}
