'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSessionContext } from '@livekit/components-react';
import { MicrophoneIcon, TrophyIcon } from '@phosphor-icons/react/dist/ssr';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { Button } from '@/components/ui/button';
import { CATALOG_INDEX } from '@/lib/problems';
import { cn } from '@/lib/shadcn/utils';
import { useProgressStats } from '@/lib/storage';

const NAV_ITEMS = [
  { href: '/problems', label: 'Problems' },
  { href: '/patterns', label: 'Patterns' },
  { href: '/plans', label: 'Plans' },
  { href: '/progress', label: 'Progress' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const session = useSessionContext();
  const { solved, lastProblemId } = useProgressStats();
  const solvedCount = CATALOG_INDEX.filter((p) => solved[p.id]).length;

  return (
    <header className="border-border/80 bg-background/85 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg shadow-xs">
            <MicrophoneIcon weight="fill" className="size-4" />
          </span>
          <span>PairVoice</span>
        </Link>

        <nav aria-label="Main navigation" className="ml-2 flex items-center gap-1 sm:ml-6">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {session.isConnected && (
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 sm:inline-flex dark:text-emerald-400">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live call
            </span>
          )}
          <Link
            href="/progress"
            className="border-border bg-muted/40 hover:bg-muted hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs transition-colors md:inline-flex"
          >
            <TrophyIcon weight="fill" className="size-3.5 text-amber-500" />
            <span>
              {solvedCount}/{CATALOG_INDEX.length}
            </span>
          </Link>
          <ThemeToggle className="w-auto shrink-0" />
          <Button size="sm" asChild className="hidden rounded-full sm:inline-flex">
            <Link href={`/solve/${lastProblemId}`}>Practice</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
