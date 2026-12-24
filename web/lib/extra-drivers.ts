import type { RunnerParam } from './runner-utils';

export interface ExtraDriverProblem {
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

const RESULT_PREFIX = '__PV_RESULT__';
const ERROR_PREFIX = '__PV_ERR__';
const SCALAR_TYPES = new Set(['int', 'long', 'double', 'bool', 'string', 'char']);
const C_ARRAY_TYPES = new Set(['int[]', 'long[]', 'double[]', 'bool[]', 'char[]']);
const SUPPORTED_BASIC_TYPES = new Set([
  'int',
  'long',
  'double',
  'bool',
  'string',
  'char',
  'void',
  'int[]',
  'bool[]',
  'double[]',
  'string[]',
  'char[]',
  'int[][]',
  'char[][]',
  'string[][]',
]);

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

function toPascalCase(name: string): string {
  if (!name) return name;
  return name[0].toUpperCase() + name.slice(1);
}

function escapeStr(value: string): string {
  let out = '"';
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    const code = value.charCodeAt(i);
    if (c === '\\') out += '\\\\';
    else if (c === '"') out += '\\"';
    else if (c === '\n') out += '\\n';
    else if (c === '\r') out += '\\r';
    else if (c === '\t') out += '\\t';
    else if (code < 0x20 || code === 0x7f) out += `\\u${code.toString(16).padStart(4, '0')}`;
    else out += c;
  }
  return out + '"';
}

function charLit(value: unknown): string {
  const ch = typeof value === 'string' && value.length > 0 ? value[0] : '\0';
  if (ch === '\\') return "'\\\\'";
  if (ch === "'") return "'\\''";
  if (ch === '\n') return "'\\n'";
  if (ch === '\r') return "'\\r'";
  if (ch === '\t') return "'\\t'";
  if (ch === '\0') return "'\\0'";
  return `'${ch}'`;
}

export function canWrapScalarC(problem: ExtraDriverProblem): boolean {
  const harness = problem.harness ?? 'function';
  if (harness !== 'function') return false;
  const params = problem.params ?? [];
  const ret = problem.returnType ?? '';
  if (!SCALAR_TYPES.has(ret) && !C_ARRAY_TYPES.has(ret)) return false;
  return params.every((p) => SCALAR_TYPES.has(p.type) || C_ARRAY_TYPES.has(p.type));
}

export const canWrapC = canWrapScalarC;

export function canWrapExtraLanguage(languageId: string, problem: ExtraDriverProblem): boolean {
  if (languageId === 'c') return canWrapScalarC(problem);
  if (languageId === 'java' || languageId === 'csharp' || languageId === 'rust') {
    const harness = problem.harness ?? 'function';
    if (harness !== 'function' && harness !== 'inPlace' && harness !== 'roundTrip') return false;
    const params = problem.params ?? [];
    const ret = problem.returnType ?? '';
    return (
      params.every((p) => SUPPORTED_BASIC_TYPES.has(p.type)) &&
      (ret === '' || SUPPORTED_BASIC_TYPES.has(ret))
    );
  }
  return false;
}

// --- C (scalar problems: int, long, double, bool, string, char) -------------
function cType(t: string): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'long':
      return 'long long';
    case 'double':
      return 'double';
    case 'bool':
      return 'bool';
    case 'string':
      return 'char*';
    case 'char':
      return 'char';
    default:
      return 'int';
  }
}

function cIntLit(v: unknown): string {
  const n = Number(v) | 0;
  return n === -2147483648 ? '(-2147483647 - 1)' : `${n}`;
}

function cVal(t: string, v: unknown): string {
  if (t === 'int') return cIntLit(v);
  if (t === 'long') {
    const n = Math.trunc(Number(v));
    return n <= -9223372036854775808 ? '(-9223372036854775807LL - 1)' : `${n}LL`;
  }
  if (t === 'double') {
    const n = Number(v);
    return Number.isInteger(n) ? `${n}.0` : `${n}`;
  }
  if (t === 'bool') return v ? 'true' : 'false';
  if (t === 'string') return escapeStr(String(v ?? ''));
  if (t === 'char') return charLit(v);
  return '0';
}

function cElemType(t: string): string {
  switch (t) {
    case 'int[]':
      return 'int';
    case 'long[]':
      return 'long long';
    case 'double[]':
      return 'double';
    case 'bool[]':
      return 'bool';
    case 'char[]':
      return 'char';
    default:
      return 'int';
  }
}

