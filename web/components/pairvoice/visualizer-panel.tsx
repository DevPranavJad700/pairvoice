'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';
import {
  VISUALIZER_PATTERNS,
  type VisualizerPatternId,
  buildVisualizerTrace,
} from '@/lib/visualizer';

interface VisualizerPanelProps {
  initialPattern?: VisualizerPatternId;
  compact?: boolean;
}

export function VisualizerPanel({
  initialPattern = 'hashmap',
  compact = false,
}: VisualizerPanelProps) {
  const [pattern, setPattern] = useState<VisualizerPatternId>(initialPattern);
  const meta = useMemo(
    () => VISUALIZER_PATTERNS.find((p) => p.id === pattern) ?? VISUALIZER_PATTERNS[0],
    [pattern]
  );
  const [rawInput, setRawInput] = useState(meta.defaultInput);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPattern(initialPattern);
  }, [initialPattern]);

  useEffect(() => {
    const nextMeta = VISUALIZER_PATTERNS.find((p) => p.id === pattern) ?? VISUALIZER_PATTERNS[0];
    setRawInput(nextMeta.defaultInput);
    setStepIdx(0);
    setPlaying(false);
  }, [pattern]);

  const steps = useMemo(() => buildVisualizerTrace(pattern, rawInput), [pattern, rawInput]);
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const step = steps[safeIdx];

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => clearInterval(t);
  }, [playing, steps.length]);

  const maxBar = useMemo(() => {
    if (pattern !== 'two-pointers' || !step?.array) return 1;
    return Math.max(1, ...step.array.map((v) => Number(v) || 0));
  }, [pattern, step?.array]);

  return (
    <div className={cn('flex flex-col gap-3', compact ? 'min-h-0 flex-1 overflow-y-auto p-3' : '')}>
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Visualizer pattern"
          value={pattern}
          onChange={(e) => setPattern(e.target.value as VisualizerPatternId)}
          className="border-border bg-background rounded-md border px-2.5 py-1 text-xs font-medium"
        >
          {VISUALIZER_PATTERNS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            setStepIdx(0);
            setPlaying(false);
          }}
          placeholder={meta.inputHint}
          aria-label="Custom visualizer input"
          className="border-border bg-muted/30 min-w-36 flex-1 rounded-md border px-2.5 py-1 font-mono text-[11px] focus:outline-none"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="icon-xs"
          variant="outline"
          aria-label="Reset trace"
          onClick={() => {
            setPlaying(false);
            setStepIdx(0);
          }}
        >
          <ArrowCounterClockwiseIcon />
        </Button>
        <Button
          size="icon-xs"
          variant="outline"
          aria-label="Previous step"
          disabled={safeIdx <= 0}
          onClick={() => {
            setPlaying(false);
            setStepIdx((i) => Math.max(0, i - 1));
          }}
        >
          <CaretLeftIcon weight="bold" />
        </Button>
        <Button
          size="xs"
          onClick={() => {
            if (safeIdx >= steps.length - 1) setStepIdx(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Button
          size="icon-xs"
          variant="outline"
          aria-label="Next step"
          disabled={safeIdx >= steps.length - 1}
          onClick={() => {
            setPlaying(false);
            setStepIdx((i) => Math.min(steps.length - 1, i + 1));
          }}
        >
          <CaretRightIcon weight="bold" />
        </Button>
        <span className="text-muted-foreground ml-auto font-mono text-[11px]">
          Step {safeIdx + 1} / {steps.length}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(0, steps.length - 1)}
        value={safeIdx}
        onChange={(e) => {
          setPlaying(false);
          setStepIdx(Number(e.target.value));
        }}
        aria-label="Scrub dry-run step"
        className="accent-primary w-full"
      />

      {step && (
        <div className="border-border bg-card space-y-3 rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{step.title}</h3>
            {step.best !== undefined && (
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                best: {step.best}
              </span>
            )}
          </div>
          <p className="text-muted-foreground text-xs leading-5">{step.caption}</p>

          {/* Bar Chart for Two Pointers */}
          {pattern === 'two-pointers' && step.array && (
            <div className="flex h-36 items-end gap-1.5 overflow-x-auto px-1 pt-4">
              {step.array.map((v, i) => {
                const hPct = Math.max(8, Math.round(((Number(v) || 0) / maxBar) * 100));
                const isMatched = step.matched?.includes(i);
                const isHL = step.highlights?.includes(i);
                const ptrs = step.pointers?.filter((p) => p.index === i).map((p) => p.label) ?? [];
                return (
                  <div
                    key={i}
                    className="flex h-full min-w-6 flex-1 flex-col items-center justify-end gap-1"
                  >
                    <div
                      className={cn(
                        'flex w-full items-start justify-center rounded-t-md pt-1 font-mono text-[10px] font-semibold transition-all',
                        isMatched
                          ? 'bg-emerald-500 text-white'
                          : isHL
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                      )}
                      style={{ height: `${hPct}%` }}
                    >
                      {v}
                    </div>
                    <span className="text-muted-foreground h-3 font-mono text-[9px] font-bold">
                      {ptrs.length > 0 ? ptrs.join('/') : i}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Standard Array / String Tape */}
          {pattern !== 'two-pointers' && step.array && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {step.array.map((v, i) => {
                const isMatched = step.matched?.includes(i);
                const isHL = step.highlights?.includes(i);
                const isDim = step.dimmed?.includes(i);
                const ptrs = step.pointers?.filter((p) => p.index === i).map((p) => p.label) ?? [];
                return (
                  <div key={i} className="flex flex-col items-center gap-0.5">
                    <div
                      className={cn(
                        'border-border flex min-w-9 items-center justify-center rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition-all',
                        isMatched
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : isHL
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'bg-muted/30 text-foreground',
                        isDim && 'opacity-30'
                      )}
                    >
                      {String(v)}
                    </div>
                    <span className="text-muted-foreground font-mono text-[9px]">{i}</span>
                    {ptrs.length > 0 && (
                      <span className="text-primary font-mono text-[9px] font-bold">
                        {ptrs.join(',')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* DP Table Cells */}
          {step.dpCells && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {step.dpCells.map((val, i) => {
                const active = step.dpActive === i;
                const dep = step.dpDeps?.includes(i);
                return (
                  <div key={i} className="flex flex-col items-center gap-0.5">
                    <div
                      className={cn(
                        'border-border flex min-w-9 items-center justify-center rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold',
                        active
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : dep
                            ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                            : 'bg-muted/30 text-foreground'
                      )}
                    >
                      {String(val)}
                    </div>
                    <span className="text-muted-foreground font-mono text-[9px]">dp[{i}]</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Hash Map View */}
          {step.mapEntries && (
            <div className="space-y-1">
              <div className="text-muted-foreground text-[10px] font-semibold uppercase">
                Hash Map (seen)
              </div>
              {step.mapEntries.length === 0 ? (
                <div className="text-muted-foreground font-mono text-[11px]">{'{ empty }'}</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {step.mapEntries.map(([k, v]) => (
                    <span
                      key={k}
                      className="border-border bg-muted/40 rounded-md border px-2 py-0.5 font-mono text-[11px]"
                    >
                      {k} → {v}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Stack View */}
          {step.stack && (
            <div className="space-y-1">
              <div className="text-muted-foreground text-[10px] font-semibold uppercase">
                Stack (top on right)
              </div>
              <div className="flex min-h-7 flex-wrap items-center gap-1.5">
                {step.stack.length === 0 ? (
                  <span className="text-muted-foreground font-mono text-[11px]">[ empty ]</span>
                ) : (
                  step.stack.map((item, idx) => (
                    <span
                      key={idx}
                      className="border-primary/40 bg-primary/10 text-primary rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold"
                    >
                      {item}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Scalar Variables */}
          {step.variables && step.variables.length > 0 && (
            <div className="border-border flex flex-wrap gap-2 border-t pt-2 font-mono text-[11px]">
              {step.variables.map(([k, v]) => (
                <span key={k} className="text-muted-foreground">
                  {k}=<b className="text-foreground">{v}</b>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
