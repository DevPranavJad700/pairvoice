import type { Problem } from './problems';
import rawProblems from './problems.generated.json';

/**
 * Server-only full catalog lookup.
 * Keeping the heavy problem payload (tests + 8-language starters) inside this
 * module lets /solve/[id] ship only the single active problem to the browser
 * while /, /problems, and /progress load the lightweight catalog index.
 */
const SERVER_PROBLEMS: Problem[] = rawProblems as Problem[];
const PROBLEM_BY_ID = new Map<string, Problem>(SERVER_PROBLEMS.map((p) => [p.id, p]));

export function getServerProblem(id: string): Problem | undefined {
  return PROBLEM_BY_ID.get(id);
}
