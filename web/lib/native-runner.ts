import type { RunnerParam, TestResult } from './runner-utils';

export interface DriverDeps {
  compareValues: (
    actual: unknown,
    expected: unknown,
    compare: string,
    floatTolerance?: number
  ) => boolean;
  formatValue: (value: unknown) => string;
}

export interface DriverProblem {
  id: string;
  functionName: string;
  compare: string;
  harness?: string;
  params?: RunnerParam[];
  returnType?: string;
  floatTolerance?: number;
  classMethods?: { name: string; params?: RunnerParam[]; returnType?: string }[];
  tests: { args: unknown[]; expected: unknown }[];
}

export interface ParsedDriverRun {
  passed: number;
  total: number;
  results: TestResult[];
  logs: string[];
  fatalError?: string;
}

const RESULT_PREFIX = '__PV_RESULT__';
const ERROR_PREFIX = '__PV_ERR__';
const LOG_PREFIX = '__PV_LOG__';
const MAX_LOGS = 50;
const MAX_LOG_LEN = 300;

export function canWrapLanguage(languageId: string): languageId is 'python' | 'cpp' {
  return languageId === 'python' || languageId === 'cpp';
}

function toSnakeCase(name: string): string {
  let out = '';
  for (let i = 0; i < name.length; i++) {
    const ch = name[i];
    const isUpper = ch >= 'A' && ch <= 'Z';
    const prevUpper = i > 0 && name[i - 1] >= 'A' && name[i - 1] <= 'Z';
    if (isUpper && i > 0 && !prevUpper) out += '_';
    out += ch.toLowerCase();
  }
  return out;
}

function detectNodeKinds(problem: DriverProblem): Set<string> {
  const types = new Set<string>((problem.params ?? []).map((p) => p.type));
  if (problem.returnType) types.add(problem.returnType);
  for (const m of problem.classMethods ?? []) {
    if (m.returnType) types.add(m.returnType);
    for (const p of m.params ?? []) types.add(p.type);
  }
  const kinds = new Set<string>();
  if (types.has('DoublyListNode')) kinds.add('DoublyListNode');
  if (types.has('ListNode') || types.has('ListNode[]')) kinds.add('ListNode');
  if (types.has('TreeNode')) kinds.add('TreeNode');
  if (types.has('GraphNode')) kinds.add('GraphNode');
  if (types.has('RandomNode')) kinds.add('RandomNode');
  return kinds;
}

function pyLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return "float('nan')";
    if (!Number.isFinite(value)) return value > 0 ? "float('inf')" : "float('-inf')";
    return String(value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(pyLiteral).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(
      ([k, v]) => `${JSON.stringify(k)}: ${pyLiteral(v)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return 'None';
}

function cppString(value: string): string {
  let out = '"';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (value[i] === '\\') out += '\\\\';
    else if (value[i] === '"') out += '\\"';
    else if (value[i] === '\n') out += '\\n';
    else if (value[i] === '\r') out += '\\r';
    else if (value[i] === '\t') out += '\\t';
    else if (code < 0x20 || code === 0x7f) {
      out += '\\x' + code.toString(16).padStart(2, '0');
    } else {
      out += value[i];
    }
  }
  return out + '"';
}

function cppChar(value: unknown): string {
  const s = typeof value === 'string' && value.length > 0 ? value : '\0';
  const ch = s[0];
  if (ch === '\\') return "'\\\\'";
  if (ch === "'") return "'\\''";
  if (ch === '\n') return "'\\n'";
  if (ch === '\r') return "'\\r'";
  if (ch === '\t') return "'\\t'";
  if (ch === '\0') return "'\\0'";
  return `'${ch}'`;
}

function cppType(abstractType: string, isReturn = false): string {
  switch (abstractType) {
    case 'int':
      return 'int';
    case 'long':
      return 'long long';
    case 'double':
      return 'double';
    case 'bool':
      return 'bool';
    case 'string':
      return 'std::string';
    case 'char':
      return 'char';
    case 'void':
      return 'void';
    case 'int[]':
      return isReturn ? 'std::vector<int>' : 'std::vector<int>';
    case 'bool[]':
      return 'std::vector<bool>';
    case 'double[]':
      return 'std::vector<double>';
    case 'string[]':
      return 'std::vector<std::string>';
    case 'char[]':
      return 'std::vector<char>';
    case 'int[][]':
      return 'std::vector<std::vector<int>>';
    case 'char[][]':
      return 'std::vector<std::vector<char>>';
    case 'string[][]':
      return 'std::vector<std::vector<std::string>>';
    case 'ListNode':
      return 'ListNode*';
    case 'ListNode[]':
      return 'std::vector<ListNode*>';
    case 'DoublyListNode':
      return 'Node*';
    case 'TreeNode':
      return 'TreeNode*';
    case 'GraphNode':
      return 'Node*';
    case 'RandomNode':
      return 'Node*';
    default:
      return 'int';
  }
}

function cppIntLiteral(value: unknown): string {
  const n = Number(value) | 0;
  return n === -2147483648 ? '(-2147483647 - 1)' : `${n}`;
}

function cppValueExpr(type: string, value: unknown): string {
  if (type === 'int') return cppIntLiteral(value);
  if (type === 'long') return `${Math.trunc(Number(value))}LL`;
  if (type === 'double') {
    const num = Number(value);
    return Number.isInteger(num) ? `${num}.0` : `${num}`;
  }
  if (type === 'bool') return value ? 'true' : 'false';
  if (type === 'string') return cppString(String(value ?? ''));
  if (type === 'char') return cppChar(value);
  if (type === 'int[]') {
    const arr = Array.isArray(value) ? value : [];
    return `std::vector<int>{${arr.map(cppIntLiteral).join(', ')}}`;
  }
  if (type === 'bool[]') {
    const arr = Array.isArray(value) ? value : [];
    return `std::vector<bool>{${arr.map((x) => (x ? 'true' : 'false')).join(', ')}}`;
  }
  if (type === 'double[]') {
    const arr = Array.isArray(value) ? value : [];
    return `std::vector<double>{${arr.map((x) => cppValueExpr('double', x)).join(', ')}}`;
  }
  if (type === 'string[]') {
    const arr = Array.isArray(value) ? value : [];
    return `std::vector<std::string>{${arr.map((x) => cppString(String(x))).join(', ')}}`;
  }
  if (type === 'char[]') {
    const arr = Array.isArray(value) ? value : [];
    return `std::vector<char>{${arr.map((x) => cppChar(x)).join(', ')}}`;
  }
  if (type === 'int[][]') {
    const rows = Array.isArray(value) ? value : [];
    return `std::vector<std::vector<int>>{${rows.map((r) => cppValueExpr('int[]', r)).join(', ')}}`;
  }
  if (type === 'char[][]') {
    const rows = Array.isArray(value) ? value : [];
    return `std::vector<std::vector<char>>{${rows
      .map((r) => cppValueExpr('char[]', r))
      .join(', ')}}`;
  }
  if (type === 'string[][]') {
    const rows = Array.isArray(value) ? value : [];
    return `std::vector<std::vector<std::string>>{${rows
      .map((r) => cppValueExpr('string[]', r))
      .join(', ')}}`;
  }
  if (type === 'ListNode') {
    const arr = Array.isArray(value) ? value : [];
    return `_pv_build_list(std::vector<int>{${arr.map((x) => `${Number(x) | 0}`).join(', ')}})`;
  }
  if (type === 'ListNode[]') {
    const lists = Array.isArray(value) ? value : [];
    const items = lists.map((l) => cppValueExpr('ListNode', l));
    return `std::vector<ListNode*>{${items.join(', ')}}`;
  }
  if (type === 'DoublyListNode') {
    const arr = Array.isArray(value) ? value : [];
    return `_pv_build_dll(std::vector<int>{${arr.map((x) => `${Number(x) | 0}`).join(', ')}})`;
  }
  if (type === 'TreeNode') {
    const arr = Array.isArray(value) ? value : [];
    const vals = arr.map((x) => (x === null || x === undefined ? '0' : `${Number(x) | 0}`));
    const nulls = arr.map((x) => (x === null || x === undefined ? '1' : '0'));
    return `_pv_build_tree(std::vector<int>{${vals.join(', ')}}, std::vector<int>{${nulls.join(', ')}})`;
  }
  return '0';
}

export function buildPythonDriver(
  problem: DriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  const harness = problem.harness ?? 'function';
  const fnName = toSnakeCase(problem.functionName);
  const className = problem.functionName;
  const params = problem.params ?? [];
  const retType = problem.returnType ?? 'any';
  const nodeKinds = detectNodeKinds(problem);
  const classMethods = problem.classMethods ?? [];

  if (nodeKinds.has('GraphNode') && nodeKinds.has('RandomNode')) {
    throw new Error('Python driver cannot combine GraphNode and RandomNode (both use Node).');
  }

  const pyNodeClasses: string[] = [];
  if (nodeKinds.has('ListNode')) {
    pyNodeClasses.push(
      'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next'
    );
  }
  if (nodeKinds.has('DoublyListNode')) {
    pyNodeClasses.push(
      'class DoublyListNode:\n    def __init__(self, val=0, prev=None, next=None):\n        self.val = val\n        self.prev = prev\n        self.next = next'
    );
  }
  if (nodeKinds.has('TreeNode')) {
    pyNodeClasses.push(
      'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right'
    );
  }
  if (nodeKinds.has('GraphNode')) {
    pyNodeClasses.push(
      'class Node:\n    def __init__(self, val=0, neighbors=None):\n        self.val = val\n        self.neighbors = neighbors if neighbors is not None else []'
    );
  }
  if (nodeKinds.has('RandomNode')) {
    pyNodeClasses.push(
      'class Node:\n    def __init__(self, val=0, next=None, random=None):\n        self.val = val\n        self.next = next\n        self.random = random'
    );
  }

  const pySerializedTests = tests.map((t) => pyLiteral(t.args));
  const pyParamTypes = pyLiteral(params.map((p) => p.type));
  const pyMethodMap = Object.fromEntries(classMethods.map((m) => [m.name, toSnakeCase(m.name)]));

  return `from typing import *
import collections
from collections import *
import heapq
import math
import bisect
import functools
import itertools
import copy
import io
import json
import sys
from contextlib import redirect_stdout

${pyNodeClasses.join('\n\n')}

# --- User code ---
${userCode}
# --- End user code ---

def _pv_build_list(arr):
    dummy = ListNode(0)
    cur = dummy
    for v in (arr or []):
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def _pv_ser_list(head):
    out = []
    seen = set()
    cur = head
    while cur is not None:
        if id(cur) in seen:
            raise ValueError("Cycle detected in returned linked list")
        if len(out) > 10000:
            raise ValueError("Linked list too long")
        seen.add(id(cur))
        out.append(cur.val)
        cur = cur.next
    return out

def _pv_build_cycle_list(arr, pos):
    if not arr:
        return None
    nodes = [ListNode(v) for v in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if pos is not None and 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]

def _pv_build_dll(arr):
    if not arr:
        return None
    head = DoublyListNode(arr[0])
    cur = head
    for v in arr[1:]:
        nxt = DoublyListNode(v, prev=cur)
        cur.next = nxt
        cur = nxt
    return head

def _pv_ser_dll(head):
    out = []
    seen = set()
    prev = None
    cur = head
    while cur is not None:
        if id(cur) in seen:
            raise ValueError("Cycle detected in returned doubly linked list")
        if cur.prev is not prev:
            raise ValueError("Doubly linked list prev pointer mismatch")
        if len(out) > 10000:
            raise ValueError("Doubly linked list too long")
        seen.add(id(cur))
        out.append(cur.val)
        prev = cur
        cur = cur.next
    return out

def _pv_build_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = deque([root])
    i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            q.append(node.right)
        i += 1
    return root

def _pv_ser_tree(root):
    if root is None:
        return []
    out = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
        else:
            out.append(node.val)
            q.append(node.left)
            q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out

def _pv_find_tree(root, val):
    if root is None:
        return None
    if root.val == val:
        return root
    return _pv_find_tree(root.left, val) or _pv_find_tree(root.right, val)

def _pv_build_graph(adj):
    if not adj:
        return None, set()
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, nbrs in enumerate(adj):
        nodes[i].neighbors = [nodes[n - 1] for n in nbrs]
    return nodes[0], {id(n) for n in nodes}

def _pv_ser_graph(node, orig_ids):
    if node is None:
        return []
    seen = {}
    q = deque([node])
    while q:
        cur = q.popleft()
        if cur is None or id(cur) in seen:
            continue
        if id(cur) in orig_ids:
            raise ValueError("Returned graph reuses an original input node")
        seen[id(cur)] = (cur.val, [n.val for n in (cur.neighbors or [])])
        for n in (cur.neighbors or []):
            if id(n) not in seen:
                q.append(n)
    max_val = max(v for v, _ in seen.values())
    adj = [[] for _ in range(max_val)]
    for val, nbrs in seen.values():
        adj[val - 1] = sorted(nbrs)
    return adj

def _pv_build_random(pairs):
    if not pairs:
        return None, set()
    nodes = [Node(p[0]) for p in pairs]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    for i, p in enumerate(pairs):
        if p[1] is not None:
            nodes[i].random = nodes[p[1]]
    return nodes[0], {id(n) for n in nodes}

def _pv_ser_random(head, orig_ids):
    out = []
    idx = {}
    cur = head
    while cur is not None:
        if id(cur) in orig_ids:
            raise ValueError("Returned list reuses an original node")
        if id(cur) in idx:
            raise ValueError("Cycle detected in copied list")
        idx[id(cur)] = len(out)
        out.append(cur)
        cur = cur.next
    return [[n.val, idx.get(id(n.random)) if n.random is not None else None] for n in out]

def _pv_main():
    harness = ${pyLiteral(harness)}
    fn_name = ${pyLiteral(fnName)}
    cls_name = ${pyLiteral(className)}
    param_types = ${pyParamTypes}
    ret_type = ${pyLiteral(retType)}
    method_map = ${pyLiteral(pyMethodMap)}
    tests = [${pySerializedTests.join(', ')}]
    log_count = 0

    for _i, _raw_args in enumerate(tests):
        _buf = io.StringIO()
        try:
            _args = copy.deepcopy(_raw_args)
            with redirect_stdout(_buf):
                if harness == 'inPlace':
                    globals()[fn_name](*_args)
                    _actual = _args[0]
                elif harness == 'roundTrip':
                    _actual = globals()['decode'](globals()['encode'](_args[0]))
                elif harness == 'listNode':
                    _built = []
                    for _idx, _a in enumerate(_args):
                        _pt = param_types[_idx] if _idx < len(param_types) else None
                        if _pt == 'ListNode':
                            _built.append(_pv_build_list(_a))
                        elif _pt == 'ListNode[]':
                            _built.append([_pv_build_list(_x) for _x in _a])
                        else:
                            _built.append(_a)
                    _out = globals()[fn_name](*_built)
                    _actual = _pv_ser_list(_out) if ret_type == 'ListNode' else _out
                elif harness == 'listCycle':
                    _actual = globals()[fn_name](_pv_build_cycle_list(_args[0], _args[1]))
                elif harness == 'removeLoop':
                    _head = _pv_build_cycle_list(_args[0], _args[1])
                    globals()[fn_name](_head)
                    _actual = _pv_ser_list(_head)
                elif harness == 'yList':
                    _arrA, _arrB, _skipA, _skipB = _args
                    _hA = _pv_build_list(_arrA)
                    _hB = _pv_build_list(_arrB)
                    if _skipA >= 0 and _skipB >= 0 and _hA and _hB:
                        _nA = _hA
                        for _ in range(_skipA):
                            if _nA: _nA = _nA.next
                        _pB, _nB = None, _hB
                        for _ in range(_skipB):
                            if _nB: _pB, _nB = _nB, _nB.next
                        if _pB: _pB.next = _nA
                    _out = globals()[fn_name](_hA, _hB)
                    _actual = _out.val if _out is not None else -1
                elif harness == 'randomList':
                    _head, _orig = _pv_build_random(_args[0])
                    _actual = _pv_ser_random(globals()[fn_name](_head), _orig)
                elif harness == 'reorderList':
                    _head = _pv_build_list(_args[0])
                    globals()[fn_name](_head)
                    _actual = _pv_ser_list(_head)
                elif harness == 'dll':
                    _built = [_pv_build_dll(_a) if (param_types[_idx] == 'DoublyListNode') else _a for _idx, _a in enumerate(_args)]
                    _out = globals()[fn_name](*_built)
                    _actual = _pv_ser_dll(_out) if ret_type == 'DoublyListNode' else _out
                elif harness == 'treeNode':
                    _built = [_pv_build_tree(_a) if (param_types[_idx] == 'TreeNode') else _a for _idx, _a in enumerate(_args)]
                    _out = globals()[fn_name](*_built)
                    if ret_type == 'TreeNode':
                        _actual = _pv_ser_tree(_out)
                    elif ret_type == 'DoublyListNode':
                        _actual = _pv_ser_dll(_out)
                    else:
                        _actual = _out
                elif harness == 'bstLca':
                    _root = _pv_build_tree(_args[0])
                    _p = _pv_find_tree(_root, _args[1])
                    _q = _pv_find_tree(_root, _args[2])
                    _out = globals()[fn_name](_root, _p, _q)
                    _actual = _out.val if _out is not None else None
                elif harness == 'subtree':
                    _actual = globals()[fn_name](_pv_build_tree(_args[0]), _pv_build_tree(_args[1]))
                elif harness == 'treeCodec':
                    _root = _pv_build_tree(_args[0])
                    _codec = globals()['Codec']()
                    _actual = _pv_ser_tree(_codec.deserialize(_codec.serialize(_root)))
                elif harness == 'graphNode':
                    _g, _orig = _pv_build_graph(_args[0])
                    _actual = _pv_ser_graph(globals()[fn_name](_g), _orig)
                elif harness == 'classDesign':
                    _methods, _margs = _args
                    _cls = globals()[cls_name]
                    _inst = _cls(*_margs[0])
                    _actual = [None]
                    for _k in range(1, len(_methods)):
                        _mname = _methods[_k]
                        _py_m = method_map.get(_mname, _mname)
                        if not hasattr(_inst, _py_m) and hasattr(_inst, _mname):
                            _py_m = _mname
                        _res = getattr(_inst, _py_m)(*_margs[_k])
                        _actual.append(_res)
                else:
                    _actual = globals()[fn_name](*_args)
            for _line in _buf.getvalue().splitlines():
                if log_count < ${MAX_LOGS}:
                    sys.stdout.write(${pyLiteral(LOG_PREFIX)} + _line[:${MAX_LOG_LEN}] + "\\n")
                    log_count += 1
            sys.stdout.write(f"${RESULT_PREFIX}{_i}:" + json.dumps(_actual) + "\\n")
        except Exception as _exc:
            for _line in _buf.getvalue().splitlines():
                if log_count < ${MAX_LOGS}:
                    sys.stdout.write(${pyLiteral(LOG_PREFIX)} + _line[:${MAX_LOG_LEN}] + "\\n")
                    log_count += 1
            sys.stdout.write(f"${ERROR_PREFIX}{_i}:{type(_exc).__name__}: {_exc}\\n")

_pv_main()
`;
}

export function buildCppDriver(
  problem: DriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  const harness = problem.harness ?? 'function';
  const fnName = problem.functionName;
  const params = problem.params ?? [];
  const retType = problem.returnType ?? 'any';
  const nodeKinds = detectNodeKinds(problem);
  const classMethods = problem.classMethods ?? [];

  const cppNodeTypeCount =
    (nodeKinds.has('DoublyListNode') ? 1 : 0) +
    (nodeKinds.has('GraphNode') ? 1 : 0) +
    (nodeKinds.has('RandomNode') ? 1 : 0);
  if (cppNodeTypeCount > 1) {
    throw new Error(
      'C++ driver cannot combine DoublyListNode, GraphNode, and RandomNode (all use Node).'
    );
  }

  const nodeDefs: string[] = [];
  if (nodeKinds.has('ListNode')) {
    nodeDefs.push(`struct ListNode {
  int val;
  ListNode* next;
  ListNode() : val(0), next(nullptr) {}
  ListNode(int x) : val(x), next(nullptr) {}
  ListNode(int x, ListNode* n) : val(x), next(n) {}
};`);
  }
  if (nodeKinds.has('DoublyListNode')) {
    nodeDefs.push(`struct Node {
  int val;
  Node* prev;
  Node* next;
  Node() : val(0), prev(nullptr), next(nullptr) {}
  Node(int x) : val(x), prev(nullptr), next(nullptr) {}
  Node(int x, Node* p, Node* n) : val(x), prev(p), next(n) {}
};`);
  }
  if (nodeKinds.has('TreeNode')) {
    nodeDefs.push(`struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode() : val(0), left(nullptr), right(nullptr) {}
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
  TreeNode(int x, TreeNode* l, TreeNode* r) : val(x), left(l), right(r) {}
};`);
  }
  if (nodeKinds.has('GraphNode')) {
    nodeDefs.push(`class Node {
public:
  int val;
  std::vector<Node*> neighbors;
  Node() : val(0), neighbors() {}
  Node(int _val) : val(_val), neighbors() {}
  Node(int _val, std::vector<Node*> _neighbors) : val(_val), neighbors(_neighbors) {}
};`);
  }
  if (nodeKinds.has('RandomNode')) {
    nodeDefs.push(`class Node {
public:
  int val;
  Node* next;
  Node* random;
  Node(int _val) : val(_val), next(nullptr), random(nullptr) {}
};`);
  }

  const helpers: string[] = [
    `static std::string _pv_escape(const std::string& s) {
  std::string out = "\\"";
  for (unsigned char c : s) {
    if (c == '\\\\') out += "\\\\\\\\";
    else if (c == '"') out += "\\\\\\"";
    else if (c == '\\n') out += "\\\\n";
    else if (c == '\\r') out += "\\\\r";
    else if (c == '\\t') out += "\\\\t";
    else if (c < 0x20 || c == 0x7f) {
      const char* hex = "0123456789abcdef";
      out += "\\\\u00";
      out += hex[(c >> 4) & 0xf];
      out += hex[c & 0xf];
    } else {
      out += static_cast<char>(c);
    }
  }
  out += "\\"";
  return out;
}
static std::string _pv_json(int v) { return std::to_string(v); }
static std::string _pv_json(long long v) { return std::to_string(v); }
static std::string _pv_json(double v) {
  if (std::isnan(v) || std::isinf(v)) return "null";
  std::ostringstream oss;
  oss << std::setprecision(15) << v;
  return oss.str();
}
static std::string _pv_json(bool v) { return v ? "true" : "false"; }
static std::string _pv_json(char v) { return _pv_escape(std::string(1, v)); }
static std::string _pv_json(const std::string& v) { return _pv_escape(v); }
static std::string _pv_json(const std::vector<bool>& v) {
  std::string out = "[";
  for (size_t i = 0; i < v.size(); ++i) {
    if (i) out += ",";
    out += v[i] ? "true" : "false";
  }
  return out + "]";
}
template <typename T>
static std::string _pv_json(const std::vector<T>& v) {
  std::string out = "[";
  for (size_t i = 0; i < v.size(); ++i) {
    if (i) out += ",";
    out += _pv_json(v[i]);
  }
  return out + "]";
}`,
  ];

  if (nodeKinds.has('ListNode')) {
    helpers.push(`static ListNode* _pv_build_list(const std::vector<int>& arr) {
  ListNode dummy(0);
  ListNode* cur = &dummy;
  for (int v : arr) { cur->next = new ListNode(v); cur = cur->next; }
  return dummy.next;
}
static ListNode* _pv_build_cycle_list(const std::vector<int>& arr, int pos) {
  if (arr.empty()) return nullptr;
  std::vector<ListNode*> nodes;
  for (int v : arr) nodes.push_back(new ListNode(v));
  for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
  if (pos >= 0 && static_cast<size_t>(pos) < nodes.size()) nodes.back()->next = nodes[pos];
  return nodes[0];
}
static std::string _pv_ser_list(ListNode* head) {
  std::vector<int> out;
  std::unordered_set<ListNode*> seen;
  ListNode* cur = head;
  while (cur) {
    if (seen.count(cur)) throw std::runtime_error("Cycle detected in returned linked list");
    if (out.size() > 10000) throw std::runtime_error("Linked list too long");
    seen.insert(cur);
    out.push_back(cur->val);
    cur = cur->next;
  }
  return _pv_json(out);
}`);
  }
  if (nodeKinds.has('DoublyListNode')) {
    helpers.push(`static Node* _pv_build_dll(const std::vector<int>& arr) {
  if (arr.empty()) return nullptr;
  Node* head = new Node(arr[0]);
  Node* cur = head;
  for (size_t i = 1; i < arr.size(); ++i) {
    Node* nxt = new Node(arr[i], cur, nullptr);
    cur->next = nxt;
    cur = nxt;
  }
  return head;
}
static std::string _pv_ser_dll(Node* head) {
  std::vector<int> out;
  std::unordered_set<Node*> seen;
  Node* prev = nullptr;
  Node* cur = head;
  while (cur) {
    if (seen.count(cur)) throw std::runtime_error("Cycle detected in returned doubly linked list");
    if (cur->prev != prev) throw std::runtime_error("Doubly linked list prev pointer mismatch");
    if (out.size() > 10000) throw std::runtime_error("Doubly linked list too long");
    seen.insert(cur);
    out.push_back(cur->val);
    prev = cur;
    cur = cur->next;
  }
  return _pv_json(out);
}`);
  }
  if (nodeKinds.has('TreeNode')) {
    helpers.push(`static TreeNode* _pv_build_tree(const std::vector<int>& vals, const std::vector<int>& nulls) {
  if (vals.empty() || nulls[0]) return nullptr;
  TreeNode* root = new TreeNode(vals[0]);
  std::queue<TreeNode*> q;
  q.push(root);
  size_t i = 1;
  while (!q.empty() && i < vals.size()) {
    TreeNode* node = q.front(); q.pop();
    if (i < vals.size() && !nulls[i]) { node->left = new TreeNode(vals[i]); q.push(node->left); }
    ++i;
    if (i < vals.size() && !nulls[i]) { node->right = new TreeNode(vals[i]); q.push(node->right); }
    ++i;
  }
  return root;
}
static TreeNode* _pv_find_tree(TreeNode* root, int val) {
  if (!root) return nullptr;
  if (root->val == val) return root;
  TreeNode* l = _pv_find_tree(root->left, val);
  return l ? l : _pv_find_tree(root->right, val);
}
static std::string _pv_ser_tree(TreeNode* root) {
  if (!root) return "[]";
  std::vector<std::string> items;
  std::queue<TreeNode*> q;
  q.push(root);
  while (!q.empty()) {
    TreeNode* cur = q.front(); q.pop();
    if (!cur) { items.push_back("null"); }
    else { items.push_back(std::to_string(cur->val)); q.push(cur->left); q.push(cur->right); }
  }
  while (!items.empty() && items.back() == "null") items.pop_back();
  std::string out = "[";
  for (size_t i = 0; i < items.size(); ++i) { if (i) out += ","; out += items[i]; }
  return out + "]";
}`);
  }
  if (nodeKinds.has('GraphNode')) {
    helpers.push(`static std::pair<Node*, std::unordered_set<Node*>> _pv_build_graph(const std::vector<std::vector<int>>& adj) {
  std::unordered_set<Node*> orig;
  if (adj.empty()) return std::make_pair(nullptr, orig);
  std::vector<Node*> nodes;
  for (size_t i = 0; i < adj.size(); ++i) {
    Node* n = new Node(static_cast<int>(i + 1));
    nodes.push_back(n);
    orig.insert(n);
  }
  for (size_t i = 0; i < adj.size(); ++i) {
    for (int nb : adj[i]) nodes[i]->neighbors.push_back(nodes[nb - 1]);
  }
  return std::make_pair(nodes[0], orig);
}
static std::string _pv_ser_graph(Node* start, const std::unordered_set<Node*>& orig) {
  if (!start) return "[]";
  std::unordered_map<Node*, std::vector<int>> seen;
  std::queue<Node*> q;
  q.push(start);
  int maxVal = 0;
  while (!q.empty()) {
    Node* cur = q.front(); q.pop();
    if (!cur || seen.count(cur)) continue;
    if (orig.count(cur)) throw std::runtime_error("Returned graph reuses an original input node");
    maxVal = std::max(maxVal, cur->val);
    std::vector<int> nbrs;
    for (Node* n : cur->neighbors) {
      nbrs.push_back(n->val);
      if (!seen.count(n)) q.push(n);
    }
    std::sort(nbrs.begin(), nbrs.end());
    seen[cur] = nbrs;
  }
  std::vector<std::vector<int>> adj(maxVal);
  for (std::unordered_map<Node*, std::vector<int>>::iterator it = seen.begin(); it != seen.end(); ++it) {
    adj[it->first->val - 1] = it->second;
  }
  return _pv_json(adj);
}`);
  }
  if (nodeKinds.has('RandomNode')) {
    helpers.push(`static std::pair<Node*, std::unordered_set<Node*>> _pv_build_random(const std::vector<std::vector<int>>& pairs) {
  std::unordered_set<Node*> orig;
  if (pairs.empty()) return std::make_pair(nullptr, orig);
  std::vector<Node*> nodes;
  for (size_t i = 0; i < pairs.size(); ++i) {
    Node* n = new Node(pairs[i][0]);
    nodes.push_back(n);
    orig.insert(n);
  }
  for (size_t i = 0; i + 1 < nodes.size(); ++i) nodes[i]->next = nodes[i + 1];
  for (size_t i = 0; i < pairs.size(); ++i) {
    if (pairs[i][1] >= 0) nodes[i]->random = nodes[pairs[i][1]];
  }
  return std::make_pair(nodes[0], orig);
}
static std::string _pv_ser_random(Node* head, const std::unordered_set<Node*>& orig) {
  std::vector<Node*> nodes;
  std::unordered_map<Node*, int> idx;
  Node* cur = head;
  while (cur) {
    if (orig.count(cur)) throw std::runtime_error("Returned list reuses an original node");
    if (idx.count(cur)) throw std::runtime_error("Cycle detected in copied list");
    idx[cur] = static_cast<int>(nodes.size());
    nodes.push_back(cur);
    cur = cur->next;
  }
  std::string out = "[";
  for (size_t i = 0; i < nodes.size(); ++i) {
    if (i) out += ",";
    out += "[" + std::to_string(nodes[i]->val) + ",";
    if (nodes[i]->random) out += std::to_string(idx[nodes[i]->random]);
    else out += "null";
    out += "]";
  }
  return out + "]";
}`);
  }

  const testBlocks: string[] = [];
  for (let i = 0; i < tests.length; i++) {
    const args = tests[i].args;
    const body: string[] = [];
    if (harness === 'classDesign') {
      const methods = (args[0] as string[]) ?? [];
      const methodArgs = (args[1] as unknown[][]) ?? [];
      const ctorArgs = (methodArgs[0] ?? []).map((v, j) => {
        const pType = params[j]?.type ?? 'int';
        const vName = `_ctor_${j}`;
        body.push(`      ${cppType(pType)} ${vName} = ${cppValueExpr(pType, v)};`);
        return vName;
      });
      body.push(
        ctorArgs.length > 0
          ? `      ${fnName} _inst(${ctorArgs.join(', ')});`
          : `      ${fnName} _inst;`
      );
      body.push(`      std::vector<std::string> _res;`);
      body.push(`      _res.push_back("null");`);
      for (let k = 1; k < methods.length; k++) {
        const mName = methods[k];
        const mSpec = classMethods.find((m) => m.name === mName);
        if (!mSpec) throw new Error(`Unknown class method: ${mName}`);
        const callArgs = (methodArgs[k] ?? []).map((v, j) => {
          const pType = mSpec.params?.[j]?.type ?? 'int';
          const vName = `_ca_${k}_${j}`;
          body.push(`      ${cppType(pType)} ${vName} = ${cppValueExpr(pType, v)};`);
          return vName;
        });
        if ((mSpec.returnType ?? 'void') === 'void') {
          body.push(`      _inst.${mName}(${callArgs.join(', ')});`);
          body.push(`      _res.push_back("null");`);
        } else {
          body.push(`      _res.push_back(_pv_json(_inst.${mName}(${callArgs.join(', ')})));`);
        }
      }
      body.push(
        `      _pv_result = "["; for (size_t _j = 0; _j < _res.size(); ++_j) { if (_j) _pv_result += ","; _pv_result += _res[_j]; } _pv_result += "]";`
      );
    } else if (harness === 'treeCodec') {
      const treeExpr = cppValueExpr('TreeNode', args[0]);
      body.push(`      Codec _codec;`);
      body.push(`      TreeNode* _root = ${treeExpr};`);
      body.push(`      _pv_result = _pv_ser_tree(_codec.deserialize(_codec.serialize(_root)));`);
    } else if (harness === 'roundTrip') {
      body.push(`      Solution _sol;`);
      body.push(`      auto _a0 = ${cppValueExpr(params[0]?.type ?? 'string[]', args[0])};`);
      body.push(`      _pv_result = _pv_json(_sol.decode(_sol.encode(_a0)));`);
    } else if (harness === 'randomList') {
      const pairs = ((args[0] as [number, number | null][]) ?? []).map(([v, r]) => [
        v,
        r === null ? -1 : r,
      ]);
      body.push(`      Solution _sol;`);
      body.push(
        `      std::pair<Node*, std::unordered_set<Node*>> _built = _pv_build_random(${cppValueExpr('int[][]', pairs)});`
      );
      body.push(`      _pv_result = _pv_ser_random(_sol.${fnName}(_built.first), _built.second);`);
    } else if (harness === 'graphNode') {
      body.push(`      Solution _sol;`);
      body.push(
        `      std::pair<Node*, std::unordered_set<Node*>> _built = _pv_build_graph(${cppValueExpr('int[][]', args[0])});`
      );
      body.push(`      _pv_result = _pv_ser_graph(_sol.${fnName}(_built.first), _built.second);`);
    } else if (harness === 'listCycle') {
      body.push(`      Solution _sol;`);
      body.push(
        `      ListNode* _h = _pv_build_cycle_list(${cppValueExpr('int[]', args[0])}, ${Number(args[1]) | 0});`
      );
      body.push(`      _pv_result = _pv_json(_sol.${fnName}(_h));`);
    } else if (harness === 'removeLoop') {
      body.push(`      Solution _sol;`);
      body.push(
        `      ListNode* _h = _pv_build_cycle_list(${cppValueExpr('int[]', args[0])}, ${Number(args[1]) | 0});`
      );
      body.push(`      _sol.${fnName}(_h);`);
      body.push(`      _pv_result = _pv_ser_list(_h);`);
    } else if (harness === 'yList') {
      body.push(`      Solution _sol;`);
      body.push(`      ListNode* _hA = ${cppValueExpr('ListNode', args[0])};`);
      body.push(`      ListNode* _hB = ${cppValueExpr('ListNode', args[1])};`);
      body.push(`      int _skipA = ${Number(args[2]) | 0}, _skipB = ${Number(args[3]) | 0};`);
      body.push(`      if (_skipA >= 0 && _skipB >= 0 && _hA && _hB) {`);
      body.push(
        `        ListNode* _nA = _hA; for (int _k = 0; _k < _skipA && _nA; ++_k) _nA = _nA->next;`
      );
      body.push(
        `        ListNode* _pB = nullptr; ListNode* _nB = _hB; for (int _k = 0; _k < _skipB && _nB; ++_k) { _pB = _nB; _nB = _nB->next; }`
      );
      body.push(`        if (_pB) _pB->next = _nA;`);
      body.push(`      }`);
      body.push(`      ListNode* _out = _sol.${fnName}(_hA, _hB);`);
      body.push(`      _pv_result = _out ? std::to_string(_out->val) : "-1";`);
    } else if (harness === 'reorderList') {
      body.push(`      Solution _sol;`);
      body.push(`      ListNode* _h = ${cppValueExpr('ListNode', args[0])};`);
      body.push(`      _sol.${fnName}(_h);`);
      body.push(`      _pv_result = _pv_ser_list(_h);`);
    } else if (harness === 'bstLca') {
      body.push(`      Solution _sol;`);
      body.push(`      TreeNode* _root = ${cppValueExpr('TreeNode', args[0])};`);
      body.push(`      TreeNode* _p = _pv_find_tree(_root, ${Number(args[1]) | 0});`);
      body.push(`      TreeNode* _q = _pv_find_tree(_root, ${Number(args[2]) | 0});`);
      body.push(`      TreeNode* _out = _sol.${fnName}(_root, _p, _q);`);
      body.push(`      _pv_result = _out ? std::to_string(_out->val) : "null";`);
    } else if (harness === 'subtree') {
      body.push(`      Solution _sol;`);
      body.push(`      TreeNode* _r = ${cppValueExpr('TreeNode', args[0])};`);
      body.push(`      TreeNode* _s = ${cppValueExpr('TreeNode', args[1])};`);
      body.push(`      _pv_result = _pv_json(_sol.${fnName}(_r, _s));`);
    } else {
      body.push(`      Solution _sol;`);
      const callVarNames: string[] = [];
      for (let j = 0; j < params.length; j++) {
        const p = params[j];
        const vName = `_a${j}`;
        callVarNames.push(vName);
        body.push(`      ${cppType(p.type)} ${vName} = ${cppValueExpr(p.type, args[j])};`);
      }
      if (harness === 'inPlace') {
        body.push(`      _sol.${fnName}(${callVarNames.join(', ')});`);
        body.push(`      _pv_result = _pv_json(_a0);`);
      } else if (retType === 'ListNode') {
        body.push(`      ListNode* _out = _sol.${fnName}(${callVarNames.join(', ')});`);
        body.push(`      _pv_result = _pv_ser_list(_out);`);
      } else if (retType === 'DoublyListNode') {
        body.push(`      Node* _out = _sol.${fnName}(${callVarNames.join(', ')});`);
        body.push(`      _pv_result = _pv_ser_dll(_out);`);
      } else if (retType === 'TreeNode') {
        body.push(`      TreeNode* _out = _sol.${fnName}(${callVarNames.join(', ')});`);
        body.push(`      _pv_result = _pv_ser_tree(_out);`);
      } else {
        body.push(`      _pv_result = _pv_json(_sol.${fnName}(${callVarNames.join(', ')}));`);
      }
    }

    testBlocks.push(`  {
    std::ostringstream _pv_log_buf;
    std::streambuf* _pv_old_buf = std::cout.rdbuf(_pv_log_buf.rdbuf());
    std::string _pv_result;
    std::string _pv_err;
    try {
${body.join('\n')}
    } catch (const std::exception& _ex) {
      _pv_err = _ex.what();
    } catch (...) {
      _pv_err = "Unknown runtime exception";
    }
    std::cout.rdbuf(_pv_old_buf);
    _pv_emit_logs(_pv_log_buf.str(), _pv_log_count);
    if (_pv_err.empty()) std::cout << "${RESULT_PREFIX}${i}:" << _pv_result << "\\n";
    else std::cout << "${ERROR_PREFIX}${i}:" << _pv_err << "\\n";
  }`);
  }

  return `#include <algorithm>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

using namespace std;

${nodeDefs.join('\n\n')}

${helpers.join('\n\n')}

static void _pv_emit_logs(const std::string& raw, int& logCount) {
  std::istringstream iss(raw);
  std::string line;
  while (std::getline(iss, line) && logCount < ${MAX_LOGS}) {
    if (!line.empty() && line.back() == '\\r') line.pop_back();
    if (line.size() > ${MAX_LOG_LEN}) line = line.substr(0, ${MAX_LOG_LEN});
    std::cout << "${LOG_PREFIX}" << line << "\\n";
    ++logCount;
  }
}

// --- User code ---
${userCode}
// --- End user code ---

int main() {
  int _pv_log_count = 0;
${testBlocks.join('\n')}
  return 0;
}
`;
}

export function parseDriverOutput(
  stdout: string,
  stderr: string,
  problem: DriverProblem,
  tests: { args: unknown[]; expected: unknown }[],
  deps: DriverDeps,
  isCustom = false
): ParsedDriverRun {
  const logs: string[] = [];
  const byIndex = new Map<number, { ok: boolean; value?: unknown; error?: string }>();

  for (const rawLine of stdout.split(/\r?\n/)) {
    if (rawLine.startsWith(LOG_PREFIX)) {
      if (logs.length < MAX_LOGS) {
        logs.push(rawLine.slice(LOG_PREFIX.length, LOG_PREFIX.length + MAX_LOG_LEN));
      }
    } else if (rawLine.startsWith(RESULT_PREFIX)) {
      const rest = rawLine.slice(RESULT_PREFIX.length);
      const colon = rest.indexOf(':');
      if (colon > 0) {
        const idx = Number(rest.slice(0, colon));
        const json = rest.slice(colon + 1);
        try {
          byIndex.set(idx, { ok: true, value: JSON.parse(json) });
        } catch {
          byIndex.set(idx, { ok: false, error: `Invalid output serialization: ${json}` });
        }
      }
    } else if (rawLine.startsWith(ERROR_PREFIX)) {
      const rest = rawLine.slice(ERROR_PREFIX.length);
      const colon = rest.indexOf(':');
      if (colon > 0) {
        const idx = Number(rest.slice(0, colon));
        byIndex.set(idx, { ok: false, error: rest.slice(colon + 1) });
      }
    }
  }

  if (byIndex.size === 0) {
    const fallback = stderr.trim() || stdout.trim() || 'Program exited without test output.';
    return {
      passed: 0,
      total: tests.length,
      results: [],
      logs,
      fatalError: fallback.slice(0, 2000),
    };
  }

  const results: TestResult[] = tests.map((t, index) => {
    const input = t.args.map(deps.formatValue).join(', ');
    const expected = isCustom ? '(custom)' : deps.formatValue(t.expected);
    const entry = byIndex.get(index);
    if (!entry) {
      return {
        index,
        passed: false,
        input,
        expected,
        actual: 'error',
        error: stderr.trim() || 'No output produced for this test case.',
      };
    }
    if (!entry.ok) {
      return {
        index,
        passed: false,
        input,
        expected,
        actual: 'error',
        error: entry.error,
      };
    }
    const passed = isCustom
      ? true
      : deps.compareValues(
          entry.value,
          t.expected,
          problem.compare,
          problem.floatTolerance ?? 1e-5
        );
    return {
      index,
      passed,
      input,
      expected,
      actual: deps.formatValue(entry.value),
    };
  });

  return {
    passed: results.filter((r) => r.passed).length,
    total: tests.length,
    results,
    logs,
  };
}
