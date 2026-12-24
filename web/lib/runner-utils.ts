export interface TestResult {
  index: number;
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
}

export interface RunSummary {
  problemId: string;
  language?: string;
  passed: number;
  total: number;
  results: TestResult[];
  /** Set when the code could not run at all (syntax error, timeout, missing function, unconfigured sandbox). */
  fatalError?: string;
  /** Console output captured during execution (bounded). */
  logs?: string[];
  /** Total execution duration across all tests in milliseconds. */
  durationMs?: number;
  /** True when run against user-supplied custom arguments. */
  isCustom?: boolean;
  /** True when run against hidden large-constraint stress tests. */
  isStress?: boolean;
  ranAt: number;
}

export interface CompactRun {
  passed: number;
  total: number;
  fatalError?: string;
  failures: { input: string; expected: string; actual: string; error?: string }[];
}

export interface RunnerParam {
  name: string;
  type: string;
}

export interface RunnerProblem {
  id: string;
  functionName: string;
  compare: string;
  harness?: string;
  params?: RunnerParam[];
  returnType?: string;
  floatTolerance?: number;
  tests: { args: unknown[]; expected: unknown }[];
}

export interface WorkerLike {
  onmessage:
    | ((
        e: MessageEvent<{
          results?: TestResult[];
          fatalError?: string;
          logs?: string[];
          durationMs?: number;
        }>
      ) => void)
    | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage: (data: unknown) => void;
  terminate: () => void;
}

export interface RunnerDeps {
  createWorker: (url: string) => WorkerLike;
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
  timeoutMs?: number;
}

export function compactRun(run: RunSummary | null): CompactRun | null {
  if (!run) return null;
  return {
    passed: run.passed,
    total: run.total,
    fatalError: run.fatalError,
    failures: run.results
      .filter((r) => !r.passed)
      .slice(0, 3)
      .map(({ input, expected, actual, error }) => ({ input, expected, actual, error })),
  };
}

export function formatValue(value: unknown): string {
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return 'NaN';
    if (!Number.isFinite(value)) return String(value);
    if (Object.is(value, -0)) return '0';
  }
  if (value === undefined) return 'undefined';
  try {
    const serialized = JSON.stringify(value);
    return serialized === undefined ? String(value) : serialized;
  } catch {
    return String(value);
  }
}

export function deepEqual(a: unknown, b: unknown, floatTolerance = 0): boolean {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    if (floatTolerance > 0 && Number.isFinite(a) && Number.isFinite(b)) {
      return Math.abs(a - b) <= floatTolerance;
    }
    return false;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx], floatTolerance));
  }
  const aObj = a as Record<string, unknown>;
  const bObj = b as Record<string, unknown>;
  const aKeys = Object.keys(aObj);
  const bKeys = Object.keys(bObj);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(
    (k) =>
      Object.prototype.hasOwnProperty.call(bObj, k) && deepEqual(aObj[k], bObj[k], floatTolerance)
  );
}

function compareScalars(x: unknown, y: unknown): number {
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  return JSON.stringify(x).localeCompare(JSON.stringify(y));
}

