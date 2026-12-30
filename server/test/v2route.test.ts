// build_micro: common part, then the sub-workflow matching the kind of request, then common check.
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildArgs } from '../src/claude/sessionArgs.js';
import type { Capabilities } from '../src/claude/capabilities.js';
import type { SessionSpec } from '../src/claude/types.js';
import type { Container } from '../src/container.js';
import { uxScenariosPrompt } from '../src/prompts/steps.js';
import { browserMcp, findBrowser } from '../src/v2/browserMcp.js';
import { BUNDLE_PATH } from '../src/v2/workflows.js';
import { fastScript, seedQueuedProject, testContainer, waitFor } from './helpers.js';

let cRef: Container | null = null;
afterEach(() => {
  cRef?.close();
  cRef = null;
});

const isClassify = (spec: SessionSpec) => 'kind' in ((spec.jsonSchema as { properties?: object } | undefined)?.properties ?? {});
const BUILTIN = fs.readFileSync(BUNDLE_PATH, 'utf8');

/** Sends one request whose classification is `kind`; returns the sessions and the engine's step keys. */
async function route(kind: string | null, title: string, source?: string) {
  const calls: SessionSpec[] = [];
  const { c } = await testContainer({
    config: { engineV2: ['micro'] },
    script: fastScript((spec) => {
      calls.push(spec);
      if (!isClassify(spec)) return undefined;
      return kind ? { result: { outcome: 'success', structured: { kind, reason: 'test' } } } : { result: { outcome: 'success', structured: { nope: 1 } } };
    }),
  });
  cRef = c;
  if (source) expect(c.v2!.workflows.activate(source).errors).toEqual([]);
  const id = await seedQueuedProject(c, title);
  c.scheduler.start();
  await waitFor(() => c.repos.projects.byId(id)!.status === 'awaiting_deploy_approval', 20_000, 'build initial');
  calls.length = 0;
  await c.micro.create(id, 'Demande brute <<texte-issue>>.', 'issue', 7);
  await waitFor(() => c.repos.micro.list(id)[0].status !== 'task_created' && c.repos.projects.byId(id)!.status !== 'building' && c.repos.projects.byId(id)!.status !== 'queued', 20_000, 'demande soldée');
  const run = c.v2!.listRuns()[0];
  const steps = c.v2!.runDetail(id, run.id)!.steps;
  const keys = steps.filter((s) => s.status === 'succeeded').map((s) => s.key.split('/').pop()!);
  return { c, id, calls, run, keys, steps, request: c.repos.micro.list(id)[0] };
}

