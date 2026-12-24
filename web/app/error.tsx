'use client';

import Link from 'next/link';
import { WarningCircleIcon } from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-xl">
        <WarningCircleIcon weight="duotone" className="size-6" />
      </div>
      <div className="text-muted-foreground font-mono text-xs font-semibold tracking-wider uppercase">
        Unexpected error
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        {error.message || 'An unexpected error interrupted this page. Your local data is safe.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        <Button size="sm" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/problems">Back to problems</Link>
        </Button>
      </div>
    </div>
  );
}
