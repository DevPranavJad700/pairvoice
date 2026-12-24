export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'c'
  | 'csharp'
  | 'rust';

export interface LanguageConfig {
  id: LanguageId;
  label: string;
  shortLabel: string;
  monacoLanguage: string;
  fileName: string;
  executionMode: 'browser' | 'remote';
  pistonLanguage?: string;
  judge0LanguageId?: number;
}

export const LANGUAGES: LanguageConfig[] = [
  {
    id: 'javascript',
    label: 'JavaScript',
    shortLabel: 'JS',
    monacoLanguage: 'javascript',
    fileName: 'solution.js',
    executionMode: 'browser',
    pistonLanguage: 'javascript',
    judge0LanguageId: 93,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    shortLabel: 'TS',
    monacoLanguage: 'typescript',
    fileName: 'solution.ts',
    executionMode: 'browser',
    pistonLanguage: 'typescript',
    judge0LanguageId: 94,
  },
  {
    id: 'python',
    label: 'Python',
    shortLabel: 'Python',
    monacoLanguage: 'python',
    fileName: 'solution.py',
    executionMode: 'remote',
    pistonLanguage: 'python',
    judge0LanguageId: 71,
  },
  {
    id: 'java',
    label: 'Java',
    shortLabel: 'Java',
    monacoLanguage: 'java',
    fileName: 'Solution.java',
    executionMode: 'remote',
    pistonLanguage: 'java',
    judge0LanguageId: 91,
  },
  {
    id: 'cpp',
    label: 'C++',
    shortLabel: 'C++',
    monacoLanguage: 'cpp',
    fileName: 'solution.cpp',
    executionMode: 'remote',
    pistonLanguage: 'c++',
    judge0LanguageId: 54,
  },
  {
    id: 'c',
    label: 'C',
    shortLabel: 'C',
    monacoLanguage: 'c',
    fileName: 'solution.c',
    executionMode: 'remote',
    pistonLanguage: 'c',
    judge0LanguageId: 50,
  },
  {
    id: 'csharp',
    label: 'C#',
    shortLabel: 'C#',
    monacoLanguage: 'csharp',
    fileName: 'Solution.cs',
    executionMode: 'remote',
    pistonLanguage: 'csharp',
    judge0LanguageId: 51,
  },
  {
    id: 'rust',
    label: 'Rust',
    shortLabel: 'Rust',
    monacoLanguage: 'rust',
    fileName: 'solution.rs',
    executionMode: 'remote',
    pistonLanguage: 'rust',
    judge0LanguageId: 73,
  },
];

export const DEFAULT_LANGUAGE: LanguageId = 'javascript';

export function getLanguage(id: string): LanguageConfig {
  return LANGUAGES.find((lang) => lang.id === id) ?? LANGUAGES[0];
}
