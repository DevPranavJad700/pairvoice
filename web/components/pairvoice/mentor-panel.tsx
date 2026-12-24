'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  useSessionContext,
  useSessionMessages,
  useVoiceAssistant,
} from '@livekit/components-react';
import { ChatTextIcon, MicrophoneIcon, NotePencilIcon } from '@phosphor-icons/react/dist/ssr';
import { AgentAudioVisualizerBar } from '@/components/agents-ui/agent-audio-visualizer-bar';
import { AgentChatTranscript } from '@/components/agents-ui/agent-chat-transcript';
import { AgentControlBar } from '@/components/agents-ui/agent-control-bar';
import { Button } from '@/components/ui/button';
import {
  DEFAULT_MENTOR_MODE,
  MENTOR_MODES,
  type MentorMode,
  getMentorMode,
} from '@/lib/mentor-mode';
import { cn } from '@/lib/shadcn/utils';

const STATE_LABEL: Record<string, string> = {
  connecting: 'Joining…',
  initializing: 'Waking up…',
  listening: 'Listening',
  thinking: 'Thinking…',
  speaking: 'Speaking',
  idle: 'Listening',
  disconnected: 'Offline',
};

interface MentorPanelProps {
  requireAccessCode?: boolean;
  accessCode?: string;
  onAccessCodeChange?: (value: string) => void;
  mentorMode?: MentorMode;
  onMentorModeChange?: (mode: MentorMode) => void;
  autoSaveNotes?: boolean;
  onAutoSaveNotesChange?: (enabled: boolean) => void;
  onSaveSummary?: () => void;
  hasSummaryMessages?: boolean;
  textMentor?: React.ReactNode;
  channel?: 'voice' | 'text';
  onChannelChange?: (next: 'voice' | 'text') => void;
}

