import type { ActivityMap } from './activity';
import type { InterviewScorecard } from './interview';
import type { LanguageId } from './languages';
import type { MentorMode } from './mentor-mode';
import type { ProblemStats, StatsMap } from './progress';
import type { ReviewsMap } from './spaced-repetition';
import type { SubmissionRecord, SubmissionsMap } from './submissions';
import type { WorkspaceLayoutState } from './workspace-layout';

export interface BackupNormalizers {
  normalizeLanguage?: (raw: string) => LanguageId;
  normalizeMentorMode?: (raw: string) => MentorMode;
  sanitizeLayout?: (raw: unknown) => WorkspaceLayoutState;
}

export const BACKUP_FORMAT = 'pairvoice-backup';
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export interface WorkspaceBackupData {
  stats: StatsMap;
  codes: Record<string, string>;
  notes: Record<string, string>;
  bookmarks: Record<string, boolean>;
  submissions?: SubmissionsMap;
  interviews?: InterviewScorecard[];
  reviews?: ReviewsMap;
  activity?: ActivityMap;
  language?: LanguageId;
  mentorMode?: MentorMode;
  layout?: WorkspaceLayoutState;
}

export interface WorkspaceBackupPayload extends WorkspaceBackupData {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isSafeKey(key: string): boolean {
  return key.length > 0 && !UNSAFE_KEYS.has(key);
}

function sanitizeStats(raw: unknown): StatsMap {
  if (!isPlainObject(raw)) return {};
  const out: StatsMap = {};
  for (const [id, entry] of Object.entries(raw)) {
    if (!isSafeKey(id) || !isPlainObject(entry)) continue;
    const solved = Boolean(entry.solved);
    const attempts =
      typeof entry.attempts === 'number' && Number.isFinite(entry.attempts) && entry.attempts >= 0
        ? Math.floor(entry.attempts)
        : 0;
    const hintsAccepted =
      typeof entry.hintsAccepted === 'number' &&
      Number.isFinite(entry.hintsAccepted) &&
      entry.hintsAccepted >= 0
        ? Math.floor(entry.hintsAccepted)
        : 0;
    const cleaned: ProblemStats = { solved, attempts, hintsAccepted };
    if (
      typeof entry.bestDurationMs === 'number' &&
      Number.isFinite(entry.bestDurationMs) &&
      entry.bestDurationMs >= 0
    ) {
      cleaned.bestDurationMs = entry.bestDurationMs;
    }
    if (
      typeof entry.passedAt === 'number' &&
      Number.isFinite(entry.passedAt) &&
      entry.passedAt > 0
    ) {
      cleaned.passedAt = Math.floor(entry.passedAt);
    }
    out[id] = cleaned;
  }
  return out;
}

function sanitizeStringRecord(raw: unknown): Record<string, string> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeKey(k) && typeof v === 'string') {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeBookmarks(raw: unknown): Record<string, boolean> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeKey(k) && v === true) {
      out[k] = true;
    }
  }
  return out;
}

function sanitizeSubmissions(raw: unknown): SubmissionsMap {
  if (!isPlainObject(raw)) return {};
  const out: SubmissionsMap = {};
  for (const [pid, list] of Object.entries(raw)) {
    if (!isSafeKey(pid) || !Array.isArray(list)) continue;
    const cleaned: SubmissionRecord[] = [];
    for (const item of list.slice(0, 25)) {
      if (!isPlainObject(item)) continue;
      if (typeof item.id !== 'string' || typeof item.code !== 'string') continue;
      if (typeof item.language !== 'string') continue;
      cleaned.push({
        id: item.id,
        problemId: pid,
        language: item.language,
        code: item.code,
        passed:
          typeof item.passed === 'number' && Number.isFinite(item.passed)
            ? Math.max(0, Math.floor(item.passed))
            : 0,
        total:
          typeof item.total === 'number' && Number.isFinite(item.total)
            ? Math.max(0, Math.floor(item.total))
            : 0,
        ...(typeof item.fatalError === 'string' ? { fatalError: item.fatalError } : {}),
        ...(typeof item.durationMs === 'number' && Number.isFinite(item.durationMs)
          ? { durationMs: item.durationMs }
          : {}),
        kind: item.kind === 'stress' ? 'stress' : 'regular',
        createdAt:
          typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
            ? Math.floor(item.createdAt)
            : Date.now(),
      });
    }
    if (cleaned.length > 0) out[pid] = cleaned;
  }
  return out;
}