export function buildScalarCDriver(
  problem: ExtraDriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  if (!canWrapScalarC(problem)) {
    throw new Error(
      'Automated C driver currently supports scalar and 1-D array function signatures.'
    );
  }
  const fnName = toSnakeCase(problem.functionName);
  const params = problem.params ?? [];
  const ret = problem.returnType ?? 'int';
  const returnsArray = C_ARRAY_TYPES.has(ret);

  const blocks = tests.map((t, i) => {
    const decls: string[] = [];
    const args: string[] = [];
    params.forEach((p, j) => {
      const name = `_a${j}`;
      if (p.type === 'string') {
        decls.push(`    char _buf_${j}[] = ${escapeStr(String(t.args[j] ?? ''))};`);
        args.push(`_buf_${j}`);
      } else if (C_ARRAY_TYPES.has(p.type)) {
        const arr = Array.isArray(t.args[j]) ? (t.args[j] as unknown[]) : [];
        const elemT = cElemType(p.type);
        const scalarT = p.type.slice(0, -2);
        if (arr.length === 0) {
          decls.push(`    ${elemT} ${name}[1] = {0};`);
        } else {
          const vals = arr.map((x) => cVal(scalarT, x)).join(', ');
          decls.push(`    ${elemT} ${name}[] = { ${vals} };`);
        }
        args.push(arr.length === 0 ? 'NULL' : name, `${arr.length}`);
      } else {
        decls.push(`    ${cType(p.type)} ${name} = ${cVal(p.type, t.args[j])};`);
        args.push(name);
      }
    });
    if (returnsArray) {
      decls.push(`    int _ret_size = 0;`);
      args.push('&_ret_size');
    }
    const call = `${fnName}(${args.join(', ')})`;
    let printStmt: string;
    if (ret === 'int') printStmt = `    printf("${RESULT_PREFIX}${i}:%d\\n", ${call});`;
    else if (ret === 'long') printStmt = `    printf("${RESULT_PREFIX}${i}:%lld\\n", ${call});`;
    else if (ret === 'double') printStmt = `    printf("${RESULT_PREFIX}${i}:%.15g\\n", ${call});`;
    else if (ret === 'bool')
      printStmt = `    printf("${RESULT_PREFIX}${i}:%s\\n", (${call}) ? "true" : "false");`;
    else if (ret === 'char') printStmt = `    _pv_print_char(${i}, ${call});`;
    else if (ret === 'string') printStmt = `    _pv_print_str(${i}, ${call});`;
    else {
      // Evaluate the call before reading _ret_size (C argument evaluation order is unspecified).
      const elemT = cElemType(ret);
      const fn =
        ret === 'int[]'
          ? '_pv_print_int_arr'
          : ret === 'long[]'
            ? '_pv_print_long_arr'
            : ret === 'double[]'
              ? '_pv_print_double_arr'
              : ret === 'bool[]'
                ? '_pv_print_bool_arr'
                : '_pv_print_char_arr';
      printStmt = `    ${elemT}* _res = ${call};\n    ${fn}(${i}, _res, _ret_size);`;
    }

    return `  {\n${decls.join('\n')}\n${printStmt}\n  }`;
  });

  return `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <limits.h>
#include <ctype.h>

static void _pv_print_escaped(const char* s) {
  putchar('"');
  if (s) {
    for (const unsigned char* p = (const unsigned char*)s; *p; ++p) {
      if (*p == '\\\\') fputs("\\\\\\\\", stdout);
      else if (*p == '"') fputs("\\\\\\"", stdout);
      else if (*p == '\\n') fputs("\\\\n", stdout);
      else if (*p == '\\r') fputs("\\\\r", stdout);
      else if (*p == '\\t') fputs("\\\\t", stdout);
      else if (*p < 0x20 || *p == 0x7f) printf("\\\\u%04x", *p);
      else putchar(*p);
    }
  }
  putchar('"');
}
static void _pv_print_str(int idx, const char* s) {
  if (!s) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:", idx);
  _pv_print_escaped(s);
  putchar('\\n');
}
static void _pv_print_char(int idx, char c) {
  char buf[2] = { c, '\\0' };
  _pv_print_str(idx, buf);
}
static void _pv_print_int_arr(int idx, const int* arr, int n) {
  if (!arr && n > 0) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:[", idx);
  for (int i = 0; i < n; ++i) { if (i) putchar(','); printf("%d", arr[i]); }
  puts("]");
}
static void _pv_print_long_arr(int idx, const long long* arr, int n) {
  if (!arr && n > 0) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:[", idx);
  for (int i = 0; i < n; ++i) { if (i) putchar(','); printf("%lld", arr[i]); }
  puts("]");
}
static void _pv_print_double_arr(int idx, const double* arr, int n) {
  if (!arr && n > 0) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:[", idx);
  for (int i = 0; i < n; ++i) { if (i) putchar(','); printf("%.15g", arr[i]); }
  puts("]");
}
static void _pv_print_bool_arr(int idx, const bool* arr, int n) {
  if (!arr && n > 0) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:[", idx);
  for (int i = 0; i < n; ++i) { if (i) putchar(','); fputs(arr[i] ? "true" : "false", stdout); }
  puts("]");
}
static void _pv_print_char_arr(int idx, const char* arr, int n) {
  if (!arr && n > 0) { printf("${RESULT_PREFIX}%d:null\\n", idx); return; }
  printf("${RESULT_PREFIX}%d:[", idx);
  for (int i = 0; i < n; ++i) { if (i) putchar(','); char b[2] = { arr[i], '\\0' }; _pv_print_escaped(b); }
  puts("]");
}

// --- User code ---
${userCode}
// --- End user code ---

int main(void) {
${blocks.join('\n')}
  return 0;
}
`;
}

