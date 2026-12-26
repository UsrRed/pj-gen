import { useEffect, useRef, useState } from 'react';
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
  headerActions?: React.ReactNode;
  emptyHint?: string;
  /** When another action (e.g. "Générer la spécification") is the one that moves the project forward. */
  sendSecondary?: boolean;
}

export function ChatPanel({ projectId, messages, kind, disabled, disabledHint, headerActions, emptyHint, sendSecondary }: Props) {
  const [input, setInput] = useState('');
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

  // Scroll the thread itself, never the page: scrollIntoView moved the whole window and hid the
  // project title, the tabs and the SPEC heading under the sticky header.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list.length]);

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
    // Shorter on a phone so the reply field and « Générer la spécification » fit in the first screen.
    <div className="card flex h-[calc(100dvh-22rem)] min-h-72 flex-col sm:h-[calc(100vh-16rem)] sm:min-h-96">
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {list.length === 0 && <div className="py-8 text-center text-sm text-zinc-500">{emptyHint ?? T.emptyChat}</div>}
        {list.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'system' ? (
              <div className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-center text-xs text-zinc-400">{m.content}</div>
            ) : (
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  m.role === 'user' ? 'bg-indigo-600/90 text-white' : 'border border-zinc-800 bg-zinc-900'
                }`}
              >
                <div className="prose-chat">
                  <Markdown>{m.content}</Markdown>
                </div>
                <div className={`mt-1 text-right text-[10px] ${m.role === 'user' ? 'text-indigo-100/90' : 'text-zinc-400'}`}>{fmtTime(m.createdAt)}</div>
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
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-zinc-800 px-4 py-2 text-xs">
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
                  className={`min-h-9 rounded-full border px-3 py-1.5 text-left text-xs hover:bg-zinc-800 ${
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
            className={sendSecondary ? 'btn-ghost' : 'btn-primary'}
            onClick={() => void send()}
            disabled={disabled || sending || !input.trim()}
            title={!disabled && !input.trim() ? T.sendEmptyHint : undefined}
          >
            {T.send}
          </button>
          {headerActions}
        </div>
      </div>
    </div>
  );
}
