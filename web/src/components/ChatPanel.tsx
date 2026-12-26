import { useState } from 'react';
import type { ChatMessageDto } from '@pjgen/shared';
import { Markdown } from './Markdown.js';
import { api } from '../api/client.js';
import { SIZE_LABELS, T } from '../i18n/fr.js';
import { fmtTime } from '../lib/format.js';
import { Alert, Badge, Button, Card, cx, Icon, Textarea } from '../ui/index.js';

interface Props {
  projectId: string;
  messages: ChatMessageDto[];
  kind: 'cadrage' | 'deploy';
  disabled?: boolean;
  disabledHint?: string;
  /** Extra actions next to « Envoyer »; a function receives whether a reply is typed but not sent,
   *  and a way to send it (resolves to true once the server accepted it). */
  headerActions?: React.ReactNode | ((hasDraft: boolean, sendDraft: () => Promise<boolean>) => React.ReactNode);
  /** A typed reply does NOT make « Envoyer » primary (another action sends it and moves on). */
  draftSecondary?: boolean;
  emptyHint?: string;
  /** When another action (e.g. "Générer la spécification") is the one that moves the project forward. */
  sendSecondary?: boolean;
  /** Shown under the field while a reply is typed but not sent (e.g. « Générer » would not send it). */
  draftHint?: string;
  /** Called once a reply has been accepted by the server (whatever button or key sent it). */
  onSent?: () => void;
  /** Placeholder of the reply field (e.g. announces that sending also writes the SPEC). */
  placeholder?: string;
  /** One-line notice at the top of the sticky reply bar (e.g. « Spécification rédigée » + a jump to it). */
  notice?: React.ReactNode;
}

/** Server notices start with a status glyph (« ⏳ Génération… »): the icon replaces it. */
const LEADING_GLYPH = /^[\p{Extended_Pictographic}\u2190-\u27BF\uFE0F\s]+/u;

/**
 * The conversation flows with the page (no inner scrolling box) and opens on the last exchange —
 * the assistant's current questions are visible on arrival without any automatic scroll; the
 * history is one click away. Only the reply field sticks to the bottom of the screen.
 */
