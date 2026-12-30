import { describe, expect, it } from 'vitest';
import type { StepRow, WorkflowSummary } from '../src/api/atelier.js';
import { buildGraph, executedWorkflows, findStepInYaml, runByNode } from '../src/lib/workflowGraph.js';

const WF: WorkflowSummary = {
  id: 'wf',
  params: [],
  steps: [
    {
      id: 'triage',
      kind: 'loop',
      repeat: '3',
      children: [
        { id: 'check', kind: 'evaluate', branches: [{ to: '$break', when: 'check.verdict.decision = safe' }, { to: 'work' }], onFailure: 'report' },
        { id: 'work', kind: 'agent', onFailure: '$continue' },
      ],
    },
    { id: 'choose', kind: 'command', branches: [{ to: 'ship', when: 'choose.result = ok' }] },
    { id: 'repair', kind: 'agent', onFailure: '$next' },
    { id: 'ship', kind: 'command', next: ['$end'], branches: [{ to: '$end' }] },
    { id: 'report', kind: 'command' },
  ],
};

describe('buildGraph', () => {
  const g = buildGraph(WF);
  const node = (id: string) => g.nodes.find((n) => n.id === id)!;
  const wires = (from: string) => g.edges.filter((e) => e.source === from).map((e) => `${e.failure ? '!' : ''}${e.target}`);

  it('wires every branch, with an implicit next step when no condition matches', () => {
    expect(wires('wf/$start')).toEqual(['wf/triage']);
    expect(wires('wf/choose')).toEqual(['wf/ship', 'wf/repair']);
    expect(node('wf/choose').ports.map((p) => p.label)).toEqual(['result = ok', 'sinon']);
  });

  it('labels the outputs that lead to no step, and lets a loop step leave towards an outer one', () => {
    expect(node('wf/triage/check').ports.map((p) => p.stub)).toEqual(['sortie de boucle', undefined, undefined]);
    expect(wires('wf/triage/check')).toEqual(['wf/triage/work', '!wf/report']);
    expect(wires('wf/triage/work')).toEqual(['wf/triage']);
    expect(node('wf/ship').ports[0].stub).toBe('fin');
    expect(node('wf/repair').ports.map((p) => p.label)).toEqual(['réussite ou échec']); // an ignored failure goes on like a success
  });

  it('keeps steps inside their frame, without overlap, parents first', () => {
    const frame = node('wf/triage');
    for (const c of g.nodes.filter((n) => n.parent === 'wf/triage')) {
      expect(g.nodes.indexOf(c)).toBeGreaterThan(g.nodes.indexOf(frame));
      expect(c.x + c.width).toBeLessThan(frame.width);
      expect(c.y + c.height).toBeLessThan(frame.height);
    }
    const row = g.nodes.filter((n) => !n.parent);
    row.slice(1).forEach((n, i) => expect(n.x).toBeGreaterThanOrEqual(row[i].x + row[i].width));
  });

  it('drops the steps a branch jumps over to a lower lane', () => {
    expect(node('wf/repair').y).toBeGreaterThan(node('wf/ship').y);
  });

  it('every wire ends on an existing node', () => {
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const e of g.edges) expect(ids.has(e.source) && ids.has(e.target)).toBe(true);
  });
});

it('groups the rounds and items of a step; the live one wins over a later finished one', () => {
  const row = (key: string, status: string, started_at: number): StepRow => ({ key, step_id: '', status, attempt: 1, cost_usd: 0, started_at, ended_at: null, failure: null });
  const m = runByNode([row('wf/loop#1/a', 'running', 1), row('wf/loop#2/a', 'succeeded', 2), row('wf/each[T1]/call>sub/b', 'failed', 3)]);
  expect(m.get('wf/loop/a')).toMatchObject({ status: 'running', count: 2 });
  expect(m.get('wf/loop')).toMatchObject({ status: 'running' });
  expect(runByNode([], ['wf/loop#1/ask']).get('wf/loop/ask')).toMatchObject({ status: 'parked' });
  expect(m.get('wf/each/call>sub/b')).toMatchObject({ status: 'failed', count: 1 });
});

it('finds a step in its own workflow, or where its YAML anchor is written', () => {
  const y = 'workflows:\n\n  one:\n    steps:\n      - &shared\n        id: shared\n      - id: ship\n  two:\n    steps:\n      - *shared\n      - id: ship\n';
  expect(findStepInYaml(y, 'two', 'ship')).toBe(y.lastIndexOf('      - id: ship'));
  expect(findStepInYaml(y, 'one', 'ship')).toBe(y.indexOf('      - id: ship'));
  expect(findStepInYaml(y, 'two', 'shared')).toBe(y.indexOf('        id: shared'));
  expect(findStepInYaml(y, 'two', 'nope')).toBe(-1);
});

it('nested jumps get one lane each, so no wire runs behind a skipped step', () => {
  const g = buildGraph({ id: 'w', params: [], steps: [
    { id: 'a', kind: 'evaluate', branches: [{ to: 'd', when: 'x = 1' }, { to: 'b', when: 'x = 2' }, { to: 'c' }] },
    { id: 'b', kind: 'command' }, { id: 'c', kind: 'gate' }, { id: 'd', kind: 'command' },
  ] });
  const y = (id: string) => g.nodes.find((n) => n.id === `w/${id}`)!.y;
  expect(y('d')).toBe(y('a'));
  expect(y('c')).toBeGreaterThan(y('d'));
  expect(y('b')).toBeGreaterThan(y('c'));
});

it('a step reached only by a failure leaves the main row', () => {
  const g = buildGraph({ id: 'w', params: [], steps: [
    { id: 'build', kind: 'call', onFailure: 'rescue' }, { id: 'ship', kind: 'command', branches: [{ to: '$end' }] }, { id: 'rescue', kind: 'command' },
  ] });
  const n = (id: string) => g.nodes.find((x) => x.id === `w/${id}`)!;
  expect(n('rescue').y).toBeGreaterThan(n('ship').y);
  expect(n('build').ports.map((p) => p.label)).toEqual(['si réussite', 'si échec']);
});

it('one wire when success and failure lead to the same step', () => {
  const g = buildGraph({ id: 'w', params: [], steps: [{ id: 'a', kind: 'call', branches: [{ to: 'b' }], onFailure: 'b' }, { id: 'b', kind: 'command' }] });
  expect(g.edges.filter((e) => e.source === 'w/a')).toHaveLength(1);
  expect(g.nodes.find((n) => n.id === 'w/a')!.ports.map((p) => p.label)).toEqual(['réussite ou échec']);
});

it('only build_micro and what it calls really run on the engine', () => {
  const wf = (id: string, calls: string[]): WorkflowSummary => ({ id, params: [], steps: [{ id: 'l', kind: 'loop', children: calls.map((c) => ({ id: c, kind: 'call', workflow: c })) }] });
  expect([...executedWorkflows([wf('issue', ['build_micro']), wf('build_micro', ['request_ux']), wf('request_ux', [])], ['micro'])]).toEqual(['build_micro', 'request_ux']);
});