function sanitizeInterviews(raw: unknown): InterviewScorecard[] {
  if (!Array.isArray(raw)) return [];
  const out: InterviewScorecard[] = [];
  for (const item of raw.slice(0, 100)) {
    if (!isPlainObject(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.problemId !== 'string' ||
      typeof item.totalScore !== 'number' ||
      !Array.isArray(item.categories)
    ) {
      continue;
    }
    out.push(item as unknown as InterviewScorecard);
  }
  return out;
}

function sanitizeReviews(raw: unknown): ReviewsMap {
  if (!isPlainObject(raw)) return {};
  const out: ReviewsMap = {};
  for (const [id, entry] of Object.entries(raw)) {
    if (!isSafeKey(id) || !isPlainObject(entry)) continue;
    if (
      typeof entry.stage === 'number' &&
      Number.isFinite(entry.stage) &&
      typeof entry.nextReviewAt === 'number' &&
      Number.isFinite(entry.nextReviewAt) &&
      typeof entry.lastReviewedAt === 'number' &&
      Number.isFinite(entry.lastReviewedAt)
    ) {
      out[id] = {
        stage: Math.max(0, Math.min(3, Math.floor(entry.stage))),
        nextReviewAt: Math.floor(entry.nextReviewAt),
        lastReviewedAt: Math.floor(entry.lastReviewedAt),
      };
    }
  }
  return out;
}

function sanitizeActivity(raw: unknown): ActivityMap {
  if (!isPlainObject(raw)) return {};
  const out: ActivityMap = {};
  for (const [dateKey, count] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
    if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
      out[dateKey] = Math.floor(count);
    }
  }
  return out;
}

export function createBackupPayload(
  data: WorkspaceBackupData,
  now = new Date(),
  normalizers: BackupNormalizers = {}
): WorkspaceBackupPayload {
  const normLang = normalizers.normalizeLanguage;
  const normMode = normalizers.normalizeMentorMode;
  const normLayout = normalizers.sanitizeLayout;
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    stats: sanitizeStats(data.stats),
    codes: sanitizeStringRecord(data.codes),
    notes: sanitizeStringRecord(data.notes),
    bookmarks: sanitizeBookmarks(data.bookmarks),
    ...(data.submissions ? { submissions: sanitizeSubmissions(data.submissions) } : {}),
    ...(data.interviews ? { interviews: sanitizeInterviews(data.interviews) } : {}),
    ...(data.reviews ? { reviews: sanitizeReviews(data.reviews) } : {}),
    ...(data.activity ? { activity: sanitizeActivity(data.activity) } : {}),
    ...(data.language ? { language: normLang ? normLang(data.language) : data.language } : {}),
    ...(data.mentorMode
      ? { mentorMode: normMode ? normMode(data.mentorMode) : data.mentorMode }
      : {}),
    ...(data.layout ? { layout: normLayout ? normLayout(data.layout) : data.layout } : {}),
  };
}

export type ParseBackupResult =
  | {
      ok: true;
      kind: 'full' | 'legacy-debrief';
      data: WorkspaceBackupData;
    }
  | { ok: false; error: string };

