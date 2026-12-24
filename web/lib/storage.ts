'use client';

import { useCallback, useEffect, useState } from 'react';
import { type ActivityMap, recordActivityDay } from '@/lib/activity';
import {
  type BackupNormalizers,
  type ParseBackupResult,
  type WorkspaceBackupData,
  type WorkspaceBackupPayload,
  createBackupPayload,
  mergeBackupData,
  parseBackupJson,
} from '@/lib/backup';
import type { InterviewScorecard } from '@/lib/interview';
import { DEFAULT_LANGUAGE, type LanguageId, getLanguage } from '@/lib/languages';
import { DEFAULT_MENTOR_MODE, type MentorMode, parseMentorMode } from '@/lib/mentor-mode';
import {
  type RunOutcome,
  type StatsMap,
  migrateLegacySolved,
  recordHintAcceptedStats,
  recordRunStats,
  solvedFlags,
} from '@/lib/progress';
import { type ReviewRating, type ReviewsMap, applyReviewRating } from '@/lib/spaced-repetition';
import { type SubmissionRecord, type SubmissionsMap, recordSubmission } from '@/lib/submissions';
import { type WorkspaceLayoutState, sanitizeLayoutState } from '@/lib/workspace-layout';

export const STORAGE_CODE_V1_KEY = 'pairvoice.code.v1';
export const STORAGE_CODE_V2_KEY = 'pairvoice.code.v2';
export const STORAGE_LANG_KEY = 'pairvoice.language.v1';
export const STORAGE_SOLVED_KEY = 'pairvoice.solved.v1';
export const STORAGE_STATS_KEY = 'pairvoice.stats.v1';
export const STORAGE_LAST_PROBLEM_KEY = 'pairvoice.lastProblem.v1';
export const STORAGE_LAYOUT_KEY = 'pairvoice.layout.v1';
export const STORAGE_NOTES_KEY = 'pairvoice.notes.v1';
export const STORAGE_BOOKMARKS_KEY = 'pairvoice.bookmarks.v1';
export const STORAGE_MENTOR_MODE_KEY = 'pairvoice.mentorMode.v1';
export const STORAGE_AUTO_NOTES_KEY = 'pairvoice.autoSaveNotes.v1';
export const STORAGE_SUBMISSIONS_KEY = 'pairvoice.submissions.v1';
export const STORAGE_INTERVIEWS_KEY = 'pairvoice.interviews.v1';
export const STORAGE_REVIEWS_KEY = 'pairvoice.reviews.v1';
export const STORAGE_ACTIVITY_KEY = 'pairvoice.activity.v1';
export const STORAGE_PYODIDE_KEY = 'pairvoice.usePyodide.v1';

const BOOKMARKS_EVENT = 'pairvoice:bookmarks-updated';

const PROGRESS_EVENT = 'pairvoice:stats-updated';

export function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); the app still works.
  }
}

export function codeKey(problemId: string, language: LanguageId): string {
  return `${problemId}::${language}`;
}

export function loadAllCodes(): Record<string, string> {
  const v2 = loadJson<Record<string, string>>(STORAGE_CODE_V2_KEY, {});
  const v1 = loadJson<Record<string, string>>(STORAGE_CODE_V1_KEY, {});
  const merged: Record<string, string> = { ...v2 };
  for (const [pid, src] of Object.entries(v1)) {
    const k = codeKey(pid, 'javascript');
    if (!(k in merged)) merged[k] = src;
  }
  return merged;
}

export function loadPreferredLanguage(): LanguageId {
  return getLanguage(loadJson<string>(STORAGE_LANG_KEY, DEFAULT_LANGUAGE)).id;
}

export function loadMentorMode(): MentorMode {
  return parseMentorMode(loadJson<string>(STORAGE_MENTOR_MODE_KEY, DEFAULT_MENTOR_MODE));
}

export function saveMentorMode(mode: MentorMode) {
  saveJson(STORAGE_MENTOR_MODE_KEY, parseMentorMode(mode));
}

export function loadAutoSaveNotes(): boolean {
  return loadJson<boolean>(STORAGE_AUTO_NOTES_KEY, true) !== false;
}

export function saveAutoSaveNotes(enabled: boolean) {
  saveJson(STORAGE_AUTO_NOTES_KEY, Boolean(enabled));
}

export function loadStats(): StatsMap {
  const loadedStats = loadJson<StatsMap>(STORAGE_STATS_KEY, {});
  const legacySolved = loadJson<Record<string, boolean>>(STORAGE_SOLVED_KEY, {});
  return migrateLegacySolved(loadedStats, legacySolved);
}

export function saveStats(next: StatsMap) {
  saveJson(STORAGE_STATS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }
}

export function clearAllStats() {
  saveJson(STORAGE_STATS_KEY, {});
  saveJson(STORAGE_SOLVED_KEY, {});
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  }
}

export function loadBookmarks(): Record<string, boolean> {
  return loadJson<Record<string, boolean>>(STORAGE_BOOKMARKS_KEY, {});
}

export function saveBookmarks(next: Record<string, boolean>) {
  saveJson(STORAGE_BOOKMARKS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(BOOKMARKS_EVENT));
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const sync = () => setBookmarks(loadBookmarks());
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(BOOKMARKS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleBookmark = useCallback((problemId: string) => {
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[problemId]) {
        delete next[problemId];
      } else {
        next[problemId] = true;
      }
      saveBookmarks(next);
      return next;
    });
  }, []);

  return { bookmarks, toggleBookmark };
}

export function loadNotes(): Record<string, string> {
  return loadJson<Record<string, string>>(STORAGE_NOTES_KEY, {});
}

