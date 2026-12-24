import type { ProblemRef, StatsMap } from './progress';

/** Maps local calendar date ("YYYY-MM-DD") to total recorded practice actions that day. */
export type ActivityMap = Record<string, number>;

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  todayCount: number;
}

export interface HeatmapCell {
  dateKey: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function toDateKey(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function recordActivityDay(map: ActivityMap, dateKey = toDateKey(), delta = 1): ActivityMap {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || delta <= 0) return map;
  return {
    ...map,
    [dateKey]: (map[dateKey] ?? 0) + delta,
  };
}

function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
}

export function mergeActivityFromTimestamps(
  existing: ActivityMap,
  timestamps: number[]
): ActivityMap {
  const next: ActivityMap = { ...existing };
  for (const ts of timestamps) {
    if (!Number.isFinite(ts) || ts <= 0) continue;
    const key = toDateKey(new Date(ts));
    if (!next[key]) next[key] = 1;
  }
  return next;
}

export function computeStreaks(map: ActivityMap, todayKey = toDateKey()): StreakSummary {
  const activeKeys = Object.entries(map)
    .filter(([, count]) => count > 0)
    .map(([k]) => k)
    .sort();

  const activeSet = new Set(activeKeys);
  const todayCount = map[todayKey] ?? 0;

  let currentStreak = 0;
  let cursor = activeSet.has(todayKey) ? todayKey : addDays(todayKey, -1);
  while (activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  let longestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of activeKeys) {
    if (prev && addDays(prev, 1) === key) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = key;
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: activeKeys.length,
    todayCount,
  };
}

function levelForCount(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

export function buildHeatmapGrid(
  map: ActivityMap,
  today = new Date(),
  weeks = 16
): HeatmapCell[][] {
  const totalDays = weeks * 7;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - (totalDays - 1));

  const cols: HeatmapCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start);
      dt.setDate(start.getDate() + w * 7 + d);
      const dateKey = toDateKey(dt);
      const count = map[dateKey] ?? 0;
      col.push({ dateKey, count, level: levelForCount(count) });
    }
    cols.push(col);
  }
  return cols;
}

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickDailyProblem<T extends ProblemRef>(
  problems: T[],
  stats: StatsMap,
  todayKey = toDateKey()
): T | null {
  if (problems.length === 0) return null;
  const unsolved = problems.filter((p) => !stats[p.id]?.solved);
  const pool = unsolved.length > 0 ? unsolved : problems;
  const idx = hashString(`pairvoice-daily:${todayKey}`) % pool.length;
  return pool[idx];
}
