"""Deterministic starter-code generator for all 8 PairVoice languages.

Generates idiomatic starter templates from abstract parameter/return types so
150 problems stay concise in JSON while supporting JS, TS, Python, Java, C++,
C, C#, and Rust cleanly without drift.
"""

from __future__ import annotations

from typing import Any

LANGUAGES = (
    "javascript",
    "typescript",
    "python",
    "java",
    "cpp",
    "c",
    "csharp",
    "rust",
)

TYPE_MAP: dict[str, dict[str, str]] = {
    "int": {
        "ts": "number",
        "py": "int",
        "java": "int",
        "cpp": "int",
        "c": "int",
        "cs": "int",
        "rs": "i32",
    },
    "long": {
        "ts": "number",
        "py": "int",
        "java": "long",
        "cpp": "long long",
        "c": "long long",
        "cs": "long",
        "rs": "i64",
    },
    "double": {
        "ts": "number",
        "py": "float",
        "java": "double",
        "cpp": "double",
        "c": "double",
        "cs": "double",
        "rs": "f64",
    },
    "bool": {
        "ts": "boolean",
        "py": "bool",
        "java": "boolean",
        "cpp": "bool",
        "c": "bool",
        "cs": "bool",
        "rs": "bool",
    },
    "string": {
        "ts": "string",
        "py": "str",
        "java": "String",
        "cpp": "std::string",
        "c": "char*",
        "cs": "string",
        "rs": "String",
    },
    "char": {
        "ts": "string",
        "py": "str",
        "java": "char",
        "cpp": "char",
        "c": "char",
        "cs": "char",
        "rs": "char",
    },
    "void": {
        "ts": "void",
        "py": "None",
        "java": "void",
        "cpp": "void",
        "c": "void",
        "cs": "void",
        "rs": "()",
    },
    "int[]": {
        "ts": "number[]",
        "py": "list[int]",
        "java": "int[]",
        "cpp": "std::vector<int>&",
        "c": "int*",
        "cs": "int[]",
        "rs": "Vec<i32>",
    },
    "double[]": {
        "ts": "number[]",
        "py": "list[float]",
        "java": "double[]",
        "cpp": "std::vector<double>&",
        "c": "double*",
        "cs": "double[]",
        "rs": "Vec<f64>",
    },
    "string[]": {
        "ts": "string[]",
        "py": "list[str]",
        "java": "String[]",
        "cpp": "std::vector<std::string>&",
        "c": "char**",
        "cs": "string[]",
        "rs": "Vec<String>",
    },
    "char[]": {
        "ts": "string[]",
        "py": "list[str]",
        "java": "char[]",
        "cpp": "std::vector<char>&",
        "c": "char*",
        "cs": "char[]",
        "rs": "Vec<char>",
    },
    "int[][]": {
        "ts": "number[][]",
        "py": "list[list[int]]",
        "java": "int[][]",
        "cpp": "std::vector<std::vector<int>>&",
        "c": "int**",
        "cs": "int[][]",
        "rs": "Vec<Vec<i32>>",
    },
    "char[][]": {
        "ts": "string[][]",
        "py": "list[list[str]]",
        "java": "char[][]",
        "cpp": "std::vector<std::vector<char>>&",
        "c": "char**",
        "cs": "char[][]",
        "rs": "Vec<Vec<char>>",
    },
    "string[][]": {
        "ts": "string[][]",
        "py": "list[list[str]]",
        "java": "List<List<String>>",
        "cpp": "std::vector<std::vector<std::string>>",
        "c": "char***",
        "cs": "IList<IList<string>>",
        "rs": "Vec<Vec<String>>",
    },
    "ListNode": {
        "ts": "ListNode | null",
        "py": "Optional[ListNode]",
        "java": "ListNode",
        "cpp": "ListNode*",
        "c": "struct ListNode*",
        "cs": "ListNode",
        "rs": "Option<Box<ListNode>>",
    },
    "ListNode[]": {
        "ts": "Array<ListNode | null>",
        "py": "list[Optional[ListNode]]",
        "java": "ListNode[]",
        "cpp": "std::vector<ListNode*>&",
        "c": "struct ListNode**",
        "cs": "ListNode[]",
        "rs": "Vec<Option<Box<ListNode>>>",
    },
    "DoublyListNode": {
        "ts": "DoublyListNode | null",
        "py": "Optional[DoublyListNode]",
        "java": "Node",
        "cpp": "Node*",
        "c": "struct Node*",
        "cs": "Node",
        "rs": "Option<Rc<RefCell<Node>>>",
    },
    "TreeNode": {
        "ts": "TreeNode | null",
        "py": "Optional[TreeNode]",
        "java": "TreeNode",
        "cpp": "TreeNode*",
        "c": "struct TreeNode*",
        "cs": "TreeNode",
        "rs": "Option<Rc<RefCell<TreeNode>>>",
    },
    "GraphNode": {
        "ts": "GraphNode | null",
        "py": "Optional[Node]",
        "java": "Node",
        "cpp": "Node*",
        "c": "struct Node*",
        "cs": "Node",
        "rs": "Option<Rc<RefCell<Node>>>",
    },
    "RandomNode": {
        "ts": "RandomNode | null",
        "py": "Optional[Node]",
        "java": "Node",
        "cpp": "Node*",
        "c": "struct Node*",
        "cs": "Node",
        "rs": "Option<Rc<RefCell<Node>>>",
    },
    "any": {
        "ts": "unknown",
        "py": "object",
        "java": "Object",
        "cpp": "auto",
        "c": "void*",
        "cs": "object",
        "rs": "String",
    },
}

