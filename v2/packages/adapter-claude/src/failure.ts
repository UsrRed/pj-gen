// Failure classification of a `claude -p` run, mapped to the engine's FailureKind.
// Patterns and reset-time parsing taken from pj-gen server/src/claude/failure.ts
// (the claude-core classifier), which has been checked against real CLI output.
import type { Failure } from '@pjgen/engine';

export const RESET_CLAMP_MIN_MS = 15 * 60 * 1000;
export const RESET_CLAMP_MAX_MS = 6 * 60 * 60 * 1000;
export const RESET_FALLBACK_MS = 30 * 60 * 1000;
const EVENT_RESET_MAX_MS = 8 * 24 * 60 * 60 * 1000; // rate_limit_event epochs trusted up to 8 days (weekly window)

interface LimitPattern { re: RegExp; epoch?: number; clock?: number; requiresError?: boolean }
const LIMIT_PATTERNS: LimitPattern[] = [
  { re: /usage limit reached\|(\d{10,13})/i, epoch: 1 },
  { re: /(?:5-?\s?hour|five-?\s?hour|weekly|session|opus|sonnet)\s+limit reached[^\n]*?resets?\s+(?:at\s+)?([0-9]{1,2}(?::[0-9]{2})?\s*(?:am|pm)?)/i, clock: 1 },
  { re: /(?:5-?\s?hour|five-?\s?hour|weekly|session)\s+limit reached/i },
  { re: /limit (?:will\s+)?resets?\s+(?:at\s+)?([0-9]{1,2}(?::[0-9]{2})?\s*(?:am|pm)?)/i, clock: 1 },
  { re: /you(?:'ve| have) (?:hit|reached) (?:your|the) .{0,40}limit/i },
  { re: /claude (?:ai\s+)?usage limit reached/i },
  { re: /usage limit/i, requiresError: true },
];
const AUTH_PATTERNS = [/not logged in/i, /please run [`']?\/?login/i, /invalid api key/i, /authentication[_ ]error/i, /oauth token (?:has )?(?:expired|revoked)/i, /credential.*(?:expired|invalid|missing)/i];
const RESUME_LOST_PATTERNS = [/no conversation found/i, /session (?:id )?.{0,40}not found/i, /could not resume/i];
const OVERLOADED_PATTERNS = [/overloaded[_ ]error/i, /\b529\b/, /\b503\b/, /internal server error/i, /api error.*retry/i, /connection (?:refused|reset|error)/i, /fetch failed/i, /etimedout|econnreset|enotfound/i];
const OUTPUT_LIMIT_PATTERNS = [/output token maximum/i, /max_tokens/i, /response exceeded/i];

export function parseClockToEpoch(clock: string, now: number): number | null {
  const m = clock.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let hours = parseInt(m[1], 10);
  const minutes = m[2] ? parseInt(m[2], 10) : 0;
  const ampm = m[3]?.toLowerCase();
  if (Number.isNaN(hours) || hours > 23 || minutes > 59) return null;
  if (ampm === 'pm' && hours < 12) hours += 12;
  if (ampm === 'am' && hours === 12) hours = 0;
  const d = new Date(now);
  d.setHours(hours, minutes, 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

export function clampResetAt(resetAt: number | null, now: number): number {
  if (resetAt === null || Number.isNaN(resetAt)) return now + RESET_FALLBACK_MS;
  return Math.min(Math.max(resetAt, now + RESET_CLAMP_MIN_MS), now + RESET_CLAMP_MAX_MS);
}

export function detectUsageLimit(text: string, isError: boolean, now: number): { resetAt: number; pattern: string } | null {
  for (const p of LIMIT_PATTERNS) {
    if (p.requiresError && !isError) continue;
    const m = text.match(p.re);
    if (!m) continue;
    let resetAt: number | null = null;
    if (p.epoch !== undefined && m[p.epoch]) {
      const raw = parseInt(m[p.epoch], 10);
      resetAt = m[p.epoch].length >= 13 ? raw : raw * 1000;
    } else if (p.clock !== undefined && m[p.clock]) resetAt = parseClockToEpoch(m[p.clock], now);
    return { resetAt: clampResetAt(resetAt, now), pattern: m[0].slice(0, 120) };
  }
  return null;
}

export interface ClassifyInput {
  resultText: string;
  resultIsError: boolean;
  resultSubtype?: string;
  hasResultEvent: boolean;
  stderr: string;
  lastAssistantText: string;
  exitCode: number | null;
  killedReason?: 'timeout' | 'aborted' | 'max_turns' | null;
  spawnError?: string | null;
  rateLimit?: { status?: string; resetsAt?: number; rateLimitType?: string } | null;
}

export function classifyFailure(i: ClassifyInput, now = Date.now()): Failure {
  if (i.spawnError) return { kind: 'provider_not_found', message: `cannot start claude: ${i.spawnError}`, retryable: false };
  if (i.killedReason === 'aborted') return { kind: 'aborted', message: 'session aborted', retryable: false };
  if (i.killedReason === 'timeout') return { kind: 'timeout', message: 'session duration cap reached', retryable: true };
  if (i.killedReason === 'max_turns' || i.resultSubtype === 'error_max_turns') return { kind: 'budget_exceeded', message: 'max turns reached', retryable: false };
  if (i.resultSubtype === 'error_max_budget_usd') return { kind: 'budget_exceeded', message: 'max budget (USD) reached', retryable: false };

  const hay = [i.resultText, i.stderr, i.lastAssistantText].filter(Boolean).join('\n');
  const isError = i.resultIsError || !i.hasResultEvent || (i.exitCode !== null && i.exitCode !== 0);
  const rl = i.rateLimit;
  if (isError && rl?.status && !/allowed/.test(rl.status)) {
    const resetAt = typeof rl.resetsAt === 'number' ? Math.min(Math.max(rl.resetsAt * 1000, now + 60_000), now + EVENT_RESET_MAX_MS) : now + RESET_FALLBACK_MS;
    return { kind: 'rate_limit', message: `usage limit (${rl.rateLimitType ?? '?'} / ${rl.status})`, resetAt, retryable: true, detail: `rate_limit_event:${rl.rateLimitType ?? '?'}` };
  }
  const limit = detectUsageLimit(hay, isError, now);
  if (limit) return { kind: 'rate_limit', message: `usage limit reached (« ${limit.pattern} »)`, resetAt: limit.resetAt, retryable: true };
  for (const re of AUTH_PATTERNS) if (re.test(hay)) return { kind: 'auth_required', message: 'Claude CLI not logged in or token expired (log in again, the engine does not retry)', retryable: false, detail: hay.slice(0, 200) };
  for (const re of RESUME_LOST_PATTERNS) if (re.test(hay)) return { kind: 'session_not_found', message: 'session not found for --resume', retryable: false };
  for (const re of OVERLOADED_PATTERNS) if (re.test(hay)) return { kind: 'overloaded', message: `transient API error: ${hay.slice(0, 200)}`, retryable: true };
  for (const re of OUTPUT_LIMIT_PATTERNS) if (re.test(hay)) return { kind: 'output_limit', message: 'output limit reached', retryable: true };
  if (!i.hasResultEvent && i.exitCode !== 0) return { kind: 'app_error', message: `claude exited (code ${i.exitCode}) without a result: ${hay.slice(0, 300)}`, retryable: true };
  return { kind: 'app_error', message: hay.slice(0, 400) || `unknown failure (code ${i.exitCode})`, retryable: true };
}
