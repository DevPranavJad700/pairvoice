export const solutions = {
  'count-good-numbers': `function countGoodNumbers(n) {
  const MOD = 1000000007n;
  const modPow = (base, exp) => {
    let res = 1n;
    let b = base % MOD;
    let e = exp;
    while (e > 0n) {
      if (e & 1n) res = (res * b) % MOD;
      b = (b * b) % MOD;
      e >>= 1n;
    }
    return res;
  };
  const bigN = BigInt(n);
  const evenCount = (bigN + 1n) / 2n;
  const oddCount = bigN / 2n;
  return Number((modPow(5n, evenCount) * modPow(4n, oddCount)) % MOD);
}`,

  'sort-a-stack-using-recursion': `function sortStack(stack) {
  const arr = [...stack];
  const insertSorted = (st, val) => {
    if (st.length === 0 || st[st.length - 1] <= val) {
      st.push(val);
      return;
    }
    const top = st.pop();
    insertSorted(st, val);
    st.push(top);
  };
  const sort = (st) => {
    if (st.length <= 1) return;
    const top = st.pop();
    sort(st);
    insertSorted(st, top);
  };
  sort(arr);
  return arr;
}`,

  'reverse-a-stack-using-recursion': `function reverseStack(stack) {
  const arr = [...stack];
  const insertAtBottom = (st, val) => {
    if (st.length === 0) {
      st.push(val);
      return;
    }
    const top = st.pop();
    insertAtBottom(st, val);
    st.push(top);
  };
  const rev = (st) => {
    if (st.length <= 1) return;
    const top = st.pop();
    rev(st);
    insertAtBottom(st, top);
  };
  rev(arr);
  return arr;
}`,

  'generate-all-binary-strings': `function generateBinaryStrings(n) {
  const res = [];
  const dfs = (cur, prevOne) => {
    if (cur.length === n) {
      res.push(cur);
      return;
    }
    dfs(cur + '0', false);
    if (!prevOne) dfs(cur + '1', true);
  };
  dfs('', false);
  return res;
}`,

  'subsequences-with-sum-k': `function countSubsequencesWithSumK(nums, k) {
  const n = nums.length;
  const dfs = (i, sum) => {
    if (i === n) return sum === k ? 1 : 0;
    return dfs(i + 1, sum + nums[i]) + dfs(i + 1, sum);
  };
  return dfs(0, 0);
}`,

  'check-subsequence-with-sum-k': `function hasSubsequenceWithSumK(nums, k) {
  const n = nums.length;
  const dfs = (i, sum, picked) => {
    if (picked && sum === k) return true;
    if (i === n) return false;
    return dfs(i + 1, sum + nums[i], true) || dfs(i + 1, sum, picked);
  };
  return dfs(0, 0, false);
}`,

  'subset-sums': `function subsetSums(nums) {
  const res = [];
  const dfs = (i, sum) => {
    if (i === nums.length) {
      res.push(sum);
      return;
    }
    dfs(i + 1, sum + nums[i]);
    dfs(i + 1, sum);
  };
  dfs(0, 0);
  return res;
}`,

  'combination-sum-iii': `function combinationSum3(k, n) {
  const res = [];
  const path = [];
  const dfs = (start, rem) => {
    if (path.length === k) {
      if (rem === 0) res.push([...path]);
      return;
    }
    const need = k - path.length;
    for (let d = start; d <= 9 - need + 1; d++) {
      if (d > rem) break;
      path.push(d);
      dfs(d + 1, rem - d);
      path.pop();
    }
  };
  dfs(1, n);
  return res;
}`,

  'all-subsequences-of-string': `function allSubsequences(s) {
  const res = [];
  const dfs = (i, cur) => {
    if (i === s.length) {
      res.push(cur);
      return;
    }
    dfs(i + 1, cur);
    dfs(i + 1, cur + s[i]);
  };
  dfs(0, '');
  return res;
}`,

  'permutations-ii': `function permuteUnique(nums) {
  const arr = [...nums].sort((a, b) => a - b);
  const used = new Array(arr.length).fill(false);
  const path = [];
  const res = [];
  const dfs = () => {
    if (path.length === arr.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i < arr.length; i++) {
      if (used[i]) continue;
      if (i > 0 && arr[i] === arr[i - 1] && !used[i - 1]) continue;
      used[i] = true;
      path.push(arr[i]);
      dfs();
      path.pop();
      used[i] = false;
    }
  };
  dfs();
  return res;
}`,

  'kth-permutation-sequence': `function getPermutation(n, k) {
  const digits = [];
  let fact = 1;
  for (let i = 1; i <= n; i++) {
    digits.push(String(i));
    if (i < n) fact *= i;
  }
  let rem = k - 1;
  let out = '';
  for (let i = n - 1; i >= 0; i--) {
    const idx = Math.floor(rem / fact);
    out += digits.splice(idx, 1)[0];
    rem %= fact;
    if (i > 0) fact = Math.floor(fact / i);
  }
  return out;
}`,

  'rat-in-a-maze': `function ratInMaze(maze) {
  const n = maze.length;
  if (n === 0 || maze[0][0] === 0 || maze[n - 1][n - 1] === 0) return [];
  const dirs = [
    [1, 0, 'D'],
    [0, -1, 'L'],
    [0, 1, 'R'],
    [-1, 0, 'U'],
  ];
  const visited = Array.from({ length: n }, () => new Array(n).fill(false));
  const res = [];
  const dfs = (r, c, path) => {
    if (r === n - 1 && c === n - 1) {
      res.push(path);
      return;
    }
    for (const [dr, dc, ch] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && maze[nr][nc] === 1 && !visited[nr][nc]) {
        visited[nr][nc] = true;
        dfs(nr, nc, path + ch);
        visited[nr][nc] = false;
      }
    }
  };
  visited[0][0] = true;
  dfs(0, 0, '');
  return res;
}`,

  'm-coloring-problem': `function graphColoring(n, edges, m) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const color = new Array(n).fill(0);
  const isSafe = (node, c) => {
    for (const nbr of adj[node]) {
      if (color[nbr] === c) return false;
    }
    return true;
  };
  const dfs = (node) => {
    if (node === n) return true;
    for (let c = 1; c <= m; c++) {
      if (isSafe(node, c)) {
        color[node] = c;
        if (dfs(node + 1)) return true;
        color[node] = 0;
      }
    }
    return false;
  };
  return dfs(0);
}`,

  'sudoku-solver': `function solveSudoku(board) {
  const rows = Array.from({ length: 9 }, () => new Array(10).fill(false));
  const cols = Array.from({ length: 9 }, () => new Array(10).fill(false));
  const boxes = Array.from({ length: 9 }, () => new Array(10).fill(false));
  const empties = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const ch = board[r][c];
      if (ch === '.') {
        empties.push([r, c]);
      } else {
        const d = ch.charCodeAt(0) - 48;
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        rows[r][d] = cols[c][d] = boxes[b][d] = true;
      }
    }
  }
  const dfs = (idx) => {
    if (idx === empties.length) return true;
    const [r, c] = empties[idx];
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    for (let d = 1; d <= 9; d++) {
      if (rows[r][d] || cols[c][d] || boxes[b][d]) continue;
      rows[r][d] = cols[c][d] = boxes[b][d] = true;
      board[r][c] = String(d);
      if (dfs(idx + 1)) return true;
      rows[r][d] = cols[c][d] = boxes[b][d] = false;
      board[r][c] = '.';
    }
    return false;
  };
  dfs(0);
}`,

  'expression-add-operators': `function addOperators(num, target) {
  const res = [];
  const n = num.length;
  const dfs = (idx, path, val, prev) => {
    if (idx === n) {
      if (val === target) res.push(path);
      return;
    }
    for (let end = idx; end < n; end++) {
      if (end > idx && num[idx] === '0') break;
      const part = num.slice(idx, end + 1);
      const cur = Number(part);
      if (idx === 0) {
        dfs(end + 1, part, cur, cur);
      } else {
        dfs(end + 1, path + '+' + part, val + cur, cur);
        dfs(end + 1, path + '-' + part, val - cur, -cur);
        dfs(end + 1, path + '*' + part, val - prev + prev * cur, prev * cur);
      }
    }
  };
  dfs(0, '', 0, 0);
  return res;
}`,
};
