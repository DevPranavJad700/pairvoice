import { NextResponse } from 'next/server';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { buildExtraDriver, canWrapExtraLanguage } from '@/lib/extra-drivers';
import { getLanguage } from '@/lib/languages';
import {
  buildCppDriver,
  buildPythonDriver,
  canWrapLanguage,
  parseDriverOutput,
} from '@/lib/native-runner';
import { getServerProblem } from '@/lib/problems-server';
import { compareValues, formatValue } from '@/lib/runner-utils';
import {
  checkOrigin,
  checkTokenAuth,
  createRateLimiter,
  extractClientIp,
  parseAllowedOrigins,
  parsePositiveInt,
} from '@/lib/token-guard';

export const runtime = 'nodejs';
export const revalidate = 0;

const MAX_CODE_BODY_BYTES = 32_768;
const MAX_OUTPUT_BYTES = 262_144;
const COMPILE_TIMEOUT_MS = 10_000;
const RUN_TIMEOUT_MS = 5_000;

const execLimiter = createRateLimiter({
  maxRequests: parsePositiveInt(process.env.EXECUTE_RATE_LIMIT_MAX, 20),
  windowMs: parsePositiveInt(process.env.EXECUTE_RATE_LIMIT_WINDOW_MS, 60_000),
});

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function isLoopbackHost(req: Request): boolean {
  const hostHeader = (req.headers.get('host') ?? '').toLowerCase();
  let host = hostHeader;
  if (host.startsWith('[')) {
    host = host.slice(0, host.indexOf(']') + 1);
  } else {
    host = host.split(':')[0];
  }
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function runCommand(
  command: string,
  args: string[],
  options: { cwd: string; stdin?: string; timeoutMs: number }
): Promise<{ stdout: string; stderr: string; exitCode: number | null; timedOut: boolean }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      shell: false,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, options.timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < MAX_OUTPUT_BYTES) stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < MAX_OUTPUT_BYTES) stderr += chunk.toString('utf8');
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: code, timedOut });
    });

    if (options.stdin) {
      child.stdin.write(options.stdin);
    }
    child.stdin.end();
  });
}

function resolveLocalPython(): string {
  const explicit = process.env.LOCAL_PYTHON_PATH?.trim();
  if (explicit && existsSync(explicit)) return explicit;
  const repoVenv = path.resolve(process.cwd(), '../agent/.venv/Scripts/python.exe');
  if (existsSync(repoVenv)) return repoVenv;
  const unixVenv = path.resolve(process.cwd(), '../agent/.venv/bin/python');
  if (existsSync(unixVenv)) return unixVenv;
  return process.platform === 'win32' ? 'python' : 'python3';
}

function resolveLocalCompiler(name: 'g++' | 'gcc'): string {
  if (process.platform === 'win32') {
    const mingw = `C:\\MinGW\\bin\\${name}.exe`;
    if (existsSync(mingw)) return mingw;
  }
  return name;
}

