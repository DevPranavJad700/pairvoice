import type { ProblemRef, StatsMap } from './progress';

export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 30] as const;
export const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReviewEntry {
  /** Index into REVIEW_INTERVALS_DAYS (0=1d, 1=3d, 2=7d, 3=30d). */
  stage: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export type ReviewsMap = Record<string, ReviewEntry>;
export type ReviewRating = 'retry' | 'good' | 'easy';

export interface ReviewQueueItem {
  id: string;
  title: string;
  section: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  stage: number;
  intervalDays: number;
  dueAt: number;
  overdueDays: number;
  isDue: boolean;
  reason: string;
}

export interface ReviewQueueSummary {
  due: ReviewQueueItem[];
  upcoming: ReviewQueueItem[];
  masteredCount: number;
}

function clampStage(stage: number): number {
  return Math.max(0, Math.min(REVIEW_INTERVALS_DAYS.length - 1, Math.floor(stage)));
}

export function applyReviewRating(
  reviews: ReviewsMap,
  problemId: string,
  rating: ReviewRating,
  now = Date.now()
): ReviewsMap {
  const prevStage = reviews[problemId]?.stage ?? 0;
  const nextStage =
    rating === 'retry'
      ? 0
      : rating === 'easy'
        ? clampStage(prevStage + 2)
        : clampStage(prevStage + 1);
  const days = REVIEW_INTERVALS_DAYS[nextStage];
  return {
    ...reviews,
    [problemId]: {
      stage: nextStage,
      nextReviewAt: now + days * DAY_MS,
      lastReviewedAt: now,
    },
  };
}

export function buildReviewQueue(
  problems: ProblemRef[],
  stats: StatsMap,
  reviews: ReviewsMap,
  bookmarks: Record<string, boolean>,
  now = Date.now()
): ReviewQueueSummary {
  const due: ReviewQueueItem[] = [];
  const upcoming: ReviewQueueItem[] = [];
  let masteredCount = 0;

  for (const p of problems) {
    const st = stats[p.id];
    const rv = reviews[p.id];
    if (!st?.solved && !rv) continue;

    let stage: number;
    let dueAt: number;
    let reason: string;

    if (rv) {
      stage = clampStage(rv.stage);
      dueAt = rv.nextReviewAt;
      reason =
        stage === 0 ? 'Marked for retry' : `Scheduled ${REVIEW_INTERVALS_DAYS[stage]}-day review`;
    } else {
      const struggled = st.attempts >= 3 || st.hintsAccepted >= 2 || Boolean(bookmarks[p.id]);
      stage = struggled ? 0 : 1;
      const anchor = st.passedAt ?? now;
      dueAt = anchor + REVIEW_INTERVALS_DAYS[stage] * DAY_MS;
      reason = bookmarks[p.id]
        ? 'Bookmarked for revision'
        : struggled
          ? `Struggled (${st.attempts} runs, ${st.hintsAccepted} hints)`
          : 'Solved cleanly — reinforcement check';
    }

    const intervalDays = REVIEW_INTERVALS_DAYS[stage];
    const isDue = dueAt <= now;
    const overdueDays = isDue ? Math.max(0, Math.floor((now - dueAt) / DAY_MS)) : 0;

    const item: ReviewQueueItem = {
      id: p.id,
      title: p.title,
      section: p.section ?? 'General',
      difficulty: p.difficulty,
      stage,
      intervalDays,
      dueAt,
      overdueDays,
      isDue,
      reason,
    };

    if (isDue) {
      due.push(item);
    } else if (stage === REVIEW_INTERVALS_DAYS.length - 1 && dueAt - now > 7 * DAY_MS) {
      masteredCount += 1;
    } else if (dueAt - now <= 7 * DAY_MS) {
      upcoming.push(item);
    }
  }

  due.sort((a, b) => a.dueAt - b.dueAt);
  upcoming.sort((a, b) => a.dueAt - b.dueAt);

  return { due, upcoming, masteredCount };
}
