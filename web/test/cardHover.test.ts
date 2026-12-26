// Design tokens (web/src/ui/tokens.css). File name kept from the former card hover test.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const here = dirname(__filename);
const tokens = readFileSync(resolve(here, '../src/ui/tokens.css'), 'utf-8');
const index = readFileSync(resolve(here, '../src/index.css'), 'utf-8');

describe('design tokens', () => {
  it('index.css imports the token sheet', () => {
    expect(index).toContain("@import './ui/tokens.css'");
  });

  for (const tone of ['success', 'warning', 'danger', 'info', 'neutral', 'accent']) {
    it(`${tone} tone has text, fill, border and solid variants`, () => {
      for (const v of ['fg', 'bg', 'border', 'solid']) expect(tokens).toMatch(new RegExp(`--color-${tone}-${v}:\\s*#`));
    });
  }

  it('defines the four type levels, the surfaces and the focus colour', () => {
    for (const t of ['display', 'title', 'body', 'caption']) expect(tokens).toContain(`--text-${t}:`);
    for (const s of ['page', 'surface-1', 'surface-2', 'surface-3', 'fg', 'fg-soft', 'fg-muted', 'focus']) expect(tokens).toContain(`--color-${s}:`);
  });
});
