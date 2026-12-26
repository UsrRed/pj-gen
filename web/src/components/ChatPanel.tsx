import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ChatMessageDto } from '@pjgen/shared';
import { Markdown } from './Markdown.js';
import { api } from '../api/client.js';
import { SIZE_BADGES, SIZE_LABELS, T } from '../i18n/fr.js';
import { fmtTime } from '../lib/format.js';

interface Props {
  projectId: string;
  messages: ChatMessageDto[];
  kind: 'cadrage' | 'deploy';
  disabled?: boolean;
  disabledHint?: string;
  /** Extra actions next to « Envoyer »; a function receives whether a reply is typed but not sent. */
  headerActions?: React.ReactNode | ((hasDraft: boolean) => React.ReactNode);
  emptyHint?: string;
  /** When another action (e.g. "Générer la spécification") is the one that moves the project forward. */
  sendSecondary?: boolean;
  /** Shown under the field while a reply is typed but not sent (e.g. « Générer » would not send it). */
  draftHint?: string;
}

export function ChatPanel({ projectId, messages, kind, disabled, disabledHint, headerActions, emptyHint, sendSecondary, draftHint }: Props) {
  const [input, setInput] = useState('');
  // A typed reply makes « Envoyer » the move to make, whatever else the parent would promote.
  const hasDraft = input.trim().length > 0 && !disabled;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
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

  // The card ends at the bottom of the screen (page scrolled to the top): the reply field and
  // « Générer la spécification » are always whole in the first screen, the thread scrolls inside.
  const cardRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = cardRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const avail = window.innerHeight - top - 16;
      // Pushed far down (SPEC preview above it): a near full-screen card once scrolled to.
      setHeight(avail >= 320 ? avail : Math.max(320, Math.min(window.innerHeight - 96, 640)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [list.length]);

  // Scroll the thread itself, never the page: scrollIntoView moved the whole window and hid the
  // project title, the tabs and the SPEC heading under the sticky header. A last assistant message
  // taller than the thread is shown from its top — its questions, not the bottom of a cut bubble.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = el.querySelector<HTMLElement>('[data-last-assistant="true"]');
    if (last && !waitingReply && last.offsetHeight > el.clientHeight - 32) el.scrollTop = Math.max(0, last.offsetTop - 12);
    else el.scrollTop = el.scrollHeight;
  }, [list.length, height, waitingReply]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || sending || disabled) return;
    setSending(true);
    setError(null);
    try {
      await api.chat(projectId, content);
      setInput('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div ref={cardRef} className="card flex min-h-80 flex-col" style={{ height: height ?? undefined }}>
      <div ref={scrollRef} className="relative min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {list.length === 0 && <div className="py-8 text-center text-sm text-zinc-500">{emptyHint ?? T.emptyChat}</div>}
        {list.map((m) => (
          <div
            key={m.id}
            data-last-assistant={m === lastAssistant ? 'true' : undefined}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'system' ? (
              <div className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-center text-xs text-zinc-400">{m.content}</div>
            ) : (
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  // Tinted, not saturated: the user's own words must not outweigh the assistant's questions.
                  m.role === 'user' ? 'border border-indigo-500/30 bg-indigo-500/15 text-zinc-100' : 'border border-zinc-800 bg-zinc-900'
                }`}
              >
                <div className="prose-chat">
                  <Markdown>{m.content}</Markdown>
                </div>
                <div className={`mt-1 text-right text-xs ${m.role === 'user' ? 'text-indigo-200' : 'text-zinc-400'}`}>{fmtTime(m.createdAt)}</div>
              </div>
            )}
          </div>
        ))}
        {waitingReply && (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
            {T.loading}
          </div>
        )}
      </div>

      {lastAssistant?.structured?.suggested_size && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-zinc-800 px-4 py-2 text-sm">
          <span className="text-zinc-400">{T.sizeProposed} :</span>
          <span className={`rounded border px-2 py-0.5 font-medium ${SIZE_BADGES[lastAssistant.structured.suggested_size]}`}>
            {SIZE_LABELS[lastAssistant.structured.suggested_size]}
          </span>
          {lastAssistant.structured.size_rationale && (
            <span className="min-w-0 break-words text-zinc-400">{lastAssistant.structured.size_rationale}</span>
          )}
        </div>
      )}

      {lastAssistant?.structured?.open_questions && lastAssistant.structured.open_questions.length > 0 && (
        <div className="border-t border-zinc-800 px-4 py-2">
          {repeated && <div className="mb-2 text-xs text-amber-300">{T.sameQuestions}</div>}
          <div className="flex flex-wrap gap-2">
            {lastAssistant.structured.open_questions.slice(0, 5).map((q, i) => {
              const done = isAnswered(q);
              return (
                <button
                  key={i}
                  className={`min-h-11 rounded-full border px-3 py-1.5 text-left text-sm hover:bg-zinc-800 ${
                    done ? 'border-emerald-500/30 text-zinc-400' : 'border-zinc-700 text-zinc-300'
                  }`}
                  onClick={() => setInput((cur) => (cur ? `${cur}\n${q} ` : `${q} `))}
                  title={done ? `${q} (${T.questionAnswered})` : 'Insérer dans le champ de réponse'}
                >
                  {done && <span className="mr-1 text-emerald-400">✓</span>}
                  {q.length > 60 ? `${q.slice(0, 60)}…` : q}
                  {done && <span className="sr-only"> ({T.questionAnswered})</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-t border-zinc-800 p-3">
        {disabled && disabledHint && <div className="mb-2 text-xs text-amber-300">{disabledHint}</div>}
        {error && <div className="mb-2 text-xs text-red-400">{error}</div>}
        <div className="flex flex-wrap items-end gap-2">
          <textarea
            className="input max-h-40 min-h-[2.6rem] min-w-0 basis-full resize-y sm:flex-1 sm:basis-0"
            aria-label={T.chatPlaceholder}
            placeholder={T.chatPlaceholder}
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
          <button
            className={`min-h-11 justify-center ${sendSecondary && !hasDraft ? 'btn-ghost' : 'btn-primary'}`}
            onClick={() => void send()}
            disabled={disabled || sending || !input.trim()}
            title={!disabled && !input.trim() ? T.sendEmptyHint : undefined}
          >
            {T.send}
          </button>
          {typeof headerActions === 'function' ? headerActions(hasDraft) : headerActions}
        </div>
        {hasDraft && draftHint && <div className="mt-2 text-sm text-zinc-400">{draftHint}</div>}
      </div>
    </div>
  );
}
