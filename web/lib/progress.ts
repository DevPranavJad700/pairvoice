export type DifficultyFilter = 'All' | 'Easy' | 'Medium' | 'Hard';

export interface ProblemRef {
  id: string;
  title: string;
  section?: string;
  sectionOrder?: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  subtopic?: string;
}

export interface ProblemStats {
  solved: boolean;
  attempts: number;
  hintsAccepted: number;
  bestDurationMs?: number;
  passedAt?: number;
}

export interface RunOutcome {
  passed: number;
  total: number;
  fatalError?: string;
  durationMs?: number;
  isCustom?: boolean;
}

export type StatsMap = Record<string, ProblemStats>;

function emptyStats(): ProblemStats {
  return { solved: false, attempts: 0, hintsAccepted: 0 };
}

export function migrateLegacySolved(
  existingStats: StatsMap,
  legacySolved: Record<string, boolean>
): StatsMap {
  const next: StatsMap = { ...existingStats };
  for (const [id, isSolved] of Object.entries(legacySolved)) {
    if (!isSolved) continue;
    const prev = next[id] ?? emptyStats();
    next[id] = { ...prev, solved: true };
  }
  return next;
}

export function recordRunStats(
  stats: StatsMap,
  problemId: string,
  run: RunOutcome,
  now = Date.now()
): StatsMap {
  if (run.isCustom || run.total === 0) return stats;
  const prev = stats[problemId] ?? emptyStats();
  const isPass = !run.fatalError && run.total > 0 && run.passed === run.total;
  let bestDurationMs = prev.bestDurationMs;
  if (isPass && typeof run.durationMs === 'number') {
    bestDurationMs =
      typeof bestDurationMs === 'number'
        ? Math.min(bestDurationMs, run.durationMs)
        : run.durationMs;
  }
  return {
    ...stats,
    [problemId]: {
      ...prev,
      attempts: prev.attempts + 1,
      solved: prev.solved || isPass,
      passedAt: prev.passedAt ?? (isPass ? now : undefined),
      bestDurationMs,
    },
  };
}

export function recordHintAcceptedStats(stats: StatsMap, problemId: string): StatsMap {
  const prev = stats[problemId] ?? emptyStats();
  return {
    ...stats,
    [problemId]: {
      ...prev,
      hintsAccepted: prev.hintsAccepted + 1,
    },
  };
}

export function solvedFlags(stats: StatsMap): Record<string, boolean> {
  return Object.fromEntries(Object.entries(stats).map(([id, entry]) => [id, entry.solved]));
}

export function filterProblems<T extends ProblemRef>(
  problems: T[],
  options: { difficulty: DifficultyFilter; query: string }
): T[] {
  const q = options.query.trim().toLowerCase();
  return problems.filter((p) => {
    if (options.difficulty !== 'All' && p.difficulty !== options.difficulty) {
      return false;
    }
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.topic.toLowerCase().includes(q) ||
      (p.section?.toLowerCase().includes(q) ?? false) ||
      (p.subtopic?.toLowerCase().includes(q) ?? false)
    );
  });
}

export interface SectionProgress {
  section: string;
  sectionOrder: number;
  solved: number;
  total: number;
}

export interface DebriefSummary {
  solvedCount: number;
  totalCount: number;
  totalAttempts: number;
  totalHintsAccepted: number;
  byDifficulty: Record<'Easy' | 'Medium' | 'Hard', { solved: number; total: number }>;
  bySection: SectionProgress[];
  focusTopics: string[];
  rows: Array<{
    id: string;
    title: string;
    section: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    topic: string;
    solved: boolean;
    attempts: number;
    hintsAccepted: number;
    bestDurationMs?: number;
  }>;
}

export function computeDebrief(problems: ProblemRef[], stats: StatsMap): DebriefSummary {
  const byDifficulty: DebriefSummary['byDifficulty'] = {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };
  const sectionMap = new Map<string, SectionProgress>();
  let solvedCount = 0;
  let totalAttempts = 0;
  let totalHintsAccepted = 0;
  const focusTopicCounts = new Map<string, number>();

  const rows = problems.map((p) => {
    const entry = stats[p.id] ?? emptyStats();
    const secName = p.section ?? 'General';
    const secOrder = p.sectionOrder ?? 99;
    let sec = sectionMap.get(secName);
    if (!sec) {
      sec = { section: secName, sectionOrder: secOrder, solved: 0, total: 0 };
      sectionMap.set(secName, sec);
    }
    sec.total += 1;
    byDifficulty[p.difficulty].total += 1;
    if (entry.solved) {
      sec.solved += 1;
      byDifficulty[p.difficulty].solved += 1;
      solvedCount += 1;
    } else if (entry.attempts > 0 || entry.hintsAccepted > 0) {
      focusTopicCounts.set(p.topic, (focusTopicCounts.get(p.topic) ?? 0) + entry.attempts + 1);
    }
    totalAttempts += entry.attempts;
    totalHintsAccepted += entry.hintsAccepted;
    return {
      id: p.id,
      title: p.title,
      section: secName,
      difficulty: p.difficulty,
      topic: p.topic,
      solved: entry.solved,
      attempts: entry.attempts,
      hintsAccepted: entry.hintsAccepted,
      bestDurationMs: entry.bestDurationMs,
    };
  });

  const bySection = [...sectionMap.values()].sort((a, b) => a.sectionOrder - b.sectionOrder);
  const focusTopics = [...focusTopicCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic]) => topic);

  return {
    solvedCount,
    totalCount: problems.length,
    totalAttempts,
    totalHintsAccepted,
    byDifficulty,
    bySection,
    focusTopics,
    rows,
  };
}

export function formatDebriefMarkdown(summary: DebriefSummary, sheetLabel?: string): string {
  const heading = sheetLabel
    ? `# PairVoice Practice Debrief — ${sheetLabel}`
    : '# PairVoice Practice Debrief';
  const lines = [
    heading,
    '',
    `- **Solved:** ${summary.solvedCount} / ${summary.totalCount}`,
    `- **Easy:** ${summary.byDifficulty.Easy.solved}/${summary.byDifficulty.Easy.total} · ` +
      `**Medium:** ${summary.byDifficulty.Medium.solved}/${summary.byDifficulty.Medium.total} · ` +
      `**Hard:** ${summary.byDifficulty.Hard.solved}/${summary.byDifficulty.Hard.total}`,
    `- **Test runs:** ${summary.totalAttempts}`,
    `- **Line hints accepted:** ${summary.totalHintsAccepted}`,
  ];
  if (summary.focusTopics.length > 0) {
    lines.push(`- **Next topics to review:** ${summary.focusTopics.join(', ')}`);
  }
  lines.push('', '## Sections', '');
  for (const s of summary.bySection) {
    lines.push(`- **${s.section}:** ${s.solved}/${s.total}`);
  }
  lines.push(
    '',
    '| Problem | Section | Difficulty | Status | Runs | Hints | Best ms |',
    '|---|---|---|---|---:|---:|---:|'
  );
  for (const row of summary.rows) {
    const status = row.solved ? 'Solved' : row.attempts > 0 ? 'In progress' : 'Not started';
    const ms = typeof row.bestDurationMs === 'number' ? String(row.bestDurationMs) : '—';
    lines.push(
      `| ${row.title} | ${row.section} | ${row.difficulty} | ${status} | ${row.attempts} | ${row.hintsAccepted} | ${ms} |`
    );
  }
  return lines.join('\n') + '\n';
}
