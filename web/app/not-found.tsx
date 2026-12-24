import Link from 'next/link';
import { ArrowLeftIcon, CompassIcon } from '@phosphor-icons/react/dist/ssr';
import { SiteHeader } from '@/components/pairvoice/site-header';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="bg-background text-foreground flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <div className="bg-muted text-primary flex size-12 items-center justify-center rounded-xl">
          <CompassIcon weight="duotone" className="size-6" />
        </div>
        <div className="text-muted-foreground font-mono text-xs font-semibold tracking-wider uppercase">
          404 · Not found
        </div>
        <h1 className="text-2xl font-bold tracking-tight">We couldn&apos;t find that page</h1>
        <p className="text-muted-foreground text-sm">
          The problem ID or route you opened doesn&apos;t exist in the PairVoice catalog. Browse all
          687 verified problems or jump back to the home page.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <Button asChild size="sm">
            <Link href="/problems">Browse problems</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/">
              <ArrowLeftIcon weight="bold" /> Back home
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
