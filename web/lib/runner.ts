import { type LanguageId, getLanguage } from './languages';
import type { Problem } from './problems';
import { runPythonInPyodide } from './pyodide-runner';
import { type RunSummary, type TestResult, runTestsWithDeps } from './runner-utils';
import { transpileTypeScript } from './ts-transpile';

export type { RunSummary, TestResult };

export interface RunOptions {
  language?: LanguageId;
  customArgs?: unknown[];
  stressCases?: { label: string; args: unknown[]; expected: unknown }[];
  timeoutMs?: number;
  accessCode?: string;
  usePyodide?: boolean;
}

export async function runTests(
  problem: Problem,
  code: string,
  options?: RunOptions
): Promise<RunSummary> {
  const language: LanguageId = options?.language ?? 'javascript';
  const langConfig = getLanguage(language);
  const isCustom = Array.isArray(options?.customArgs);
  const isStress = Array.isArray(options?.stressCases) && options!.stressCases!.length > 0;
  const tests = isCustom
    ? [{ args: options!.customArgs!, expected: null }]
    : isStress
      ? options!.stressCases!.map((c) => ({ args: c.args, expected: c.expected }))
      : problem.tests;

  const targetProblem = {
    id: problem.id,
    functionName: problem.functionName,
    compare: problem.compare,
    harness: problem.harness,
    params: problem.params,
    returnType: problem.returnType,
    floatTolerance: problem.floatTolerance,
    tests,
  };

  if (language === 'python' && options?.usePyodide) {
    return runPythonInPyodide(targetProblem, code, tests, {
      isCustom,
      timeoutMs: options?.timeoutMs ?? 20_000,
    });
  }

  if (langConfig.executionMode === 'remote') {
    const started = performance.now();
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (options?.accessCode?.trim()) {
        headers['x-pairvoice-access-code'] = options.accessCode.trim();
      }
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          language,
          code,
          problemId: problem.id,
          ...(isCustom ? { customArgs: options!.customArgs } : {}),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        fatalError?: string;
        passed?: number;
        total?: number;
        results?: TestResult[];
        logs?: string[];
        stdout?: string;
        stderr?: string;
        exitCode?: number;
        status?: string;
        durationMs?: number;
      };
      if (!res.ok) {
        return {
          problemId: problem.id,
          language,
          passed: 0,
          total: 0,
          results: [],
          fatalError: data.error ?? `Execution failed (${res.status}).`,
          isCustom,
          ranAt: Date.now(),
        };
      }
      if (Array.isArray(data.results)) {
        return {
          problemId: problem.id,
          language,
          passed: data.passed ?? data.results.filter((r) => r.passed).length,
          total: data.total ?? data.results.length,
          results: data.results,
          fatalError: data.fatalError,
          logs: data.logs?.length ? data.logs : undefined,
          durationMs: data.durationMs ?? Math.round((performance.now() - started) * 1000) / 1000,
          isCustom,
          ranAt: Date.now(),
        };
      }
      const logs = [data.stdout, data.stderr].filter(Boolean).join('\n');
      return {
        problemId: problem.id,
        language,
        passed: 0,
        total: 0,
        results: [],
        fatalError:
          data.fatalError ??
          (data.exitCode === 0
            ? undefined
            : `${data.status ?? 'Execution failed'}${data.stderr ? `: ${data.stderr}` : ''}`),
        logs: logs ? logs.split('\n').slice(0, 50) : ['Ran successfully (no stdout).'],
        durationMs: data.durationMs ?? Math.round((performance.now() - started) * 1000) / 1000,
        isCustom,
        ranAt: Date.now(),
      };
    } catch (err) {
      return {
        problemId: problem.id,
        language,
        passed: 0,
        total: 0,
        results: [],
        fatalError: err instanceof Error ? err.message : 'Remote execution request failed.',
        isCustom,
        ranAt: Date.now(),
      };
    }
  }

  let executableCode = code;
  if (language === 'typescript') {
    const transpiled = await transpileTypeScript(code);
    if (transpiled.error || transpiled.code === undefined) {
      return {
        problemId: problem.id,
        language,
        passed: 0,
        total: tests.length,
        results: [],
        fatalError: transpiled.error ?? 'TypeScript transpilation failed.',
        isCustom,
        ranAt: Date.now(),
      };
    }
    executableCode = transpiled.code;
  }

  const summary = await runTestsWithDeps(
    targetProblem,
    executableCode,
    {
      createWorker: (url) => new Worker(url),
      createObjectURL: (blob) => URL.createObjectURL(blob),
      revokeObjectURL: (url) => URL.revokeObjectURL(url),
      timeoutMs: options?.timeoutMs,
    },
    { isCustom, language }
  );

  if (isStress) {
    const labels = options!.stressCases!.map((c) => c.label);
    return {
      ...summary,
      isStress: true,
      fatalError: summary.fatalError?.includes('Timed out')
        ? `Time Limit Exceeded (${(options?.timeoutMs ?? 3000) / 1000}s) on large constraint inputs. Optimize time complexity and retry.`
        : summary.fatalError,
      results: summary.results.map((r, i) => ({
        ...r,
        input: labels[i] ?? `Hidden stress #${i + 1}`,
        expected: r.passed ? '(hidden — matched)' : '(hidden)',
        actual: r.passed ? '(hidden — matched)' : r.error ? 'error' : '(hidden — mismatch)',
      })),
    };
  }

  return summary;
}