export function parseBackupJson(
  rawText: string,
  normalizers: BackupNormalizers = {}
): ParseBackupResult {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  if (new TextEncoder().encode(rawText).byteLength > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Backup file exceeds the 5 MB limit.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON file.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Backup JSON must be an object.' };
  }

  if (parsed.format === BACKUP_FORMAT) {
    if (parsed.version !== BACKUP_VERSION) {
      return { ok: false, error: `Unsupported backup version: ${String(parsed.version)}.` };
    }
    const normLang = normalizers.normalizeLanguage;
    const normMode = normalizers.normalizeMentorMode;
    const normLayout = normalizers.sanitizeLayout;
    return {
      ok: true,
      kind: 'full',
      data: {
        stats: sanitizeStats(parsed.stats),
        codes: sanitizeStringRecord(parsed.codes),
        notes: sanitizeStringRecord(parsed.notes),
        bookmarks: sanitizeBookmarks(parsed.bookmarks),
        submissions: parsed.submissions ? sanitizeSubmissions(parsed.submissions) : undefined,
        interviews: parsed.interviews ? sanitizeInterviews(parsed.interviews) : undefined,
        reviews: parsed.reviews ? sanitizeReviews(parsed.reviews) : undefined,
        activity: parsed.activity ? sanitizeActivity(parsed.activity) : undefined,
        language:
          typeof parsed.language === 'string' && normLang ? normLang(parsed.language) : undefined,
        mentorMode:
          typeof parsed.mentorMode === 'string' && normMode
            ? normMode(parsed.mentorMode)
            : undefined,
        layout: parsed.layout && normLayout ? normLayout(parsed.layout) : undefined,
      },
    };
  }

  // Backward compatibility with older debrief exports ({ rows: [...] }).
  if (Array.isArray(parsed.rows)) {
    const stats: StatsMap = {};
    for (const row of parsed.rows) {
      if (!isPlainObject(row) || typeof row.id !== 'string' || !isSafeKey(row.id)) continue;
      const solved = Boolean(row.solved);
      const attempts =
        typeof row.attempts === 'number' && Number.isFinite(row.attempts) && row.attempts >= 0
          ? Math.floor(row.attempts)
          : 0;
      const hintsAccepted =
        typeof row.hintsAccepted === 'number' &&
        Number.isFinite(row.hintsAccepted) &&
        row.hintsAccepted >= 0
          ? Math.floor(row.hintsAccepted)
          : 0;
      if (!solved && attempts === 0 && hintsAccepted === 0) continue;
      const entry: ProblemStats = { solved, attempts, hintsAccepted };
      if (
        typeof row.bestDurationMs === 'number' &&
        Number.isFinite(row.bestDurationMs) &&
        row.bestDurationMs >= 0
      ) {
        entry.bestDurationMs = row.bestDurationMs;
      }
      stats[row.id] = entry;
    }
    return {
      ok: true,
      kind: 'legacy-debrief',
      data: { stats, codes: {}, notes: {}, bookmarks: {} },
    };
  }

  return { ok: false, error: 'Unrecognized backup format. Expected a PairVoice JSON backup.' };
}