export const buildCDriver = buildScalarCDriver;

// --- Java -------------------------------------------------------------------
function javaVal(t: string, v: unknown): string {
  if (t === 'int') return `${Number(v) | 0}`;
  if (t === 'long') return `${Math.trunc(Number(v))}L`;
  if (t === 'double') {
    const n = Number(v);
    return Number.isInteger(n) ? `${n}.0` : `${n}`;
  }
  if (t === 'bool') return v ? 'true' : 'false';
  if (t === 'string') return escapeStr(String(v ?? ''));
  if (t === 'char') return charLit(v);
  if (t === 'int[]')
    return `new int[]{${((v as unknown[]) ?? []).map((x) => `${Number(x) | 0}`).join(', ')}}`;
  if (t === 'bool[]')
    return `new boolean[]{${((v as unknown[]) ?? []).map((x) => (x ? 'true' : 'false')).join(', ')}}`;
  if (t === 'double[]')
    return `new double[]{${((v as unknown[]) ?? []).map((x) => javaVal('double', x)).join(', ')}}`;
  if (t === 'string[]')
    return `new String[]{${((v as unknown[]) ?? []).map((x) => escapeStr(String(x))).join(', ')}}`;
  if (t === 'char[]') return `new char[]{${((v as unknown[]) ?? []).map(charLit).join(', ')}}`;
  if (t === 'int[][]')
    return `new int[][]{${((v as unknown[]) ?? []).map((r) => javaVal('int[]', r)).join(', ')}}`;
  if (t === 'char[][]')
    return `new char[][]{${((v as unknown[]) ?? []).map((r) => javaVal('char[]', r)).join(', ')}}`;
  if (t === 'string[][]')
    return `new String[][]{${((v as unknown[]) ?? []).map((r) => javaVal('string[]', r)).join(', ')}}`;
  return 'null';
}

function javaType(t: string): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'long':
      return 'long';
    case 'double':
      return 'double';
    case 'bool':
      return 'boolean';
    case 'string':
      return 'String';
    case 'char':
      return 'char';
    case 'int[]':
      return 'int[]';
    case 'bool[]':
      return 'boolean[]';
    case 'double[]':
      return 'double[]';
    case 'string[]':
      return 'String[]';
    case 'char[]':
      return 'char[]';
    case 'int[][]':
      return 'int[][]';
    case 'char[][]':
      return 'char[][]';
    case 'string[][]':
      return 'String[][]';
    default:
      return 'Object';
  }
}

