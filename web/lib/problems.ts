import rawIndex from './catalog-index.generated.json';
import type { LanguageId } from './languages';
import type { ConcreteSheetId, SheetPlacement } from './sheets';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/** How a test result is compared against the expected value. */
export type CompareMode =
  | 'exact'
  | 'sortedArray'
  | 'sortedRows'
  | 'sortedGroups'
  | 'anyOf'
  | 'float';

export type HarnessMode =
  | 'function'
  | 'inPlace'
  | 'listNode'
  | 'listCycle'
  | 'removeLoop'
  | 'yList'
  | 'randomList'
  | 'reorderList'
  | 'dll'
  | 'treeNode'
  | 'bstLca'
  | 'subtree'
  | 'treeCodec'
  | 'graphNode'
  | 'classDesign'
  | 'roundTrip';

export interface TestCase {
  args: unknown[];
  expected: unknown;
}

export interface ProblemParam {
  name: string;
  type: string;
}

export interface ClassMethodSpec {
  name: string;
  params: ProblemParam[];
  returnType: string;
}

export interface ProblemIndexEntry {
  id: string;
  title: string;
  section: string;
  sectionOrder: number;
  order: number;
  difficulty: Difficulty;
  topic: string;
  subtopic?: string;
  sheets: string[];
  sheetPlacements: Partial<Record<ConcreteSheetId, SheetPlacement>>;
}

export interface Problem extends ProblemIndexEntry {
  functionName: string;
  harness?: HarnessMode;
  params?: ProblemParam[];
  returnType?: string;
  classMethods?: ClassMethodSpec[];
  floatTolerance?: number;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  starterCode: string;
  starterCodes?: Partial<Record<LanguageId, string>>;
  compare: CompareMode;
  tests: TestCase[];
}

export interface ProblemSection<T extends ProblemIndexEntry = ProblemIndexEntry> {
  section: string;
  sectionOrder: number;
  problems: T[];
}

export const CATALOG_INDEX: ProblemIndexEntry[] = rawIndex as ProblemIndexEntry[];

export function getStarterCode(problem: Problem, language: LanguageId): string {
  return problem.starterCodes?.[language] ?? problem.starterCode;
}

export function groupBySection<T extends ProblemIndexEntry>(problems: T[]): ProblemSection<T>[] {
  const map = new Map<string, ProblemSection<T>>();
  for (const problem of problems) {
    let group = map.get(problem.section);
    if (!group) {
      group = { section: problem.section, sectionOrder: problem.sectionOrder, problems: [] };
      map.set(problem.section, group);
    }
    group.problems.push(problem);
  }
  return [...map.values()]
    .sort((a, b) => a.sectionOrder - b.sectionOrder)
    .map((g) => ({
      ...g,
      problems: [...g.problems].sort((a, b) => a.order - b.order),
    }));
}
