import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { solutions as batch1 } from '../../scripts/verify_solutions/batch-1.mjs';
import { solutions as batch2 } from '../../scripts/verify_solutions/batch-2.mjs';
import { solutions as batch3 } from '../../scripts/verify_solutions/batch-3.mjs';
import { solutions as batch4 } from '../../scripts/verify_solutions/batch-4.mjs';
import { solutions as batch5 } from '../../scripts/verify_solutions/batch-5.mjs';
import { solutions as batch6 } from '../../scripts/verify_solutions/batch-6.mjs';
import { solutions as lb01 } from '../../scripts/verify_solutions/lb-01.mjs';
import { solutions as lb02 } from '../../scripts/verify_solutions/lb-02.mjs';
import { solutions as lb03 } from '../../scripts/verify_solutions/lb-03.mjs';
import { solutions as lb04 } from '../../scripts/verify_solutions/lb-04.mjs';
import { solutions as lb05 } from '../../scripts/verify_solutions/lb-05.mjs';
import { solutions as lb06 } from '../../scripts/verify_solutions/lb-06.mjs';
import { solutions as lb07 } from '../../scripts/verify_solutions/lb-07.mjs';
import { solutions as lb08 } from '../../scripts/verify_solutions/lb-08.mjs';
import { solutions as lb09 } from '../../scripts/verify_solutions/lb-09.mjs';
import { solutions as lb10 } from '../../scripts/verify_solutions/lb-10.mjs';
import { solutions as lb11 } from '../../scripts/verify_solutions/lb-11.mjs';
import { solutions as lb12 } from '../../scripts/verify_solutions/lb-12.mjs';
import { solutions as lb1 } from '../../scripts/verify_solutions/love-babbar-1.mjs';
import { solutions as lb2 } from '../../scripts/verify_solutions/love-babbar-2.mjs';
import { solutions as striver1 } from '../../scripts/verify_solutions/striver-01.mjs';
import { solutions as striver2 } from '../../scripts/verify_solutions/striver-02.mjs';
import { solutions as striver3 } from '../../scripts/verify_solutions/striver-03.mjs';
import { solutions as striver4 } from '../../scripts/verify_solutions/striver-04.mjs';
import { solutions as striver5 } from '../../scripts/verify_solutions/striver-05.mjs';
import { solutions as striver6 } from '../../scripts/verify_solutions/striver-06.mjs';
import { solutions as striver7 } from '../../scripts/verify_solutions/striver-07.mjs';
import { solutions as striver8 } from '../../scripts/verify_solutions/striver-08.mjs';
import { solutions as striver9 } from '../../scripts/verify_solutions/striver-09.mjs';
import { solutions as striver10 } from '../../scripts/verify_solutions/striver-10.mjs';
import { solutions as striver11 } from '../../scripts/verify_solutions/striver-11.mjs';
import { solutions as striver12 } from '../../scripts/verify_solutions/striver-12.mjs';
import { solutions as striver13 } from '../../scripts/verify_solutions/striver-13.mjs';
import { solutions as striver14 } from '../../scripts/verify_solutions/striver-14.mjs';
import { solutions as striver15 } from '../../scripts/verify_solutions/striver-15.mjs';
import { solutions as striver16 } from '../../scripts/verify_solutions/striver-16.mjs';
import { solutions as striver17 } from '../../scripts/verify_solutions/striver-17.mjs';
import { solutions as striver18 } from '../../scripts/verify_solutions/striver-18.mjs';
import { solutions as striver495a } from '../../scripts/verify_solutions/striver-495-a.mjs';
import { solutions as striver495b } from '../../scripts/verify_solutions/striver-495-b.mjs';
import {
  buildHeatmapGrid,
  computeStreaks,
  pickDailyProblem,
  recordActivityDay,
} from '../lib/activity.ts';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  createBackupPayload,
  mergeBackupData,
  parseBackupJson,
} from '../lib/backup.ts';
import { applySuggestion, ghostSuffix, placeSuggestion } from '../lib/editor-utils.ts';
import { buildExtraDriver, canWrapExtraLanguage, canWrapScalarC } from '../lib/extra-drivers.ts';
import {
  computeInterviewScorecard,
  formatCountdown,
  formatScorecardMarkdown,
} from '../lib/interview.ts';
import { LANGUAGES } from '../lib/languages.ts';
import { MENTOR_MODES, parseMentorMode } from '../lib/mentor-mode.ts';
import {
  buildCppDriver,
  buildPythonDriver,
  canWrapLanguage,
  parseDriverOutput,
} from '../lib/native-runner.ts';
import { PATTERN_PLAYBOOKS } from '../lib/playbooks.ts';
import {
  computeDebrief,
  filterProblems,
  formatDebriefMarkdown,
  migrateLegacySolved,
  recordHintAcceptedStats,
  recordRunStats,
  solvedFlags,
} from '../lib/progress.ts';
import {
  WORKER_SOURCE,
  compactRun,
  compareValues,
  deepEqual,
  formatValue,
  runTestsWithDeps,
} from '../lib/runner-utils.ts';
import {
  appendSessionSummary,
  buildSessionSignature,
  buildSessionSummaryMarkdown,
} from '../lib/session-summary.ts';
import { parseSheetId, resolveForSheet, sheetQuery } from '../lib/sheets.ts';
import { DAY_MS, applyReviewRating, buildReviewQueue } from '../lib/spaced-repetition.ts';
import { getStressSuite, listStressSuiteIds } from '../lib/stress-tests.ts';
import { STUDY_PLANS, computePlanProgress } from '../lib/study-plans.ts';
import {
  MAX_SUBMISSIONS_PER_PROBLEM,
  computeLineDiff,
  isAcceptedSubmission,
  recordSubmission,
} from '../lib/submissions.ts';
import {
  buildServerRoomConfigJson,
  checkOrigin,
  checkTokenAuth,
  createRateLimiter,
  extractClientIp,
  parseAllowedOrigins,
  sanitizeParticipantName,
  timingSafeEqualString,
} from '../lib/token-guard.ts';
import { buildVisualizerTrace, defaultPatternForProblem } from '../lib/visualizer.ts';
import {
  DEFAULT_LAYOUT,
  clampFloatingRect,
  clampProblemAndMentor,
  sanitizeLayoutState,
} from '../lib/workspace-layout.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const problems = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../lib/problems.generated.json'), 'utf8')
);
const catalogIndex = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../lib/catalog-index.generated.json'), 'utf8')
);
const allSolutions = {
  ...batch1,
  ...batch2,
  ...batch3,
  ...batch4,
  ...batch5,
  ...batch6,
  ...striver1,
  ...striver2,
  ...striver3,
  ...striver4,
  ...striver5,
  ...striver6,
  ...striver7,
  ...striver8,
  ...striver9,
  ...striver10,
  ...striver11,
  ...striver12,
  ...striver13,
  ...striver14,
  ...striver15,
  ...striver16,
  ...striver17,
  ...striver18,
  ...striver495a,
  ...striver495b,
  ...lb1,
  ...lb2,
  ...lb01,
  ...lb02,
  ...lb03,
  ...lb04,
  ...lb05,
  ...lb06,
  ...lb07,
  ...lb08,
  ...lb09,
  ...lb10,
  ...lb11,
  ...lb12,
};

function executeInMockWorker(payload, extraGlobals = {}) {
  let posted = null;
  const mockConsole = { log() {}, warn() {}, error() {} };
  const context = {
    postMessage(msg) {
      posted = msg;
    },
    onmessage: null,
    console: mockConsole,
    performance,
    ...extraGlobals,
  };
  context.self = context;
  vm.runInNewContext(WORKER_SOURCE, context);
  assert.equal(typeof context.onmessage, 'function');
  context.onmessage({ data: payload });
  return posted;
}