describe('request routing', () => {
  it.each([
    ['bug', 'harden_fix', 'Vérifie et consolide ce correctif'],
    ['performance', 'improve_performance', 'Mesure à nouveau'],
  ])('%s → %s, then the common check', async (kind, step, prompt) => {
    const r = await route(kind, `Route ${kind}`);
    expect(r.run.status).toBe('succeeded');
    expect(r.request.status).toBe('done');
    expect(r.keys).toContain(step);
    expect(r.keys.indexOf('classify')).toBeLessThan(r.keys.indexOf('request_audit'));
    const session = r.calls.find((s) => s.prompt.includes(prompt))!;
    expect(session.tools).toBe('default');
    expect(session.prompt).not.toMatch(/\{(title|description|test_cmd)\}|\[object/);
    // the raw issue text only reaches sessions without write tools
    for (const s of r.calls.filter((x) => x.tools === 'default')) expect(s.prompt).not.toContain('<<texte-issue>>');
    const classify = r.calls.find(isClassify)!;
    expect(classify).toMatchObject({ tools: 'none', model: 'haiku' });
    expect(classify.prompt).toContain('<<texte-issue>>');
  });

  it('ux → UX sub-workflow, which stops by itself when the app is not a web page', async () => {
    const r = await route('ux', 'Route ux');
    expect(r.request.status).toBe('done');
    expect(r.steps.some((s) => s.key.includes('/improve_ux>request_ux/ux_probe'))).toBe(true);
    expect(r.keys).toContain('request_audit');
  });

  it.each([['other'], [null]])('%s → straight to the common check', async (kind) => {
    const r = await route(kind, `Route ${kind}`);
    expect(r.request.status).toBe('done');
    expect(r.keys).toContain('request_audit');
    expect(r.steps.some((s) => s.key.includes('>request_'))).toBe(false);
  });

  it('a new category is only a change of the workflow file', async () => {
    const source = BUILTIN.replace('enum: [ux, bug, performance, other]', 'enum: [ux, bug, performance, a11y, other]')
      .replace(
        '              - { when: { eq: [$steps.classify.output.route.kind, bug] }, to: harden_fix }\n',
        (l) => `${l}              - { when: { eq: [$steps.classify.output.route.kind, a11y] }, to: improve_a11y }\n`,
      )
      .replace(
        '          - id: harden_fix\n',
        (l) => `          - id: improve_a11y\n            kind: call\n            workflow: request_a11y\n            inputs: { title: $item.task.title }\n            on_failure: request_rounds\n            next: request_rounds\n${l}`,
      )
      .replace(
        '  request_bug:\n',
        (l) =>
          `  request_a11y:\n    params: { title: { type: string, required: true } }\n    steps:\n      - id: a11y_pass\n        kind: agent\n        model: "@opus"\n        policy: workshop\n        prompt: { template: "Audit clavier et contraste : {title}", vars: { title: $params.title } }\n        effects: workspace\n${l}`,
      );
    const r = await route('a11y', 'Route a11y', source);
    expect(r.request.status).toBe('done');
    expect(r.keys).toEqual(expect.arrayContaining(['improve_a11y', 'request_audit']));
    const session = r.calls.find((s) => s.prompt.startsWith('Audit clavier et contraste'))!;
    expect(session.model).toBe('opus');
  });
});

describe('browser of the UX tester', () => {
  it('picks the newest Chromium of the cache, or none', () => {
    const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'pjgen-browsers-'));
    expect(findBrowser(cache)).toBeNull();
    for (const v of ['chromium-999', 'chromium-1200', 'chromium_headless_shell-1300']) {
      fs.mkdirSync(path.join(cache, v, 'chrome-linux64'), { recursive: true });
      fs.writeFileSync(path.join(cache, v, 'chrome-linux64', 'chrome'), '');
    }
    expect(findBrowser(cache)).toBe(path.join(cache, 'chromium-1200', 'chrome-linux64', 'chrome'));
    fs.rmSync(cache, { recursive: true });
  });

  it('gives the session that browser and nothing else', () => {
    const mcp = browserMcp('/b/chrome', '/ws/captures/mobile');
    expect(mcp.args).toEqual(expect.arrayContaining(['--output-dir', '/ws/captures/mobile', '--config']));
    const spec = { cwd: '/', prompt: '', sessionId: 's', resume: false, model: 'sonnet', tools: 'none', maxTurns: 1, timeoutMs: 1, mcpConfig: [mcp], allowMcp: true } as SessionSpec;
    const { argv, mcpConfigPath } = buildArgs(spec, { hasStrictMcpConfig: true } as Capabilities);
    fs.unlinkSync(mcpConfigPath!);
    expect(argv[argv.indexOf('--tools') + 1]).toBe('');
    expect(argv[argv.indexOf('--allowedTools') + 1]).toBe('mcp__navigateur');
    expect(argv).toContain('--strict-mcp-config');
    expect(argv).not.toContain('--dangerously-skip-permissions');
  });

  it('scenarios of a request stay on that request', () => {
    expect(uxScenariosPrompt('SPEC', { title: 'Bouton Garant', description: 'introuvable' })).toMatch(/UNE demande[\s\S]*Bouton Garant/);
    expect(uxScenariosPrompt('SPEC')).toContain('parcours principal de bout en bout');
  });
});
