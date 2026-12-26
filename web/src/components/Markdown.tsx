import ReactMarkdown from 'react-markdown';

/**
 * react-markdown without remark-gfm renders GFM tables as one raw paragraph full of « | ».
 * This wrapper cuts the document into table / non-table blocks and renders the tables itself
 * (header row, alignment, inline Markdown in cells), so generated reports stay readable
 * without pulling a new dependency.
 */

const SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
const FENCE = /^\s*(```|~~~)/;

type Block = { kind: 'md'; text: string } | { kind: 'table'; header: string[]; align: Align[]; rows: string[][] };
type Align = 'left' | 'center' | 'right' | undefined;

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

function alignOf(cell: string): Align {
  const c = cell.trim();
  if (c.startsWith(':') && c.endsWith(':')) return 'center';
  if (c.endsWith(':')) return 'right';
  if (c.startsWith(':')) return 'left';
  return undefined;
}

export function splitBlocks(content: string): Block[] {
  const lines = content.split('\n');
  const blocks: Block[] = [];
  let buf: string[] = [];
  let inFence = false;
  const flush = () => {
    if (buf.length) blocks.push({ kind: 'md', text: buf.join('\n') });
    buf = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (FENCE.test(line)) inFence = !inFence;
    const next = lines[i + 1];
    if (!inFence && line.includes('|') && next !== undefined && SEPARATOR.test(next) && next.includes('-')) {
      const header = splitRow(line);
      const align = splitRow(next).map(alignOf);
      const rows: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim() !== '' && lines[j].includes('|')) {
        rows.push(splitRow(lines[j]));
        j++;
      }
      flush();
      blocks.push({ kind: 'table', header, align, rows });
      i = j - 1;
      continue;
    }
    buf.push(line);
  }
  flush();
  return blocks;
}

/** Inline-only rendering for a table cell (no wrapping <p>). */
function Cell({ text }: { text: string }) {
  return <ReactMarkdown components={{ p: ({ children }) => <>{children}</> }}>{text}</ReactMarkdown>;
}

export function Markdown({ children }: { children: string }) {
  const blocks = splitBlocks(children);
  return (
    <>
      {blocks.map((b, i) =>
        b.kind === 'md' ? (
          <ReactMarkdown key={i}>{b.text}</ReactMarkdown>
        ) : (
          <div key={i} className="my-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr>
                  {b.header.map((h, k) => (
                    <th key={k} scope="col" style={{ textAlign: b.align[k] }} className="border-b border-zinc-700 bg-zinc-900 px-2 py-1.5 font-semibold text-zinc-200">
                      <Cell text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, ri) => (
                  <tr key={ri} className="border-b border-zinc-800 align-top">
                    {b.header.map((_, k) => (
                      <td key={k} style={{ textAlign: b.align[k] }} className="px-2 py-1.5 text-zinc-300">
                        <Cell text={r[k] ?? ''} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  );
}