RETURN_TYPE_OVERRIDES: dict[str, dict[str, str]] = {
    "int[]": {"cpp": "std::vector<int>"},
    "double[]": {"cpp": "std::vector<double>"},
    "string[]": {"cpp": "std::vector<std::string>"},
    "char[]": {"cpp": "std::vector<char>"},
    "int[][]": {"cpp": "std::vector<std::vector<int>>"},
    "char[][]": {"cpp": "std::vector<std::vector<char>>"},
    "ListNode[]": {"cpp": "std::vector<ListNode*>"},
}


def _snake(name: str) -> str:
    out: list[str] = []
    for i, ch in enumerate(name):
        if ch.isupper() and i > 0 and not name[i - 1].isupper():
            out.append("_")
        out.append(ch.lower())
    return "".join(out)


def _pascal(name: str) -> str:
    return name[:1].upper() + name[1:] if name else name


def _t(abstract: str, lang_key: str, *, is_return: bool = False) -> str:
    if is_return and abstract in RETURN_TYPE_OVERRIDES and lang_key in RETURN_TYPE_OVERRIDES[abstract]:
        return RETURN_TYPE_OVERRIDES[abstract][lang_key]
    return TYPE_MAP.get(abstract, TYPE_MAP["any"])[lang_key]


def _default_return_js(ret: str) -> str:
    if ret == "void":
        return ""
    return ""


