import Link from 'next/link';
import {
  ArrowRightIcon,
  CodeIcon,
  LadderIcon,
  MicrophoneIcon,
  PlayCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { Button } from '@/components/ui/button';
import { LANGUAGES } from '@/lib/languages';
import { CATALOG_INDEX, groupBySection } from '@/lib/problems';
import { resolveForSheet } from '@/lib/sheets';

export default function HomePage() {
  const ncProblems = resolveForSheet(CATALOG_INDEX, 'neetcode-150');
  const striverProblems = resolveForSheet(CATALOG_INDEX, 'striver-a2z');
  const lbProblems = resolveForSheet(CATALOG_INDEX, 'love-babbar-450');
  const ncSections = groupBySection(ncProblems);
  const striverSections = groupBySection(striverProblems);
  const lbSections = groupBySection(lbProblems);
  const sharedCount = CATALOG_INDEX.filter((p) => p.sheets.length >= 2).length;

  const easyCount = CATALOG_INDEX.filter((p) => p.difficulty === 'Easy').length;
  const mediumCount = CATALOG_INDEX.filter((p) => p.difficulty === 'Medium').length;
  const hardCount = CATALOG_INDEX.filter((p) => p.difficulty === 'Hard').length;

  return (
    <div className="bg-background text-foreground min-h-svh">
      <SiteHeader />

      {/* Hero */}
      <section className="pairvoice-hero-bg relative overflow-hidden border-b">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:py-24">
          <div className="space-y-6">
            <div className="border-border bg-background/80 text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur">
              <span className="bg-primary size-1.5 rounded-full" />
              NeetCode 150 · Striver A2Z · Love Babbar 450 · 8 languages
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Practice algorithms with a voice mentor that{' '}
              <span className="text-primary">never spoils the answer.</span>
            </h1>

            <p className="text-muted-foreground max-w-xl text-base leading-7 sm:text-lg">
              Talk through problems naturally while PairVoice watches your code, points at specific
              lines, climbs a 4-rung hint ladder, and dictates at most one line when you are stuck.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild className="rounded-full px-6">
                <Link href="/problems">
                  Explore Study Sheets <ArrowRightIcon weight="bold" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full px-6">
                <Link href="/solve/two-sum">Try Two Sum</Link>
              </Button>
            </div>

            <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-xs">
              <span>{CATALOG_INDEX.length} unique</span>
              <span>·</span>
              <span>{easyCount} Easy</span>
              <span>·</span>
              <span>{mediumCount} Medium</span>
              <span>·</span>
              <span>{hardCount} Hard</span>
            </div>
          </div>

          {/* Stylized Product Preview */}
          <div className="border-border bg-card relative overflow-hidden rounded-2xl border shadow-2xl shadow-black/5 dark:shadow-black/40">
            <div className="border-border bg-muted/40 flex items-center justify-between border-b px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-rose-400/80" />
                <span className="size-2.5 rounded-full bg-amber-400/80" />
                <span className="size-2.5 rounded-full bg-emerald-400/80" />
                <span className="text-muted-foreground ml-2 font-mono text-xs">
                  two-sum · solution.ts
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                Listening
              </span>
            </div>

            <div className="space-y-1 p-5 font-mono text-[13px] leading-6">
              <div>
                <span className="text-muted-foreground mr-4 select-none">1</span>
                <span className="text-primary font-medium">function</span> twoSum(nums:{' '}
                <span className="text-emerald-600 dark:text-emerald-400">number[]</span>, target:{' '}
                <span className="text-emerald-600 dark:text-emerald-400">number</span>) {'{'}
              </div>
              <div className="bg-primary/8 -mx-5 border-l-2 border-l-blue-500 px-5">
                <span className="text-muted-foreground mr-4 select-none">2</span>
                <span className="text-muted-foreground italic">
                  {'  '}const seen = new Map&lt;number, number&gt;();
                </span>
                <span className="text-primary ml-3 text-[11px]">⇥ Tab</span>
              </div>
              <div className="-mx-5 bg-amber-500/15 px-5">
                <span className="text-muted-foreground mr-4 select-none">3</span>
                <span>
                  {'  '}
                  <span className="text-primary font-medium">for</span> (let i = 0; i &lt;
                  nums.length; i++) {'{'}
                </span>
                <span className="ml-2 text-xs text-amber-600 italic dark:text-amber-400">
                  ◆ check before inserting?
                </span>
              </div>
              <div>
                <span className="text-muted-foreground mr-4 select-none">4</span>
                {'    '}const need = target - nums[i];
              </div>
              <div>
                <span className="text-muted-foreground mr-4 select-none">5</span>
                {'  '}
                {'}'}
              </div>
              <div>
                <span className="text-muted-foreground mr-4 select-none">6</span>
                {'}'}
              </div>
            </div>

            <div className="border-border bg-muted/30 flex items-start gap-3 border-t px-5 py-4 text-sm">
              <span className="bg-primary text-primary-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full">
                <MicrophoneIcon weight="fill" className="size-3.5" />
              </span>
              <p className="text-muted-foreground leading-6">
                <span className="text-foreground font-semibold">PairVoice · Rung 2/4:</span> Try
                asking yourself whether you have already seen{' '}
                <code className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
                  target - nums[i]
                </code>{' '}
                before storing the current index.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y px-4 sm:grid-cols-4 sm:divide-y-0 sm:px-6">
          {[
            [String(CATALOG_INDEX.length), 'Unique verified problems'],
            [String(sharedCount), 'Shared across both sheets'],
            ['8', 'Coding languages supported'],
            ['14', 'Data-structure harnesses'],
          ].map(([value, label]) => (
            <div key={label} className="px-4 py-7 text-center">
              <div className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</div>
              <div className="text-muted-foreground mt-1 text-xs sm:text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Study Sheets */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Three curated sheets, one synced progress tracker
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Solve an overlapping problem once and it marks complete across NeetCode 150, Striver
            A2Z, and Love Babbar 450 automatically.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Link
            href="/problems?sheet=neetcode-150"
            className="group border-border bg-card hover:border-primary/50 flex flex-col justify-between rounded-2xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Complete · 18 Sections
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  {ncProblems.length} problems
                </span>
              </div>
              <h3 className="text-xl font-bold tracking-tight">NeetCode 150</h3>
              <p className="text-muted-foreground text-sm leading-6">
                High-signal interview pattern roadmap from Arrays &amp; Hashing through 2D Dynamic
                Programming, Intervals, and Bit Manipulation.
              </p>
            </div>
            <div className="text-primary mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Open NeetCode 150{' '}
              <ArrowRightIcon
                weight="bold"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>

          <Link
            href="/problems?sheet=striver-a2z"
            className="group border-border bg-card hover:border-primary/50 flex flex-col justify-between rounded-2xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Complete · 18 Steps
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  {striverProblems.length} problems
                </span>
              </div>
              <h3 className="text-xl font-bold tracking-tight">Striver A2Z DSA Sheet</h3>
              <p className="text-muted-foreground text-sm leading-6">
                Full 18-step foundation-to-advanced curriculum including Sorting, Doubly Linked
                Lists, Binary Search on Answers, and {sharedCount} shared NeetCode problems.
              </p>
            </div>
            <div className="text-primary mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Open Striver A2Z{' '}
              <ArrowRightIcon
                weight="bold"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>

          <Link
            href="/problems?sheet=love-babbar-450"
            className="group border-border bg-card hover:border-primary/50 flex flex-col justify-between rounded-2xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  {lbSections.length} Topics · Synced
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  {lbProblems.length} problems
                </span>
              </div>
              <h3 className="text-xl font-bold tracking-tight">Love Babbar 450</h3>
              <p className="text-muted-foreground text-sm leading-6">
                Classic 15-topic placement sheet covering Array, Matrix, String, Sorting, Trees,
                Greedy, DP, Graphs, and iconic Love Babbar exclusives.
              </p>
            </div>
            <div className="text-primary mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Open Love Babbar 450{' '}
              <ArrowRightIcon
                weight="bold"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: LadderIcon,
              title: 'Guided 4-rung hint ladder',
              body: 'Starts with a question, then names the concept, then describes pseudocode, and only dictates one line as ghost text — hard-capped in Python code.',
            },
            {
              icon: CodeIcon,
              title: '8 languages, smart runner',
              body: 'Write in JavaScript, TypeScript, Python, Java, C++, C, C#, or Rust with idiomatic starters. JS & TS execute instantaneously in a locked-down Web Worker.',
            },
            {
              icon: PlayCircleIcon,
              title: '14 data-structure harnesses',
              body: 'Validates singly and doubly linked lists (including prev pointers), binary trees, cycles, random pointers, graph clones, codecs, and design classes.',
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="border-border bg-card hover:border-primary/40 space-y-3 rounded-xl border p-6 transition-colors"
            >
              <span className="bg-primary/10 text-primary inline-flex size-10 items-center justify-center rounded-lg">
                <Icon weight="duotone" className="size-5" />
              </span>
              <h3 className="font-semibold tracking-tight">{title}</h3>
              <p className="text-muted-foreground text-sm leading-6">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground mr-2 text-xs font-medium uppercase">
            Languages
          </span>
          {LANGUAGES.map((lang) => (
            <span
              key={lang.id}
              className="border-border bg-muted/40 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
            >
              <span>{lang.label}</span>
              {lang.executionMode === 'browser' && (
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">instant</span>
              )}
            </span>
          ))}
        </div>
      </section>

      {/* Roadmaps Grid */}
      <section className="bg-muted/20 border-t">
        <div className="mx-auto max-w-6xl space-y-12 px-4 py-16 sm:px-6 lg:py-20">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Striver A2Z Roadmap
                </h2>
                <p className="text-muted-foreground text-sm">
                  Complete 18-step roadmap from Learn the Basics through Dynamic Programming, Tries,
                  and Advanced Strings.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="rounded-full">
                <Link href="/problems?sheet=striver-a2z">
                  Browse Striver A2Z <ArrowRightIcon weight="bold" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {striverSections.map((group) => (
                <Link
                  key={group.section}
                  href={`/problems?sheet=striver-a2z&section=${encodeURIComponent(group.section)}`}
                  className="group border-border bg-card hover:border-primary/50 flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <span className="bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors">
                    {String(group.sectionOrder).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{group.section}</div>
                    <div className="text-muted-foreground text-xs">
                      {group.problems.length} problems
                    </div>
                  </div>
                  <ArrowRightIcon
                    weight="bold"
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  NeetCode 150 Roadmap
                </h2>
                <p className="text-muted-foreground text-sm">
                  Jump straight into any of the {ncSections.length} topic sections.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="rounded-full">
                <Link href="/problems?sheet=neetcode-150">
                  Browse all 150 <ArrowRightIcon weight="bold" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ncSections.map((group) => (
                <Link
                  key={group.section}
                  href={`/problems?sheet=neetcode-150&section=${encodeURIComponent(group.section)}`}
                  className="group border-border bg-card hover:border-primary/50 flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <span className="bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors">
                    {String(group.sectionOrder).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{group.section}</div>
                    <div className="text-muted-foreground text-xs">
                      {group.problems.length} problems
                    </div>
                  </div>
                  <ArrowRightIcon
                    weight="bold"
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Love Babbar 450 Roadmap
                </h2>
                <p className="text-muted-foreground text-sm">
                  {lbProblems.length} verified problems across {lbSections.length} classic placement
                  topics.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="rounded-full">
                <Link href="/problems?sheet=love-babbar-450">
                  Browse Love Babbar 450 <ArrowRightIcon weight="bold" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lbSections.map((group) => (
                <Link
                  key={group.section}
                  href={`/problems?sheet=love-babbar-450&section=${encodeURIComponent(group.section)}`}
                  className="group border-border bg-card hover:border-primary/50 flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <span className="bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors">
                    {String(group.sectionOrder).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{group.section}</div>
                    <div className="text-muted-foreground text-xs">
                      {group.problems.length} problems
                    </div>
                  </div>
                  <ArrowRightIcon
                    weight="bold"
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs sm:px-6">
          <div className="flex items-center gap-2">
            <MicrophoneIcon weight="fill" className="text-primary size-3.5" />
            <span className="text-foreground font-semibold">PairVoice</span>
            <span>· Built with LiveKit Agents, Next.js 15 &amp; Monaco Editor</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/problems" className="hover:text-foreground">
              Problems
            </Link>
            <Link href="/progress" className="hover:text-foreground">
              Progress
            </Link>
            <Link href="/solve/two-sum" className="hover:text-foreground">
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
