import { NextResponse } from 'next/server';
import rawHints from '@/lib/hints.generated.json';

export const runtime = 'nodejs';
export const revalidate = 0;

export interface ProblemHints {
  id: string;
  title: string;
  section: string;
  signature: string;
  insight: string;
  pitfalls: string[];
  hintLadder: string[];
  optimal: string;
}

const HINTS_BY_ID = rawHints as Record<string, ProblemHints>;

export function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const problemId = searchParams.get('problemId')?.trim() ?? '';

  if (!problemId) {
    return NextResponse.json(
      { error: 'problemId query parameter is required.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!Object.prototype.hasOwnProperty.call(HINTS_BY_ID, problemId)) {
    return NextResponse.json(
      { error: 'Hints not found for this problem.' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  return NextResponse.json(HINTS_BY_ID[problemId], {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
