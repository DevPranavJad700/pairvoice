'use client';

import { useEffect, useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  PauseIcon,
  PlayIcon,
  TimerIcon,
} from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/shadcn/utils';

function formatElapsed(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

interface PracticeTimerProps {
  resetKey: string;
}

export function PracticeTimer({ resetKey }: PracticeTimerProps) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSeconds(0);
    setRunning(false);
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return (
    <div className="border-border bg-muted/40 hidden items-center gap-1 rounded-full border px-2 py-0.5 text-xs sm:inline-flex">
      <TimerIcon
        weight={running ? 'fill' : 'regular'}
        className={cn('size-3.5', running ? 'text-amber-500' : 'text-muted-foreground')}
      />
      <span className="min-w-10 font-mono text-[11px] tabular-nums">{formatElapsed(seconds)}</span>
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? 'Pause timer' : 'Start timer'}
        title={running ? 'Pause stopwatch' : 'Start stopwatch'}
        className="text-muted-foreground hover:text-foreground rounded-full p-0.5 transition-colors"
      >
        {running ? (
          <PauseIcon weight="fill" className="size-3" />
        ) : (
          <PlayIcon weight="fill" className="size-3" />
        )}
      </button>
      {seconds > 0 && (
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSeconds(0);
          }}
          aria-label="Reset timer"
          title="Reset stopwatch"
          className="text-muted-foreground hover:text-foreground rounded-full p-0.5 transition-colors"
        >
          <ArrowCounterClockwiseIcon weight="bold" className="size-3" />
        </button>
      )}
    </div>
  );
}