describe('editor-utils', () => {
  it('fills a blank line with inferred block indentation', () => {
    const src = 'function twoSum(nums, target) {\n  \n}\n';
    const placed = placeSuggestion(src, { line: 2, code: 'const seen = new Map();' });
    assert.deepEqual(placed, {
      lineNumber: 2,
      replaceBlank: true,
      text: '  const seen = new Map();',
    });

    const applied = applySuggestion(src, { line: 2, code: 'const seen = new Map();' });
    assert.equal(applied.code, 'function twoSum(nums, target) {\n  const seen = new Map();\n}\n');
    assert.equal(applied.cursorLine, 2);
  });

  it('inserts below a non-blank line and dedents closing braces', () => {
    const src = 'if (ok) {\n  doWork();';
    const inserted = applySuggestion(src, { line: 2, code: '}' });
    assert.equal(inserted.code, 'if (ok) {\n  doWork();\n}');
    assert.equal(inserted.cursorLine, 3);
  });

  it('clamps out-of-range line numbers safely', () => {
    const src = 'const a = 1;\nconst b = 2;';
    assert.equal(placeSuggestion(src, { line: 99, code: 'return a;' }).lineNumber, 2);
    assert.equal(placeSuggestion(src, { line: -4, code: 'let x = 0;' }).lineNumber, 1);
    assert.equal(placeSuggestion(src, { line: Number.NaN, code: 'let x = 0;' }).lineNumber, 1);
  });

  it('computes ghostSuffix accurately for spaces and tabs', () => {
    assert.equal(ghostSuffix('  ', '  const seen = new Map();', 2), 'const seen = new Map();');
    assert.equal(ghostSuffix('\t', '  const seen = new Map();', 2), 'const seen = new Map();');
    assert.equal(ghostSuffix('', '  return 0;', 2), '  return 0;');
    assert.equal(ghostSuffix('    ', '  }', 2), '}');
  });
});

describe('runner-utils & worker', () => {
  it('formats edge-case numbers and undefined cleanly', () => {
    assert.equal(formatValue(Number.NaN), 'NaN');
    assert.equal(formatValue(Number.POSITIVE_INFINITY), 'Infinity');
    assert.equal(formatValue(-0), '0');
    assert.equal(formatValue(undefined), 'undefined');
    assert.equal(formatValue([1, 2]), '[1,2]');
  });

  it('deep-compares across exact, sortedArray, sortedRows, sortedGroups, anyOf, and float', () => {
    assert.equal(deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
    assert.equal(deepEqual(Number.NaN, Number.NaN), true);
    assert.equal(deepEqual([1, 2], [2, 1]), false);
    assert.equal(compareValues([1, 0], [0, 1], 'sortedArray'), true);
    assert.equal(
      compareValues(
        [
          [2, 1],
          [0, 3],
        ],
        [
          [0, 3],
          [2, 1],
        ],
        'sortedRows'
      ),
      true
    );
    assert.equal(
      compareValues([['tea', 'eat'], ['bat']], [['bat'], ['eat', 'tea']], 'sortedGroups'),
      true
    );
    assert.equal(compareValues('aba', ['bab', 'aba'], 'anyOf'), true);
    assert.equal(compareValues(2.500001, 2.5, 'float', 1e-5), true);
    assert.equal(compareValues(2.6, 2.5, 'float', 1e-5), false);
  });

  it('transpiles TypeScript and executes it in the worker', () => {
    const tsCode = [
      'function twoSum(nums: number[], target: number): number[] {',
      '  const seen = new Map<number, number>();',
      '  for (let i = 0; i < nums.length; i++) {',
      '    const comp = target - nums[i];',
      '    if (seen.has(comp)) return [seen.get(comp)!, i];',
      '    seen.set(nums[i], i);',
      '  }',
      '  return [];',
      '}',
    ].join('\n');
    const js = ts.transpileModule(tsCode, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
    }).outputText;
    const p = problems.find((x) => x.id === 'two-sum');
    const out = executeInMockWorker({
      code: js,
      functionName: p.functionName,
      tests: p.tests,
      compare: p.compare,
    });
    assert.equal(out.fatalError, undefined);
    assert.equal(
      out.results.every((r) => r.passed),
      true
    );
  });

  it('compactRun keeps at most three failures', () => {
    assert.equal(compactRun(null), null);
    const compact = compactRun({
      problemId: 'x',
      passed: 0,
      total: 4,
      ranAt: 1,
      results: [0, 1, 2, 3].map((i) => ({
        index: i,
        passed: false,
        input: String(i),
        expected: '1',
        actual: '0',
      })),
    });
    assert.equal(compact.failures.length, 3);
  });

  it('captures bounded console output, levels, truncation, and durationMs', () => {
    const out = executeInMockWorker({
      code: [
        'function demo(x) {',
        '  console.warn("watch", x);',
        '  console.error("x".repeat(250));',
        '  for (let i = 0; i < 60; i++) console.log("line", i);',
        '  return x * 2;',
        '}',
      ].join('\n'),
      functionName: 'demo',
      compare: 'exact',
      tests: [{ args: [3], expected: 6 }],
    });
    assert.equal(out.results[0].passed, true);
    assert.equal(out.logs.length, 50);
    assert.equal(out.logs[0], '[warn] watch 3');
    assert.equal(out.logs[1].length, 200);
    assert.match(out.logs[1], /^\[error\] x+/);
    assert.equal(out.logs[2], 'line 0');
    assert.equal(typeof out.durationMs, 'number');
  });

  it('reports compile, missing-function, and runtime errors without leaking mutation', () => {
    const bad = executeInMockWorker({
      code: 'function demo( {',
      functionName: 'demo',
      compare: 'exact',
      tests: [],
    });
    assert.match(bad.fatalError, /does not compile/i);

    const missing = executeInMockWorker({
      code: 'function other() {}',
      functionName: 'demo',
      compare: 'exact',
      tests: [],
    });
    assert.match(missing.fatalError, /was not found/i);

    const tests = [
      { args: [[1, 2]], expected: 1 },
      { args: [[3, 4]], expected: 3 },
    ];
    const runtime = executeInMockWorker({
      code: [
        'function demo(arr) {',
        '  arr.push(99);',
        '  if (arr[0] === 3) throw new Error("boom");',
        '  return arr[0];',
        '}',
      ].join('\n'),
      functionName: 'demo',
      compare: 'exact',
      tests,
    });
    assert.equal(runtime.results[0].passed, true);
    assert.equal(runtime.results[1].passed, false);
    assert.equal(runtime.results[1].error, 'boom');
    assert.deepEqual(tests[0].args, [[1, 2]]);
  });

  it('validates doubly linked list prev pointers in the dll harness', () => {
    const brokenPrev = executeInMockWorker({
      code: [
        'function badPrev(head) {',
        '  if (head && head.next) head.next.prev = null;',
        '  return head;',
        '}',
      ].join('\n'),
      functionName: 'badPrev',
      harness: 'dll',
      params: [{ name: 'head', type: 'DoublyListNode' }],
      returnType: 'DoublyListNode',
      compare: 'exact',
      tests: [{ args: [[1, 2]], expected: [1, 2] }],
    });
    assert.equal(brokenPrev.results[0].passed, false);
    assert.match(brokenPrev.results[0].error, /prev pointer/i);

    const badHeadPrev = executeInMockWorker({
      code: [
        'function badHead(head) {',
        '  if (head) head.prev = head;',
        '  return head;',
        '}',
      ].join('\n'),
      functionName: 'badHead',
      harness: 'dll',
      params: [{ name: 'head', type: 'DoublyListNode' }],
      returnType: 'DoublyListNode',
      compare: 'exact',
      tests: [{ args: [[1, 2]], expected: [1, 2] }],
    });
    assert.equal(badHeadPrev.results[0].passed, false);
    assert.match(badHeadPrev.results[0].error, /head node prev pointer/i);
  });

  it('disables dangerous network and storage APIs inside worker', () => {
    const out = executeInMockWorker(
      {
        code: [
          'function probe() {',
          '  return [',
          '    typeof fetch,',
          '    typeof XMLHttpRequest,',
          '    typeof WebSocket,',
          '    typeof EventSource,',
          '    typeof importScripts,',
          '    typeof indexedDB,',
          '    typeof caches,',
          '    typeof BroadcastChannel,',
          '  ];',
          '}',
        ].join('\n'),
        functionName: 'probe',
        compare: 'exact',
        tests: [{ args: [], expected: Array(8).fill('undefined') }],
      },
      {
        fetch: () => {},
        XMLHttpRequest: class {},
        WebSocket: class {},
        EventSource: class {},
        importScripts: () => {},
        indexedDB: {},
        caches: {},
        BroadcastChannel: class {},
      }
    );
    assert.equal(out.results[0].passed, true, `unexpected globals: ${out.results[0].actual}`);
  });
});

