export type InterviewPersona = 'supportive' | 'balanced' | 'strict';
export type InterviewPhaseId = 'clarify' | 'approach' | 'code' | 'verify' | 'complexity';
export type InterviewRecommendation = 'Strong Hire' | 'Hire' | 'Lean Hire' | 'No Hire';

export interface InterviewPersonaConfig {
  id: InterviewPersona;
  label: string;
  description: string;
}

export interface InterviewPhaseConfig {
  id: InterviewPhaseId;
  label: string;
  shortLabel: string;
  prompt: string;
  /** Fraction of total interview time suggested for this phase. */
  share: number;
}

export const INTERVIEW_DURATIONS = [20, 30, 45] as const;

export const INTERVIEW_PERSONAS: InterviewPersonaConfig[] = [
  {
    id: 'supportive',
    label: 'Calm FAANG',
    description: 'Warm pacing, gentle nudges when you get stuck.',
  },
  {
    id: 'balanced',
    label: 'Standard Tech',
    description: 'Realistic interview pacing with balanced follow-ups.',
  },
  {
    id: 'strict',
    label: 'High Bar',
    description: 'Minimal hints, probes edge cases and optimal bounds aggressively.',
  },
];

export const INTERVIEW_PHASES: InterviewPhaseConfig[] = [
  {
    id: 'clarify',
    label: 'Clarify & Edge Cases',
    shortLabel: 'Clarify',
    prompt: 'Restate constraints, input ranges, duplicates, and empty/null edge cases.',
    share: 0.13,
  },
  {
    id: 'approach',
    label: 'Brute Force → Optimize',
    shortLabel: 'Approach',
    prompt: 'Outline a baseline solution, spot the bottleneck, and agree on the optimal plan.',
    share: 0.2,
  },
  {
    id: 'code',
    label: 'Implement Solution',
    shortLabel: 'Code',
    prompt: 'Write clean, bug-free code while narrating key invariants.',
    share: 0.47,
  },
  {
    id: 'verify',
    label: 'Dry Run & Tests',
    shortLabel: 'Verify',
    prompt: 'Walk a small input and an edge case through your code, then run tests.',
    share: 0.13,
  },
  {
    id: 'complexity',
    label: 'Complexity & Follow-ups',
    shortLabel: 'Complexity',
    prompt: 'State exact time/space bounds and discuss trade-offs or scale follow-ups.',
    share: 0.07,
  },
];

export interface RubricCategoryScore {
  id: 'problemSolving' | 'communication' | 'codeQuality' | 'edgeCases' | 'complexity';
  label: string;
  score: number; // 0..4
  max: 4;
  note: string;
}

export interface InterviewScorecard {
  id: string;
  problemId: string;
  problemTitle: string;
  language: string;
  persona: InterviewPersona;
  durationMinutes: number;
  elapsedSeconds: number;
  completedPhases: InterviewPhaseId[];
  solved: boolean;
  passed: number;
  total: number;
  attempts: number;
  hintsUsed: number;
  customTestsRun: number;
  userTurns: number;
  totalScore: number;
  maxScore: 20;
  recommendation: InterviewRecommendation;
  categories: RubricCategoryScore[];
  createdAt: number;
}

export interface ScorecardInput {
  id?: string;
  problemId: string;
  problemTitle: string;
  language: string;
  persona: InterviewPersona;
  durationMinutes: number;
  elapsedSeconds: number;
  completedPhases: InterviewPhaseId[];
  solved: boolean;
  passed: number;
  total: number;
  attempts: number;
  hintsUsed: number;
  customTestsRun: number;
  userTurns: number;
  stressPassed?: boolean;
  now?: number;
}

export function getInterviewPersona(id: InterviewPersona): InterviewPersonaConfig {
  return INTERVIEW_PERSONAS.find((p) => p.id === id) ?? INTERVIEW_PERSONAS[1];
}

export function getInterviewPhase(id: InterviewPhaseId): InterviewPhaseConfig {
  return INTERVIEW_PHASES.find((p) => p.id === id) ?? INTERVIEW_PHASES[0];
}

export function formatCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function clampScore(v: number): number {
  return Math.max(0, Math.min(4, Math.round(v)));
}