async function runLocally(
  languageId: string,
  sourceCode: string,
  stdin: string
): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number;
  status: string;
  durationMs: number;
}> {
  const dir = await mkdtemp(path.join(tmpdir(), 'pairvoice-exec-'));
  const started = performance.now();
  try {
    if (languageId === 'python') {
      const file = path.join(dir, 'solution.py');
      await writeFile(file, sourceCode, 'utf8');
      const res = await runCommand(resolveLocalPython(), ['-I', file], {
        cwd: dir,
        stdin,
        timeoutMs: RUN_TIMEOUT_MS,
      });
      return {
        stdout: res.stdout,
        stderr: res.timedOut ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s.` : res.stderr,
        exitCode: res.timedOut ? 1 : (res.exitCode ?? 1),
        status: res.timedOut
          ? 'Time Limit Exceeded'
          : res.exitCode === 0
            ? 'Completed'
            : 'Runtime Error',
        durationMs: Math.round((performance.now() - started) * 100) / 100,
      };
    }

    if (languageId === 'cpp' || languageId === 'c') {
      const isCpp = languageId === 'cpp';
      const srcFile = path.join(dir, isCpp ? 'solution.cpp' : 'solution.c');
      const binFile = path.join(dir, process.platform === 'win32' ? 'solution.exe' : 'solution');
      await writeFile(srcFile, sourceCode, 'utf8');
      const compiler = resolveLocalCompiler(isCpp ? 'g++' : 'gcc');
      const compileArgs = isCpp
        ? ['-std=c++14', '-O2', srcFile, '-o', binFile]
        : [
            '-std=c11',
            '-O2',
            srcFile,
            '-o',
            binFile,
            ...(process.platform === 'win32' ? [] : ['-lm']),
          ];

      const compiled = await runCommand(compiler, compileArgs, {
        cwd: dir,
        timeoutMs: COMPILE_TIMEOUT_MS,
      });
      if (compiled.timedOut || compiled.exitCode !== 0) {
        return {
          stdout: '',
          stderr: compiled.timedOut
            ? `Compilation timed out after ${COMPILE_TIMEOUT_MS / 1000}s.`
            : compiled.stderr || compiled.stdout || 'Compilation failed.',
          exitCode: 1,
          status: 'Compile Error',
          durationMs: Math.round((performance.now() - started) * 100) / 100,
        };
      }

      const runStarted = performance.now();
      const ran = await runCommand(binFile, [], {
        cwd: dir,
        stdin,
        timeoutMs: RUN_TIMEOUT_MS,
      });
      return {
        stdout: ran.stdout,
        stderr: ran.timedOut ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s.` : ran.stderr,
        exitCode: ran.timedOut ? 1 : (ran.exitCode ?? 1),
        status: ran.timedOut
          ? 'Time Limit Exceeded'
          : ran.exitCode === 0
            ? 'Completed'
            : 'Runtime Error',
        durationMs: Math.round((performance.now() - runStarted) * 100) / 100,
      };
    }

    if (languageId === 'java') {
      const srcFile = path.join(dir, 'Main.java');
      await writeFile(srcFile, sourceCode, 'utf8');
      const compiled = await runCommand('javac', [srcFile], {
        cwd: dir,
        timeoutMs: COMPILE_TIMEOUT_MS,
      }).catch(() => null);
      if (!compiled) {
        throw new Error(
          'Local Java compiler (javac) not found on PATH. Install OpenJDK or configure Judge0 via EXECUTOR_URL.'
        );
      }
      if (compiled.timedOut || compiled.exitCode !== 0) {
        return {
          stdout: '',
          stderr: compiled.timedOut
            ? `Compilation timed out after ${COMPILE_TIMEOUT_MS / 1000}s.`
            : compiled.stderr || compiled.stdout || 'Compilation failed.',
          exitCode: 1,
          status: 'Compile Error',
          durationMs: Math.round((performance.now() - started) * 100) / 100,
        };
      }
      const runStarted = performance.now();
      const ran = await runCommand('java', ['-cp', dir, 'Main'], {
        cwd: dir,
        stdin,
        timeoutMs: RUN_TIMEOUT_MS,
      });
      return {
        stdout: ran.stdout,
        stderr: ran.timedOut ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s.` : ran.stderr,
        exitCode: ran.timedOut ? 1 : (ran.exitCode ?? 1),
        status: ran.timedOut
          ? 'Time Limit Exceeded'
          : ran.exitCode === 0
            ? 'Completed'
            : 'Runtime Error',
        durationMs: Math.round((performance.now() - runStarted) * 100) / 100,
      };
    }

    if (languageId === 'rust') {
      const srcFile = path.join(dir, 'solution.rs');
      const binFile = path.join(dir, process.platform === 'win32' ? 'solution.exe' : 'solution');
      await writeFile(srcFile, sourceCode, 'utf8');
      const compiled = await runCommand('rustc', ['-O', srcFile, '-o', binFile], {
        cwd: dir,
        timeoutMs: COMPILE_TIMEOUT_MS,
      }).catch(() => null);
      if (!compiled) {
        throw new Error(
          'Local Rust compiler (rustc) not found on PATH. Install Rust via rustup or configure Judge0 via EXECUTOR_URL.'
        );
      }
      if (compiled.timedOut || compiled.exitCode !== 0) {
        return {
          stdout: '',
          stderr: compiled.timedOut
            ? `Compilation timed out after ${COMPILE_TIMEOUT_MS / 1000}s.`
            : compiled.stderr || compiled.stdout || 'Compilation failed.',
          exitCode: 1,
          status: 'Compile Error',
          durationMs: Math.round((performance.now() - started) * 100) / 100,
        };
      }
      const runStarted = performance.now();
      const ran = await runCommand(binFile, [], {
        cwd: dir,
        stdin,
        timeoutMs: RUN_TIMEOUT_MS,
      });
      return {
        stdout: ran.stdout,
        stderr: ran.timedOut ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s.` : ran.stderr,
        exitCode: ran.timedOut ? 1 : (ran.exitCode ?? 1),
        status: ran.timedOut
          ? 'Time Limit Exceeded'
          : ran.exitCode === 0
            ? 'Completed'
            : 'Runtime Error',
        durationMs: Math.round((performance.now() - runStarted) * 100) / 100,
      };
    }

    if (languageId === 'csharp') {
      const srcFile = path.join(dir, 'Program.cs');
      const csproj = path.join(dir, 'app.csproj');
      await writeFile(srcFile, sourceCode, 'utf8');
      await writeFile(
        csproj,
        '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net8.0</TargetFramework><ImplicitUsings>disable</ImplicitUsings><Nullable>disable</Nullable></PropertyGroup></Project>',
        'utf8'
      );
      const ran = await runCommand('dotnet', ['run', '--nologo', '--project', csproj], {
        cwd: dir,
        stdin,
        timeoutMs: COMPILE_TIMEOUT_MS + RUN_TIMEOUT_MS,
      }).catch(() => null);
      if (!ran) {
        throw new Error(
          'Local .NET SDK (dotnet) not found on PATH. Install .NET SDK or configure Judge0 via EXECUTOR_URL.'
        );
      }
      return {
        stdout: ran.stdout,
        stderr: ran.timedOut ? 'Execution timed out.' : ran.stderr,
        exitCode: ran.timedOut ? 1 : (ran.exitCode ?? 1),
        status: ran.timedOut
          ? 'Time Limit Exceeded'
          : ran.exitCode === 0
            ? 'Completed'
            : 'Compile / Runtime Error',
        durationMs: Math.round((performance.now() - started) * 100) / 100,
      };
    }

    throw new Error(
      `Unsupported local language: ${getLanguage(languageId).label}. Configure Judge0 or self-hosted Piston via EXECUTOR_URL.`
    );
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

/**
 * Code execution endpoint for non-browser languages.
 * - Supports remote sandboxed execution via Judge0 (`EXECUTOR_PROVIDER=judge0`)
 *   or self-hosted Piston (`EXECUTOR_PROVIDER=piston`) using `EXECUTOR_URL`.
 * - Supports opt-in dev-only local execution (`ALLOW_LOCAL_EXECUTION=true` or
 *   `EXECUTOR_PROVIDER=local`), strictly blocked in production and non-loopback hosts.
 * - Automatically wraps Python and C++ submissions with PairVoice's test driver
 *   when `problemId` is supplied so real per-test pass/fail results are returned.
 */
export async function POST(req: Request) {
  const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
  if (!checkOrigin(req.headers.get('origin'), allowedOrigins)) {
    return jsonError('Origin not allowed.', 403);
  }

  const auth = checkTokenAuth(process.env, req.headers);
  if (!auth.ok) {
    return jsonError(auth.error ?? 'Unauthorized.', auth.status);
  }

  const limit = execLimiter.check(extractClientIp(req.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many execution requests. Please wait and try again.' },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(limit.retryAfterSeconds),
        },
      }
    );
  }

  const executorUrl = (process.env.EXECUTOR_URL ?? '').trim().replace(/\/+$/, '');
  const inferredProvider = executorUrl
    ? executorUrl.toLowerCase().includes('judge0')
      ? 'judge0'
      : 'piston'
    : '';
  const provider = (process.env.EXECUTOR_PROVIDER?.trim() || inferredProvider).toLowerCase();
  const wantsLocal =
    provider === 'local' || process.env.ALLOW_LOCAL_EXECUTION?.trim().toLowerCase() === 'true';

  if (wantsLocal && process.env.NODE_ENV === 'production') {
    return jsonError(
      'Local code execution is disabled in production. Configure a sandboxed Judge0 or self-hosted Piston EXECUTOR_URL.',
      503
    );
  }

  if (wantsLocal && !isLoopbackHost(req)) {
    return jsonError('Local code execution is only allowed from localhost.', 403);
  }

  if (!wantsLocal && !executorUrl) {
    return jsonError(
      'Code execution is not configured for this language yet. ' +
        'For local dev on this machine (C++, C, Python), add ALLOW_LOCAL_EXECUTION=true to web/.env.local and restart pnpm dev. ' +
        'For all 6 remote languages or production, set EXECUTOR_PROVIDER=judge0 and EXECUTOR_URL=https://judge0-ce.p.rapidapi.com (with RapidAPI key) or a self-hosted Piston URL.',
      503
    );
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_CODE_BODY_BYTES) {
    return jsonError('Request body too large.', 413);
  }

  let body: {
    language?: unknown;
    code?: unknown;
    stdin?: unknown;
    problemId?: unknown;
    customArgs?: unknown;
  };
  try {
    body = JSON.parse(rawBody) as typeof body;
  } catch {
    return jsonError('Invalid JSON request body.', 400);
  }

  if (typeof body.language !== 'string' || typeof body.code !== 'string') {
    return jsonError('language and code strings are required.', 400);
  }

  const lang = getLanguage(body.language);
  const stdin = typeof body.stdin === 'string' ? body.stdin : '';
  const problem = typeof body.problemId === 'string' ? getServerProblem(body.problemId) : undefined;
  const isCustom = Array.isArray(body.customArgs);
  const canWrap =
    Boolean(problem) &&
    (canWrapLanguage(lang.id) || (problem ? canWrapExtraLanguage(lang.id, problem) : false));
  const tests =
    problem && canWrap
      ? isCustom
        ? [{ args: body.customArgs as unknown[], expected: null }]
        : problem.tests
      : null;

  let sourceToRun = body.code;
  let usingDriver = false;
  if (problem && tests && canWrap) {
    try {
      sourceToRun =
        lang.id === 'python'
          ? buildPythonDriver(problem, body.code, tests)
          : lang.id === 'cpp'
            ? buildCppDriver(problem, body.code, tests)
            : buildExtraDriver(lang.id, problem, body.code, tests);
      usingDriver = true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not build test driver.';
      return jsonError(msg, 400);
    }
  }

  try {
    let outcome: {
      provider: string;
      stdout: string;
      stderr: string;
      exitCode: number;
      status: string;
      durationMs?: number;
    };

    if (wantsLocal) {
      const localRes = await runLocally(lang.id, sourceToRun, stdin);
      outcome = { provider: 'local', ...localRes };
    } else if (provider === 'judge0') {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.EXECUTOR_API_KEY) {
        headers['X-RapidAPI-Key'] = process.env.EXECUTOR_API_KEY;
      }
      if (process.env.EXECUTOR_API_HOST) {
        headers['X-RapidAPI-Host'] = process.env.EXECUTOR_API_HOST;
      }
      const res = await fetch(`${executorUrl}/submissions?base64_encoded=false&wait=true`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: sourceToRun,
          language_id: lang.judge0LanguageId,
          stdin,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        return jsonError(`Judge0 error (${res.status}): ${await res.text()}`, 502);
      }
      const data = (await res.json()) as {
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        time?: string | null;
        status?: { id?: number; description?: string };
      };
      outcome = {
        provider: 'judge0',
        stdout: data.stdout ?? '',
        stderr: [data.compile_output, data.stderr].filter(Boolean).join('\n'),
        exitCode: data.status?.id === 3 ? 0 : 1,
        status: data.status?.description ?? 'Completed',
        durationMs: data.time ? Math.round(Number(data.time) * 1000) : undefined,
      };
    } else {
      const res = await fetch(`${executorUrl}/api/v2/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang.pistonLanguage,
          version: '*',
          files: [
            {
              name: usingDriver && lang.id === 'java' ? 'Main.java' : lang.fileName,
              content: sourceToRun,
            },
          ],
          stdin,
          run_timeout: 5000,
          compile_timeout: 10000,
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        return jsonError(`Piston error (${res.status}): ${await res.text()}`, 502);
      }
      const data = (await res.json()) as {
        run?: { stdout?: string; stderr?: string; code?: number };
        compile?: { stdout?: string; stderr?: string; code?: number };
      };
      const stderr = [data.compile?.stderr, data.run?.stderr].filter(Boolean).join('\n');
      outcome = {
        provider: 'piston',
        stdout: data.run?.stdout ?? '',
        stderr,
        exitCode: data.compile?.code ? data.compile.code : (data.run?.code ?? 0),
        status: data.compile?.code ? 'Compile Error' : 'Completed',
      };
    }

    if (usingDriver && problem && tests && outcome.exitCode === 0) {
      const parsed = parseDriverOutput(
        outcome.stdout,
        outcome.stderr,
        problem,
        tests,
        { compareValues, formatValue },
        isCustom
      );
      return NextResponse.json(
        {
          provider: outcome.provider,
          ...parsed,
          exitCode: parsed.fatalError ? 1 : 0,
          status: parsed.fatalError ? 'Runtime Error' : 'Completed',
          durationMs: outcome.durationMs,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(outcome, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Executor request failed.';
    return jsonError(
      wantsLocal ? message : `Could not reach remote executor: ${message}`,
      wantsLocal ? 503 : 502
    );
  }
}