export function buildJavaDriver(
  problem: ExtraDriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  const harness = problem.harness ?? 'function';
  const fnName = problem.functionName;
  const params = problem.params ?? [];
  const cleanUser = userCode.replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');

  const blocks = tests.map((t, i) => {
    const decls: string[] = [];
    const argNames: string[] = [];
    params.forEach((p, j) => {
      argNames.push(`a${j}`);
      decls.push(`        ${javaType(p.type)} a${j} = ${javaVal(p.type, t.args[j])};`);
    });
    const expr =
      harness === 'roundTrip'
        ? `sol.decode(sol.encode(a0))`
        : harness === 'inPlace'
          ? `a0`
          : `sol.${fnName}(${argNames.join(', ')})`;
    const preCall = harness === 'inPlace' ? `        sol.${fnName}(${argNames.join(', ')});\n` : '';
    return `      try {\n        Solution sol = new Solution();\n${decls.join('\n')}\n${preCall}        System.out.println("${RESULT_PREFIX}${i}:" + _pvJson(${expr}));\n      } catch (Throwable ex) {\n        System.out.println("${ERROR_PREFIX}${i}:" + ex.toString());\n      }`;
  });

  return `import java.util.*;

// --- User code ---
${cleanUser}
// --- End user code ---

public class Main {
  private static String _pvEsc(String s) {
    StringBuilder sb = new StringBuilder("\\"");
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c == '\\\\') sb.append("\\\\\\\\");
      else if (c == '"') sb.append("\\\\\\"");
      else if (c == '\\n') sb.append("\\\\n");
      else if (c == '\\r') sb.append("\\\\r");
      else if (c == '\\t') sb.append("\\\\t");
      else if (c < 0x20 || c == 0x7f) sb.append(String.format("\\\\u%04x", (int) c));
      else sb.append(c);
    }
    return sb.append('"').toString();
  }
  private static String _pvJson(Object v) {
    if (v == null) return "null";
    if (v instanceof Boolean || v instanceof Number) return String.valueOf(v);
    if (v instanceof Character) return _pvEsc(String.valueOf(v));
    if (v instanceof String) return _pvEsc((String) v);
    if (v instanceof int[]) return Arrays.toString((int[]) v).replace(" ", "");
    if (v instanceof long[]) return Arrays.toString((long[]) v).replace(" ", "");
    if (v instanceof double[]) return Arrays.toString((double[]) v).replace(" ", "");
    if (v instanceof boolean[]) return Arrays.toString((boolean[]) v).replace(" ", "");
    if (v instanceof char[]) {
      char[] arr = (char[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < arr.length; i++) { if (i > 0) sb.append(','); sb.append(_pvEsc(String.valueOf(arr[i]))); }
      return sb.append(']').toString();
    }
    if (v instanceof Object[]) {
      Object[] arr = (Object[]) v;
      StringBuilder sb = new StringBuilder("[");
      for (int i = 0; i < arr.length; i++) { if (i > 0) sb.append(','); sb.append(_pvJson(arr[i])); }
      return sb.append(']').toString();
    }
    if (v instanceof Collection<?>) {
      StringBuilder sb = new StringBuilder("[");
      boolean first = true;
      for (Object item : (Collection<?>) v) { if (!first) sb.append(','); first = false; sb.append(_pvJson(item)); }
      return sb.append(']').toString();
    }
    return _pvEsc(String.valueOf(v));
  }
  public static void main(String[] args) {
${blocks.join('\n')}
  }
}
`;
}

// --- C# ---------------------------------------------------------------------
function csVal(t: string, v: unknown): string {
  if (t === 'int') return `${Number(v) | 0}`;
  if (t === 'long') return `${Math.trunc(Number(v))}L`;
  if (t === 'double') {
    const n = Number(v);
    return Number.isInteger(n) ? `${n}.0` : `${n}`;
  }
  if (t === 'bool') return v ? 'true' : 'false';
  if (t === 'string') return escapeStr(String(v ?? ''));
  if (t === 'char') return charLit(v);
  if (t === 'int[]')
    return `new int[] { ${((v as unknown[]) ?? []).map((x) => `${Number(x) | 0}`).join(', ')} }`;
  if (t === 'bool[]')
    return `new bool[] { ${((v as unknown[]) ?? []).map((x) => (x ? 'true' : 'false')).join(', ')} }`;
  if (t === 'double[]')
    return `new double[] { ${((v as unknown[]) ?? []).map((x) => csVal('double', x)).join(', ')} }`;
  if (t === 'string[]')
    return `new string[] { ${((v as unknown[]) ?? []).map((x) => escapeStr(String(x))).join(', ')} }`;
  if (t === 'char[]') return `new char[] { ${((v as unknown[]) ?? []).map(charLit).join(', ')} }`;
  if (t === 'int[][]')
    return `new int[][] { ${((v as unknown[]) ?? []).map((r) => csVal('int[]', r)).join(', ')} }`;
  if (t === 'char[][]')
    return `new char[][] { ${((v as unknown[]) ?? []).map((r) => csVal('char[]', r)).join(', ')} }`;
  if (t === 'string[][]')
    return `new string[][] { ${((v as unknown[]) ?? []).map((r) => csVal('string[]', r)).join(', ')} }`;
  return 'default';
}

