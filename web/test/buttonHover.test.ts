// Design-system guard (file name kept from the former button hover test): no raw palette colour,
// no default type size, no legacy component class anywhere in web/src — tokens only.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(__filename), '../src');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
  });
}

const PALETTE = 'slate|gray|zinc|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white';
const RAW_COLOR = new RegExp(`\\b(?:bg|text|border|ring|outline|decoration|placeholder|from|to|via|fill|stroke|shadow|accent|divide)-(?:${PALETTE})(?:-\\d{2,3})?\\b`);
const RAW_SIZE = /\btext-(?:xs|sm|base|lg|xl|[2-9]xl|\[\d+px\])\b/;
const LEGACY = /(?:className=["'`{][^"'`]*|@apply[^;]*)\b(?:btn-primary|btn-ghost|btn-danger|btn-link-danger|card-hover)\b/;
const EMOJI_ICON = /[✓✗●○↻✕⏸▶⏳📄📁🏠🐙🛠📊⚡📋🔁🤖🔒⬆⬇🌐🔗☰▾▸⤺↗]/u;

describe('design-system guard', () => {
  const all = files(root).filter((f) => !f.endsWith('tokens.css'));
  it('scans the sources', () => expect(all.length).toBeGreaterThan(20));
  for (const f of all) {
    const rel = f.slice(root.length + 1);
    const text = readFileSync(f, 'utf-8');
    it(`${rel}: tokens only (no raw colour / size / legacy class)`, () => {
      expect(text.match(RAW_COLOR)?.[0] ?? null).toBeNull();
      expect(text.match(RAW_SIZE)?.[0] ?? null).toBeNull();
      expect(text.match(LEGACY)?.[0] ?? null).toBeNull();
    });
  }
  it('no Unicode / emoji icons in the UI code (log parsing in LogViewer and ChatPanel excepted)', () => {
    for (const f of all) {
      if (/LogViewer\.tsx$|ChatPanel\.tsx$/.test(f)) continue;
      const lines = readFileSync(f, 'utf-8').split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*'));
      const hit = lines.find((l) => EMOJI_ICON.test(l));
      expect(hit ? `${f.slice(root.length + 1)}: ${hit.trim()}` : null).toBeNull();
    }
  });
});
