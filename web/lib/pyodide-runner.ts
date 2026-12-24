'use client';

import { type DriverProblem, buildPythonDriver, parseDriverOutput } from './native-runner';
import { type RunSummary, compareValues, formatValue } from './runner-utils';

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.3/full/';

const PYODIDE_WORKER_SOURCE = `
let pyodideReady = null;

async function ensurePyodide() {
  if (!pyodideReady) {
    importScripts('${PYODIDE_INDEX_URL}pyodide.js');
    pyodideReady = loadPyodide({ indexURL: '${PYODIDE_INDEX_URL}' });
  }
  return pyodideReady;
}

self.onmessage = async (e) => {
  const { id, code } = e.data;
  const started = performance.now();
  try {
    const pyodide = await ensurePyodide();
    let stdout = '';
    let stderr = '';
    pyodide.setStdout({ batched: (msg) => { stdout += msg + '\\n'; } });
    pyodide.setStderr({ batched: (msg) => { stderr += msg + '\\n'; } });
    await pyodide.runPythonAsync(code);
    const durationMs = Math.round((performance.now() - started) * 100) / 100;
    self.postMessage({ id, ok: true, stdout, stderr, durationMs });
  } catch (err) {
    const durationMs = Math.round((performance.now() - started) * 100) / 100;
    self.postMessage({
      id,
      ok: false,
      stdout: '',
      stderr: err && err.message ? err.message : String(err),
      durationMs,
    });
  }
};
`;

let sharedWorker: Worker | null = null;
let sharedUrl: string | null = null;
let reqSeq = 0;

function getWorker(): Worker {
  if (!sharedWorker) {
    const blob = new Blob([PYODIDE_WORKER_SOURCE], { type: 'application/javascript' });
    sharedUrl = URL.createObjectURL(blob);
    sharedWorker = new Worker(sharedUrl);
  }
  return sharedWorker;
}

function resetWorker() {
  sharedWorker?.terminate();
  sharedWorker = null;
  if (sharedUrl) {
    URL.revokeObjectURL(sharedUrl);
    sharedUrl = null;
  }
}

export function runPythonInPyodide(
  problem: DriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[],
  options?: { isCustom?: boolean; timeoutMs?: number }
): Promise<RunSummary> {
  const timeoutMs = options?.timeoutMs ?? 20_000;
  const driverSource = buildPythonDriver(problem, userCode, tests);

  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = getWorker();
    } catch (err) {
      resolve({
        problemId: problem.id,
        language: 'python',
        passed: 0,
        total: tests.length,
        results: [],
        fatalError:
          err instanceof Error ? `Could not start Pyodide worker: ${err.message}` : 'Worker error.',
        isCustom: options?.isCustom,
        ranAt: Date.now(),
      });
      return;
    }

    const id = ++reqSeq;
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resetWorker();
      resolve({
        problemId: problem.id,
        language: 'python',
        passed: 0,
        total: tests.length,
        results: [],
        fatalError: `Pyodide execution timed out after ${timeoutMs / 1000}s.`,
        isCustom: options?.isCustom,
        ranAt: Date.now(),
      });
    }, timeoutMs);

    const onMessage = (
      e: MessageEvent<{
        id: number;
        ok: boolean;
        stdout: string;
        stderr: string;
        durationMs: number;
      }>
    ) => {
      if (e.data.id !== id || settled) return;
      settled = true;
      clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);

      if (!e.data.ok) {
        resolve({
          problemId: problem.id,
          language: 'python',
          passed: 0,
          total: tests.length,
          results: [],
          fatalError: e.data.stderr || 'Python execution failed inside Pyodide.',
          durationMs: e.data.durationMs,
          isCustom: options?.isCustom,
          ranAt: Date.now(),
        });
        return;
      }

      const parsed = parseDriverOutput(
        e.data.stdout,
        e.data.stderr,
        problem,
        tests,
        { compareValues, formatValue },
        Boolean(options?.isCustom)
      );
      resolve({
        problemId: problem.id,
        language: 'python',
        ...parsed,
        durationMs: e.data.durationMs,
        isCustom: options?.isCustom,
        ranAt: Date.now(),
      });
    };

    const onError = (e: ErrorEvent) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resetWorker();
      resolve({
        problemId: problem.id,
        language: 'python',
        passed: 0,
        total: tests.length,
        results: [],
        fatalError:
          e.message ||
          'Pyodide failed to load (check internet connection or switch to Local/Sandbox).',
        isCustom: options?.isCustom,
        ranAt: Date.now(),
      });
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id, code: driverSource });
  });
}