export function buildCSharpDriver(
  problem: ExtraDriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  const harness = problem.harness ?? 'function';
  const method = toPascalCase(problem.functionName);
  const params = problem.params ?? [];

  const blocks = tests.map((t, i) => {
    const decls: string[] = [];
    const argNames: string[] = [];
    params.forEach((p, j) => {
      argNames.push(`a${j}`);
      decls.push(`        var a${j} = ${csVal(p.type, t.args[j])};`);
    });
    const preCall = harness === 'inPlace' ? `        sol.${method}(${argNames.join(', ')});\n` : '';
    const expr =
      harness === 'roundTrip'
        ? 'sol.Decode(sol.Encode(a0))'
        : harness === 'inPlace'
          ? 'a0'
          : `sol.${method}(${argNames.join(', ')})`;
    return `      try {\n        var sol = new Solution();\n${decls.join('\n')}\n${preCall}        Console.WriteLine("${RESULT_PREFIX}${i}:" + _PvJson(${expr}));\n      } catch (Exception ex) {\n        Console.WriteLine("${ERROR_PREFIX}${i}:" + ex.Message);\n      }`;
  });

  return `using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;

// --- User code ---
${userCode}
// --- End user code ---

public class Program {
  private static string _PvEsc(string s) {
    var sb = new StringBuilder("\\"");
    foreach (char c in s) {
      if (c == '\\\\') sb.Append("\\\\\\\\");
      else if (c == '"') sb.Append("\\\\\\"");
      else if (c == '\\n') sb.Append("\\\\n");
      else if (c == '\\r') sb.Append("\\\\r");
      else if (c == '\\t') sb.Append("\\\\t");
      else if (c < 0x20 || c == 0x7f) sb.Append("\\\\u" + ((int)c).ToString("x4"));
      else sb.Append(c);
    }
    return sb.Append('"').ToString();
  }
  private static string _PvJson(object v) {
    if (v == null) return "null";
    if (v is bool b) return b ? "true" : "false";
    if (v is char c) return _PvEsc(c.ToString());
    if (v is string s) return _PvEsc(s);
    if (v is double d) return (double.IsNaN(d) || double.IsInfinity(d)) ? "null" : d.ToString("R", CultureInfo.InvariantCulture);
    if (v is float f) return (float.IsNaN(f) || float.IsInfinity(f)) ? "null" : f.ToString("R", CultureInfo.InvariantCulture);
    if (v is int || v is long || v is short || v is byte || v is sbyte || v is uint || v is ulong) {
      return Convert.ToString(v, CultureInfo.InvariantCulture);
    }
    if (v is IEnumerable seq) {
      var parts = new List<string>();
      foreach (var item in seq) parts.Add(_PvJson(item));
      return "[" + string.Join(",", parts) + "]";
    }
    return _PvEsc(v.ToString());
  }
  public static void Main(string[] args) {
${blocks.join('\n')}
  }
}
`;
}

// --- Rust -------------------------------------------------------------------
function rsVal(t: string, v: unknown): string {
  if (t === 'int') return `${Number(v) | 0}i32`;
  if (t === 'long') return `${Math.trunc(Number(v))}i64`;
  if (t === 'double') {
    const n = Number(v);
    return Number.isInteger(n) ? `${n}.0f64` : `${n}f64`;
  }
  if (t === 'bool') return v ? 'true' : 'false';
  if (t === 'string') return `String::from(${escapeStr(String(v ?? ''))})`;
  if (t === 'char') return charLit(v);
  if (t === 'int[]')
    return `vec![${((v as unknown[]) ?? []).map((x) => `${Number(x) | 0}i32`).join(', ')}]`;
  if (t === 'bool[]')
    return `vec![${((v as unknown[]) ?? []).map((x) => (x ? 'true' : 'false')).join(', ')}]`;
  if (t === 'double[]')
    return `vec![${((v as unknown[]) ?? []).map((x) => rsVal('double', x)).join(', ')}]`;
  if (t === 'string[]')
    return `vec![${((v as unknown[]) ?? []).map((x) => rsVal('string', x)).join(', ')}]`;
  if (t === 'char[]') return `vec![${((v as unknown[]) ?? []).map(charLit).join(', ')}]`;
  if (t === 'int[][]')
    return `vec![${((v as unknown[]) ?? []).map((r) => rsVal('int[]', r)).join(', ')}]`;
  if (t === 'char[][]')
    return `vec![${((v as unknown[]) ?? []).map((r) => rsVal('char[]', r)).join(', ')}]`;
  if (t === 'string[][]')
    return `vec![${((v as unknown[]) ?? []).map((r) => rsVal('string[]', r)).join(', ')}]`;
  return 'Default::default()';
}

