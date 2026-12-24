'use client';

import { useMemo, useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  CheckCircleIcon,
  ClockCounterClockwiseIcon,
  GitDiffIcon,
  LightningIcon,
  XCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { getLanguage } from '@/lib/languages';
import { cn } from '@/lib/shadcn/utils';
import { type SubmissionRecord, computeLineDiff, isAcceptedSubmission } from '@/lib/submissions';

interface SubmissionsPanelProps {
  submissions: SubmissionRecord[];
  currentCode: string;
  onRestoreCode: (code: string, language: string) => void;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const mo = d.toLocaleString('en-US', { month: 'short' });
  return `${mo} ${d.getDate()}, ${hh}:${mm}`;
}

export function SubmissionsPanel({
  submissions,
  currentCode,
  onRestoreCode,
}: SubmissionsPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [compareWithId, setCompareWithId] = useState<string>('__current__');

  const selected = useMemo(
    () => submissions.find((s) => s.id === selectedId) ?? null,
    [submissions, selectedId]
  );

  const compareTarget = useMemo(() => {
    if (!selected) return null;
    if (compareWithId === '__current__') {
      return { label: 'Current editor', code: currentCode };
    }
    const other = submissions.find((s) => s.id === compareWithId);
    if (!other) return { label: 'Current editor', code: currentCode };
    return {
      label: `${getLanguage(other.language).label} · ${formatTime(other.createdAt)}`,
      code: other.code,
    };
  }, [compareWithId, currentCode, selected, submissions]);

  const diffLines = useMemo(() => {
    if (!selected || !compareTarget) return [];
    return computeLineDiff(selected.code, compareTarget.code);
  }, [compareTarget, selected]);

  if (submissions.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <ClockCounterClockwiseIcon weight="duotone" className="text-muted-foreground size-8" />
        <h2 className="text-sm font-semibold">No submissions yet</h2>
        <p className="text-muted-foreground max-w-60 text-xs leading-5">
          Run your solution or Stress Test to track every attempt, runtime, and code diff here.
        </p>
      </div>
    );
  }

  if (selected && compareTarget) {
    const added = diffLines.filter((l) => l.type === 'added').length;
    const removed = diffLines.filter((l) => l.type === 'removed').length;
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="border-border flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-muted-foreground hover:text-foreground text-xs font-medium"
          >
            ← Back to history
          </button>
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Compare target"
              value={compareWithId}
              onChange={(e) => setCompareWithId(e.target.value)}
              className="border-border bg-background text-foreground max-w-44 rounded-md border px-2 py-1 text-[11px]"
            >
              <option value="__current__">vs Current editor</option>
              {submissions
                .filter((s) => s.id !== selected.id)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    vs {getLanguage(s.language).label} · {formatTime(s.createdAt)}
                  </option>
                ))}
            </select>
            <Button
              size="xs"
              variant="outline"
              onClick={() => onRestoreCode(selected.code, selected.language)}
            >
              <ArrowCounterClockwiseIcon /> Restore
            </Button>
          </div>
        </div>
        <div className="text-muted-foreground border-border flex shrink-0 items-center justify-between border-b px-3 py-1.5 font-mono text-[10px]">
          <span className="truncate">
            {formatTime(selected.createdAt)} → {compareTarget.label}
          </span>
          <span className="shrink-0">
            <span className="text-emerald-600 dark:text-emerald-400">+{added}</span>{' '}
            <span className="text-rose-500">-{removed}</span>
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-auto font-mono text-[11px] leading-5">
          {diffLines.map((line, i) => (
            <div
              key={i}
              className={cn(
                'flex min-w-max gap-2 px-2',
                line.type === 'added' && 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
                line.type === 'removed' && 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
              )}
            >
              <span className="text-muted-foreground w-7 shrink-0 text-right select-none">
                {line.oldLine ?? ''}
              </span>
              <span className="text-muted-foreground w-7 shrink-0 text-right select-none">
                {line.newLine ?? ''}
              </span>
              <span className="w-3 shrink-0 select-none">
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
              </span>
              <span className="whitespace-pre">{line.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
      <div className="text-muted-foreground flex items-center justify-between px-1 text-[11px]">
        <span className="font-semibold uppercase">Submissions ({submissions.length})</span>
        <span className="font-mono text-[10px]">Latest 25 saved locally</span>
      </div>
      {submissions.map((sub) => {
        const accepted = isAcceptedSubmission(sub);
        const langLabel = getLanguage(sub.language).label;
        return (
          <div
            key={sub.id}
            className="border-border bg-card flex flex-col gap-2 rounded-xl border p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {accepted ? (
                  <CheckCircleIcon weight="fill" className="size-4 text-emerald-500" />
                ) : (
                  <XCircleIcon weight="fill" className="size-4 text-rose-500" />
                )}
                <span>{sub.fatalError ? 'Error' : accepted ? 'Accepted' : 'Failed'}</span>
                {sub.kind === 'stress' && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-600 dark:text-amber-400">
                    <LightningIcon weight="fill" className="size-2.5" /> Stress
                  </span>
                )}
              </div>
              <span className="text-muted-foreground font-mono text-[10px]">
                {formatTime(sub.createdAt)}
              </span>
            </div>
            <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-mono">
                {langLabel} · {sub.passed}/{sub.total}
                {typeof sub.durationMs === 'number' ? ` · ${sub.durationMs} ms` : ''}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setCompareWithId('__current__');
                    setSelectedId(sub.id);
                  }}
                >
                  <GitDiffIcon className="size-3.5" /> Diff
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onRestoreCode(sub.code, sub.language)}
                >
                  <ArrowCounterClockwiseIcon className="size-3.5" /> Restore
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