describe('token-guard security helpers', () => {
  const makeHeaders = (map) => ({
    get: (name) => map[name.toLowerCase()] ?? null,
  });

  it('handles timing-safe comparison, IP extraction, and participant sanitization', () => {
    assert.equal(timingSafeEqualString('secret-123', 'secret-123'), true);
    assert.equal(timingSafeEqualString('secret-123', 'secret-124'), false);
    assert.equal(timingSafeEqualString('short', 'much-longer-value'), false);

    assert.equal(
      extractClientIp(makeHeaders({ 'x-forwarded-for': '203.0.113.1, 10.0.0.1' })),
      '203.0.113.1'
    );
    assert.equal(extractClientIp(makeHeaders({ 'x-real-ip': '198.51.100.2' })), '198.51.100.2');
    assert.equal(extractClientIp(makeHeaders({})), 'unknown');

    assert.equal(sanitizeParticipantName('  Alice\u0000  '), 'Alice');
    assert.equal(sanitizeParticipantName('a'.repeat(50)).length, 32);
    assert.equal(sanitizeParticipantName(null), 'Student');
    assert.deepEqual(buildServerRoomConfigJson('pairvoice'), {
      agents: [{ agent_name: 'pairvoice' }],
    });
  });

  it('enforces allowed origins', () => {
    const allowed = parseAllowedOrigins('https://pairvoice.example.com/, https://app.example.com');
    assert.equal(checkOrigin('https://pairvoice.example.com', allowed), true);
    assert.equal(checkOrigin('https://pairvoice.example.com/', allowed), true);
    assert.equal(checkOrigin('https://evil.example.com', allowed), false);
    assert.equal(checkOrigin(null, allowed), true);
    assert.equal(checkOrigin('https://any.example.com', []), true);
  });

  it('fails closed in production and validates access codes or explicit public opt-in', () => {
    const dev = checkTokenAuth({ NODE_ENV: 'development' }, makeHeaders({}));
    assert.equal(dev.ok, true);
    assert.equal(dev.mode, 'development');

    const prodUnconfigured = checkTokenAuth({ NODE_ENV: 'production' }, makeHeaders({}));
    assert.equal(prodUnconfigured.ok, false);
    assert.equal(prodUnconfigured.status, 503);

    const prodPublic = checkTokenAuth(
      { NODE_ENV: 'production', PAIRVOICE_ALLOW_PUBLIC_TOKENS: 'true' },
      makeHeaders({})
    );
    assert.equal(prodPublic.ok, true);
    assert.equal(prodPublic.mode, 'public-demo');

    const prodEnv = { NODE_ENV: 'production', PAIRVOICE_ACCESS_CODE: 'let-me-in' };
    assert.equal(checkTokenAuth(prodEnv, makeHeaders({})).status, 401);
    assert.equal(
      checkTokenAuth(prodEnv, makeHeaders({ 'x-pairvoice-access-code': 'wrong' })).status,
      401
    );
    assert.equal(
      checkTokenAuth(prodEnv, makeHeaders({ 'x-pairvoice-access-code': 'let-me-in' })).ok,
      true
    );
    assert.equal(
      checkTokenAuth(prodEnv, makeHeaders({ authorization: 'Bearer let-me-in' })).ok,
      true
    );
  });

  it('enforces sliding-window rate limits and bounds stored keys', () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 1000, maxKeys: 2 });
    assert.equal(limiter.check('ip1', 0).allowed, true);
    assert.equal(limiter.check('ip1', 200).remaining, 0);

    const blocked = limiter.check('ip1', 300);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.retryAfterSeconds, 1);

    assert.equal(limiter.check('ip1', 1500).allowed, true);
    limiter.check('ip2', 1500);
    limiter.check('ip3', 1500);
    assert.ok(limiter.size() <= 2);
  });
});

describe('runTestsWithDeps lifecycle', () => {
  const sampleProblem = problems[0];

  it('handles normal results, ignores duplicate messages, and cleans up resources', async () => {
    let terminated = 0;
    const revoked = [];
    const summary = await runTestsWithDeps(sampleProblem, 'function containsDuplicate() {}', {
      createObjectURL: () => 'blob:mock-1',
      revokeObjectURL: (url) => revoked.push(url),
      createWorker: () => ({
        onmessage: null,
        onerror: null,
        postMessage() {
          this.onmessage({
            data: {
              results: [{ index: 0, passed: true, input: 'a', expected: 'b', actual: 'b' }],
              logs: ['hi'],
              durationMs: 1.5,
            },
          });
          this.onmessage({ data: { fatalError: 'should be ignored' } });
        },
        terminate() {
          terminated++;
        },
      }),
    });
    assert.equal(summary.passed, 1);
    assert.equal(summary.fatalError, undefined);
    assert.deepEqual(summary.logs, ['hi']);
    assert.equal(summary.durationMs, 1.5);
    assert.equal(terminated, 1);
    assert.deepEqual(revoked, ['blob:mock-1']);
  });

  it('handles constructor error, runtime onerror, and timeout cleanup', async () => {
    const thrown = await runTestsWithDeps(sampleProblem, 'function containsDuplicate() {}', {
      createObjectURL: () => 'blob:mock-2',
      revokeObjectURL: () => {},
      createWorker: () => {
        throw new Error('CSP blocked blob worker');
      },
    });
    assert.match(thrown.fatalError, /CSP blocked blob worker/);

    let prevented = false;
    let errTerminated = 0;
    const errRevoked = [];
    const errored = await runTestsWithDeps(sampleProblem, 'function containsDuplicate() {}', {
      createObjectURL: () => 'blob:mock-3',
      revokeObjectURL: (url) => errRevoked.push(url),
      createWorker: () => ({
        onmessage: null,
        onerror: null,
        postMessage() {
          this.onerror({
            message: 'Worker crashed',
            preventDefault() {
              prevented = true;
            },
          });
        },
        terminate() {
          errTerminated++;
        },
      }),
    });
    assert.equal(prevented, true);
    assert.equal(errored.fatalError, 'Worker crashed');
    assert.equal(errTerminated, 1);
    assert.deepEqual(errRevoked, ['blob:mock-3']);

    let timeoutTerminated = 0;
    const timeoutRevoked = [];
    const timedOut = await runTestsWithDeps(sampleProblem, 'while (true) {}', {
      timeoutMs: 20,
      createObjectURL: () => 'blob:mock-4',
      revokeObjectURL: (url) => timeoutRevoked.push(url),
      createWorker: () => ({
        onmessage: null,
        onerror: null,
        postMessage() {},
        terminate() {
          timeoutTerminated++;
        },
      }),
    });
    assert.match(timedOut.fatalError, /Timed out after 0\.02s/);
    assert.equal(timeoutTerminated, 1);
    assert.deepEqual(timeoutRevoked, ['blob:mock-4']);
  });
});

