import { describe, expect, it } from 'vitest';
import { defaultFakeScript, withInjectedFailure } from '../src/claude/fakeRunner.js';
import type { SessionSpec } from '../src/claude/types.js';

const spec = (cwd: string, tools: SessionSpec['tools'] = 'default'): SessionSpec => ({
  cwd, prompt: 'x', sessionId: 's', resume: false, model: 'm', tools, maxTurns: 1, timeoutMs: 1000,
});

describe('withInjectedFailure', () => {
  it('is a no-op without pattern', () => {
    expect(withInjectedFailure(defaultFakeScript, undefined)).toBe(defaultFakeScript);
  });

  it('fails the first N matching tool sessions, then succeeds', () => {
    const s = withInjectedFailure(defaultFakeScript, 'echec', 2);
    expect(s(spec('/ws/other'), 0).result.outcome).toBe('success');
    expect(s(spec('/ws/conv-echec', 'none'), 1).result.outcome).toBe('success');
    expect(s(spec('/ws/conv-echec'), 2).result.outcome).toBe('failure');
    expect(s(spec('/ws/conv-echec/.wt/T01'), 3).result.outcome).toBe('failure');
    expect(s(spec('/ws/conv-echec'), 4).result.outcome).toBe('success');
  });
});

describe('defaultFakeScript cadrage', () => {
  it('acknowledges the user answer on follow-up turns', () => {
    const schema = { properties: { reply_markdown: {} } };
    const first = defaultFakeScript({ ...spec('/ws/a', 'none'), jsonSchema: schema }, 0);
    const next = defaultFakeScript({ ...spec('/ws/a', 'none'), jsonSchema: schema, resume: true, prompt: 'Moi seul' }, 1);
    expect((first.result.structured as { open_questions: string[] }).open_questions.length).toBeGreaterThan(0);
    expect((next.result.structured as { reply_markdown: string }).reply_markdown).toContain('Moi seul');
  });
});
