'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CheckCircleIcon,
  CopyIcon,
  DownloadSimpleIcon,
  FireIcon,
  TrashIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { SyncCard } from '@/components/pairvoice/sync-card';
import { Button } from '@/components/ui/button';
import {
  type ActivityMap,
  buildHeatmapGrid,
  computeStreaks,
  mergeActivityFromTimestamps,
  pickDailyProblem,
  toDateKey,
} from '@/lib/activity';
import { type WorkspaceBackupData } from '@/lib/backup';
import { CATALOG_INDEX } from '@/lib/problems';
import { computeDebrief, formatDebriefMarkdown } from '@/lib/progress';
import { cn } from '@/lib/shadcn/utils';
import {
  SHEETS,
  type SheetId,
  getSheetMeta,
  parseSheetId,
  resolveForSheet,
  sheetQuery,
} from '@/lib/sheets';
import { type ReviewRating, type ReviewsMap, buildReviewQueue } from '@/lib/spaced-repetition';
import {
  applyWorkspaceBackup,
  buildWorkspaceBackup,
  loadActivity,
  loadReviews,
  loadSubmissions,
  parseWorkspaceBackup,
  saveReviewRating,
  useBookmarks,
  useProgressStats,
} from '@/lib/storage';

type RowFilter = 'All' | 'Solved' | 'In progress';

