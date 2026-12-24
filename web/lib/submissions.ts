export type SubmissionKind = 'regular' | 'stress';

export interface SubmissionRecord {
  id: string;
  problemId: string;
  language: string;
  code: string;
  passed: number;
  total: number;
  fatalError?: string;
  durationMs?: number;
  kind: SubmissionKind;
  createdAt: number;
}

export type SubmissionsMap = Record<string, SubmissionRecord[]>;

export const MAX_SUBMISSIONS_PER_PROBLEM = 25;
export const MAX_TOTAL_SUBMISSIONS = 500;
const MAX_DIFF_LINES = 300;
let submissionSeq = 0;

export function isAcceptedSubmission(
  sub: Pick<SubmissionRecord, 'passed' | 'total' | 'fatalError'>
) {
  return !sub.fatalError && sub.total > 0 && sub.passed === sub.total;
}

export function recordSubmission(
  map: SubmissionsMap,
  entry: Omit<SubmissionRecord, 'id'>
): SubmissionsMap {
  const list = map[entry.problemId] ?? [];
  const latest = list[0];

  // Skip exact back-to-back duplicate submissions to avoid spamming history.
  if (
    latest &&
    latest.language === entry.language &&
    latest.code === entry.code &&
    latest.passed === entry.passed &&
    latest.total === entry.total &&
    latest.kind === entry.kind &&
    (latest.fatalError ?? '') === (entry.fatalError ?? '')
  ) {
    return map;
  }

  const record: SubmissionRecord = {
    ...entry,
    id: `sub_${entry.createdAt}_${++submissionSeq}`,
  };

  const nextList = [record, ...list].slice(0, MAX_SUBMISSIONS_PER_PROBLEM);
  const next: SubmissionsMap = { ...map, [entry.problemId]: nextList };

  // Enforce bounded total storage across all problems (drop oldest entries).
  let totalCount = 0;
  for (const entries of Object.values(next)) totalCount += entries.length;
  if (totalCount > MAX_TOTAL_SUBMISSIONS) {
    const flattened = Object.entries(next)
      .flatMap(([pid, entries]) => entries.map((item) => ({ pid, item })))
      .sort((a, b) => b.item.createdAt - a.item.createdAt)
      .slice(0, MAX_TOTAL_SUBMISSIONS);
    const trimmed: SubmissionsMap = {};
    for (const { pid, item } of flattened) {
      if (!trimmed[pid]) trimmed[pid] = [];
      trimmed[pid].push(item);
    }
    return trimmed;
  }

  return next;
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
  oldLine?: number;
  newLine?: number;
}

/**
 * Computes a clean unified line diff between two code snippets.
 * Falls back to index comparison when either snippet exceeds MAX_DIFF_LINES.
 */
export function computeLineDiff(oldCode: string, newCode: string): DiffLine[] {
  const a = oldCode.replace(/\r\n/g, '\n').split('\n');
  const b = newCode.replace(/\r\n/g, '\n').split('\n');

  if (a.length > MAX_DIFF_LINES || b.length > MAX_DIFF_LINES) {
    const out: DiffLine[] = [];
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
      if (a[i] === b[i]) {
        out.push({ type: 'same', text: a[i], oldLine: i + 1, newLine: i + 1 });
      } else {
        if (i < a.length) out.push({ type: 'removed', text: a[i], oldLine: i + 1 });
        if (i < b.length) out.push({ type: 'added', text: b[i], newLine: i + 1 });
      }
    }
    return out;
  }

  const m = a.length;
  const n = b.length;
  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', text: a[i], oldLine: i + 1, newLine: j + 1 });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'removed', text: a[i], oldLine: i + 1 });
      i++;
    } else {
      out.push({ type: 'added', text: b[j], newLine: j + 1 });
      j++;
    }
  }
  while (i < m) {
    out.push({ type: 'removed', text: a[i], oldLine: i + 1 });
    i++;
  }
  while (j < n) {
    out.push({ type: 'added', text: b[j], newLine: j + 1 });
    j++;
  }
  return out;
}
