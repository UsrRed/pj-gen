// UX loop handlers of build_full (pjgen.ux.*): launch the app like the Aperçu tab, decide whether
// it serves a web page, and the ratchet (a worse round's fixes are reverted, history untouched).
import { afterEach, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { Container } from '../src/container.js';
import { testContainer } from './helpers.js';

let cRef: Container | null = null;
afterEach(async () => {
  if (cRef) for (const { projectId } of cRef.appRunner.runningApps()) await cRef.appRunner.stop(projectId);
  cRef?.close();
  cRef = null;
});

async function project(c: Container, title: string, runCmd: string, status: 'building' | 'canceled' = 'building') {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const ws = await c.ws.create(slug, title);
  const id = `${slug}-id`;
  c.repos.projects.insert({ id, slug, title, model: null, workspacePath: ws, initialPrompt: 'x' });
  c.repos.projects.patch(id, { stack: JSON.stringify({ language: 'js', framework: 'node', package_manager: 'npm', install_cmd: '', build_cmd: '', test_cmd: '', run_cmd: runCmd }) });
  c.repos.projects.casStatus(id, ['draft'], 'queued');
  if (status === 'building') c.repos.projects.casStatus(id, ['queued'], 'building');
  else c.repos.projects.casStatus(id, ['queued'], 'canceled');
  return { id, ws };
}

const server = (port: number, type: string, body: string) =>
  `node -e "require('http').createServer((q,r)=>{r.setHeader('content-type','${type}');r.end('${body}')}).listen(${port},()=>console.log('ready on http://localhost:${port}'))"`;

function handlers(c: Container, id: string, ws: string) {
  return (c.v2 as unknown as { handlers(p: string, w: string): Record<string, (ctx: unknown) => Promise<any>> }).handlers(id, ws);
}
const ctx = (inputs: Record<string, unknown>, run: Record<string, unknown> = {}) => ({ runId: 'abcdef1234', stepKey: 'build_full/ux_probe', inputs, run: (f: string) => run[f] });

describe('UX loop handlers (v2 bridge)', () => {
  it('an app serving HTML during the build: probe says web, gives the grid and HEAD, then stops it', async () => {
    const { c } = await testContainer({ config: { engineV2: ['micro'], fakeCli: false } });
    cRef = c;
    const { id, ws } = await project(c, 'Web App', server(5191, 'text/html; charset=utf-8', '<h1>ok</h1>'));
    const r = await handlers(c, id, ws)['pjgen.ux.appStart'](ctx({ probe: true }));
    expect(r.output).toMatchObject({ web: true, url: 'http://localhost:5191', memory_key: 'ux-abcdef12' });
    expect(r.run.ux_grid.criteria.length).toBe(32);
    expect(r.run.ux_grid.text).toContain('Grille UX');
    expect(r.run.ux_grid.text).not.toContain('(S2, S4)');
    expect(r.run.ux_best_head).toMatch(/^[0-9a-f]{40}$/);
    expect(c.appRunner.state(id).running).toBe(false);
    expect(fs.readFileSync(path.join(ws, '.git', 'info', 'exclude'), 'utf8')).toContain('.pjgen/');
    // a round keeps it running for the browser, settle stops it
    const s = await handlers(c, id, ws)['pjgen.ux.appStart'](ctx({ probe: false }));
    expect(s.output.web).toBe(true);
    expect(c.appRunner.state(id).running).toBe(true);
    await handlers(c, id, ws)['pjgen.ux.settle'](ctx({ round: 1, verdict: { pass: false, score_100: 71.5, ratchet: 'first', findings: [{ severity: 'major', message: 'bouton peu visible' }] } }));
    expect(c.appRunner.state(id).running).toBe(false);
    const report = fs.readFileSync(path.join(ws, 'docs', 'UX_REPORT.md'), 'utf8');
    expect(report).toContain('71.5/100');
    expect(report).toContain('bouton peu visible');
  });

  it('a JSON API or a CLI is not a web page: no UX loop', async () => {
    const { c } = await testContainer({ config: { engineV2: ['micro'], fakeCli: false } });
    cRef = c;
    const api = await project(c, 'Json Api', server(5192, 'application/json', '{}'));
    const r1 = await handlers(c, api.id, api.ws)['pjgen.ux.appStart'](ctx({ probe: true }));
    expect(r1.output).toMatchObject({ web: false });
    expect(r1.output.reason).toMatch(/pas une page web/);
    expect(c.appRunner.state(api.id).running).toBe(false);
    const cli = await project(c, 'Cli Tool', 'echo "usage: outil <fichier>"');
    const r2 = await handlers(c, cli.id, cli.ws)['pjgen.ux.appStart'](ctx({ probe: true }));
    expect(r2.output).toMatchObject({ web: false });
    expect(r2.output.reason).toMatch(/aucune URL/);
    const none = await project(c, 'No Run', '');
    expect((await handlers(c, none.id, none.ws)['pjgen.ux.appStart'](ctx({ probe: true }))).output.reason).toMatch(/run_cmd/);
  });

  it('ratchet: a rejected round reverts the fixes since the best round with new commits', async () => {
    const { c } = await testContainer({ config: { engineV2: ['micro'], fakeCli: false } });
    cRef = c;
    const { id, ws } = await project(c, 'Ratchet', 'true');
    const git = (...a: string[]) => execFileSync('git', ['-C', ws, ...a], { encoding: 'utf8' }).trim();
    fs.writeFileSync(path.join(ws, 'style.css'), 'a{color:red}\n');
    git('add', '-A');
    git('commit', '-qm', 'style: base');
    const best = git('rev-parse', 'HEAD');
    fs.writeFileSync(path.join(ws, 'style.css'), 'a{color:pink}\n');
    git('commit', '-qam', 'style(ux): worse');
    const before = Number(git('rev-list', '--count', 'HEAD'));
    const r = await handlers(c, id, ws)['pjgen.ux.settle'](ctx({ round: 2, verdict: { pass: false, score_100: 60, ratchet: 'rejected', findings: [] } }, { ux_best_head: best }));
    expect(fs.readFileSync(path.join(ws, 'style.css'), 'utf8')).toBe('a{color:red}\n');
    expect(Number(git('rev-list', '--count', 'HEAD'))).toBe(before + 2); // revert + report, nothing rewritten
    expect(git('log', '-3', '--format=%s')).toContain('revert: ux round 2 rejected by the ratchet');
    expect(r.run.ux_best_head).toBe(git('rev-parse', 'HEAD'));
  });
});
