import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { SolveWorkspace } from '@/components/pairvoice/solve-workspace';
import { getServerProblem } from '@/lib/problems-server';

interface SolvePageProps {
  params: Promise<{ id: string }>;
}

export default async function SolvePage({ params }: SolvePageProps) {
  const { id } = await params;
  const problem = getServerProblem(id);
  if (!problem) {
    notFound();
  }
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground flex min-h-svh items-center justify-center text-sm">
          Loading workspace…
        </div>
      }
    >
      <SolveWorkspace problem={problem} />
    </Suspense>
  );
}