export function ProgressDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSheet = parseSheetId(searchParams.get('sheet'));
  const sheetMeta = getSheetMeta(activeSheet);
  const { stats, resetStats } = useProgressStats();
  const { bookmarks } = useBookmarks();
  const [confirmClear, setConfirmClear] = useState(false);
  const [rowFilter, setRowFilter] = useState<RowFilter>('All');
  const [reviews, setReviews] = useState<ReviewsMap>({});
  const [activity, setActivity] = useState<ActivityMap>({});
  const [pendingImport, setPendingImport] = useState<{
    kind: 'full' | 'legacy-debrief';
    data: WorkspaceBackupData;
    fileName: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setReviews(loadReviews());
    const storedActivity = loadActivity();
    const subs = loadSubmissions();
    const timestamps: number[] = [];
    for (const s of Object.values(stats)) {
      if (s.passedAt) timestamps.push(s.passedAt);
    }
    for (const list of Object.values(subs)) {
      for (const item of list) timestamps.push(item.createdAt);
    }
    setActivity(mergeActivityFromTimestamps(storedActivity, timestamps));
  }, [stats]);

  const todayKey = useMemo(() => toDateKey(), []);
  const sheetProblems = useMemo(() => resolveForSheet(CATALOG_INDEX, activeSheet), [activeSheet]);
  const summary = useMemo(() => computeDebrief(sheetProblems, stats), [sheetProblems, stats]);
  const streaks = useMemo(() => computeStreaks(activity, todayKey), [activity, todayKey]);
  const heatmap = useMemo(() => buildHeatmapGrid(activity, new Date(), 16), [activity]);
  const dailyProblem = useMemo(
    () => pickDailyProblem(sheetProblems, stats, todayKey),
    [sheetProblems, stats, todayKey]
  );
  const reviewQueue = useMemo(
    () => buildReviewQueue(sheetProblems, stats, reviews, bookmarks),
    [sheetProblems, stats, reviews, bookmarks]
  );
  const pct = summary.totalCount ? Math.round((summary.solvedCount / summary.totalCount) * 100) : 0;

  const handleRateReview = (problemId: string, rating: ReviewRating) => {
    const next = saveReviewRating(problemId, rating);
    setReviews(next);
    toast.success(
      rating === 'retry'
        ? 'Scheduled retry for tomorrow.'
        : rating === 'easy'
          ? 'Pushed forward — nice mastery!'
          : 'Review logged — next check scheduled.'
    );
  };

  const visibleRows = summary.rows.filter((row) => {
    if (rowFilter === 'Solved') return row.solved;
    if (rowFilter === 'In progress') return !row.solved && row.attempts > 0;
    return true;
  });

  const handleSheetChange = (nextSheet: SheetId) => {
    router.replace(`/progress${sheetQuery(nextSheet)}`, { scroll: false });
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(formatDebriefMarkdown(summary, sheetMeta.label));
      toast.success('Copied Markdown debrief to clipboard.');
    } catch {
      toast.error('Clipboard unavailable in this browser context.');
    }
  };

  const handleExportJson = () => {
    const backup = buildWorkspaceBackup();
    const datePart = backup.exportedAt.slice(0, 10);
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pairvoice-backup-${datePart}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported full workspace backup (progress, code, notes, bookmarks).');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Backup file exceeds the 5 MB limit.');
      return;
    }
    const text = await file.text();
    const parsed = parseWorkspaceBackup(text);
    if (!parsed.ok) {
      toast.error(parsed.error);
      return;
    }
    setPendingImport({ kind: parsed.kind, data: parsed.data, fileName: file.name });
  };

  const confirmImport = (mode: 'merge' | 'replace') => {
    if (!pendingImport) return;
    applyWorkspaceBackup(pendingImport.data, mode);
    const statsCount = Object.keys(pendingImport.data.stats).length;
    const notesCount = Object.keys(pendingImport.data.notes).length;
    const codesCount = Object.keys(pendingImport.data.codes).length;
    const bookmarksCount = Object.keys(pendingImport.data.bookmarks).length;
    setPendingImport(null);
    toast.success(
      `${mode === 'merge' ? 'Merged' : 'Restored'} backup: ${statsCount} problems, ${codesCount} code drafts, ${notesCount} notes, ${bookmarksCount} bookmarks.`
    );
  };

  const solveSuffix = sheetQuery(activeSheet);
  const sectionBase =
    activeSheet === 'neetcode-150'
      ? '/problems?'
      : `/problems?sheet=${encodeURIComponent(activeSheet)}&`;

  return (
    <div className="bg-background text-foreground min-h-svh">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Practice Progress</h1>
            <p className="text-muted-foreground text-sm">
              Track your {sheetMeta.label} completion across sections, difficulties, and hint usage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {confirmClear ? (
              <div className="border-border bg-card flex items-center gap-2 rounded-lg border px-3 py-1">
                <span className="text-muted-foreground text-xs">Clear local progress?</span>
                <Button
                  size="xs"
                  variant="destructive"
                  onClick={() => {
                    resetStats();
                    setConfirmClear(false);
                    toast.success('Local progress cleared.');
                  }}
                >
                  Confirm
                </Button>
                <Button size="xs" variant="ghost" onClick={() => setConfirmClear(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setConfirmClear(true)}>
                <TrashIcon /> Reset
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => void handleImportFile(e)}
            />
            <Button size="sm" variant="outline" onClick={() => void handleCopyMarkdown()}>
              <CopyIcon /> Copy Markdown
            </Button>
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
              <UploadSimpleIcon /> Import Backup
            </Button>
            <Button size="sm" onClick={handleExportJson}>
              <DownloadSimpleIcon /> Export Backup
            </Button>
          </div>
        </div>

        {pendingImport && (
          <div className="border-border bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold">
                Ready to import <span className="font-mono">{pendingImport.fileName}</span> (
                {pendingImport.kind === 'legacy-debrief' ? 'legacy debrief' : 'full backup'})
              </div>
              <div className="text-muted-foreground">
                {Object.keys(pendingImport.data.stats).length} problems ·{' '}
                {Object.keys(pendingImport.data.codes).length} code drafts ·{' '}
                {Object.keys(pendingImport.data.notes).length} notes ·{' '}
                {Object.keys(pendingImport.data.bookmarks).length} bookmarks
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="xs" onClick={() => confirmImport('merge')}>
                Merge (recommended)
              </Button>
              <Button size="xs" variant="destructive" onClick={() => confirmImport('replace')}>
                Replace all
              </Button>
              <Button size="xs" variant="ghost" onClick={() => setPendingImport(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Sheet Switcher */}
        <div
          className="border-border bg-card inline-flex flex-wrap gap-1 rounded-xl border p-1"
          role="tablist"
          aria-label="Progress sheet selector"
        >
          {SHEETS.map((sheet) => {
            const active = activeSheet === sheet.id;
            return (
              <button
                key={sheet.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSheetChange(sheet.id)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {sheet.label}
              </button>
            );
          })}
        </div>

        {/* Cross-Device Workspace Sync */}
        <SyncCard />

        {/* Daily Challenge & Activity Heatmap */}
        <div className="grid gap-4 lg:grid-cols-3">
          {dailyProblem && (
            <div className="border-border bg-card flex flex-col justify-between gap-4 rounded-xl border p-5">
              <div className="space-y-1">
                <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold uppercase">
                  <CalendarCheckIcon weight="duotone" className="text-primary size-4" />
                  Daily Problem · {todayKey}
                </div>
                <div className="text-lg font-bold">{dailyProblem.title}</div>
                <div className="text-muted-foreground text-xs">
                  {dailyProblem.section} · {dailyProblem.difficulty} · {dailyProblem.topic}
                </div>
              </div>
              <Button asChild size="sm">
                <Link href={`/solve/${dailyProblem.id}${solveSuffix}`}>
                  Solve Today&apos;s Pick <ArrowRightIcon weight="bold" />
                </Link>
              </Button>
            </div>
          )}

          <div className="border-border bg-card rounded-xl border p-5 lg:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase">16-Week Activity Heatmap</div>
              <div className="text-muted-foreground flex items-center gap-1 font-mono text-[10px]">
                <span>Less</span>
                <span className="bg-muted size-2.5 rounded-[2px]" />
                <span className="size-2.5 rounded-[2px] bg-emerald-500/25" />
                <span className="size-2.5 rounded-[2px] bg-emerald-500/50" />
                <span className="size-2.5 rounded-[2px] bg-emerald-500/75" />
                <span className="size-2.5 rounded-[2px] bg-emerald-500" />
                <span>More</span>
              </div>
            </div>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {heatmap.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((cell) => (
                    <span
                      key={cell.dateKey}
                      title={`${cell.dateKey}: ${cell.count} action${cell.count === 1 ? '' : 's'}`}
                      className={cn(
                        'size-3 rounded-[2px] transition-colors',
                        cell.level === 0 && 'bg-muted',
                        cell.level === 1 && 'bg-emerald-500/25',
                        cell.level === 2 && 'bg-emerald-500/50',
                        cell.level === 3 && 'bg-emerald-500/75',
                        cell.level === 4 && 'bg-emerald-500'
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Spaced Repetition Review Queue */}
        <div className="border-border bg-card space-y-3 rounded-xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Spaced Repetition Queue</h2>
              <p className="text-muted-foreground text-xs">
                Re-solve problems on a 1 / 3 / 7 / 30-day cycle to lock in patterns long-term.
              </p>
            </div>
            <div className="text-muted-foreground font-mono text-[11px]">
              {reviewQueue.due.length} due · {reviewQueue.upcoming.length} upcoming ·{' '}
              {reviewQueue.masteredCount} mastered
            </div>
          </div>

          {reviewQueue.due.length === 0 ? (
            <p className="text-muted-foreground text-xs">
              All caught up! Solve a problem or bookmark one to schedule future reviews.
            </p>
          ) : (
            <div className="space-y-2">
              {reviewQueue.due.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="border-border bg-muted/20 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/solve/${item.id}${solveSuffix}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {item.title}
                    </Link>
                    <div className="text-muted-foreground text-[11px]">
                      {item.section} · {item.reason}
                      {item.overdueDays > 0 ? ` · ${item.overdueDays}d overdue` : ' · Due today'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => handleRateReview(item.id, 'retry')}
                    >
                      Retry (1d)
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleRateReview(item.id, 'good')}
                    >
                      Good
                    </Button>
                    <Button size="xs" onClick={() => handleRateReview(item.id, 'easy')}>
                      Easy
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="border-border bg-card rounded-xl border p-5">
            <div className="text-muted-foreground text-xs font-semibold uppercase">Overall</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold">{summary.solvedCount}</span>
              <span className="text-muted-foreground font-mono text-sm">
                / {summary.totalCount} ({pct}%)
              </span>
            </div>
            <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
              <div className="bg-primary h-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-muted-foreground mt-2 font-mono text-[11px]">
              {summary.totalAttempts} runs · {summary.totalHintsAccepted} hints accepted
            </div>
          </div>

          <div className="border-border bg-card rounded-xl border p-5">
            <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold uppercase">
              <FireIcon weight="fill" className="size-3.5 text-amber-500" />
              Streak &amp; Activity
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold">{streaks.currentStreak}</span>
              <span className="text-muted-foreground font-mono text-sm">
                day{streaks.currentStreak === 1 ? '' : 's'}
              </span>
            </div>
            <div className="text-muted-foreground mt-3 font-mono text-[11px]">
              Best: {streaks.longestStreak}d · Active: {streaks.totalActiveDays}d
            </div>
            <div className="text-muted-foreground mt-1 font-mono text-[11px]">
              Today: {streaks.todayCount} action{streaks.todayCount === 1 ? '' : 's'}
            </div>
          </div>

          {(
            [
              ['Easy', 'text-emerald-600 dark:text-emerald-400', 'bg-emerald-500'],
              ['Medium', 'text-amber-600 dark:text-amber-400', 'bg-amber-500'],
              ['Hard', 'text-rose-600 dark:text-rose-400', 'bg-rose-500'],
            ] as const
          ).map(([level, textColor, barColor]) => {
            const d = summary.byDifficulty[level];
            const dPct = d.total ? Math.round((d.solved / d.total) * 100) : 0;
            return (
              <div key={level} className="border-border bg-card rounded-xl border p-5">
                <div className={cn('text-xs font-semibold uppercase', textColor)}>{level}</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold">{d.solved}</span>
                  <span className="text-muted-foreground font-mono text-sm">/ {d.total}</span>
                </div>
                <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
                  <div
                    className={cn('h-full transition-all', barColor)}
                    style={{ width: `${dPct}%` }}
                  />
                </div>
                <div className="text-muted-foreground mt-2 font-mono text-[11px]">
                  {dPct}% complete
                </div>
              </div>
            );
          })}
        </div>

        {summary.focusTopics.length > 0 && (
          <div className="border-border bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-3.5 text-sm">
            <div>
              <span className="text-muted-foreground mr-2 text-xs font-semibold uppercase">
                Review next:
              </span>
              <span className="font-medium">{summary.focusTopics.join(', ')}</span>
            </div>
            <Link
              href={`/problems${solveSuffix}`}
              className="text-primary inline-flex items-center gap-1 text-xs font-semibold hover:underline"
            >
              Jump back in <ArrowRightIcon weight="bold" />
            </Link>
          </div>
        )}

        {/* Section Mastery Grid */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">
            Section Mastery ({summary.bySection.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.bySection.map((sec) => {
              const sPct = sec.total ? Math.round((sec.solved / sec.total) * 100) : 0;
              return (
                <Link
                  key={sec.section}
                  href={`${sectionBase}section=${encodeURIComponent(sec.section)}`}
                  className="border-border bg-card hover:border-primary/40 space-y-2 rounded-xl border p-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-semibold">{sec.section}</span>
                    <span className="text-muted-foreground shrink-0 font-mono text-xs">
                      {sec.solved}/{sec.total}
                    </span>
                  </div>
                  <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${sPct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Activity Table */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">Problem Breakdown</h2>
            <div className="border-border bg-card flex rounded-lg border p-1" role="group">
              {(['All', 'Solved', 'In progress'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRowFilter(tab)}
                  aria-pressed={rowFilter === tab}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    rowFilter === tab
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="border-border bg-card overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground border-border border-b">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Problem</th>
                  <th className="px-3 py-2.5 font-medium">Section</th>
                  <th className="px-3 py-2.5 font-medium">Level</th>
                  <th className="px-3 py-2.5 text-right font-medium">Runs</th>
                  <th className="px-3 py-2.5 text-right font-medium">Hints</th>
                  <th className="px-4 py-2.5 text-right font-medium">Best ms</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-muted-foreground px-4 py-8 text-center">
                      No problems in this filter yet.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5">
                        <Link
                          href={`/solve/${row.id}${solveSuffix}`}
                          className="inline-flex items-center gap-1.5 font-medium hover:underline"
                        >
                          {row.solved && (
                            <CheckCircleIcon weight="fill" className="size-3.5 text-emerald-500" />
                          )}
                          <span>{row.title}</span>
                        </Link>
                      </td>
                      <td className="text-muted-foreground px-3 py-2.5">{row.section}</td>
                      <td className="text-muted-foreground px-3 py-2.5">{row.difficulty}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{row.attempts}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{row.hintsAccepted}</td>
                      <td className="px-4 py-2.5 text-right font-mono">
                        {typeof row.bestDurationMs === 'number' ? row.bestDurationMs : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