def _class_starter(problem: dict[str, Any]) -> dict[str, str]:
    cls = problem["functionName"]
    methods: list[dict[str, Any]] = problem["classMethods"]
    init_params: list[dict[str, str]] = problem.get("params", [])

    # JavaScript
    js_init = ", ".join(p["name"] for p in init_params)
    js_body = [f"class {cls} {{", f"  constructor({js_init}) {{", "    ", "  }"]
    for m in methods:
        mp = ", ".join(p["name"] for p in m.get("params", []))
        js_body.extend(["", f"  {m['name']}({mp}) {{", "    ", "  }"])
    js_body.append("}\n")

    # TypeScript
    ts_init = ", ".join(f"{p['name']}: {_t(p['type'], 'ts')}" for p in init_params)
    ts_body = [f"class {cls} {{", f"  constructor({ts_init}) {{", "    ", "  }"]
    for m in methods:
        mp = ", ".join(f"{p['name']}: {_t(p['type'], 'ts')}" for p in m.get("params", []))
        mr = _t(m.get("returnType", "void"), "ts", is_return=True)
        ts_body.extend(["", f"  {m['name']}({mp}): {mr} {{", "    ", "  }"])
    ts_body.append("}\n")

    # Python
    py_init = ", ".join(["self", *(f"{p['name']}: {_t(p['type'], 'py')}" for p in init_params)])
    py_body = [f"class {cls}:", f"    def __init__({py_init}) -> None:", "        pass"]
    for m in methods:
        mp = ", ".join(
            ["self", *(f"{p['name']}: {_t(p['type'], 'py')}" for p in m.get("params", []))]
        )
        mr = _t(m.get("returnType", "void"), "py", is_return=True)
        py_body.extend(["", f"    def {_snake(m['name'])}({mp}) -> {mr}:", "        pass"])
    py_body.append("")

    # Java
    java_init = ", ".join(f"{_t(p['type'], 'java')} {p['name']}" for p in init_params)
    java_body = [f"class {cls} {{", f"    public {cls}({java_init}) {{", "        ", "    }"]
    for m in methods:
        mp = ", ".join(f"{_t(p['type'], 'java')} {p['name']}" for p in m.get("params", []))
        mr = _t(m.get("returnType", "void"), "java", is_return=True)
        java_body.extend(["", f"    public {mr} {m['name']}({mp}) {{", "        ", "    }"])
    java_body.append("}\n")

    # C++
    cpp_init = ", ".join(f"{_t(p['type'], 'cpp')} {p['name']}" for p in init_params)
    cpp_body = [f"class {cls} {{", "public:", f"    {cls}({cpp_init}) {{", "        ", "    }"]
    for m in methods:
        mp = ", ".join(f"{_t(p['type'], 'cpp')} {p['name']}" for p in m.get("params", []))
        mr = _t(m.get("returnType", "void"), "cpp", is_return=True)
        cpp_body.extend(["", f"    {mr} {m['name']}({mp}) {{", "        ", "    }"])
    cpp_body.append("};\n")

    # C
    c_init = ", ".join(f"{_t(p['type'], 'c')} {p['name']}" for p in init_params) or "void"
    c_prefix = _snake(cls)
    c_body = [
        f"typedef struct {{",
        "    // Add fields here",
        f"}} {cls};",
        "",
        f"{cls}* {c_prefix}_create({c_init}) {{",
        "    ",
        "}",
    ]
    for m in methods:
        extra = [f"{_t(p['type'], 'c')} {p['name']}" for p in m.get("params", [])]
        mp = ", ".join([f"{cls}* obj", *extra])
        mr = _t(m.get("returnType", "void"), "c", is_return=True)
        c_body.extend(["", f"{mr} {c_prefix}_{_snake(m['name'])}({mp}) {{", "    ", "}"])
    c_body.append("")

    # C#
    cs_init = ", ".join(f"{_t(p['type'], 'cs')} {p['name']}" for p in init_params)
    cs_body = [f"public class {cls} {{", f"    public {cls}({cs_init}) {{", "        ", "    }"]
    for m in methods:
        mp = ", ".join(f"{_t(p['type'], 'cs')} {p['name']}" for p in m.get("params", []))
        mr = _t(m.get("returnType", "void"), "cs", is_return=True)
        cs_body.extend(["", f"    public {mr} {_pascal(m['name'])}({mp}) {{", "        ", "    }"])
    cs_body.append("}\n")

    # Rust
    rs_init = ", ".join(f"{_snake(p['name'])}: {_t(p['type'], 'rs')}" for p in init_params)
    rs_body = [
        f"struct {cls} {{",
        "    // Add fields here",
        "}",
        "",
        f"impl {cls} {{",
        f"    fn new({rs_init}) -> Self {{",
        "        todo!()",
        "    }",
    ]
    for m in methods:
        extra = [f"{_snake(p['name'])}: {_t(p['type'], 'rs')}" for p in m.get("params", [])]
        mp = ", ".join(["&mut self", *extra])
        mr = _t(m.get("returnType", "void"), "rs", is_return=True)
        ret_sig = "" if mr == "()" else f" -> {mr}"
        rs_body.extend(["", f"    fn {_snake(m['name'])}({mp}){ret_sig} {{", "        todo!()", "    }"])
    rs_body.append("}\n")

    return {
        "javascript": "\n".join(js_body),
        "typescript": "\n".join(ts_body),
        "python": "\n".join(py_body),
        "java": "\n".join(java_body),
        "cpp": "\n".join(cpp_body),
        "c": "\n".join(c_body),
        "csharp": "\n".join(cs_body),
        "rust": "\n".join(rs_body),
    }


def _needs_node_kinds(problem: dict[str, Any]) -> list[str]:
    ordered: list[str] = []
    seen: set[str] = set()
    raw_types = [p["type"] for p in problem.get("params", [])]
    if problem.get("returnType"):
        raw_types.append(problem["returnType"])
    for raw in raw_types:
        kind = "ListNode" if raw == "ListNode[]" else raw
        if kind in ("ListNode", "DoublyListNode", "TreeNode", "GraphNode", "RandomNode") and kind not in seen:
            seen.add(kind)
            ordered.append(kind)
    return ordered