export function buildRustDriver(
  problem: ExtraDriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  const harness = problem.harness ?? 'function';
  const fnName = toSnakeCase(problem.functionName);
  const params = problem.params ?? [];

  const blocks = tests.map((t, i) => {
    const decls: string[] = [];
    const argNames: string[] = [];
    params.forEach((p, j) => {
      argNames.push(harness === 'inPlace' && j === 0 ? '&mut a0' : `a${j}`);
      decls.push(
        `    ${harness === 'inPlace' && j === 0 ? 'let mut' : 'let'} a${j} = ${rsVal(p.type, t.args[j])};`
      );
    });
    const body =
      harness === 'roundTrip'
        ? `    let _out = Solution::decode(Solution::encode(a0));\n    println!("${RESULT_PREFIX}${i}:{}", _out.pv_json());`
        : harness === 'inPlace'
          ? `    Solution::${fnName}(${argNames.join(', ')});\n    println!("${RESULT_PREFIX}${i}:{}", a0.pv_json());`
          : `    let _out = Solution::${fnName}(${argNames.join(', ')});\n    println!("${RESULT_PREFIX}${i}:{}", _out.pv_json());`;
    return `  {\n${decls.join('\n')}\n${body}\n  }`;
  });

  return `#[allow(dead_code)]
struct Solution;

trait PvJson { fn pv_json(&self) -> String; }
impl PvJson for i32 { fn pv_json(&self) -> String { self.to_string() } }
impl PvJson for i64 { fn pv_json(&self) -> String { self.to_string() } }
impl PvJson for f64 { fn pv_json(&self) -> String { if self.is_finite() { format!("{}", self) } else { "null".into() } } }
impl PvJson for bool { fn pv_json(&self) -> String { if *self { "true".into() } else { "false".into() } } }
impl PvJson for char { fn pv_json(&self) -> String { self.to_string().pv_json() } }
impl PvJson for String {
  fn pv_json(&self) -> String {
    let mut out = String::from("\\"");
    for ch in self.chars() {
      match ch {
        '\\\\' => out.push_str("\\\\\\\\"),
        '"' => out.push_str("\\\\\\""),
        '\\n' => out.push_str("\\\\n"),
        '\\r' => out.push_str("\\\\r"),
        '\\t' => out.push_str("\\\\t"),
        c if (c as u32) < 0x20 || (c as u32) == 0x7f => out.push_str(&format!("\\\\u{:04x}", c as u32)),
        c => out.push(c),
      }
    }
    out.push('"');
    out
  }
}
impl<T: PvJson> PvJson for Vec<T> {
  fn pv_json(&self) -> String {
    let parts: Vec<String> = self.iter().map(|x| x.pv_json()).collect();
    format!("[{}]", parts.join(","))
  }
}

// --- User code ---
${userCode}
// --- End user code ---

fn main() {
${blocks.join('\n')}
}
`;
}

export function buildExtraDriver(
  languageId: string,
  problem: ExtraDriverProblem,
  userCode: string,
  tests: { args: unknown[]; expected: unknown }[]
): string {
  if (languageId === 'c') return buildScalarCDriver(problem, userCode, tests);
  if (languageId === 'java') return buildJavaDriver(problem, userCode, tests);
  if (languageId === 'csharp') return buildCSharpDriver(problem, userCode, tests);
  if (languageId === 'rust') return buildRustDriver(problem, userCode, tests);
  throw new Error(`Unsupported extra driver language: ${languageId}`);
}
