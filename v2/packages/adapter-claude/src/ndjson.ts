// stream-json decoding of `claude -p --output-format stream-json --verbose`.
// Taken from claude-core (ndjson.ts, same contract as pj-gen server/src/claude/ndjson.ts).

export interface ClaudeEvent {
  type?: string;
  subtype?: string;
  session_id?: string;
  model?: string;
  tools?: string[];
  message?: { id?: string; content?: unknown; usage?: unknown } | unknown;
  result?: unknown;
  structured_output?: unknown;
  is_error?: boolean;
  usage?: unknown;
  num_turns?: number;
  total_cost_usd?: number;
  parent_tool_use_id?: string | null;
  rate_limit_info?: { status?: string; resetsAt?: number; rateLimitType?: string };
}

/** Accumulates chunks and yields complete lines. */
export class NdjsonSplitter {
  private buf = '';
  push(chunk: string): string[] {
    this.buf += chunk;
    const lines = this.buf.split('\n');
    this.buf = lines.pop() ?? '';
    return lines.filter((l) => l.length > 0);
  }
  flush(): string[] {
    const rest = this.buf.trim();
    this.buf = '';
    return rest ? [rest] : [];
  }
}

export function decodeEvent(line: string): ClaudeEvent | null {
  try {
    const obj = JSON.parse(line);
    return typeof obj === 'object' && obj !== null ? (obj as ClaudeEvent) : null;
  } catch {
    return null;
  }
}

export interface Block { type?: string; text?: string; id?: string; name?: string; input?: unknown; tool_use_id?: string; content?: unknown; is_error?: boolean }
export function blocksOf(evt: ClaudeEvent): Block[] {
  const content = (evt.message as { content?: unknown } | undefined)?.content;
  return Array.isArray(content) ? (content.filter((b) => typeof b === 'object' && b !== null) as Block[]) : [];
}

export function textOf(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) return content.map((c: any) => (typeof c === 'string' ? c : c?.text ?? '')).join('');
  return '';
}

/** Structured output of a `result` event: `structured_output` (json-schema) or a JSON `result`. */
export function structuredOf(evt: ClaudeEvent): unknown {
  if (evt.structured_output !== undefined) return evt.structured_output;
  const r = evt.result;
  if (typeof r === 'string') {
    const t = r.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
    try { return JSON.parse(t); } catch { return undefined; }
  }
  return r && typeof r === 'object' ? r : undefined;
}