def _function_starter(problem: dict[str, Any]) -> dict[str, str]:
    fn = problem["functionName"]
    params: list[dict[str, str]] = problem["params"]
    ret = problem.get("returnType", "any")
    node_kinds = _needs_node_kinds(problem)

    node_hints = {
        "DoublyListNode": {
            "js": "// DoublyListNode: { val, prev, next }\n",
            "py": "# class DoublyListNode: val: int, prev: Optional[DoublyListNode], next: Optional[DoublyListNode]\n",
        },
        "ListNode": {
            "js": "// ListNode: { val, next }\n",
            "py": "# class ListNode: val: int, next: Optional[ListNode]\n",
        },
        "TreeNode": {
            "js": "// TreeNode: { val, left, right }\n",
            "py": "# class TreeNode: val: int, left: Optional[TreeNode], right: Optional[TreeNode]\n",
        },
        "GraphNode": {
            "js": "// GraphNode: { val, neighbors }\n",
            "py": "# class Node: val: int, neighbors: list[Node]\n",
        },
        "RandomNode": {
            "js": "// RandomNode: { val, next, random }\n",
            "py": "# class Node: val: int, next: Optional[Node], random: Optional[Node]\n",
        },
    }
    js_hint = "".join(node_hints[k]["js"] for k in node_kinds)
    py_hint = "".join(node_hints[k]["py"] for k in node_kinds)

    js_args = ", ".join(p["name"] for p in params)
    ts_args = ", ".join(f"{p['name']}: {_t(p['type'], 'ts')}" for p in params)
    ts_ret = _t(ret, "ts", is_return=True)
    py_args = ", ".join(f"{_snake(p['name'])}: {_t(p['type'], 'py')}" for p in params)
    py_ret = _t(ret, "py", is_return=True)
    java_args = ", ".join(f"{_t(p['type'], 'java')} {p['name']}" for p in params)
    java_ret = _t(ret, "java", is_return=True)
    cpp_args = ", ".join(f"{_t(p['type'], 'cpp')} {p['name']}" for p in params)
    cpp_ret = _t(ret, "cpp", is_return=True)
    harness = problem.get("harness", "function")
    c_arr_types = {"int[]", "long[]", "double[]", "bool[]", "char[]"}
    c_scalar_types = {"int", "long", "double", "bool", "string", "char"}
    use_sized_c = (
        harness == "function"
        and ret in (c_arr_types | c_scalar_types)
        and all(p["type"] in (c_arr_types | c_scalar_types) for p in params)
    )
    if use_sized_c:
        c_parts: list[str] = []
        for p in params:
            c_parts.append(f"{_t(p['type'], 'c')} {p['name']}")
            if p["type"] in c_arr_types:
                c_parts.append(f"int {p['name']}Size")
        if ret in c_arr_types:
            c_parts.append("int* returnSize")
        c_args = ", ".join(c_parts) or "void"
    else:
        c_args = ", ".join(f"{_t(p['type'], 'c')} {p['name']}" for p in params) or "void"
    c_ret = _t(ret, "c", is_return=True)
    cs_args = ", ".join(f"{_t(p['type'], 'cs')} {p['name']}" for p in params)
    cs_ret = _t(ret, "cs", is_return=True)
    rs_parts = []
    for idx, p in enumerate(params):
        rs_type = _t(p["type"], "rs")
        if harness == "inPlace" and idx == 0 and not rs_type.startswith("&mut "):
            rs_type = f"&mut {rs_type}"
        rs_parts.append(f"{_snake(p['name'])}: {rs_type}")
    rs_args = ", ".join(rs_parts)
    rs_ret = _t(ret, "rs", is_return=True)
    rs_ret_sig = "" if rs_ret == "()" else f" -> {rs_ret}"

    return {
        "javascript": f"{js_hint}function {fn}({js_args}) {{\n  \n}}\n",
        "typescript": f"{js_hint}function {fn}({ts_args}): {ts_ret} {{\n  \n}}\n",
        "python": f"{py_hint}def {_snake(fn)}({py_args}) -> {py_ret}:\n    pass\n",
        "java": (
            f"{js_hint}class Solution {{\n"
            f"    public {java_ret} {fn}({java_args}) {{\n"
            "        \n"
            "    }\n"
            "}\n"
        ),
        "cpp": (
            f"{js_hint}class Solution {{\n"
            "public:\n"
            f"    {cpp_ret} {fn}({cpp_args}) {{\n"
            "        \n"
            "    }\n"
            "};\n"
        ),
        "c": f"{js_hint}{c_ret} {_snake(fn)}({c_args}) {{\n    \n}}\n",
        "csharp": (
            f"{js_hint}public class Solution {{\n"
            f"    public {cs_ret} {_pascal(fn)}({cs_args}) {{\n"
            "        \n"
            "    }\n"
            "}\n"
        ),
        "rust": (
            f"{js_hint}impl Solution {{\n"
            f"    pub fn {_snake(fn)}({rs_args}){rs_ret_sig} {{\n"
            "        todo!()\n"
            "    }\n"
            "}\n"
        ),
    }


def generate_starter_codes(problem: dict[str, Any]) -> dict[str, str]:
    harness = problem.get("harness", "function")
    if harness in ("classDesign", "treeCodec"):
        codes = _class_starter(problem)
    else:
        codes = _function_starter(problem)
    overrides = problem.get("starterOverrides") or {}
    for lang, code in overrides.items():
        if lang in codes:
            codes[lang] = code
    return codes
