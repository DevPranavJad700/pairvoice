'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  EyeIcon,
  LightbulbIcon,
  LockSimpleIcon,
  NotePencilIcon,
  WarningIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';

interface ProblemHintsData {
  id: string;
  title: string;
  section: string;
  signature: string;
  insight: string;
  pitfalls: string[];
  hintLadder: string[];
  optimal: string;
}

interface HintsPanelProps {
  problemId: string;
  onRevealHint: () => void;
  onCopyToNotes: (text: string) => void;
}

export function HintsPanel({ problemId, onRevealHint, onCopyToNotes }: HintsPanelProps) {
  const [data, setData] = useState<ProblemHintsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unlockedHints, setUnlockedHints] = useState(0);
  const [showPitfalls, setShowPitfalls] = useState(false);
  const [showEditorial, setShowEditorial] = useState(false);

  const loadHints = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/hints?problemId=${encodeURIComponent(problemId)}`, {
          cache: 'no-store',
          signal,
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? `Failed to load hints (${res.status}).`);
        }
        const parsed = (await res.json()) as ProblemHintsData;
        setData(parsed);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Could not load hints.');
      } finally {
        setLoading(false);
      }
    },
    [problemId]
  );

  useEffect(() => {
    setUnlockedHints(0);
    setShowPitfalls(false);
    setShowEditorial(false);
    const controller = new AbortController();
    void loadHints(controller.signal);
    return () => controller.abort();
  }, [loadHints]);

  if (loading) {
    return (
      <div className="text-muted-foreground flex flex-1 items-center justify-center p-6 text-xs">
        Loading progressive hints…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-muted-foreground text-xs">{error ?? 'Hints unavailable.'}</p>
        <Button size="xs" variant="outline" onClick={() => void loadHints()}>
          Retry
        </Button>
      </div>
    );
  }

  const totalHints = data.hintLadder.length;
  const allRevealed = unlockedHints >= totalHints && showPitfalls && showEditorial;

  const revealNextHint = () => {
    if (unlockedHints >= totalHints) return;
    setUnlockedHints((prev) => prev + 1);
    onRevealHint();
  };

  const revealAll = () => {
    if (!allRevealed) {
      onRevealHint();
    }
    setUnlockedHints(totalHints);
    setShowPitfalls(true);
    setShowEditorial(true);
  };

  const resetReveals = () => {
    setUnlockedHints(0);
    setShowPitfalls(false);
    setShowEditorial(false);
  };

  const copyEditorial = () => {
    const lines = [
      `### Editorial — ${data.title}`,
      `- **Key insight:** ${data.insight}`,
      `- **Complexity:** ${data.optimal}`,
    ];
    if (data.pitfalls.length > 0) {
      lines.push('- **Pitfalls:**');
      for (const p of data.pitfalls) lines.push(`  - ${p}`);
    }
    onCopyToNotes(lines.join('\n'));
  };

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <LightbulbIcon weight="duotone" className="size-4 text-amber-500" />
            Progressive Hints &amp; Editorial
          </h2>
          <p className="text-muted-foreground text-xs">
            Reveal one step at a time so you stay in control without spoiling the problem.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {unlockedHints > 0 || showPitfalls || showEditorial ? (
            <Button size="xs" variant="ghost" onClick={resetReveals}>
              <ArrowCounterClockwiseIcon /> Hide all
            </Button>
          ) : null}
          {!allRevealed && (
            <Button size="xs" variant="outline" onClick={revealAll}>
              <EyeIcon /> Reveal all
            </Button>
          )}
        </div>
      </div>

      {/* Progressive Hint Ladder */}
      <div className="space-y-2.5">
        {data.hintLadder.map((hint, idx) => {
          const isUnlocked = idx < unlockedHints;
          const isNext = idx === unlockedHints;
          const label =
            idx === 0
              ? 'Hint 1 · Guiding Question'
              : idx === 1
                ? 'Hint 2 · Concept / Pattern'
                : `Hint ${idx + 1} · Approach`;
          return (
            <div
              key={idx}
              className={cn(
                'border-border rounded-xl border p-3.5 transition-colors',
                isUnlocked ? 'bg-card' : 'bg-muted/30'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  {isUnlocked ? (
                    <LightbulbIcon weight="fill" className="size-3.5 text-amber-500" />
                  ) : (
                    <LockSimpleIcon className="text-muted-foreground size-3.5" />
                  )}
                  {label}
                </span>
                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => onCopyToNotes(`- **${label}:** ${hint}`)}
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[11px]"
                  >
                    <NotePencilIcon className="size-3" /> Save
                  </button>
                ) : (
                  <Button
                    size="xs"
                    variant={isNext ? 'default' : 'outline'}
                    onClick={() => {
                      if (idx >= unlockedHints) {
                        setUnlockedHints(idx + 1);
                        onRevealHint();
                      }
                    }}
                  >
                    Reveal
                  </Button>
                )}
              </div>
              {isUnlocked ? (
                <p className="text-foreground/90 mt-2 text-sm leading-6 break-words">{hint}</p>
              ) : (
                <p className="text-muted-foreground mt-1.5 text-xs">
                  Locked — try thinking through the previous hint before opening this.
                </p>
              )}
            </div>
          );
        })}
        {unlockedHints < totalHints && (
          <Button size="sm" variant="outline" onClick={revealNextHint} className="w-full">
            <LightbulbIcon /> Reveal Hint {unlockedHints + 1} of {totalHints}
          </Button>
        )}
      </div>

      {/* Common Pitfalls */}
      <div
        className={cn(
          'border-border rounded-xl border p-3.5',
          showPitfalls ? 'bg-card' : 'bg-muted/30'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <WarningIcon
              weight={showPitfalls ? 'fill' : 'regular'}
              className={cn('size-3.5', showPitfalls ? 'text-rose-500' : 'text-muted-foreground')}
            />
            Common Pitfalls ({data.pitfalls.length})
          </span>
          {!showPitfalls && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setShowPitfalls(true);
                onRevealHint();
              }}
            >
              Reveal
            </Button>
          )}
        </div>
        {showPitfalls ? (
          <ul className="text-foreground/90 mt-2 list-disc space-y-1.5 pl-5 text-xs leading-5 break-words">
            {data.pitfalls.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground mt-1.5 text-xs">
            Reveal common edge cases and mistakes students hit on this problem.
          </p>
        )}
      </div>

      {/* Editorial: Key Insight + Optimal Complexity */}
      <div
        className={cn(
          'border-border rounded-xl border p-3.5',
          showEditorial ? 'bg-card' : 'bg-muted/30'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">Editorial · Key Insight &amp; Complexity</span>
          {showEditorial ? (
            <Button size="xs" variant="outline" onClick={copyEditorial}>
              <NotePencilIcon /> Copy to Notes
            </Button>
          ) : (
            <Button
              size="xs"
              variant="default"
              onClick={() => {
                setShowEditorial(true);
                onRevealHint();
              }}
            >
              Reveal Editorial
            </Button>
          )}
        </div>
        {showEditorial ? (
          <div className="mt-3 space-y-3 text-sm leading-6 break-words">
            <div>
              <div className="text-muted-foreground text-[11px] font-semibold uppercase">
                Key Insight
              </div>
              <p className="text-foreground/90 mt-1">{data.insight}</p>
            </div>
            <div>
              <div className="text-muted-foreground text-[11px] font-semibold uppercase">
                Target Complexity
              </div>
              <p className="bg-muted/50 mt-1 rounded-lg px-3 py-2 font-mono text-xs">
                {data.optimal}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground mt-1.5 text-xs">
            Spoiler-gated explanation of the optimal approach and time/space complexity.
          </p>
        )}
      </div>
    </div>
  );
}
