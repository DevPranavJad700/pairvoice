'use client';

import { useEffect, useState } from 'react';
import {
  CaretDownIcon,
  CaretUpIcon,
  CheckIcon,
  PlayIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import type { RunSummary } from '@/lib/runner';
import { cn } from '@/lib/shadcn/utils';

interface TestResultsProps {
  run: RunSummary | null;
  running: boolean;
  canRunCustom: boolean;
  sampleArgsJson: string;
  onRunCustom: (args: unknown[]) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function TestResults({
  run,
  running,
  canRunCustom,
  sampleArgsJson,
  onRunCustom,
  collapsed = false,
  onToggleCollapse,
}: TestResultsProps) {
  const [shortcut, setShortcut] = useState('Ctrl/⌘ ↵');
  const [tab, setTab] = useState<'results' | 'custom'>('results');
  const [customInput, setCustomInput] = useState(sampleArgsJson);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    const isMac = /mac|iphone|ipad|ipod/i.test(navigator.userAgent);
    setShortcut(isMac ? '⌘ ↵' : 'Ctrl ↵');
  }, []);

  useEffect(() => {
    setCustomInput(sampleArgsJson);
    setParseError(null);
  }, [sampleArgsJson]);

  const submitCustom = () => {
    try {
      const parsed = JSON.parse(customInput);
      if (!Array.isArray(parsed)) {
        setParseError('Enter a JSON array of arguments, e.g. [[2,7,11,15], 9].');
        return;
      }
      setParseError(null);
      setTab('results');
      if (collapsed) onToggleCollapse?.();
      onRunCustom(parsed);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Invalid JSON.');
    }
  };

  const statusPill = running ? (
    <span className="text-muted-foreground font-mono text-[11px]">Running…</span>
  ) : !run ? null : run.fatalError ? (
    <span className="rounded-full bg-red-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-500">
      Error
    </span>
  ) : run.isCustom ? (
    <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-mono text-[10px]">
      Custom ran
    </span>
  ) : run.total === 0 ? (
    <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-mono text-[10px]">
      Finished
    </span>
  ) : (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold',
        run.passed === run.total
          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
          : 'bg-red-500/10 text-red-500'
      )}
    >
      {run.isStress ? 'Stress · ' : ''}
      {run.passed}/{run.total} passed
      {typeof run.durationMs === 'number' ? ` · ${run.durationMs} ms` : ''}
    </span>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          'flex h-9 shrink-0 items-center gap-1 px-3 text-xs',
          !collapsed && 'border-border border-b'
        )}
      >
        <button
          type="button"
          onClick={() => {
            setTab('results');
            if (collapsed) onToggleCollapse?.();
          }}
          className={cn(
            'rounded px-2 py-0.5 font-medium transition-colors',
            tab === 'results' && !collapsed
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:bg-muted/50'
          )}
        >
          Test results
        </button>
        {canRunCustom && (
          <button
            type="button"
            onClick={() => {
              setTab('custom');
              if (collapsed) onToggleCollapse?.();
            }}
            className={cn(
              'rounded px-2 py-0.5 font-medium transition-colors',
              tab === 'custom' && !collapsed
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:bg-muted/50'
            )}
          >
            Custom input
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          {statusPill}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Unfold test results' : 'Fold test results'}
              title={
                collapsed ? 'Unfold test results (Ctrl/⌘ + J)' : 'Fold test results (Ctrl/⌘ + J)'
              }
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors"
            >
              <span className="hidden sm:inline">{collapsed ? 'Unfold' : 'Fold'}</span>
              {collapsed ? (
                <CaretUpIcon weight="bold" className="size-3.5" />
              ) : (
                <CaretDownIcon weight="bold" className="size-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {!collapsed &&
        (tab === 'custom' ? (
          <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
            <label className="text-muted-foreground text-xs">
              Arguments as JSON array (passed in order to your function/harness):
            </label>
            <textarea
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              rows={3}
              className="border-border bg-muted/40 min-h-14 flex-1 resize-none rounded-md border p-2 font-mono text-xs focus:outline-none"
            />
            {parseError && <p className="text-xs text-red-500">{parseError}</p>}
            <div className="flex justify-end">
              <Button size="xs" disabled={running} onClick={submitCustom}>
                <PlayIcon weight="fill" /> Run custom case
              </Button>
            </div>
          </div>
        ) : running ? (
          <p className="text-muted-foreground p-4 text-sm">Running…</p>
        ) : !run ? (
          <p className="text-muted-foreground p-4 text-sm">
            Press <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">{shortcut}</kbd>{' '}
            or say &ldquo;run my tests&rdquo;.
          </p>
        ) : (
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
            {run.fatalError ? (
              <p className="font-mono text-xs whitespace-pre-wrap text-red-500">{run.fatalError}</p>
            ) : run.isCustom ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Custom test output</p>
                  {typeof run.durationMs === 'number' && (
                    <span className="text-muted-foreground font-mono text-xs">
                      {run.durationMs} ms
                    </span>
                  )}
                </div>
                {run.results.map((r) => (
                  <div
                    key={r.index}
                    className="bg-muted/50 space-y-1 rounded-md p-2 font-mono text-xs break-all"
                  >
                    <div className="text-muted-foreground">({r.input})</div>
                    <div>{r.error ? `error: ${r.error}` : `→ ${r.actual}`}</div>
                  </div>
                ))}
              </div>
            ) : run.total === 0 ? (
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Remote execution finished (automated test assertions run in JS/TS).
                </p>
                {typeof run.durationMs === 'number' && (
                  <span className="text-muted-foreground font-mono text-xs">
                    {run.durationMs} ms
                  </span>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      'text-sm font-semibold',
                      run.passed === run.total ? 'text-emerald-500' : 'text-red-500'
                    )}
                  >
                    {run.passed === run.total ? 'Accepted 🎉' : 'Not yet'} · {run.passed}/
                    {run.total} tests passed
                  </p>
                  {typeof run.durationMs === 'number' && (
                    <span className="text-muted-foreground font-mono text-xs">
                      {run.durationMs} ms
                    </span>
                  )}
                </div>
                <ul className="grid gap-1.5 font-mono text-xs">
                  {run.results.map((r) => (
                    <li
                      key={r.index}
                      className={cn(
                        'flex items-start gap-2 rounded-md px-2 py-1.5',
                        r.passed ? 'bg-emerald-500/10' : 'bg-red-500/10'
                      )}
                    >
                      {r.passed ? (
                        <CheckIcon
                          weight="bold"
                          className="mt-0.5 size-3.5 shrink-0 text-emerald-500"
                        />
                      ) : (
                        <XIcon weight="bold" className="mt-0.5 size-3.5 shrink-0 text-red-500" />
                      )}
                      <div className="min-w-0 break-all">
                        <span className="text-muted-foreground">({r.input})</span>
                        {!r.passed && (
                          <div>
                            expected <b>{r.expected}</b>, got{' '}
                            <b>{r.error ? `error: ${r.error}` : r.actual}</b>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {run.logs && run.logs.length > 0 && (
              <div className="border-border bg-muted/40 rounded-md border p-2 font-mono text-xs">
                <div className="text-muted-foreground mb-1 font-sans text-[10px] font-semibold uppercase">
                  Console output
                </div>
                <pre className="break-all whitespace-pre-wrap">{run.logs.join('\n')}</pre>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