describe('Multi-sheet catalog (NC150 + Striver A2Z 495 + complete Love Babbar 450), 8 languages & contracts', () => {
  it('contains 150 NeetCode, 495 Striver A2Z, 588 Love Babbar 450, and 687 unique problems with 8 starters', () => {
    assert.equal(problems.length, 687);
    assert.equal(catalogIndex.length, 687);

    const nc = resolveForSheet(catalogIndex, 'neetcode-150');
    const striver = resolveForSheet(catalogIndex, 'striver-a2z');
    const lb = resolveForSheet(catalogIndex, 'love-babbar-450');
    assert.equal(nc.length, 150);
    assert.equal(striver.length, 495);
    assert.equal(lb.length, 588);
    assert.equal(new Set(nc.map((p) => p.section)).size, 18);
    assert.equal(new Set(striver.map((p) => p.section)).size, 18);
    assert.equal(new Set(lb.map((p) => p.section)).size, 15);
    assert.equal(LANGUAGES.length, 8);
    assert.equal(parseSheetId('striver-a2z'), 'striver-a2z');
    assert.equal(parseSheetId('love-babbar-450'), 'love-babbar-450');
    assert.equal(parseSheetId('unknown'), 'neetcode-150');
    assert.equal(sheetQuery('neetcode-150'), '');
    assert.equal(sheetQuery('striver-a2z'), '?sheet=striver-a2z');

    const forbidden = new Set([
      'mentor',
      'insight',
      'pitfalls',
      'hint_ladder',
      'optimal',
      'keyterms',
    ]);
    for (const idx of catalogIndex) {
      assert.equal(Object.hasOwn(idx, 'tests'), false, `index leaked tests for ${idx.id}`);
      assert.equal(
        Object.hasOwn(idx, 'starterCodes'),
        false,
        `index leaked starterCodes for ${idx.id}`
      );
      for (const key of Object.keys(idx)) {
        assert.equal(forbidden.has(key), false, `unexpected private key ${key} in index ${idx.id}`);
      }
    }
    for (const p of problems) {
      for (const key of Object.keys(p)) {
        assert.equal(forbidden.has(key), false, `unexpected private key ${key} in ${p.id}`);
      }
      for (const lang of LANGUAGES) {
        assert.equal(
          typeof p.starterCodes?.[lang.id],
          'string',
          `missing ${lang.id} starter for ${p.id}`
        );
        assert.ok(
          p.starterCodes[lang.id].trim().length > 0,
          `empty ${lang.id} starter for ${p.id}`
        );
      }
    }
  });

  it('keeps RPC methods and topics aligned with the Python agent', () => {
    const bridge = fs.readFileSync(path.join(__dirname, '../hooks/usePairVoiceBridge.ts'), 'utf8');
    const agent = fs.readFileSync(path.join(repoRoot, 'agent/src/agent.py'), 'utf8');
    const ctrl = fs.readFileSync(path.join(repoRoot, 'agent/src/controller.py'), 'utf8');

    for (const topic of ['pairvoice.editor', 'pairvoice.event']) {
      assert.ok(bridge.includes(`'${topic}'`), `missing topic ${topic} in bridge`);
      assert.ok(agent.includes(`"${topic}"`), `missing topic ${topic} in agent`);
    }

    const registered = new Set(
      [...bridge.matchAll(/'(pairvoice\.[a-zA-Z]+)':\s*async/g)].map((m) => m[1])
    );
    const called = new Set(
      [...ctrl.matchAll(/_call_editor\(\s*"(pairvoice\.[a-zA-Z]+)"/g)].map((m) => m[1])
    );
    assert.ok(called.size > 0);
    for (const method of called) {
      assert.ok(registered.has(method), `RPC ${method} called by agent is not registered`);
    }
  });

  it('passes canonical reference solutions for ALL 687 unique problems', () => {
    let totalTests = 0;
    for (const problem of problems) {
      const code = allSolutions[problem.id];
      assert.ok(code, `missing reference solution for ${problem.id}`);
      const out = executeInMockWorker({
        code,
        functionName: problem.functionName,
        tests: problem.tests,
        compare: problem.compare,
        harness: problem.harness ?? 'function',
        params: problem.params ?? [],
        returnType: problem.returnType ?? 'any',
        floatTolerance: problem.floatTolerance ?? 1e-5,
      });
      assert.equal(out.fatalError, undefined, `${problem.id} fatalError: ${out.fatalError}`);
      for (const r of out.results) {
        totalTests++;
        assert.equal(
          r.passed,
          true,
          `${problem.id} test ${r.index} (${r.input}) failed: expected ${r.expected}, got ${r.actual}`
        );
      }
    }
    assert.ok(totalTests >= 4981, `expected >= 4981 tests, ran ${totalTests}`);
  });
});

describe('progress & debrief analytics', () => {
  it('migrates legacy solved map, tracks best timing, filters by section, and formats markdown', () => {
    const ncProblems = resolveForSheet(catalogIndex, 'neetcode-150');
    const striverProblems = resolveForSheet(catalogIndex, 'striver-a2z');
    let stats = migrateLegacySolved({}, { 'two-sum': true });
    assert.equal(solvedFlags(stats)['two-sum'], true);

    stats = recordRunStats(stats, 'coin-change', { passed: 2, total: 5, durationMs: 4 }, 100);
    stats = recordRunStats(stats, 'coin-change', { passed: 5, total: 5, durationMs: 6.2 }, 200);
    stats = recordRunStats(stats, 'coin-change', { passed: 5, total: 5, durationMs: 2.1 }, 300);
    stats = recordRunStats(stats, 'coin-change', { passed: 1, total: 1, isCustom: true }, 350);
    stats = recordHintAcceptedStats(stats, 'coin-change');
    stats = recordRunStats(stats, 'trapping-rain-water', { passed: 1, total: 5 }, 400);

    assert.equal(stats['coin-change'].attempts, 3);
    assert.equal(stats['coin-change'].bestDurationMs, 2.1);
    assert.equal(stats['coin-change'].hintsAccepted, 1);

    const trees = filterProblems(ncProblems, { difficulty: 'All', query: 'trees' });
    assert.ok(trees.length >= 15);
    const bySubtopic = filterProblems(striverProblems, { difficulty: 'All', query: 'basic maths' });
    assert.ok(bySubtopic.length >= 6);
    const byTopic = filterProblems(ncProblems, { difficulty: 'Hard', query: 'histogram' });
    assert.equal(byTopic.length, 1);
    assert.equal(byTopic[0].id, 'largest-rectangle-histogram');

    const debrief = computeDebrief(ncProblems, stats);
    assert.equal(debrief.solvedCount, 2);
    assert.equal(debrief.totalCount, 150);
    assert.equal(debrief.bySection.length, 18);
    assert.deepEqual(debrief.focusTopics, ['Two pointers']);

    const md = formatDebriefMarkdown(debrief);
    assert.match(md, /# PairVoice Practice Debrief/);
    assert.match(md, /\*\*Solved:\*\* 2 \/ 150/);
    assert.match(md, /## Sections/);
    assert.match(md, /Arrays & Hashing:\*\* 1\/9/);

    // Solving overlapping problems syncs cleanly into Striver A2Z debrief
    const striverDebrief = computeDebrief(striverProblems, stats);
    assert.equal(striverDebrief.solvedCount, 2);
    assert.equal(striverDebrief.totalCount, 495);
    assert.match(
      formatDebriefMarkdown(striverDebrief, 'Striver A2Z'),
      /# PairVoice Practice Debrief — Striver A2Z/
    );
  });
});

describe('workspace-layout clamping and sanitization', () => {
  it('clamps docked problem and mentor widths to preserve room for the code editor', () => {
    const res = clampProblemAndMentor(48, 42, true);
    assert.ok(res.problemPct + res.mentorPct <= 72);
    assert.ok(res.problemPct >= 18 && res.mentorPct >= 18);

    const undocked = clampProblemAndMentor(48, 42, false);
    assert.equal(undocked.problemPct, 48);
  });

  it('clamps floating mentor window strictly inside the viewport', () => {
    const clamped = clampFloatingRect({ x: 9999, y: -50, width: 900, height: 900 }, 800, 600);
    assert.ok(clamped.width <= 600 && clamped.width >= 260);
    assert.ok(clamped.height <= 576 && clamped.height >= 320);
    assert.ok(clamped.x >= 8 && clamped.x + clamped.width <= 792);
    assert.ok(clamped.y >= 8 && clamped.y + clamped.height <= 592);
  });

  it('falls back safely on invalid persisted layout data', () => {
    assert.deepEqual(sanitizeLayoutState(null), DEFAULT_LAYOUT);
    const fixed = sanitizeLayoutState({
      layout: 'invalid-layout',
      problemPct: 999,
      mentorPct: -5,
      testsPct: 200,
      testsCollapsed: 'nope',
      problemCollapsed: true,
      editorFontSize: 40,
      wordWrap: 'yes',
      mentorOpen: 'yes',
      floating: { x: Number.NaN, y: 40, width: 10, height: 1000 },
    });
    assert.equal(fixed.layout, 'classic');
    assert.equal(fixed.mentorOpen, true);
    assert.equal(fixed.testsPct, 65);
    assert.equal(fixed.testsCollapsed, false);
    assert.equal(fixed.problemCollapsed, true);
    assert.equal(fixed.editorFontSize, 22);
    assert.equal(fixed.wordWrap, false);
    assert.equal(fixed.floating.x, DEFAULT_LAYOUT.floating.x);
    assert.equal(fixed.floating.width, 260);
    assert.equal(fixed.floating.height, 780);
  });
});

describe('native-runner C++ & Python test drivers', () => {
  it('wraps python/cpp code safely and parses driver stdout/stderr markers', () => {
    assert.equal(canWrapLanguage('python'), true);
    assert.equal(canWrapLanguage('cpp'), true);
    assert.equal(canWrapLanguage('java'), false);

    const twoSum = problems.find((p) => p.id === 'two-sum');
    assert.ok(twoSum);

    const pySrc = buildPythonDriver(
      twoSum,
      'def two_sum(nums, target):\n    return [0, 1]\n',
      twoSum.tests
    );
    assert.match(pySrc, /def _pv_main\(\):/);
    assert.match(pySrc, /def two_sum\(nums, target\):/);

    const pyStringLiteral = buildPythonDriver(
      {
        id: 't',
        functionName: 'echo',
        compare: 'exact',
        params: [{ name: 's', type: 'string' }],
        returnType: 'string',
        tests: [{ args: ['true false null'], expected: 'true false null' }],
      },
      'def echo(s): return s',
      [{ args: ['true false null'], expected: 'true false null' }]
    );
    assert.ok(pyStringLiteral.includes('"true false null"'));

    const cppSrc = buildCppDriver(
      twoSum,
      'class Solution { public: std::vector<int> twoSum(std::vector<int>& nums, int target) { return {}; } };',
      twoSum.tests
    );
    assert.match(cppSrc, /#include <unordered_map>/);
    assert.match(cppSrc, /int main\(\)/);

    const parsed = parseDriverOutput(
      '__PV_LOG__debug hi\n__PV_RESULT__0:[0,1]\n__PV_RESULT__1:[1,2]\n__PV_RESULT__2:[0,1]\n',
      '',
      twoSum,
      twoSum.tests.slice(0, 3),
      { compareValues, formatValue }
    );
    assert.equal(parsed.passed, 3);
    assert.equal(parsed.total, 3);
    assert.deepEqual(parsed.logs, ['debug hi']);

    const failParsed = parseDriverOutput('', 'compile error here', twoSum, twoSum.tests, {
      compareValues,
      formatValue,
    });
    assert.match(failParsed.fatalError, /compile error here/);
  });

  it('supports multi-node problems like binary-tree-to-dll and guards Node collisions', () => {
    const btd = problems.find((p) => p.id === 'binary-tree-to-dll');
    assert.ok(btd);
    assert.match(btd.starterCodes.python, /class TreeNode:/);
    assert.match(btd.starterCodes.python, /class DoublyListNode:/);
    assert.match(btd.starterCodes.cpp, /TreeNode:/);
    assert.match(btd.starterCodes.cpp, /DoublyListNode:/);

    const pyBtd = buildPythonDriver(btd, btd.starterCodes.python, btd.tests);
    assert.match(pyBtd, /class TreeNode:/);
    assert.match(pyBtd, /class DoublyListNode:/);
    assert.match(pyBtd, /def _pv_build_tree\(/);
    assert.match(pyBtd, /def _pv_ser_dll\(/);

    const cppBtd = buildCppDriver(btd, btd.starterCodes.cpp, btd.tests);
    assert.match(cppBtd, /struct TreeNode \{/);
    assert.match(cppBtd, /struct Node \{/);
    assert.match(cppBtd, /static TreeNode\* _pv_build_tree\(/);
    assert.match(cppBtd, /static std::string _pv_ser_dll\(/);

    assert.throws(
      () =>
        buildPythonDriver(
          {
            id: 'conflict-py',
            functionName: 'fn',
            compare: 'exact',
            params: [
              { name: 'g', type: 'GraphNode' },
              { name: 'r', type: 'RandomNode' },
            ],
            returnType: 'int',
            tests: [],
          },
          'def fn(g, r): return 0',
          []
        ),
      /cannot combine GraphNode and RandomNode/
    );

    assert.throws(
      () =>
        buildCppDriver(
          {
            id: 'conflict-cpp',
            functionName: 'fn',
            compare: 'exact',
            params: [
              { name: 'd', type: 'DoublyListNode' },
              { name: 'g', type: 'GraphNode' },
            ],
            returnType: 'int',
            tests: [],
          },
          'class Solution {};',
          []
        ),
      /cannot combine DoublyListNode, GraphNode, and RandomNode/
    );
  });

  it('provides matching encode and decode starters across all 8 languages for roundTrip', () => {
    const enc = problems.find((p) => p.id === 'encode-and-decode-strings');
    assert.ok(enc);
    assert.match(enc.starterCodes.javascript, /function encode\(/);
    assert.match(enc.starterCodes.javascript, /function decode\(/);
    assert.match(enc.starterCodes.typescript, /function encode\(strs: string\[\]\): string/);
    assert.match(enc.starterCodes.typescript, /function decode\(str: string\): string\[\]/);
    assert.match(enc.starterCodes.python, /def encode\(strs: list\[str\]\) -> str:/);
    assert.match(enc.starterCodes.python, /def decode\(s: str\) -> list\[str\]:/);
    assert.match(enc.starterCodes.java, /public String encode\(String\[\] strs\)/);
    assert.match(enc.starterCodes.java, /public String\[\] decode\(String s\)/);
    assert.match(enc.starterCodes.cpp, /std::string encode\(std::vector<std::string>& strs\)/);
    assert.match(enc.starterCodes.cpp, /std::vector<std::string> decode\(std::string s\)/);
    assert.match(enc.starterCodes.c, /char\* encode\(char\*\* strs, int strsSize\)/);
    assert.match(enc.starterCodes.c, /char\*\* decode\(char\* s, int\* returnSize\)/);
    assert.match(enc.starterCodes.csharp, /public string Encode\(string\[\] strs\)/);
    assert.match(enc.starterCodes.csharp, /public string\[\] Decode\(string s\)/);
    assert.match(enc.starterCodes.rust, /pub fn encode\(strs: Vec<String>\) -> String/);
    assert.match(enc.starterCodes.rust, /pub fn decode\(s: String\) -> Vec<String>/);
  });
});

describe('Phase 1 features: mentor mode, hints catalog, backup & session summary', () => {
  it('validates mentor modes cleanly', () => {
    assert.equal(MENTOR_MODES.length, 3);
    assert.equal(parseMentorMode('socratic'), 'socratic');
    assert.equal(parseMentorMode('PAIR'), 'pair');
    assert.equal(parseMentorMode('unknown'), 'balanced');
    assert.equal(parseMentorMode(null), 'balanced');
  });

  it('ships complete server-only hints.generated.json without keyterms', () => {
    const hints = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../lib/hints.generated.json'), 'utf8')
    );
    assert.equal(Object.keys(hints).length, 687);
    const twoSum = hints['two-sum'];
    assert.ok(twoSum);
    assert.ok(Array.isArray(twoSum.hintLadder) && twoSum.hintLadder.length >= 3);
    assert.ok(Array.isArray(twoSum.pitfalls) && twoSum.pitfalls.length > 0);
    assert.equal(typeof twoSum.insight, 'string');
    assert.equal(typeof twoSum.optimal, 'string');
    assert.equal(Object.hasOwn(twoSum, 'keyterms'), false);
  });

  it('creates, validates, rejects unsafe keys, and merges/replaces workspace backups', () => {
    const backupNormalizers = {
      normalizeLanguage: (raw) => (LANGUAGES.some((l) => l.id === raw) ? raw : 'javascript'),
      normalizeMentorMode: parseMentorMode,
      sanitizeLayout: sanitizeLayoutState,
    };
    const payload = createBackupPayload(
      {
        stats: {
          'two-sum': { solved: true, attempts: 3, hintsAccepted: 1, bestDurationMs: 2.5 },
        },
        codes: { 'two-sum::python': 'def two_sum(nums, target): return []' },
        notes: { 'two-sum': 'Use hashmap for O(n).' },
        bookmarks: { 'two-sum': true },
        language: 'python',
        mentorMode: 'pair',
      },
      new Date('2026-12-24T00:00:00.000Z'),
      backupNormalizers
    );
    assert.equal(payload.format, BACKUP_FORMAT);
    assert.equal(payload.version, BACKUP_VERSION);

    const parsed = parseBackupJson(JSON.stringify(payload), backupNormalizers);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.kind, 'full');
    assert.equal(parsed.data.mentorMode, 'pair');
    assert.equal(parsed.data.language, 'python');

    // Legacy debrief JSON compatibility
    const legacy = parseBackupJson(
      JSON.stringify({
        rows: [{ id: 'coin-change', solved: true, attempts: 4, hintsAccepted: 2 }],
      })
    );
    assert.equal(legacy.ok, true);
    assert.equal(legacy.kind, 'legacy-debrief');
    assert.equal(legacy.data.stats['coin-change'].solved, true);

    // Reject invalid JSON and strip unsafe prototype keys
    assert.equal(parseBackupJson('{bad').ok, false);
    assert.equal(parseBackupJson(JSON.stringify({ random: true })).ok, false);
    const unsafeRaw =
      '{"format":"pairvoice-backup","version":1,"stats":{"__proto__":{"solved":true},"two-sum":{"solved":true,"attempts":1,"hintsAccepted":0}},"notes":{"constructor":"bad"},"bookmarks":{"prototype":true,"valid-id":true}}';
    const safeParsed = parseBackupJson(unsafeRaw);
    assert.equal(safeParsed.ok, true);
    assert.equal(Object.hasOwn(safeParsed.data.stats, '__proto__'), false);
    assert.equal(Object.hasOwn(safeParsed.data.notes, 'constructor'), false);
    assert.equal(Object.hasOwn(safeParsed.data.bookmarks, 'prototype'), false);
    assert.equal(safeParsed.data.bookmarks['valid-id'], true);

    // Merge preserves local non-empty data and takes best metrics
    const merged = mergeBackupData(
      {
        stats: { 'two-sum': { solved: false, attempts: 5, hintsAccepted: 0, bestDurationMs: 4 } },
        codes: { 'two-sum::python': 'local code' },
        notes: { 'two-sum': 'Local note' },
        bookmarks: { 'min-stack': true },
        language: 'javascript',
        mentorMode: 'balanced',
      },
      parsed.data,
      'merge'
    );
    assert.equal(merged.stats['two-sum'].solved, true);
    assert.equal(merged.stats['two-sum'].attempts, 5);
    assert.equal(merged.stats['two-sum'].hintsAccepted, 1);
    assert.equal(merged.stats['two-sum'].bestDurationMs, 2.5);
    assert.equal(merged.codes['two-sum::python'], 'local code');
    assert.match(merged.notes['two-sum'], /Local note/);
    assert.match(merged.notes['two-sum'], /Use hashmap/);
    assert.equal(merged.bookmarks['two-sum'], true);
    assert.equal(merged.bookmarks['min-stack'], true);

    const replaced = mergeBackupData(merged, legacy.data, 'replace');
    assert.equal(Object.hasOwn(replaced.stats, 'two-sum'), false);
    assert.equal(replaced.stats['coin-change'].solved, true);
  });

  it('formats and deduplicates voice session summaries for Notes', () => {
    const msgs = [
      { role: 'user', text: 'How do I solve Two Sum?' },
      { role: 'assistant', text: 'Think about storing numbers you already saw in a hash map.' },
      { role: 'user', text: 'Okay so check target minus num first?' },
      {
        role: 'assistant',
        text: 'Exactly, check before inserting so you never reuse the same index.',
      },
    ];
    const sig = buildSessionSignature(msgs);
    assert.ok(sig.length > 0);
    const md = buildSessionSummaryMarkdown({
      problemTitle: 'Two Sum',
      languageLabel: 'Python',
      mentorModeLabel: 'Balanced',
      testSummary: '5/5 passed',
      messages: msgs,
      timestamp: new Date(2026, 11, 24, 5, 35),
    });
    assert.ok(md);
    assert.match(md, /### Voice Session · 2026-12-24 05:35/);
    assert.match(md, /\*\*Tests:\*\* 5\/5 passed/);
    assert.match(md, /hash map/);

    const once = appendSessionSummary('Existing note', md);
    assert.match(once, /^Existing note\n\n---/);
    assert.equal(appendSessionSummary(once, md), once);
  });
});

describe('Phase 2 features: mock interview, submission diff & stress tests', () => {
  it('scores mock interviews, formats countdowns and markdown scorecards', () => {
    assert.equal(formatCountdown(125), '02:05');
    assert.equal(formatCountdown(-5), '00:00');

    const strong = computeInterviewScorecard({
      problemId: 'two-sum',
      problemTitle: 'Two Sum',
      language: 'TypeScript',
      persona: 'strict',
      durationMinutes: 30,
      elapsedSeconds: 900,
      completedPhases: ['clarify', 'approach', 'code', 'verify', 'complexity'],
      solved: true,
      passed: 5,
      total: 5,
      attempts: 1,
      hintsUsed: 0,
      customTestsRun: 2,
      userTurns: 8,
      stressPassed: true,
      now: 1000,
    });
    assert.equal(strong.recommendation, 'Strong Hire');
    assert.equal(strong.totalScore, 20);
    assert.match(formatScorecardMarkdown(strong), /Strong Hire \(20\/20\)/);

    const weak = computeInterviewScorecard({
      problemId: 'two-sum',
      problemTitle: 'Two Sum',
      language: 'Python',
      persona: 'balanced',
      durationMinutes: 30,
      elapsedSeconds: 2100,
      completedPhases: [],
      solved: false,
      passed: 0,
      total: 5,
      attempts: 3,
      hintsUsed: 4,
      customTestsRun: 0,
      userTurns: 0,
      stressPassed: false,
      now: 2000,
    });
    assert.equal(weak.recommendation, 'No Hire');
    assert.ok(weak.totalScore < 9);
  });

  it('deduplicates and bounds submission history and computes accurate line diffs', () => {
    let map = {};
    map = recordSubmission(map, {
      problemId: 'two-sum',
      language: 'javascript',
      code: 'function twoSum() { return []; }',
      passed: 0,
      total: 5,
      kind: 'regular',
      createdAt: 100,
    });
    // Exact duplicate back-to-back is ignored
    map = recordSubmission(map, {
      problemId: 'two-sum',
      language: 'javascript',
      code: 'function twoSum() { return []; }',
      passed: 0,
      total: 5,
      kind: 'regular',
      createdAt: 200,
    });
    assert.equal(map['two-sum'].length, 1);
    assert.equal(isAcceptedSubmission(map['two-sum'][0]), false);

    for (let i = 0; i < MAX_SUBMISSIONS_PER_PROBLEM + 10; i++) {
      map = recordSubmission(map, {
        problemId: 'two-sum',
        language: 'javascript',
        code: `function twoSum() { return [${i}]; }`,
        passed: 5,
        total: 5,
        kind: 'regular',
        createdAt: 300, // same millisecond must still produce unique IDs
      });
    }
    assert.equal(map['two-sum'].length, MAX_SUBMISSIONS_PER_PROBLEM);
    assert.equal(
      new Set(map['two-sum'].map((s) => s.id)).size,
      MAX_SUBMISSIONS_PER_PROBLEM,
      'same-millisecond submissions must have unique IDs'
    );
    assert.equal(isAcceptedSubmission(map['two-sum'][0]), true);

    const diff = computeLineDiff('a\nb\nc', 'a\nx\nc\nd');
    assert.deepEqual(
      diff.map((l) => [l.type, l.text]),
      [
        ['same', 'a'],
        ['removed', 'b'],
        ['added', 'x'],
        ['same', 'c'],
        ['added', 'd'],
      ]
    );
  });

  it('passes ALL 60 flagship large-constraint stress suites with canonical solutions', () => {
    const ids = listStressSuiteIds();
    assert.ok(ids.length >= 60, `expected >= 60 stress suites, got ${ids.length}`);
    for (const id of ids) {
      const problem = problems.find((p) => p.id === id);
      assert.ok(problem, `stress suite references missing problem: ${id}`);
      const suite = getStressSuite(id);
      assert.ok(suite);
      const code = allSolutions[id];
      assert.ok(code, `missing canonical solution for stress problem: ${id}`);
      const cases = suite.buildCases();
      const out = executeInMockWorker({
        code,
        functionName: problem.functionName,
        tests: cases.map((c) => ({ args: c.args, expected: c.expected })),
        compare: problem.compare,
        harness: problem.harness ?? 'function',
        params: problem.params ?? [],
        returnType: problem.returnType ?? 'any',
        floatTolerance: problem.floatTolerance ?? 1e-5,
      });
      assert.equal(out.fatalError, undefined, `stress ${id} fatalError: ${out.fatalError}`);
      for (let i = 0; i < out.results.length; i++) {
        assert.equal(out.results[i].passed, true, `stress ${id} case "${cases[i].label}" failed`);
      }
    }
  });
});

describe('Phase 3 features: spaced repetition, streaks/heatmap & extra drivers', () => {
  it('schedules spaced repetition reviews across 1 / 3 / 7 / 30-day stages', () => {
    const now = new Date('2026-12-24T12:00:00Z').getTime();
    let reviews = {};
    reviews = applyReviewRating(reviews, 'two-sum', 'good', now);
    assert.equal(reviews['two-sum'].stage, 1);
    assert.equal(reviews['two-sum'].nextReviewAt, now + 3 * DAY_MS);

    reviews = applyReviewRating(reviews, 'two-sum', 'easy', now);
    assert.equal(reviews['two-sum'].stage, 3);
    assert.equal(reviews['two-sum'].nextReviewAt, now + 30 * DAY_MS);

    reviews = applyReviewRating(reviews, 'two-sum', 'retry', now);
    assert.equal(reviews['two-sum'].stage, 0);
    assert.equal(reviews['two-sum'].nextReviewAt, now + DAY_MS);

    const sampleProblems = [
      { id: 'two-sum', title: 'Two Sum', difficulty: 'Easy', topic: 'Hash map' },
      { id: 'coin-change', title: 'Coin Change', difficulty: 'Medium', topic: 'DP' },
      { id: 'min-stack', title: 'Min Stack', difficulty: 'Medium', topic: 'Stack' },
    ];
    const stats = {
      'two-sum': { solved: true, attempts: 4, hintsAccepted: 2, passedAt: now - 2 * DAY_MS },
      'coin-change': { solved: true, attempts: 1, hintsAccepted: 0, passedAt: now - DAY_MS },
      'min-stack': { solved: true, attempts: 1, hintsAccepted: 0, passedAt: now - 40 * DAY_MS },
    };
    const customReviews = {
      'min-stack': { stage: 3, nextReviewAt: now + 20 * DAY_MS, lastReviewedAt: now },
    };
    const q = buildReviewQueue(sampleProblems, stats, customReviews, {}, now);
    assert.equal(q.due.length, 1);
    assert.equal(q.due[0].id, 'two-sum');
    assert.equal(q.upcoming.length, 1);
    assert.equal(q.upcoming[0].id, 'coin-change');
    assert.equal(q.masteredCount, 1);
  });

  it('computes streaks, 16-week heatmaps, and deterministic daily picks', () => {
    let act = {};
    act = recordActivityDay(act, '2026-12-20', 1);
    act = recordActivityDay(act, '2026-12-22', 2);
    act = recordActivityDay(act, '2026-12-23', 4);
    act = recordActivityDay(act, '2026-12-24', 7);
    const streaks = computeStreaks(act, '2026-12-24');
    assert.equal(streaks.currentStreak, 3);
    assert.equal(streaks.longestStreak, 3);
    assert.equal(streaks.totalActiveDays, 4);
    assert.equal(streaks.todayCount, 7);

    const grid = buildHeatmapGrid(act, new Date(2026, 11, 24), 16);
    assert.equal(grid.length, 16);
    assert.equal(grid[0].length, 7);
    assert.equal(grid[15][6].dateKey, '2026-12-24');
    assert.equal(grid[15][6].level, 4);

    const pool = [
      { id: 'a', title: 'A', difficulty: 'Easy', topic: 'T' },
      { id: 'b', title: 'B', difficulty: 'Medium', topic: 'T' },
    ];
    const p1 = pickDailyProblem(
      pool,
      { a: { solved: true, attempts: 1, hintsAccepted: 0 } },
      '2026-12-24'
    );
    assert.equal(p1.id, 'b');
    assert.equal(
      pickDailyProblem(pool, {}, '2026-12-24').id,
      pickDailyProblem(pool, {}, '2026-12-24').id
    );
  });

  it('generates Java, C#, Rust, and scalar/1D-array C test drivers accurately', () => {
    const twoSum = problems.find((p) => p.id === 'two-sum');
    const stairs = problems.find((p) => p.id === 'climbing-stairs');
    const groupAnagrams = problems.find((p) => p.id === 'group-anagrams');
    assert.ok(twoSum && stairs && groupAnagrams);

    assert.equal(canWrapScalarC(twoSum), true);
    assert.equal(canWrapScalarC(stairs), true);
    assert.equal(canWrapScalarC(groupAnagrams), false);
    assert.match(
      twoSum.starterCodes.c,
      /int\* two_sum\(int\* nums, int numsSize, int target, int\* returnSize\)/
    );
    assert.equal(canWrapExtraLanguage('java', twoSum), true);
    assert.equal(canWrapExtraLanguage('csharp', twoSum), true);
    assert.equal(canWrapExtraLanguage('rust', twoSum), true);

    const javaSrc = buildExtraDriver('java', twoSum, twoSum.starterCodes.java, twoSum.tests);
    assert.match(javaSrc, /public class Main/);
    assert.match(javaSrc, /int\[\] a0 = new int\[\]/);
    assert.doesNotMatch(javaSrc, /\bvar a0 =/);
    assert.match(javaSrc, /sol\.twoSum\(/);
    assert.match(javaSrc, /__PV_RESULT__0:/);

    const csSrc = buildExtraDriver('csharp', twoSum, twoSum.starterCodes.csharp, twoSum.tests);
    assert.match(csSrc, /public class Program/);
    assert.match(csSrc, /sol\.TwoSum\(/);
    assert.match(csSrc, /_PvJson\(/);
    assert.doesNotMatch(csSrc, /System\.Text\.Json/);

    const rsSrc = buildExtraDriver('rust', twoSum, twoSum.starterCodes.rust, twoSum.tests);
    assert.match(rsSrc, /struct Solution;/);
    assert.match(rsSrc, /Solution::two_sum\(/);
    assert.match(rsSrc, /__PV_RESULT__0:/);

    const sortColors = problems.find((p) => p.id === 'sort-colors');
    assert.ok(sortColors);
    assert.match(sortColors.starterCodes.rust, /&mut Vec<i32>/);
    const rsInPlace = buildExtraDriver(
      'rust',
      sortColors,
      sortColors.starterCodes.rust,
      sortColors.tests
    );
    assert.match(rsInPlace, /Solution::sort_colors\(&mut a0\)/);

    const cSrc = buildExtraDriver('c', stairs, stairs.starterCodes.c, stairs.tests);
    assert.match(cSrc, /climb_stairs\(/);
    assert.match(cSrc, /__PV_RESULT__0:/);

    const cMinInt = buildExtraDriver('c', stairs, stairs.starterCodes.c, [
      { args: [-2147483648], expected: 0 },
    ]);
    assert.match(cMinInt, /\(-2147483647 - 1\)/);

    const cTwoSum = buildExtraDriver('c', twoSum, twoSum.starterCodes.c, [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[], 0], expected: [] },
    ]);
    assert.match(cTwoSum, /int _a1 = 9;/);
    assert.match(cTwoSum, /int\* _res = two_sum\(_a0, 4, _a1, &_ret_size\);/);
    assert.match(cTwoSum, /_pv_print_int_arr\(0, _res, _ret_size\);/);
    assert.match(cTwoSum, /int\* _res = two_sum\(NULL, 0, _a1, &_ret_size\);/);
    assert.match(cTwoSum, /_pv_print_int_arr\(1, _res, _ret_size\);/);
  });
});

describe('Phase 4 features: visualizer, playbooks & study plans', () => {
  it('generates accurate traces for all 6 visualizer patterns and detects problem patterns', () => {
    const hm = buildVisualizerTrace('hashmap', '2, 7, 11, 15 | 9');
    assert.equal(hm[hm.length - 1].best, '[0, 1]');

    const tp = buildVisualizerTrace('two-pointers', '1, 8, 6, 2, 5, 4, 8, 3, 7');
    assert.equal(tp[tp.length - 1].best, '49');

    const sw = buildVisualizerTrace('sliding-window', '2, 1, 5, 1, 3, 2 | 3');
    assert.equal(sw[sw.length - 1].best, '9');

    const bs = buildVisualizerTrace('binary-search', '-1, 0, 3, 5, 9, 12 | 9');
    assert.equal(bs[bs.length - 1].best, '4');

    const st = buildVisualizerTrace('stack', '({[]})');
    assert.equal(st[st.length - 1].best, 'true');

    const dp = buildVisualizerTrace('dp', '1, 3, 4 | 6');
    assert.equal(dp[dp.length - 1].best, '2');

    assert.equal(defaultPatternForProblem('two-sum', 'Hash map'), 'hashmap');
    assert.equal(defaultPatternForProblem('binary-search', 'Binary search'), 'binary-search');
    assert.equal(defaultPatternForProblem('valid-parentheses', 'Stack'), 'stack');
    assert.equal(defaultPatternForProblem('coin-change', 'DP'), 'dp');
    assert.equal(
      defaultPatternForProblem('container-with-most-water', 'Two pointers'),
      'two-pointers'
    );
    assert.equal(
      defaultPatternForProblem('minimum-window-substring', 'Sliding window'),
      'sliding-window'
    );
  });

  it('keeps all 12 playbook starter IDs and all study plan IDs valid in the catalog', () => {
    const validIds = new Set(catalogIndex.map((p) => p.id));
    assert.equal(PATTERN_PLAYBOOKS.length, 12);
    for (const pb of PATTERN_PLAYBOOKS) {
      assert.ok(pb.signals.length > 0 && pb.traps.length > 0);
      assert.ok(pb.jsTemplate.trim() && pb.pyTemplate.trim());
      for (const id of pb.starterIds) {
        assert.ok(validIds.has(id), `playbook ${pb.id} references unknown problem: ${id}`);
      }
    }

    assert.equal(STUDY_PLANS.length, 4);
    for (const plan of STUDY_PLANS) {
      for (const day of plan.days) {
        for (const id of day.problemIds) {
          assert.ok(validIds.has(id), `plan ${plan.id} day ${day.day} unknown problem: ${id}`);
        }
      }
      const p = computePlanProgress(plan, { 'two-sum': true });
      assert.ok(p.total >= 10);
      if (plan.id === 'sprint-14') assert.equal(p.solved, 1);
    }
  });
});
