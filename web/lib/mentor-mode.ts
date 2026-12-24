export type MentorMode = 'socratic' | 'balanced' | 'pair';

export interface MentorModeConfig {
  id: MentorMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const DEFAULT_MENTOR_MODE: MentorMode = 'balanced';

export const MENTOR_MODES: MentorModeConfig[] = [
  {
    id: 'socratic',
    label: 'Socratic',
    shortLabel: 'Socratic',
    description: 'Questions & concepts only. Code dictation is disabled.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    shortLabel: 'Balanced',
    description: 'Hint ladder coaching with guided single-line nudges.',
  },
  {
    id: 'pair',
    label: 'Pair Programmer',
    shortLabel: 'Pair',
    description: 'Co-code actively with unlimited single-line dictations.',
  },
];

const MODE_IDS = new Set<MentorMode>(MENTOR_MODES.map((m) => m.id));

export function parseMentorMode(raw: unknown): MentorMode {
  if (typeof raw === 'string') {
    const normalized = raw.trim().toLowerCase() as MentorMode;
    if (MODE_IDS.has(normalized)) return normalized;
  }
  return DEFAULT_MENTOR_MODE;
}

export function getMentorMode(mode: MentorMode): MentorModeConfig {
  return MENTOR_MODES.find((m) => m.id === mode) ?? MENTOR_MODES[1];
}