export function computeInterviewScorecard(input: ScorecardInput): InterviewScorecard {
  const phases = new Set(input.completedPhases);
  const passRatio = input.total > 0 ? input.passed / input.total : 0;
  const withinTime = input.elapsedSeconds <= input.durationMinutes * 60;

  // 1. Problem Solving (0..4)
  let ps = 0;
  if (input.solved) ps = 4;
  else if (passRatio >= 0.75) ps = 3;
  else if (passRatio >= 0.4) ps = 2;
  else if (phases.has('approach') || input.attempts > 0) ps = 1;
  if (input.hintsUsed >= 3) ps -= 1;
  if (input.solved && !withinTime && ps > 2) ps -= 1;
  const problemSolving = clampScore(ps);

  // 2. Communication (0..4)
  let comm = 1;
  if (input.userTurns >= 6) comm = 4;
  else if (input.userTurns >= 3) comm = 3;
  else if (input.userTurns >= 1) comm = 2;
  if (phases.has('clarify') && phases.has('approach') && comm < 4) comm += 1;
  if (input.userTurns === 0 && !phases.has('clarify')) comm = 0;
  const communication = clampScore(comm);

  // 3. Code Quality & Efficiency (0..4)
  let cq = 0;
  if (input.solved) {
    if (input.attempts <= 2) cq = 4;
    else if (input.attempts <= 5) cq = 3;
    else cq = 2;
  } else if (passRatio > 0) {
    cq = 2;
  } else if (input.attempts > 0) {
    cq = 1;
  }
  if (input.stressPassed === false && cq > 2) cq = 2;
  const codeQuality = clampScore(cq);

  // 4. Edge Cases & Testing (0..4)
  let ec = 0;
  if (input.solved) ec = 2;
  else if (passRatio >= 0.5) ec = 1;
  if (input.customTestsRun > 0) ec += 1;
  if (phases.has('verify') || input.stressPassed) ec += 1;
  const edgeCases = clampScore(ec);

  // 5. Complexity Analysis (0..4)
  let cx = 0;
  if (phases.has('complexity')) {
    cx = input.userTurns >= 2 ? 4 : 3;
  } else if (phases.has('verify') && input.solved) {
    cx = 2;
  } else if (input.solved) {
    cx = 1;
  }
  const complexity = clampScore(cx);

  const categories: RubricCategoryScore[] = [
    {
      id: 'problemSolving',
      label: 'Problem Solving',
      score: problemSolving,
      max: 4,
      note: input.solved
        ? input.hintsUsed === 0
          ? 'Solved independently.'
          : `Solved using ${input.hintsUsed} hint${input.hintsUsed === 1 ? '' : 's'}.`
        : `${input.passed}/${input.total || 0} tests passing.`,
    },
    {
      id: 'communication',
      label: 'Communication',
      score: communication,
      max: 4,
      note:
        input.userTurns > 0
          ? `${input.userTurns} spoken/chat turn${input.userTurns === 1 ? '' : 's'} logged.`
          : 'No voice/chat turns captured — narrate your thinking aloud.',
    },
    {
      id: 'codeQuality',
      label: 'Code & Efficiency',
      score: codeQuality,
      max: 4,
      note:
        input.stressPassed === false
          ? 'Failed hidden stress constraints — check time/space complexity.'
          : input.solved
            ? `Passed in ${input.attempts} test run${input.attempts === 1 ? '' : 's'}.`
            : `${input.attempts} run${input.attempts === 1 ? '' : 's'} attempted.`,
    },
    {
      id: 'edgeCases',
      label: 'Edge Cases & Testing',
      score: edgeCases,
      max: 4,
      note:
        input.customTestsRun > 0 || input.stressPassed
          ? `Validated with ${input.customTestsRun} custom run${input.customTestsRun === 1 ? '' : 's'}${input.stressPassed ? ' and stress tests' : ''}.`
          : 'Run custom edge-case tests before wrapping up.',
    },
    {
      id: 'complexity',
      label: 'Complexity Analysis',
      score: complexity,
      max: 4,
      note: phases.has('complexity')
        ? 'Reached complexity & follow-up phase.'
        : 'Skipped final complexity review phase.',
    },
  ];

  const totalScore = categories.reduce((sum, c) => sum + c.score, 0);
  const recommendation: InterviewRecommendation =
    totalScore >= 17 && input.solved
      ? 'Strong Hire'
      : totalScore >= 13 && input.solved
        ? 'Hire'
        : totalScore >= 9
          ? 'Lean Hire'
          : 'No Hire';

  const now = input.now ?? Date.now();
  return {
    id: input.id ?? `iv_${now}_${input.problemId}`,
    problemId: input.problemId,
    problemTitle: input.problemTitle,
    language: input.language,
    persona: input.persona,
    durationMinutes: input.durationMinutes,
    elapsedSeconds: Math.max(0, Math.floor(input.elapsedSeconds)),
    completedPhases: [...phases],
    solved: input.solved,
    passed: input.passed,
    total: input.total,
    attempts: input.attempts,
    hintsUsed: input.hintsUsed,
    customTestsRun: input.customTestsRun,
    userTurns: input.userTurns,
    totalScore,
    maxScore: 20,
    recommendation,
    categories,
    createdAt: now,
  };
}

export function formatScorecardMarkdown(card: InterviewScorecard): string {
  const persona = getInterviewPersona(card.persona).label;
  const mins = Math.floor(card.elapsedSeconds / 60);
  const secs = String(card.elapsedSeconds % 60).padStart(2, '0');
  const lines = [
    '---',
    `### Mock Interview Scorecard · ${card.recommendation} (${card.totalScore}/${card.maxScore})`,
    `- **Problem:** ${card.problemTitle} · **Language:** ${card.language} · **Bar:** ${persona}`,
    `- **Time:** ${mins}:${secs} / ${card.durationMinutes}:00 · **Tests:** ${card.passed}/${card.total} · **Hints:** ${card.hintsUsed}`,
    ...card.categories.map((c) => `- **${c.label}:** ${c.score}/${c.max} — ${c.note}`),
  ];
  return lines.join('\n');
}
