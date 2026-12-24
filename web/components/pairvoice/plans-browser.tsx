'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRightIcon, CalendarCheckIcon, CheckCircleIcon } from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { Button } from '@/components/ui/button';
import { CATALOG_INDEX } from '@/lib/problems';
import { cn } from '@/lib/shadcn/utils';
import { useProgressStats } from '@/lib/storage';
import { STUDY_PLANS, computePlanProgress } from '@/lib/study-plans';

const META_BY_ID = new Map(CATALOG_INDEX.map((p) => [p.id, p]));

const DIFF_STYLE: Record<string, string> = {
  Easy: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-amber-600 dark:text-amber-400',
  Hard: 'text-rose-600 dark:text-rose-400',
};

export function PlansBrowser() {
  const { solved } = useProgressStats();
  const [selectedId, setSelectedId] = useState(STUDY_PLANS[0].id);
  const activePlan = STUDY_PLANS.find((p) => p.id === selectedId) ?? STUDY_PLANS[0];
  const progress = computePlanProgress(activePlan, solved);

  return (
    <div className="bg-background text-foreground min-h-svh">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="space-y-1.5">
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <CalendarCheckIcon weight="duotone" className="text-primary size-8" />
            Study Plans &amp; Prep Tracks
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm">
            Guided timelines and curated focus tracks synced directly with your solved progress
            across all 687 problems.
          </p>
        </div>

        {/* Plan selector cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STUDY_PLANS.map((plan) => {
            const p = computePlanProgress(plan, solved);
            const selected = plan.id === activePlan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedId(plan.id)}
                className={cn(
                  'border-border bg-card flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all',
                  selected ? 'border-primary ring-primary/20 ring-2' : 'hover:border-primary/40'
                )}
              >
                <span className="text-muted-foreground font-mono text-[10px] font-semibold uppercase">
                  {plan.durationLabel}
                </span>
                <span className="text-sm font-bold">{plan.label}</span>
                <p className="text-muted-foreground text-[11px] leading-4">{plan.description}</p>
                <div className="mt-auto space-y-1 pt-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span>
                      {p.solved}/{p.total} solved
                    </span>
                    <span>{p.pct}%</span>
                  </div>
                  <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                    <div
                      className="bg-primary h-full transition-all"
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Plan Day-by-Day */}
        <section className="border-border bg-card space-y-4 rounded-2xl border p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">{activePlan.label}</h2>
              <p className="text-muted-foreground text-xs">{activePlan.description}</p>
            </div>
            <span className="bg-primary/10 text-primary rounded-full px-3 py-1 font-mono text-xs font-semibold">
              {progress.solved}/{progress.total} ({progress.pct}%)
            </span>
          </div>

          <div className="divide-border divide-y">
            {activePlan.days.map((day) => {
              const allDone = day.problemIds.every((id) => solved[id]);
              return (
                <div
                  key={day.day}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold',
                        allDone
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {allDone ? <CheckCircleIcon weight="fill" className="size-4" /> : day.day}
                    </span>
                    <div className="text-sm font-semibold">
                      {activePlan.category === 'timeline' ? `Day ${day.day} · ` : ''}
                      {day.title}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {day.problemIds.map((id) => {
                      const meta = META_BY_ID.get(id);
                      const done = Boolean(solved[id]);
                      return (
                        <Button key={id} size="xs" variant={done ? 'secondary' : 'outline'} asChild>
                          <Link href={`/solve/${id}`}>
                            {done && (
                              <CheckCircleIcon weight="fill" className="size-3 text-emerald-500" />
                            )}
                            <span>{meta?.title ?? id}</span>
                            {meta && (
                              <span
                                className={cn('font-mono text-[9px]', DIFF_STYLE[meta.difficulty])}
                              >
                                {meta.difficulty[0]}
                              </span>
                            )}
                            {!done && <ArrowRightIcon className="size-3 opacity-60" />}
                          </Link>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
