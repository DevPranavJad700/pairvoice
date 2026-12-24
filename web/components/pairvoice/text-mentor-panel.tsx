'use client';

import { useRef, useState } from 'react';
import { Streamdown } from 'streamdown';
import { PaperPlaneRightIcon, SparkleIcon } from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import type { LanguageId } from '@/lib/languages';
import type { MentorMode } from '@/lib/mentor-mode';
import { cn } from '@/lib/shadcn/utils';

export interface TextMentorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface TextMentorPanelProps {
  problemId: string;
  problemTitle: string;
  language: LanguageId;
  code: string;
  mentorMode: MentorMode;
  interviewActive: boolean;
  interviewPhase?: string;
  accessCode?: string;
  messages: TextMentorMessage[];
  onMessagesChange: (next: TextMentorMessage[]) => void;
}

const PROVIDER_LABEL: Record<string, string> = {
  gemini: 'Gemini AI',
  'openai-compatible': 'AI Chat',
  'local-guided': 'Guided offline mode',
};

const QUICK_PROMPTS = ['Give me a hint', 'Common pitfalls', 'Target complexity', 'Key insight'];

export function TextMentorPanel({
  problemId,
  problemTitle,
  language,
  code,
  mentorMode,
  interviewActive,
  interviewPhase,
  accessCode,
  messages,
  onMessagesChange,
}: TextMentorPanelProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;
    setError(null);
    const userMsg: TextMentorMessage = {
      id: `tm_u_${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...messages, userMsg];
    onMessagesChange(nextHistory);
    setInput('');
    setSending(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (accessCode?.trim()) {
        headers['x-pairvoice-access-code'] = accessCode.trim();
      }
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          problemId,
          language,
          mentorMode,
          interviewActive,
          interviewPhase,
          code,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error ?? `Text mentor error (${res.status}).`);
      }
      setProvider(data.provider ?? null);
      onMessagesChange([
        ...nextHistory,
        { id: `tm_a_${Date.now()}`, role: 'assistant', text: data.reply },
      ]);
      queueMicrotask(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      {provider && (
        <div className="border-border text-muted-foreground flex shrink-0 items-center justify-between border-b px-3 py-1 text-[10px]">
          <span className="inline-flex items-center gap-1 font-medium">
            <SparkleIcon weight="fill" className="text-primary size-3" />
            {PROVIDER_LABEL[provider] ?? provider}
          </span>
          {provider === 'local-guided' && (
            <span className="truncate font-mono opacity-75">No API key needed</span>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 text-sm">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-6 text-center">
            <SparkleIcon weight="duotone" className="text-primary size-7" />
            <div className="space-y-1">
              <p className="text-xs font-semibold">Text Mentor · No mic needed</p>
              <p className="text-muted-foreground max-w-56 text-[11px] leading-5">
                Ask about <span className="font-medium">{problemTitle}</span> — works offline with
                guided hints or with your Gemini/OpenAI key.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="border-border bg-muted/40 hover:bg-muted text-foreground rounded-full border px-2.5 py-1 text-[11px] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'max-w-[92%] rounded-xl px-3 py-2 text-xs leading-5 break-words',
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground ml-auto'
                  : 'bg-muted/60 text-foreground mr-auto'
              )}
            >
              {m.role === 'assistant' ? <Streamdown>{m.text}</Streamdown> : m.text}
            </div>
          ))
        )}
        {sending && (
          <div className="bg-muted/40 text-muted-foreground mr-auto rounded-xl px-3 py-2 text-xs">
            Thinking…
          </div>
        )}
        {error && <p className="text-destructive text-xs">{error}</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="border-border flex shrink-0 items-center gap-1.5 border-t p-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for a hint, pitfall, or complexity…"
          className="border-border bg-background min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
        />
        <Button size="icon-sm" type="submit" disabled={sending || !input.trim()} aria-label="Send">
          <PaperPlaneRightIcon weight="fill" />
        </Button>
      </form>
    </div>
  );
}