export function ChatPanel({ projectId, messages, kind, disabled, disabledHint, headerActions, emptyHint, sendSecondary, draftSecondary, draftHint, onSent, placeholder, notice }: Props) {
  const [input, setInput] = useState('');
  // A typed reply makes « Envoyer » the move to make, whatever else the parent would promote.
  const hasDraft = input.trim().length > 0 && !disabled;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const all = messages.filter((m) => m.sessionKind === kind);
  // A "⏳ … en cours" notice is superseded by whatever came after it: only the result stays in the thread.
  const list = all.filter((m, i) => !(m.role === 'system' && m.content.startsWith('⏳') && i < all.length - 1));
  const lastAssistant = [...list].reverse().find((m) => m.role === 'assistant');
  const waitingReply = list.length > 0 && list[list.length - 1].role === 'user';
  const assistants = list.filter((m) => m.role === 'assistant');
  const prevAssistant = assistants[assistants.length - 2];
  // The assistant asked exactly the same thing again: say so instead of looking like nothing happened.
  const repeated =
    !waitingReply && prevAssistant !== undefined && lastAssistant !== undefined && prevAssistant.content.trim() === lastAssistant.content.trim();
  // Questions the user already answered since the previous assistant turn are marked as such.
  const answeredText = list
    .filter((m) => m.role === 'user' && (!prevAssistant || m.createdAt > prevAssistant.createdAt))
    .map((m) => m.content.toLowerCase())
    .join('\n');
  const isAnswered = (q: string) => repeated || answeredText.includes(q.toLowerCase().slice(0, 40));

  // Last exchange: the message before the last assistant turn (usually the user's answer), then everything after.
  const lastAssistantIdx = lastAssistant ? list.indexOf(lastAssistant) : -1;
  const start = lastAssistantIdx > 0 ? lastAssistantIdx - 1 : 0;
  const hiddenCount = showHistory ? 0 : start;
  const shown = list.slice(hiddenCount);

  const send = async (text?: string): Promise<boolean> => {
    const content = (text ?? input).trim();
    if (!content || sending || disabled) return false;
    setSending(true);
    setError(null);
    try {
      await api.chat(projectId, content);
      setInput('');
      onSent?.();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setSending(false);
    }
  };

  const size = lastAssistant?.structured?.suggested_size;
  const questions = lastAssistant?.structured?.open_questions ?? [];

  return (
    <Card padding="none" as="section" aria-label={kind === 'cadrage' ? T.chatTitleCadrage : T.chatTitleDeploy}>
      <div className="space-y-3 p-4">
        {list.length === 0 && <div className="py-6 text-center text-fg-muted">{emptyHint ?? T.emptyChat}</div>}
        {hiddenCount > 0 && (
          <Button variant="ghost" size="sm" icon="chevron-up" onClick={() => setShowHistory(true)}>
            {T.chatShowHistory(hiddenCount)}
          </Button>
        )}
        <ol className="space-y-3" aria-live="polite" aria-relevant="additions">
          {shown.map((m) => (
            <li key={m.id} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              {m.role === 'system' ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-md bg-surface-2 px-3 py-2 text-center text-caption text-fg-muted">
                  <Icon name="clock" />
                  {m.content.replace(LEADING_GLYPH, '')}
                </div>
              ) : (
                <div
                  className={cx(
                    'max-w-[92%] rounded-lg px-4 py-3 sm:max-w-[85%]',
                    // Tinted, not saturated: the user's own words must not outweigh the assistant's questions.
                    m.role === 'user' ? 'bg-accent-bg text-fg' : 'bg-surface-2',
                  )}
                >
                  <span className="sr-only">{m.role === 'user' ? T.chatYou : T.chatAssistant} : </span>
                  <div className="prose-chat">
                    <Markdown>{m.content}</Markdown>
                  </div>
                  <div className="mt-1 text-right text-caption text-fg-muted">{fmtTime(m.createdAt)}</div>
                </div>
              )}
            </li>
          ))}
        </ol>
        {waitingReply && (
          <div className="flex items-center gap-2 text-fg-muted" role="status">
            <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-accent-solid" />
            {T.loading}
          </div>
        )}

        {size && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1" title={lastAssistant?.structured?.size_rationale ?? undefined}>
            <span className="text-fg-muted">{T.sizeProposed} :</span>
            <Badge tone="neutral">{SIZE_LABELS[size]}</Badge>
            {lastAssistant?.structured?.size_rationale && (
              <span className="min-w-0 truncate text-caption text-fg-muted">{lastAssistant.structured.size_rationale}</span>
            )}
          </div>
        )}

        {questions.length > 0 && (
          <div>
            {repeated && <div className="mb-2 text-warning-fg">{T.sameQuestions}</div>}
            {/* One sideways-scrolling row: the quick replies never push the conversation off screen. */}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:thin]">
              {questions.slice(0, 5).map((q, i) => {
                const done = isAnswered(q);
                return (
                  <button
                    key={i}
                    type="button"
                    className={cx(
                      'inline-flex min-h-11 max-w-[18rem] shrink-0 items-center gap-1.5 rounded-md bg-surface-2 px-3 text-left hover:bg-surface-3',
                      done ? 'text-fg-muted' : 'text-fg-soft',
                    )}
                    onClick={() => setInput((cur) => (cur ? `${cur}\n${q} ` : `${q} `))}
                    title={done ? `${q} (${T.questionAnswered})` : T.chatInsertQuestion}
                  >
                    {done && <Icon name="check" className="text-success-fg" />}
                    <span className="truncate">{q}</span>
                    {done && <span className="sr-only"> ({T.questionAnswered})</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sticky composer: the reply field and the next step stay on screen while reading. Opaque and
          set off by a top rule, so it never blends into the thread; on a phone the field is one line
          until it is focused or filled, so it covers as little of the conversation as possible. */}
      <div
        className="sticky bottom-0 z-20 rounded-b-lg border-t border-line-strong bg-surface-1 p-3 shadow-overlay"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        {notice && <div className="mb-2">{notice}</div>}
        {disabled && disabledHint && <div className="mb-2 text-caption text-warning-fg">{disabledHint}</div>}
        {error && (
          <Alert tone="danger" className="mb-2">
            {error}
          </Alert>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Textarea
            rows={1}
            className={cx('max-h-48 max-sm:max-h-28 sm:min-h-11 sm:flex-1 sm:focus:min-h-11', input ? 'min-h-16' : 'min-h-11 focus:min-h-16')}
            aria-label={placeholder ?? T.chatPlaceholder}
            placeholder={placeholder ?? T.chatPlaceholder}
            value={input}
            disabled={disabled || sending}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
          />
          {/* Phone: « Envoyer » keeps its natural width, the next step takes the rest of the same row. */}
          <div className="flex flex-wrap gap-2 [&>*]:flex-1 [&>*:first-child]:flex-none sm:[&>*]:flex-none">
            <Button
              variant={(sendSecondary && !hasDraft) || (hasDraft && draftSecondary) ? 'secondary' : 'primary'}
              icon="send"
              busy={sending}
              onClick={() => void send()}
              disabled={disabled || !input.trim()}
              title={!disabled && !input.trim() ? T.sendEmptyHint : undefined}
            >
              {T.send}
            </Button>
            {typeof headerActions === 'function' ? headerActions(hasDraft, () => send()) : headerActions}
          </div>
        </div>
        {/* Wide screens only: on a phone this explanation would cover the questions being answered
            (the buttons' own labels already say what each one does). */}
        {hasDraft && draftHint && <div className="mt-2 hidden text-caption text-fg-muted sm:block">{draftHint}</div>}
      </div>
    </Card>
  );
}