export function mergeBackupData(
  current: WorkspaceBackupData,
  incoming: WorkspaceBackupData,
  mode: 'merge' | 'replace' = 'merge'
): WorkspaceBackupData {
  if (mode === 'replace') {
    return {
      stats: sanitizeStats(incoming.stats),
      codes: sanitizeStringRecord(incoming.codes),
      notes: sanitizeStringRecord(incoming.notes),
      bookmarks: sanitizeBookmarks(incoming.bookmarks),
      submissions: incoming.submissions ? sanitizeSubmissions(incoming.submissions) : {},
      interviews: incoming.interviews ? sanitizeInterviews(incoming.interviews) : [],
      reviews: incoming.reviews ? sanitizeReviews(incoming.reviews) : {},
      activity: incoming.activity ? sanitizeActivity(incoming.activity) : {},
      language: incoming.language ?? current.language,
      mentorMode: incoming.mentorMode ?? current.mentorMode,
      layout: incoming.layout ?? current.layout,
    };
  }

  const mergedStats: StatsMap = { ...current.stats };
  for (const [id, inc] of Object.entries(incoming.stats)) {
    const cur = mergedStats[id];
    if (!cur) {
      mergedStats[id] = { ...inc };
      continue;
    }
    let bestDurationMs = cur.bestDurationMs;
    if (typeof inc.bestDurationMs === 'number') {
      bestDurationMs =
        typeof bestDurationMs === 'number'
          ? Math.min(bestDurationMs, inc.bestDurationMs)
          : inc.bestDurationMs;
    }
    let passedAt = cur.passedAt;
    if (typeof inc.passedAt === 'number') {
      passedAt = typeof passedAt === 'number' ? Math.min(passedAt, inc.passedAt) : inc.passedAt;
    }
    mergedStats[id] = {
      solved: cur.solved || inc.solved,
      attempts: Math.max(cur.attempts, inc.attempts),
      hintsAccepted: Math.max(cur.hintsAccepted, inc.hintsAccepted),
      ...(typeof bestDurationMs === 'number' ? { bestDurationMs } : {}),
      ...(typeof passedAt === 'number' ? { passedAt } : {}),
    };
  }

  const mergedCodes: Record<string, string> = { ...current.codes };
  for (const [k, v] of Object.entries(incoming.codes)) {
    if (!(k in mergedCodes) || !mergedCodes[k].trim()) {
      mergedCodes[k] = v;
    }
  }

  const mergedNotes: Record<string, string> = { ...current.notes };
  for (const [k, v] of Object.entries(incoming.notes)) {
    if (!(k in mergedNotes) || !mergedNotes[k].trim()) {
      mergedNotes[k] = v;
    } else if (v.trim() && !mergedNotes[k].includes(v.trim())) {
      mergedNotes[k] = `${mergedNotes[k].trimEnd()}\n\n${v.trim()}`;
    }
  }

  const mergedBookmarks: Record<string, boolean> = { ...current.bookmarks, ...incoming.bookmarks };

  const mergedSubmissions: SubmissionsMap = { ...(current.submissions ?? {}) };
  for (const [pid, incList] of Object.entries(incoming.submissions ?? {})) {
    const curList = mergedSubmissions[pid] ?? [];
    const seenIds = new Set(curList.map((s) => s.id));
    const combined = [...curList];
    for (const item of incList) {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        combined.push(item);
      }
    }
    combined.sort((a, b) => b.createdAt - a.createdAt);
    mergedSubmissions[pid] = combined.slice(0, 25);
  }

  const seenIv = new Set((current.interviews ?? []).map((i) => i.id));
  const mergedInterviews = [...(current.interviews ?? [])];
  for (const iv of incoming.interviews ?? []) {
    if (!seenIv.has(iv.id)) {
      seenIv.add(iv.id);
      mergedInterviews.push(iv);
    }
  }
  mergedInterviews.sort((a, b) => b.createdAt - a.createdAt);

  const mergedReviews: ReviewsMap = { ...(current.reviews ?? {}) };
  for (const [id, inc] of Object.entries(incoming.reviews ?? {})) {
    const cur = mergedReviews[id];
    if (!cur || inc.lastReviewedAt > cur.lastReviewedAt) {
      mergedReviews[id] = inc;
    }
  }

  const mergedActivity: ActivityMap = { ...(current.activity ?? {}) };
  for (const [k, v] of Object.entries(incoming.activity ?? {})) {
    mergedActivity[k] = Math.max(mergedActivity[k] ?? 0, v);
  }

  return {
    stats: mergedStats,
    codes: mergedCodes,
    notes: mergedNotes,
    bookmarks: mergedBookmarks,
    submissions: mergedSubmissions,
    interviews: mergedInterviews.slice(0, 100),
    reviews: mergedReviews,
    activity: mergedActivity,
    language: current.language ?? incoming.language,
    mentorMode: current.mentorMode ?? incoming.mentorMode,
    layout: current.layout ?? incoming.layout,
  };
}
