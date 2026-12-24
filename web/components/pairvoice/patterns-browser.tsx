'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CompassIcon,
  WarningIcon,
} from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { VisualizerPanel } from '@/components/pairvoice/visualizer-panel';
import { Button } from '@/components/ui/button';
import { PATTERN_PLAYBOOKS } from '@/lib/playbooks';
import { CATALOG_INDEX } from '@/lib/problems';
import { cn } from '@/lib/shadcn/utils';
import { useProgressStats } from '@/lib/storage';
import type { VisualizerPatternId } from '@/lib/visualizer';

const TITLE_BY_ID = new Map(CATALOG_INDEX.map((p) => [p.id, p.title]));

export function PatternsBrowser() {
  const { solved } = useProgressStats();
  const [templateLang, setTemplateLang] = useState<'js' | 'py'>('js');
  const [vizPattern, setVizPattern] = useState<VisualizerPatternId>('hashmap');

  return (
    <div className="bg-background text-foreground min-h-svh">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
              <CompassIcon weight="duotone" className="text-primary size-8" />
              Pattern Playbooks
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm">
              12 reusable mental models, recognition checklists, traps, and live dry-run traces so
              you spot the right pattern in the first two minutes of an interview.
            </p>
          </div>

          <div className="border-border bg-card inline-flex rounded-lg border p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTemplateLang('js')}
              className={cn(
                'rounded-md px-3 py-1 transition-colors',
                templateLang === 'js'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              JavaScript
            </button>
            <button
              type="button"
              onClick={() => setTemplateLang('py')}
              className={cn(
                'rounded-md px-3 py-1 transition-colors',
                templateLang === 'py'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Python
            </button>
          </div>
        </div>

        {/* Interactive Dry-Run Visualizer */}
        <section className="border-border bg-card/50 space-y-3 rounded-2xl border p-5">
          <div>
            <h2 className="text-base font-semibold">Interactive Dry-Run Visualizer</h2>
            <p className="text-muted-foreground text-xs">
              Pick any core pattern or paste your own custom input to step through pointers, maps,
              stacks, and DP transitions.
            </p>
          </div>
          <VisualizerPanel initialPattern={vizPattern} />
        </section>

        {/* 12 Pattern Playbook Cards */}
        <section className="grid gap-5 md:grid-cols-2">
          {PATTERN_PLAYBOOKS.map((pb) => (
            <article
              key={pb.id}
              className="border-border bg-card flex flex-col gap-4 rounded-2xl border p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold">{pb.title}</h3>
                  <p className="text-muted-foreground mt-0.5 text-xs leading-5">{pb.summary}</p>
                </div>
                <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 font-mono text-[10px]">
                  {pb.complexity}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="text-muted-foreground text-[10px] font-semibold uppercase">
                  How to recognize it
                </div>
                <ul className="space-y-1 text-xs leading-5">
                  {pb.signals.map((sig) => (
                    <li key={sig} className="flex items-start gap-1.5">
                      <CheckCircleIcon
                        weight="fill"
                        className="mt-0.5 size-3.5 shrink-0 text-emerald-500"
                      />
                      <span>{sig}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <pre className="border-border bg-muted/40 overflow-x-auto rounded-xl border p-3 font-mono text-[11px] leading-5">
                <code>{templateLang === 'js' ? pb.jsTemplate : pb.pyTemplate}</code>
              </pre>

              <div className="space-y-1">
                <div className="text-muted-foreground flex items-center gap-1 text-[10px] font-semibold uppercase">
                  <WarningIcon weight="fill" className="size-3 text-rose-500" />
                  Common traps
                </div>
                <ul className="text-muted-foreground list-disc space-y-0.5 pl-4 text-[11px] leading-5">
                  {pb.traps.map((trap) => (
                    <li key={trap}>{trap}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto space-y-2 border-t pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {pb.starterIds.map((id) => (
                    <Link
                      key={id}
                      href={`/solve/${id}`}
                      className={cn(
                        'border-border hover:border-primary inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                        solved[id]
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-muted/30 text-foreground'
                      )}
                    >
                      {solved[id] && <CheckCircleIcon weight="fill" className="size-3" />}
                      {TITLE_BY_ID.get(id) ?? id}
                    </Link>
                  ))}
                </div>
                {pb.visualizer && (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setVizPattern(pb.visualizer!);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Open in Visualizer <ArrowRightIcon weight="bold" />
                  </Button>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
