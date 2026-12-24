'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRightIcon,
  CaretDownIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CircleIcon,
  MagnifyingGlassIcon,
  StarIcon,
  TrophyIcon,
} from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { Button } from '@/components/ui/button';
import { CATALOG_INDEX, type ProblemIndexEntry, groupBySection } from '@/lib/problems';
import { type DifficultyFilter, filterProblems } from '@/lib/progress';
import { cn } from '@/lib/shadcn/utils';
import {
  SHEETS,
  type SheetId,
  concreteSheetShort,
  getSheetMeta,
  parseSheetId,
  resolveForSheet,
  sheetQuery,
} from '@/lib/sheets';
import { useBookmarks, useProgressStats } from '@/lib/storage';

const DIFFICULTIES: DifficultyFilter[] = ['All', 'Easy', 'Medium', 'Hard'];
type StatusFilter = 'All' | 'Todo' | 'Solved' | 'Starred';

const DIFFICULTY_BADGE: Record<ProblemIndexEntry['difficulty'], string> = {
  Easy: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Hard: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
};

export function ProblemsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSheet = parseSheetId(searchParams.get('sheet'));
  const initialSection = searchParams.get('section') ?? 'All';
  const { stats, solved } = useProgressStats();
  const { bookmarks, toggleBookmark } = useBookmarks();

  const sheetProblems = useMemo(() => resolveForSheet(CATALOG_INDEX, activeSheet), [activeSheet]);
  const allSections = useMemo(() => groupBySection(sheetProblems), [sheetProblems]);
  const sheetMeta = getSheetMeta(activeSheet);

  const [sectionFilter, setSectionFilter] = useState(initialSection);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    if (initialSection !== 'All') return { [initialSection]: true };
    return Object.fromEntries(allSections.slice(0, 3).map((s) => [s.section, true]));
  });

  const handleSheetChange = (nextSheet: SheetId) => {
    setSectionFilter('All');
    const nextSections = groupBySection(resolveForSheet(CATALOG_INDEX, nextSheet));
    setExpanded(Object.fromEntries(nextSections.slice(0, 3).map((s) => [s.section, true])));
    router.replace(`/problems${sheetQuery(nextSheet)}`, { scroll: false });
  };

  const sheetCounts = useMemo(
    () =>
      Object.fromEntries(
        SHEETS.map((s) => [s.id, resolveForSheet(CATALOG_INDEX, s.id).length])
      ) as Record<SheetId, number>,
    []
  );

  const filtered = useMemo(() => {
    const base = filterProblems(sheetProblems, { difficulty, query });
    return base.filter((p) => {
      if (sectionFilter !== 'All' && p.section !== sectionFilter) return false;
      if (statusFilter === 'Solved' && !solved[p.id]) return false;
      if (statusFilter === 'Todo' && solved[p.id]) return false;
      if (statusFilter === 'Starred' && !bookmarks[p.id]) return false;
      return true;
    });
  }, [sheetProblems, difficulty, query, sectionFilter, statusFilter, solved, bookmarks]);

  const grouped = useMemo(() => groupBySection(filtered), [filtered]);
  const sectionTotals = useMemo(() => {
    const map = new Map<string, { solved: number; total: number }>();
    for (const p of sheetProblems) {
      const entry = map.get(p.section) ?? { solved: 0, total: 0 };
      entry.total += 1;
      if (solved[p.id]) entry.solved += 1;
      map.set(p.section, entry);
    }
    return map;
  }, [sheetProblems, solved]);

  const solvedCount = sheetProblems.filter((p) => solved[p.id]).length;
  const pct = sheetProblems.length ? Math.round((solvedCount / sheetProblems.length) * 100) : 0;
  const isFiltering =
    difficulty !== 'All' ||
    statusFilter !== 'All' ||
    sectionFilter !== 'All' ||
    query.trim() !== '';

  const clearFilters = () => {
    setDifficulty('All');
    setStatusFilter('All');
    setSectionFilter('All');
    setQuery('');
  };

  const solveSuffix = sheetQuery(activeSheet);

  return (
    <div className="bg-background text-foreground min-h-svh">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{sheetMeta.label}</h1>
              <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                {sheetMeta.badge}
              </span>
            </div>
            <p className="text-muted-foreground text-sm">{sheetMeta.description}</p>
          </div>
          <Button variant="outline" size="sm" asChild className="rounded-full">
            <Link href={`/progress${solveSuffix}`}>
              <TrophyIcon weight="fill" className="text-amber-500" />
              {solvedCount}/{sheetProblems.length} solved ({pct}%)
            </Link>
          </Button>
        </div>

        {/* Sheet Switcher */}
        <div
          className="border-border bg-card inline-flex flex-wrap gap-1 rounded-xl border p-1"
          role="tablist"
          aria-label="Study sheet selector"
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
                  'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <span>{sheet.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                    active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted'
                  )}
                >
                  {sheetCounts[sheet.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Overall Progress Bar */}
        <div className="border-border bg-card rounded-xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold">{sheetMeta.label} mastery</span>
            <span className="text-muted-foreground font-mono">
              Showing {filtered.length} of {sheetProblems.length} problems across{' '}
              {allSections.length} sections
            </span>
          </div>
          <div className="bg-muted mt-2.5 h-2 overflow-hidden rounded-full">
            <div className="bg-primary h-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Search problems</span>
            <MagnifyingGlassIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, topic, subtopic, or section…"
              className="border-border bg-card w-full rounded-lg border py-2 pr-3 pl-9 text-sm focus:outline-none"
            />
          </label>

          <select
            aria-label="Filter by section"
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="border-border bg-card rounded-lg border px-3 py-2 text-sm"
          >
            <option value="All">All {allSections.length} sections</option>
            {allSections.map((s) => (
              <option key={s.section} value={s.section}>
                {String(s.sectionOrder).padStart(2, '0')}. {s.section}
              </option>
            ))}
          </select>

          <div className="border-border bg-card flex rounded-lg border p-1" role="group">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                aria-pressed={difficulty === level}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  difficulty === level
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {level}
              </button>
            ))}
          </div>

          <div className="border-border bg-card flex rounded-lg border p-1" role="group">
            {(['All', 'Todo', 'Solved', 'Starred'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                aria-pressed={statusFilter === s}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  statusFilter === s
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {s}
              </button>
            ))}
          </div>

          {isFiltering && (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {/* Section Cards */}
        {grouped.length === 0 ? (
          <div className="border-border bg-card rounded-xl border py-16 text-center">
            <p className="text-sm font-medium">No problems match your filters.</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={clearFilters}>
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map((group) => {
              const isOpen = isFiltering || Boolean(expanded[group.section]);
              const totals = sectionTotals.get(group.section) ?? { solved: 0, total: 0 };
              const secPct = totals.total ? Math.round((totals.solved / totals.total) * 100) : 0;

              return (
                <section
                  key={group.section}
                  className="border-border bg-card overflow-hidden rounded-xl border"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [group.section]: !prev[group.section] }))
                    }
                    aria-expanded={isOpen}
                    className="hover:bg-muted/30 flex w-full items-center gap-3 px-5 py-4 text-left transition-colors"
                  >
                    {isOpen ? (
                      <CaretDownIcon weight="bold" className="text-muted-foreground size-4" />
                    ) : (
                      <CaretRightIcon weight="bold" className="text-muted-foreground size-4" />
                    )}
                    <span className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold">
                      {String(group.sectionOrder).padStart(2, '0')}
                    </span>
                    <h2 className="flex-1 text-base font-semibold tracking-tight">
                      {group.section}
                    </h2>
                    <div className="hidden w-32 items-center gap-2 sm:flex">
                      <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
                        <div
                          className="h-full bg-emerald-500 transition-all"
                          style={{ width: `${secPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-muted-foreground w-12 text-right font-mono text-xs">
                      {totals.solved}/{totals.total}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-border divide-border divide-y border-t">
                      {group.problems.map((p) => {
                        const entry = stats[p.id];
                        return (
                          <div
                            key={p.id}
                            className="group hover:bg-muted/40 flex items-center gap-2 px-4 py-2.5 text-sm transition-colors sm:gap-3 sm:px-5"
                          >
                            <button
                              type="button"
                              onClick={() => toggleBookmark(p.id)}
                              aria-label={bookmarks[p.id] ? 'Remove bookmark' : 'Bookmark problem'}
                              aria-pressed={Boolean(bookmarks[p.id])}
                              className="text-muted-foreground/50 shrink-0 rounded p-0.5 transition-colors hover:text-amber-500"
                            >
                              <StarIcon
                                weight={bookmarks[p.id] ? 'fill' : 'regular'}
                                className={cn('size-4', bookmarks[p.id] && 'text-amber-500')}
                              />
                            </button>
                            <Link
                              href={`/solve/${p.id}${solveSuffix}`}
                              className="flex min-w-0 flex-1 items-center gap-3"
                            >
                              {solved[p.id] ? (
                                <CheckCircleIcon
                                  weight="fill"
                                  className="size-4.5 shrink-0 text-emerald-500"
                                />
                              ) : (
                                <CircleIcon className="text-muted-foreground/50 size-4.5 shrink-0" />
                              )}
                              <span className="min-w-0 flex-1 truncate font-medium group-hover:underline">
                                {p.title}
                              </span>
                              {p.subtopic && (
                                <span className="border-border bg-muted/50 text-muted-foreground hidden rounded-md border px-2 py-0.5 text-[10px] font-medium xl:inline">
                                  {p.subtopic}
                                </span>
                              )}
                              <div className="hidden items-center gap-1 lg:flex">
                                {p.sheets.map((sid) => (
                                  <span
                                    key={sid}
                                    className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono text-[10px]"
                                  >
                                    {concreteSheetShort(sid)}
                                  </span>
                                ))}
                              </div>
                              <span className="text-muted-foreground hidden text-xs md:inline">
                                {p.topic}
                              </span>
                              {entry && entry.attempts > 0 && (
                                <span className="text-muted-foreground hidden font-mono text-[11px] xl:inline">
                                  {entry.attempts} run{entry.attempts === 1 ? '' : 's'}
                                </span>
                              )}
                              <span
                                className={cn(
                                  'w-16 rounded-full py-0.5 text-center text-[11px] font-semibold',
                                  DIFFICULTY_BADGE[p.difficulty]
                                )}
                              >
                                {p.difficulty}
                              </span>
                              <ArrowRightIcon
                                weight="bold"
                                className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                              />
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
