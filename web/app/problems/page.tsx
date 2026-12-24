import { Suspense } from 'react';
import { ProblemsBrowser } from '@/components/pairvoice/problems-browser';

export default function ProblemsPage() {
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground flex min-h-svh items-center justify-center text-sm">
          Loading problem library…
        </div>
      }
    >
      <ProblemsBrowser />
    </Suspense>
  );
}