export function saveProblemNote(problemId: string, note: string) {
  const all = loadNotes();
  if (note.trim()) {
    all[problemId] = note;
  } else {
    delete all[problemId];
  }
  saveJson(STORAGE_NOTES_KEY, all);
}

export function loadSubmissions(): SubmissionsMap {
  return loadJson<SubmissionsMap>(STORAGE_SUBMISSIONS_KEY, {});
}

export function appendSubmission(entry: Omit<SubmissionRecord, 'id'>): SubmissionRecord[] {
  const next = recordSubmission(loadSubmissions(), entry);
  saveJson(STORAGE_SUBMISSIONS_KEY, next);
  return next[entry.problemId] ?? [];
}

export function loadInterviews(): InterviewScorecard[] {
  return loadJson<InterviewScorecard[]>(STORAGE_INTERVIEWS_KEY, []);
}

export function saveInterviewScorecard(card: InterviewScorecard): InterviewScorecard[] {
  const prev = loadInterviews().filter((item) => item.id !== card.id);
  const next = [card, ...prev].slice(0, 100);
  saveJson(STORAGE_INTERVIEWS_KEY, next);
  return next;
}

export function loadReviews(): ReviewsMap {
  return loadJson<ReviewsMap>(STORAGE_REVIEWS_KEY, {});
}

export function saveReviewRating(problemId: string, rating: ReviewRating): ReviewsMap {
  const next = applyReviewRating(loadReviews(), problemId, rating);
  saveJson(STORAGE_REVIEWS_KEY, next);
  return next;
}

export function loadActivity(): ActivityMap {
  return loadJson<ActivityMap>(STORAGE_ACTIVITY_KEY, {});
}

export function bumpActivityToday(delta = 1): ActivityMap {
  const next = recordActivityDay(loadActivity(), undefined, delta);
  saveJson(STORAGE_ACTIVITY_KEY, next);
  return next;
}

export function loadUsePyodide(): boolean {
  return loadJson<boolean>(STORAGE_PYODIDE_KEY, false) === true;
}

export function saveUsePyodide(enabled: boolean) {
  saveJson(STORAGE_PYODIDE_KEY, Boolean(enabled));
}

export function loadWorkspaceBackupData(): WorkspaceBackupData {
  const rawLayout = loadJson<unknown>(STORAGE_LAYOUT_KEY, null);
  return {
    stats: loadStats(),
    codes: loadAllCodes(),
    notes: loadNotes(),
    bookmarks: loadBookmarks(),
    submissions: loadSubmissions(),
    interviews: loadInterviews(),
    reviews: loadReviews(),
    activity: loadActivity(),
    language: loadPreferredLanguage(),
    mentorMode: loadMentorMode(),
    layout: rawLayout ? sanitizeLayoutState(rawLayout) : undefined,
  };
}

const WORKSPACE_BACKUP_NORMALIZERS: BackupNormalizers = {
  normalizeLanguage: (raw) => getLanguage(raw).id,
  normalizeMentorMode: parseMentorMode,
  sanitizeLayout: sanitizeLayoutState,
};

export function buildWorkspaceBackup(): WorkspaceBackupPayload {
  return createBackupPayload(loadWorkspaceBackupData(), new Date(), WORKSPACE_BACKUP_NORMALIZERS);
}

export function parseWorkspaceBackup(rawText: string): ParseBackupResult {
  return parseBackupJson(rawText, WORKSPACE_BACKUP_NORMALIZERS);
}

export function applyWorkspaceBackup(
  incoming: WorkspaceBackupData,
  mode: 'merge' | 'replace' = 'merge'
): WorkspaceBackupData {
  const next = mergeBackupData(loadWorkspaceBackupData(), incoming, mode);
  saveStats(next.stats);
  saveJson(STORAGE_CODE_V2_KEY, next.codes);
  saveJson(STORAGE_NOTES_KEY, next.notes);
  saveBookmarks(next.bookmarks);
  if (next.submissions) saveJson(STORAGE_SUBMISSIONS_KEY, next.submissions);
  if (next.interviews) saveJson(STORAGE_INTERVIEWS_KEY, next.interviews);
  if (next.reviews) saveJson(STORAGE_REVIEWS_KEY, next.reviews);
  if (next.activity) saveJson(STORAGE_ACTIVITY_KEY, next.activity);
  if (next.language) saveJson(STORAGE_LANG_KEY, next.language);
  if (next.mentorMode) saveMentorMode(next.mentorMode);
  if (next.layout) saveJson(STORAGE_LAYOUT_KEY, next.layout as WorkspaceLayoutState);
  return next;
}

export function useProgressStats() {
  const [stats, setStats] = useState<StatsMap>({});
  const [lastProblemId, setLastProblemId] = useState<string>('two-sum');

  useEffect(() => {
    const sync = () => {
      setStats(loadStats());
      const last = loadJson<string>(STORAGE_LAST_PROBLEM_KEY, 'two-sum');
      if (last) setLastProblemId(last);
    };
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const recordRun = useCallback((problemId: string, run: RunOutcome) => {
    setStats((prev) => {
      const next = recordRunStats(prev, problemId, run);
      saveStats(next);
      return next;
    });
  }, []);

  const recordHint = useCallback((problemId: string) => {
    setStats((prev) => {
      const next = recordHintAcceptedStats(prev, problemId);
      saveStats(next);
      return next;
    });
  }, []);

  const resetStats = useCallback(() => {
    setStats({});
    clearAllStats();
  }, []);

  return {
    stats,
    solved: solvedFlags(stats),
    lastProblemId,
    recordRun,
    recordHint,
    resetStats,
  };
}
