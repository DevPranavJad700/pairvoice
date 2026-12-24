import { Suspense } from 'react';
import { ProgressDashboard } from '@/components/pairvoice/progress-dashboard';

export default function ProgressPage() {
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground flex min-h-svh items-center justify-center text-sm">
          Loading progress dashboard…
        </div>
      }
    >
      <ProgressDashboard />
    </Suspense>
  );
}