function MentorModeSelector({
  value,
  onChange,
  compact = false,
}: {
  value: MentorMode;
  onChange?: (mode: MentorMode) => void;
  compact?: boolean;
}) {
  const activeMeta = getMentorMode(value);
  return (
    <div className={cn('w-full min-w-0 space-y-1', compact ? '' : 'max-w-72')}>
      <div
        role="radiogroup"
        aria-label="Mentor mode"
        className="border-border bg-muted/40 grid grid-cols-3 gap-0.5 rounded-lg border p-0.5"
      >
        {MENTOR_MODES.map((mode) => {
          const active = value === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={active}
              title={mode.description}
              onClick={() => onChange?.(mode.id)}
              className={cn(
                'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
                active
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {mode.shortLabel}
            </button>
          );
        })}
      </div>
      <p className={cn('text-muted-foreground text-[11px]', compact ? 'truncate' : 'text-center')}>
        {activeMeta.description}
      </p>
    </div>
  );
}

export function MentorPanel({
  requireAccessCode = false,
  accessCode = '',
  onAccessCodeChange,
  mentorMode = DEFAULT_MENTOR_MODE,
  onMentorModeChange,
  autoSaveNotes = true,
  onAutoSaveNotesChange,
  onSaveSummary,
  hasSummaryMessages = false,
  textMentor,
  channel = 'voice',
  onChannelChange,
}: MentorPanelProps) {
  const session = useSessionContext();
  const { messages } = useSessionMessages(session);
  const { state, audioTrack } = useVoiceAssistant();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [starting, setStarting] = useState(false);

  const missingCode = requireAccessCode && !accessCode.trim();

  const channelToggle = textMentor ? (
    <div className="border-border bg-muted/20 flex shrink-0 items-center gap-1 border-b px-3 py-1.5">
      <div className="border-border bg-muted/40 grid flex-1 grid-cols-2 gap-0.5 rounded-lg border p-0.5">
        <button
          type="button"
          onClick={() => onChannelChange?.('voice')}
          aria-pressed={channel === 'voice'}
          className={cn(
            'inline-flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors',
            channel === 'voice'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <MicrophoneIcon weight={channel === 'voice' ? 'fill' : 'regular'} className="size-3" />
          Voice
        </button>
        <button
          type="button"
          onClick={() => onChannelChange?.('text')}
          aria-pressed={channel === 'text'}
          className={cn(
            'inline-flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors',
            channel === 'text'
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <ChatTextIcon weight={channel === 'text' ? 'fill' : 'regular'} className="size-3" />
          Text
        </button>
      </div>
    </div>
  ) : null;

  if (textMentor && channel === 'text') {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
        {channelToggle}
        <div className="border-border bg-muted/20 flex min-w-0 flex-col gap-1.5 border-b px-3 py-2">
          <MentorModeSelector value={mentorMode} onChange={onMentorModeChange} compact />
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{textMentor}</div>
      </div>
    );
  }

  const handleStart = async () => {
    if (starting || missingCode) return;
    setStarting(true);
    try {
      await Promise.resolve(session.start());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not connect to PairVoice. Check your setup.';
      toast.error(message);
    } finally {
      setStarting(false);
    }
  };

  if (!session.isConnected) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
        {channelToggle}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 overflow-x-hidden overflow-y-auto p-4 text-center sm:p-6">
          <div className="bg-primary/10 text-primary flex size-14 shrink-0 items-center justify-center rounded-2xl">
            <MicrophoneIcon weight="duotone" className="size-7" />
          </div>
          <div className="w-full min-w-0 space-y-1.5">
            <h2 className="text-base font-semibold break-words sm:text-lg">Meet PairVoice</h2>
            <p className="text-muted-foreground mx-auto w-full max-w-64 text-xs leading-5 break-words sm:text-sm sm:leading-6">
              Your senior dev on a voice call. PairVoice explains the problem, watches your code and
              nudges you along in the mode you choose.
            </p>
          </div>
          <MentorModeSelector value={mentorMode} onChange={onMentorModeChange} />
          {requireAccessCode && (
            <label className="w-full max-w-56 min-w-0 space-y-1 text-left">
              <span className="text-muted-foreground block text-xs">Access code</span>
              <input
                type="password"
                value={accessCode}
                onChange={(e) => onAccessCodeChange?.(e.target.value)}
                placeholder="Enter invite passcode"
                autoComplete="off"
                className="border-border bg-background w-full min-w-0 rounded-md border px-3 py-1.5 text-sm"
              />
            </label>
          )}
          <Button
            size="lg"
            disabled={starting || missingCode}
            onClick={() => void handleStart()}
            className="h-auto w-full max-w-56 min-w-0 rounded-full px-4 py-2.5 font-mono text-xs font-bold tracking-wider break-words whitespace-normal uppercase"
          >
            {starting ? 'Connecting…' : 'Talk to PairVoice'}
          </Button>
          <p className="text-muted-foreground w-full max-w-64 text-xs break-words">
            {mentorMode === 'socratic'
              ? 'Socratic mode coaches with questions only — switch anytime.'
              : mentorMode === 'pair'
                ? 'Pair mode dictates unlimited lines one step at a time.'
                : 'Say “just tell me the line” when you’re stuck.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      {channelToggle}
      <div className="border-border flex min-w-0 items-center gap-3 border-b px-3 py-3 sm:px-4">
        <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
          <MicrophoneIcon weight="fill" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">PairVoice</div>
          <div className="text-muted-foreground truncate text-xs">
            {STATE_LABEL[state] ?? state}
          </div>
        </div>
        <AgentAudioVisualizerBar
          size="icon"
          barCount={5}
          state={state}
          audioTrack={audioTrack}
          className="h-8 w-14 shrink-0 *:min-h-1 *:w-1.5 sm:w-16"
        />
      </div>

      <div className="border-border bg-muted/20 flex min-w-0 flex-col gap-2 border-b px-3 py-2">
        <MentorModeSelector value={mentorMode} onChange={onMentorModeChange} compact />
        <div className="flex items-center justify-between gap-2">
          <label className="text-muted-foreground inline-flex cursor-pointer items-center gap-1.5 text-[11px]">
            <input
              type="checkbox"
              checked={autoSaveNotes}
              onChange={(e) => onAutoSaveNotesChange?.(e.target.checked)}
              className="accent-primary size-3.5 rounded"
            />
            Auto-save summary to Notes
          </label>
          {hasSummaryMessages && onSaveSummary && (
            <Button size="xs" variant="ghost" onClick={onSaveSummary}>
              <NotePencilIcon className="size-3" /> Save notes
            </Button>
          )}
        </div>
      </div>

      <div className="min-h-0 min-w-0 flex-1">
        <AgentChatTranscript
          agentState={state}
          messages={messages}
          className="h-full **:data-[slot=message-scroller-content]:p-3 sm:**:data-[slot=message-scroller-content]:p-4"
        />
      </div>

      <div className="border-border min-w-0 border-t p-2.5 sm:p-3">
        <AgentControlBar
          variant="livekit"
          controls={{
            leave: true,
            microphone: true,
            chat: true,
            camera: false,
            screenShare: false,
          }}
          isChatOpen={isChatOpen}
          isConnected={session.isConnected}
          onDisconnect={session.end}
          onIsChatOpenChange={setIsChatOpen}
        />
      </div>
    </div>
  );
}
