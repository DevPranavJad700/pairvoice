'use client';

import { useState } from 'react';
import {
  BriefcaseIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CopyIcon,
  FlagCheckeredIcon,
  NotePencilIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import {
  INTERVIEW_DURATIONS,
  INTERVIEW_PERSONAS,
  INTERVIEW_PHASES,
  type InterviewPersona,
  type InterviewPhaseId,
  type InterviewScorecard,
  formatCountdown,
  getInterviewPersona,
  getInterviewPhase,
} from '@/lib/interview';
import { cn } from '@/lib/shadcn/utils';

export interface ActiveInterviewState {
  persona: InterviewPersona;
  durationMinutes: number;
  phase: InterviewPhaseId;
  completedPhases: InterviewPhaseId[];
  startedAt: number;
  remainingSeconds: number;
  baselineAttempts: number;
  baselineHints: number;
  customTestsRun: number;
  baselineUserTurns: number;
  stressPassed?: boolean;
}

interface InterviewSetupModalProps {
  open: boolean;
  onClose: () => void;
  onStart: (config: { persona: InterviewPersona; durationMinutes: number }) => void;
}

export function InterviewSetupModal({ open, onClose, onStart }: InterviewSetupModalProps) {
  const [persona, setPersona] = useState<InterviewPersona>('balanced');
  const [duration, setDuration] = useState<number>(30);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Start mock interview"
    >
      <div className="border-border bg-card w-full max-w-md space-y-5 rounded-2xl border p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <BriefcaseIcon weight="duotone" className="text-primary size-5" />
              Mock Interview Mode
            </h2>
            <p className="text-muted-foreground text-xs leading-5">
              Timed 5-phase simulation with code dictation disabled and a scored Hire/No-Hire rubric
              at the end.
            </p>
          </div>
          <Button size="icon-xs" variant="ghost" onClick={onClose} aria-label="Close">
            <XIcon weight="bold" />
          </Button>
        </div>

        <div className="space-y-2">
          <div className="text-muted-foreground text-[11px] font-semibold uppercase">Duration</div>
          <div className="grid grid-cols-3 gap-2">
            {INTERVIEW_DURATIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDuration(mins)}
                className={cn(
                  'border-border rounded-lg border py-2 font-mono text-xs font-semibold transition-colors',
                  duration === mins
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'hover:bg-muted text-muted-foreground'
                )}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-muted-foreground text-[11px] font-semibold uppercase">
            Interviewer Persona
          </div>
          <div className="space-y-1.5">
            {INTERVIEW_PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersona(p.id)}
                className={cn(
                  'border-border w-full rounded-xl border p-3 text-left transition-colors',
                  persona === p.id ? 'border-primary bg-primary/10' : 'hover:bg-muted/60'
                )}
              >
                <div className="text-xs font-semibold">{p.label}</div>
                <div className="text-muted-foreground mt-0.5 text-[11px]">{p.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onStart({ persona, durationMinutes: duration });
              onClose();
            }}
          >
            <BriefcaseIcon weight="fill" /> Start Interview
          </Button>
        </div>
      </div>
    </div>
  );
}

interface InterviewBarProps {
  interview: ActiveInterviewState;
  onAdvancePhase: (next: InterviewPhaseId) => void;
  onFinish: () => void;
}