function normalizeForCompare(v: unknown, compare: string): unknown {
  if (compare === 'sortedArray' && Array.isArray(v)) {
    return [...v].sort(compareScalars);
  }
  if (compare === 'sortedRows' && Array.isArray(v)) {
    return [...v].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  if (compare === 'sortedGroups' && Array.isArray(v)) {
    return v
      .map((g) => (Array.isArray(g) ? [...g].sort(compareScalars) : g))
      .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  return v;
}

export function compareValues(
  actual: unknown,
  expected: unknown,
  compare: string,
  floatTolerance = 1e-5
): boolean {
  if (compare === 'anyOf' && Array.isArray(expected)) {
    return expected.some((candidate) => deepEqual(actual, candidate));
  }
  if (compare === 'float') {
    return deepEqual(actual, expected, floatTolerance);
  }
  return deepEqual(normalizeForCompare(actual, compare), normalizeForCompare(expected, compare));
}

export function runTestsWithDeps(
  problem: RunnerProblem,
  code: string,
  deps: RunnerDeps,
  options?: { isCustom?: boolean; language?: string }
): Promise<RunSummary> {
  const timeoutMs = deps.timeoutMs ?? 3000;
  return new Promise((resolve) => {
    const base = {
      problemId: problem.id,
      language: options?.language,
      isCustom: options?.isCustom,
      total: problem.tests.length,
      ranAt: Date.now(),
    };
    let url: string | null = null;
    let worker: WorkerLike | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let settled = false;

    const finish = (summary: RunSummary) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      worker?.terminate();
      if (url) deps.revokeObjectURL(url);
      resolve(summary);
    };

    try {
      const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
      url = deps.createObjectURL(blob);
      worker = deps.createWorker(url);
    } catch (err) {
      finish({
        ...base,
        passed: 0,
        results: [],
        fatalError:
          err instanceof Error
            ? `Could not start test runner: ${err.message}`
            : 'Could not start test runner.',
      });
      return;
    }

    timer = setTimeout(() => {
      finish({
        ...base,
        passed: 0,
        results: [],
        fatalError: `Timed out after ${timeoutMs / 1000}s. Is there an infinite loop?`,
      });
    }, timeoutMs);

    worker.onmessage = (e) => {
      const results = e.data.results ?? [];
      finish({
        ...base,
        passed: results.filter((r) => r.passed).length,
        results,
        fatalError: e.data.fatalError,
        logs: e.data.logs?.length ? e.data.logs : undefined,
        durationMs: e.data.durationMs,
      });
    };
    worker.onerror = (e) => {
      e.preventDefault?.();
      finish({ ...base, passed: 0, results: [], fatalError: e.message || 'Worker error' });
    };

    worker.postMessage({
      code,
      functionName: problem.functionName,
      tests: problem.tests,
      compare: problem.compare,
      harness: problem.harness ?? 'function',
      params: problem.params ?? [],
      returnType: problem.returnType ?? 'any',
      floatTolerance: problem.floatTolerance ?? 1e-5,
      isCustom: Boolean(options?.isCustom),
    });
  });
}

// Worker runs user code in isolation so an infinite loop can't freeze the UI.
// Dangerous network/storage APIs are disabled as defense-in-depth; for executing
// untrusted third-party shared code, move execution into an opaque-origin sandboxed iframe.
export const WORKER_SOURCE = `
for (const api of [
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'importScripts',
  'indexedDB',
  'caches',
  'BroadcastChannel',
]) {
  try {
    Object.defineProperty(self, api, { value: undefined, writable: false, configurable: false });
  } catch {}
}

self.onmessage = (e) => {
  const {
    code,
    functionName,
    tests,
    compare,
    harness = 'function',
    params = [],
    returnType = 'any',
    floatTolerance = 1e-5,
    isCustom = false,
  } = e.data;
  const MAX_LOGS = 50;
  const MAX_LOG_LEN = 200;
  const logs = [];
  const fmt = (v) => {
    if (typeof v === 'number') {
      if (Number.isNaN(v)) return 'NaN';
      if (!Number.isFinite(v)) return String(v);
      if (Object.is(v, -0)) return '0';
    }
    if (v === undefined) return 'undefined';
    try {
      const s = JSON.stringify(v);
      return s === undefined ? String(v) : s;
    } catch {
      return String(v);
    }
  };
  const deepEqual = (a, b, tol = 0) => {
    if (a === b) return true;
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) && Number.isNaN(b)) return true;
      if (tol > 0 && Number.isFinite(a) && Number.isFinite(b)) return Math.abs(a - b) <= tol;
      return false;
    }
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i], tol)) return false;
      return true;
    }
    const ak = Object.keys(a);
    const bk = Object.keys(b);
    if (ak.length !== bk.length) return false;
    for (const k of ak) {
      if (!Object.prototype.hasOwnProperty.call(b, k) || !deepEqual(a[k], b[k], tol)) return false;
    }
    return true;
  };
  const cmpScalar = (x, y) =>
    typeof x === 'number' && typeof y === 'number'
      ? x - y
      : JSON.stringify(x).localeCompare(JSON.stringify(y));
  const norm = (v) => {
    if (compare === 'sortedArray' && Array.isArray(v)) return [...v].sort(cmpScalar);
    if (compare === 'sortedRows' && Array.isArray(v)) {
      return [...v].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    }
    if (compare === 'sortedGroups' && Array.isArray(v)) {
      return v
        .map((g) => (Array.isArray(g) ? [...g].sort(cmpScalar) : g))
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    }
    return v;
  };
  const matchExpected = (actual, expected) => {
    if (compare === 'anyOf' && Array.isArray(expected)) {
      return expected.some((c) => deepEqual(actual, c));
    }
    if (compare === 'float') return deepEqual(actual, expected, floatTolerance);
    return deepEqual(norm(actual), norm(expected));
  };

  // Data-structure helpers for Linked List, Tree, Random List, and Graph problems.
  const buildList = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const dummy = { val: 0, next: null };
    let cur = dummy;
    for (const v of arr) {
      cur.next = { val: v, next: null };
      cur = cur.next;
    }
    return dummy.next;
  };
  const serializeList = (head) => {
    const out = [];
    const seen = new Set();
    let cur = head;
    while (cur && !seen.has(cur) && out.length < 10000) {
      seen.add(cur);
      out.push(cur.val);
      cur = cur.next;
    }
    return out;
  };
  const buildCycleList = (arr, pos) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const nodes = arr.map((v) => ({ val: v, next: null }));
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
    if (typeof pos === 'number' && pos >= 0 && pos < nodes.length) {
      nodes[nodes.length - 1].next = nodes[pos];
    }
    return nodes[0];
  };
  const buildRandomList = (spec) => {
    if (!Array.isArray(spec) || spec.length === 0) return { head: null, nodes: [] };
    const nodes = spec.map(([val]) => ({ val, next: null, random: null }));
    for (let i = 0; i < nodes.length; i++) {
      if (i < nodes.length - 1) nodes[i].next = nodes[i + 1];
      const r = spec[i][1];
      if (typeof r === 'number' && r >= 0 && r < nodes.length) nodes[i].random = nodes[r];
    }
    return { head: nodes[0], nodes };
  };
  const serializeRandomList = (head, origNodes) => {
    const origSet = new Set(origNodes);
    const out = [];
    const idx = new Map();
    let cur = head;
    while (cur && !idx.has(cur) && out.length < 10000) {
      if (origSet.has(cur)) throw new Error('Returned node reuses an original input node');
      idx.set(cur, out.length);
      out.push(cur);
      cur = cur.next;
    }
    return out.map((n) => [n.val, n.random ? (idx.has(n.random) ? idx.get(n.random) : -1) : null]);
  };
  const buildTree = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0 || arr[0] === null) return null;
    const root = { val: arr[0], left: null, right: null };
    const q = [root];
    let i = 1;
    while (q.length && i < arr.length) {
      const node = q.shift();
      if (arr[i] !== null && arr[i] !== undefined) {
        node.left = { val: arr[i], left: null, right: null };
        q.push(node.left);
      }
      i++;
      if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
        node.right = { val: arr[i], left: null, right: null };
        q.push(node.right);
      }
      i++;
    }
    return root;
  };
  const findTreeNode = (root, val) => {
    if (!root) return null;
    if (root.val === val) return root;
    return findTreeNode(root.left, val) || findTreeNode(root.right, val);
  };
  const serializeTree = (root) => {
    if (!root) return [];
    const out = [];
    const q = [root];
    while (q.length && out.length < 10000) {
      const node = q.shift();
      if (!node) {
        out.push(null);
      } else {
        out.push(node.val);
        q.push(node.left ?? null);
        q.push(node.right ?? null);
      }
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
  };
  const buildDll = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const nodes = arr.map((v) => ({ val: v, prev: null, next: null }));
    for (let i = 0; i < nodes.length; i++) {
      if (i > 0) nodes[i].prev = nodes[i - 1];
      if (i < nodes.length - 1) nodes[i].next = nodes[i + 1];
    }
    return nodes[0];
  };
  const serializeDll = (head) => {
    if (!head) return [];
    if (head.prev !== null && head.prev !== undefined) {
      throw new Error('Head node prev pointer must be null');
    }
    const out = [];
    const seen = new Set();
    let cur = head;
    let prev = null;
    while (cur && !seen.has(cur) && out.length < 10000) {
      if (cur.prev !== prev) {
        throw new Error('Broken doubly linked list prev pointer at value ' + cur.val);
      }
      seen.add(cur);
      out.push(cur.val);
      prev = cur;
      cur = cur.next;
    }
    return out;
  };
  const buildGraph = (adj) => {
    if (!Array.isArray(adj) || adj.length === 0) return { node: null, nodes: [] };
    const nodes = adj.map((_, i) => ({ val: i + 1, neighbors: [] }));
    for (let i = 0; i < adj.length; i++) {
      nodes[i].neighbors = adj[i].map((n) => nodes[n - 1]);
    }
    return { node: nodes[0], nodes };
  };
  const serializeGraph = (start, origNodes) => {
    if (!start) return [];
    const origSet = new Set(origNodes);
    const map = new Map();
    const q = [start];
    while (q.length) {
      const cur = q.shift();
      if (!cur || map.has(cur)) continue;
      if (origSet.has(cur)) throw new Error('Returned graph reuses an original input node');
      map.set(cur, cur.neighbors ? cur.neighbors.map((n) => n.val) : []);
      for (const n of cur.neighbors || []) if (!map.has(n)) q.push(n);
    }
    const maxVal = Math.max(...[...map.keys()].map((n) => n.val));
    const adj = Array.from({ length: maxVal }, () => []);
    for (const [node, nbrs] of map.entries()) {
      adj[node.val - 1] = [...nbrs].sort((a, b) => a - b);
    }
    return adj;
  };

  const pushLog = (level, args) => {
    if (logs.length >= MAX_LOGS) return;
    const prefix = level === 'log' ? '' : '[' + level + '] ';
    const body = args.map((a) => (typeof a === 'string' ? a : fmt(a))).join(' ');
    logs.push((prefix + body).slice(0, MAX_LOG_LEN));
  };
  console.log = (...args) => pushLog('log', args);
  console.warn = (...args) => pushLog('warn', args);
  console.error = (...args) => pushLog('error', args);

  let target;
  try {
    if (harness === 'roundTrip') {
      target = new Function(
        code +
          "\\n;return { encode: typeof encode === 'function' ? encode : undefined, decode: typeof decode === 'function' ? decode : undefined };"
      )();
    } else if (harness === 'treeCodec') {
      target = new Function(
        code +
          "\\n;return { serialize: typeof serialize === 'function' ? serialize : undefined, deserialize: typeof deserialize === 'function' ? deserialize : undefined, Codec: typeof Codec === 'function' ? Codec : undefined };"
      )();
    } else {
      target = new Function(
        code +
          '\\n;return typeof ' +
          functionName +
          " === 'function' ? " +
          functionName +
          ' : undefined;'
      )();
    }
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    self.postMessage({ fatalError: 'Code does not compile: ' + msg, logs });
    return;
  }

  if (harness === 'roundTrip') {
    if (!target.encode || !target.decode) {
      self.postMessage({
        fatalError: 'Both encode and decode functions are required.',
        logs,
      });
      return;
    }
  } else if (harness === 'treeCodec') {
    if (!target.Codec && (!target.serialize || !target.deserialize)) {
      self.postMessage({
        fatalError: 'Class Codec (with serialize/deserialize) or serialize/deserialize functions are required.',
        logs,
      });
      return;
    }
  } else if (typeof target !== 'function') {
    self.postMessage({
      fatalError:
        (harness === 'classDesign' ? 'Class ' : 'Function ') +
        functionName +
        ' was not found. Keep the original name.',
      logs,
    });
    return;
  }

  const started = performance.now();
  const results = tests.map((t, index) => {
    const input = t.args.map(fmt).join(', ');
    try {
      const cloned = JSON.parse(JSON.stringify(t.args));
      let actual;

      if (harness === 'inPlace') {
        target(...cloned);
        actual = cloned[0];
      } else if (harness === 'roundTrip') {
        const encoded = target.encode(cloned[0]);
        actual = target.decode(encoded);
      } else if (harness === 'listNode') {
        const built = cloned.map((arg, i) => {
          const pType = params[i] && params[i].type;
          if (pType === 'ListNode') return buildList(arg);
          if (pType === 'ListNode[]') return arg.map(buildList);
          return arg;
        });
        const out = target(...built);
        actual = returnType === 'ListNode' ? serializeList(out) : out;
      } else if (harness === 'listCycle') {
        const head = buildCycleList(cloned[0], cloned[1]);
        actual = target(head);
      } else if (harness === 'removeLoop') {
        const head = buildCycleList(cloned[0], cloned[1]);
        target(head);
        const out = [];
        const seen = new Set();
        let cur = head;
        while (cur && out.length < 10000) {
          if (seen.has(cur)) throw new Error('Cycle is still present in linked list');
          seen.add(cur);
          out.push(cur.val);
          cur = cur.next;
        }
        actual = out;
      } else if (harness === 'yList') {
        const [arrA, arrB, skipA, skipB] = cloned;
        const headA = buildList(arrA);
        const headB = buildList(arrB);
        if (skipA >= 0 && skipB >= 0 && headA && headB) {
          let nodeA = headA;
          for (let i = 0; i < skipA && nodeA; i++) nodeA = nodeA.next;
          let prevB = null;
          let nodeB = headB;
          for (let i = 0; i < skipB && nodeB; i++) {
            prevB = nodeB;
            nodeB = nodeB.next;
          }
          if (prevB) prevB.next = nodeA;
        }
        const out = target(headA, headB);
        actual = out ? out.val : -1;
      } else if (harness === 'randomList') {
        const { head, nodes } = buildRandomList(cloned[0]);
        const copied = target(head);
        actual = serializeRandomList(copied, nodes);
      } else if (harness === 'reorderList') {
        const head = buildList(cloned[0]);
        target(head);
        actual = serializeList(head);
      } else if (harness === 'dll') {
        const built = cloned.map((arg, i) =>
          params[i] && params[i].type === 'DoublyListNode' ? buildDll(arg) : arg
        );
        const out = target(...built);
        actual = returnType === 'DoublyListNode' ? serializeDll(out) : out;
      } else if (harness === 'treeNode') {
        const built = cloned.map((arg, i) =>
          params[i] && params[i].type === 'TreeNode' ? buildTree(arg) : arg
        );
        const out = target(...built);
        actual =
          returnType === 'TreeNode'
            ? serializeTree(out)
            : returnType === 'DoublyListNode'
              ? serializeDll(out)
              : out;
      } else if (harness === 'bstLca') {
        const root = buildTree(cloned[0]);
        const p = findTreeNode(root, cloned[1]);
        const q = findTreeNode(root, cloned[2]);
        const out = target(root, p, q);
        actual = out ? out.val : null;
      } else if (harness === 'subtree') {
        actual = target(buildTree(cloned[0]), buildTree(cloned[1]));
      } else if (harness === 'treeCodec') {
        const root = buildTree(cloned[0]);
        if (target.Codec) {
          const codec = new target.Codec();
          const data = codec.serialize(root);
          actual = serializeTree(codec.deserialize(data));
        } else {
          const data = target.serialize(root);
          actual = serializeTree(target.deserialize(data));
        }
      } else if (harness === 'graphNode') {
        const { node, nodes } = buildGraph(cloned[0]);
        actual = serializeGraph(target(node), nodes);
      } else if (harness === 'classDesign') {
        const [methods, methodArgs] = cloned;
        const instance = new target(...methodArgs[0]);
        actual = [null];
        for (let i = 1; i < methods.length; i++) {
          const res = instance[methods[i]](...methodArgs[i]);
          actual.push(res === undefined ? null : res);
        }
      } else {
        actual = target(...cloned);
      }

      const passed = isCustom ? true : matchExpected(actual, t.expected);
      return { index, passed, input, expected: isCustom ? '(custom)' : fmt(t.expected), actual: fmt(actual) };
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      return { index, passed: false, input, expected: isCustom ? '(custom)' : fmt(t.expected), actual: 'error', error: msg };
    }
  });
  const durationMs = Math.round((performance.now() - started) * 100) / 100;
  self.postMessage({ results, logs, durationMs });
};
`;