export function InterviewBar({ interview, onAdvancePhase, onFinish }: InterviewBarProps) {
  const phaseIdx = INTERVIEW_PHASES.findIndex((p) => p.id === interview.phase);
  const currentPhase = getInterviewPhase(interview.phase);
  const nextPhase = phaseIdx < INTERVIEW_PHASES.length - 1 ? INTERVIEW_PHASES[phaseIdx + 1] : null;
  const urgent = interview.remainingSeconds <= 180;

  return (
    <div className="border-border bg-primary/5 flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-1.5 text-xs">
      <span className="bg-primary text-primary-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
        <BriefcaseIcon weight="fill" className="size-3" />
        Interview · {getInterviewPersona(interview.persona).label}
      </span>

      <span
        className={cn(
          'font-mono text-xs font-semibold',
          urgent ? 'text-rose-500' : 'text-foreground'
        )}
      >
        {formatCountdown(interview.remainingSeconds)}
      </span>

      <div className="hidden items-center gap-1 md:flex">
        {INTERVIEW_PHASES.map((p, idx) => {
          const done = interview.completedPhases.includes(p.id);
          const active = p.id === interview.phase;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onAdvancePhase(p.id)}
              title={p.prompt}
              className={cn(
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors',
                active
                  ? 'bg-background text-foreground ring-primary/40 ring-1'
                  : done
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {done ? <CheckCircleIcon weight="fill" className="size-3" /> : `${idx + 1}.`}
              {p.shortLabel}
            </button>
          );
        })}
      </div>

      <span className="text-muted-foreground hidden truncate text-[11px] xl:inline">
        {currentPhase.prompt}
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        {nextPhase && (
          <Button size="xs" variant="outline" onClick={() => onAdvancePhase(nextPhase.id)}>
            Next: {nextPhase.shortLabel} <CaretRightIcon weight="bold" />
          </Button>
        )}
        <Button size="xs" variant="destructive" onClick={onFinish}>
          <FlagCheckeredIcon weight="fill" /> End &amp; Score
        </Button>
      </div>
    </div>
  );
}

interface InterviewScorecardModalProps {
  scorecard: InterviewScorecard | null;
  onClose: () => void;
  onCopyMarkdown: (card: InterviewScorecard) => void;
  onSaveToNotes: (card: InterviewScorecard) => void;
}

const REC_STYLE: Record<InterviewScorecard['recommendation'], string> = {
  'Strong Hire': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  Hire: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'Lean Hire': 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  'No Hire': 'bg-rose-500/15 text-rose-500',
};

export function InterviewScorecardModal({
  scorecard,
  onClose,
  onCopyMarkdown,
  onSaveToNotes,
}: InterviewScorecardModalProps) {
  if (!scorecard) return null;
  const elapsedMin = Math.floor(scorecard.elapsedSeconds / 60);
  const elapsedSec = String(scorecard.elapsedSeconds % 60).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Mock interview scorecard"
    >
      <div className="border-border bg-card w-full max-w-lg space-y-4 rounded-2xl border p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold',
                  REC_STYLE[scorecard.recommendation]
                )}
              >
                {scorecard.recommendation}
              </span>
              <span className="font-mono text-sm font-bold">
                {scorecard.totalScore} / {scorecard.maxScore}
              </span>
            </div>
            <h2 className="text-base font-semibold">{scorecard.problemTitle} · Debrief</h2>
            <p className="text-muted-foreground font-mono text-[11px]">
              {elapsedMin}:{elapsedSec} / {scorecard.durationMinutes}:00 ·{' '}
              {getInterviewPersona(scorecard.persona).label} · {scorecard.passed}/{scorecard.total}{' '}
              tests
            </p>
          </div>
          <Button size="icon-xs" variant="ghost" onClick={onClose} aria-label="Close">
            <XIcon weight="bold" />
          </Button>
        </div>

        <div className="space-y-2.5">
          {scorecard.categories.map((cat) => (
            <div key={cat.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{cat.label}</span>
                <span className="font-mono font-semibold">
                  {cat.score}/{cat.max}
                </span>
              </div>
              <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                <div
                  className={cn(
                    'h-full transition-all',
                    cat.score >= 3
                      ? 'bg-emerald-500'
                      : cat.score === 2
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  )}
                  style={{ width: `${(cat.score / cat.max) * 100}%` }}
                />
              </div>
              <p className="text-muted-foreground text-[11px]">{cat.note}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={() => onCopyMarkdown(scorecard)}>
            <CopyIcon /> Copy Markdown
          </Button>
          <Button size="sm" onClick={() => onSaveToNotes(scorecard)}>
            <NotePencilIcon /> Save to Notes
          </Button>
        </div>
      </div>
    </div>
  );
}
