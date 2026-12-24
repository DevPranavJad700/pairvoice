export const solutions = {
  // === 10-backtracking.json ===
  subsets: `
function subsets(nums) {
  const res = [];
  const path = [];
  function dfs(i) {
    if (i === nums.length) {
      res.push([...path]);
      return;
    }
    path.push(nums[i]);
    dfs(i + 1);
    path.pop();
    dfs(i + 1);
  }
  dfs(0);
  return res;
}
`,

  'combination-sum': `
function combinationSum(candidates, target) {
  const res = [];
  const path = [];
  function dfs(i, rem) {
    if (rem === 0) {
      res.push([...path]);
      return;
    }
    if (i === candidates.length || rem < 0) return;
    path.push(candidates[i]);
    dfs(i, rem - candidates[i]);
    path.pop();
    dfs(i + 1, rem);
  }
  dfs(0, target);
  return res;
}
`,

  permutations: `
function permute(nums) {
  const res = [];
  const used = new Array(nums.length).fill(false);
  const path = [];
  function dfs() {
    if (path.length === nums.length) {
      res.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      dfs();
      path.pop();
      used[i] = false;
    }
  }
  dfs();
  return res;
}
`,

  'subsets-ii': `
function subsetsWithDup(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  const path = [];
  function dfs(start) {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}
`,

  'combination-sum-ii': `
function combinationSum2(candidates, target) {
  candidates.sort((a, b) => a - b);
  const res = [];
  const path = [];
  function dfs(start, rem) {
    if (rem === 0) {
      res.push([...path]);
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (i > start && candidates[i] === candidates[i - 1]) continue;
      if (candidates[i] > rem) break;
      path.push(candidates[i]);
      dfs(i + 1, rem - candidates[i]);
      path.pop();
    }
  }
  dfs(0, target);
  return res;
}
`,

  'word-search': `
function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  function dfs(r, c, idx) {
    if (idx === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[idx]) return false;
    const ch = board[r][c];
    board[r][c] = '#';
    const found =
      dfs(r + 1, c, idx + 1) ||
      dfs(r - 1, c, idx + 1) ||
      dfs(r, c + 1, idx + 1) ||
      dfs(r, c - 1, idx + 1);
    board[r][c] = ch;
    return found;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}
`,

  'palindrome-partitioning': `
function partition(s) {
  const res = [];
  const path = [];
  function isPal(l, r) {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++;
      r--;
    }
    return true;
  }
  function dfs(start) {
    if (start === s.length) {
      res.push([...path]);
      return;
    }
    for (let end = start; end < s.length; end++) {
      if (!isPal(start, end)) continue;
      path.push(s.slice(start, end + 1));
      dfs(end + 1);
      path.pop();
    }
  }
  dfs(0);
  return res;
}
`,

  'letter-combinations-of-a-phone-number': `
function letterCombinations(digits) {
  if (!digits.length) return [];
  const map = {
    2: 'abc',
    3: 'def',
    4: 'ghi',
    5: 'jkl',
    6: 'mno',
    7: 'pqrs',
    8: 'tuv',
    9: 'wxyz',
  };
  const res = [];
  function dfs(i, cur) {
    if (i === digits.length) {
      res.push(cur);
      return;
    }
    for (const ch of map[digits[i]]) {
      dfs(i + 1, cur + ch);
    }
  }
  dfs(0, '');
  return res;
}
`,

  'n-queens': `
function solveNQueens(n) {
  const res = [];
  const cols = new Set();
  const diag = new Set();
  const anti = new Set();
  const board = Array.from({ length: n }, () => new Array(n).fill('.'));
  function dfs(r) {
    if (r === n) {
      res.push(board.map((row) => row.join('')));
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag.has(r - c) || anti.has(r + c)) continue;
      cols.add(c);
      diag.add(r - c);
      anti.add(r + c);
      board[r][c] = 'Q';
      dfs(r + 1);
      board[r][c] = '.';
      cols.delete(c);
      diag.delete(r - c);
      anti.delete(r + c);
    }
  }
  dfs(0);
  return res;
}
`,

  // === 11-graphs.json ===
  'number-of-islands': `
function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;
  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        dfs(r, c);
      }
    }
  }
  return count;
}
`,

  'clone-graph': `
function cloneGraph(node) {
  if (!node) return null;
  const clones = new Map();
  function dfs(cur) {
    if (clones.has(cur)) return clones.get(cur);
    const copy = { val: cur.val, neighbors: [] };
    clones.set(cur, copy);
    for (const nbr of cur.neighbors) {
      copy.neighbors.push(dfs(nbr));
    }
    return copy;
  }
  return dfs(node);
}
`,

  'max-area-of-island': `
function maxAreaOfIsland(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let best = 0;
  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== 1) return 0;
    grid[r][c] = 0;
    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) best = Math.max(best, dfs(r, c));
    }
  }
  return best;
}
`,

  'pacific-atlantic-water-flow': `
function pacificAtlantic(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const pac = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const atl = Array.from({ length: rows }, () => new Array(cols).fill(false));
  function dfs(r, c, visited, prev) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || visited[r][c] || heights[r][c] < prev) return;
    visited[r][c] = true;
    const h = heights[r][c];
    dfs(r + 1, c, visited, h);
    dfs(r - 1, c, visited, h);
    dfs(r, c + 1, visited, h);
    dfs(r, c - 1, visited, h);
  }
  for (let r = 0; r < rows; r++) {
    dfs(r, 0, pac, heights[r][0]);
    dfs(r, cols - 1, atl, heights[r][cols - 1]);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c, pac, heights[0][c]);
    dfs(rows - 1, c, atl, heights[rows - 1][c]);
  }
  const res = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pac[r][c] && atl[r][c]) res.push([r, c]);
    }
  }
  return res;
}
`,

  'surrounded-regions': `
function solve(board) {
  const rows = board.length;
  const cols = board[0].length;
  function dfs(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== 'O') return;
    board[r][c] = '#';
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  for (let r = 0; r < rows; r++) {
    dfs(r, 0);
    dfs(r, cols - 1);
  }
  for (let c = 0; c < cols; c++) {
    dfs(0, c);
    dfs(rows - 1, c);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] === 'O') board[r][c] = 'X';
      else if (board[r][c] === '#') board[r][c] = 'O';
    }
  }
}
`,

  'rotting-oranges': `
function orangesRotting(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const q = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) q.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }
  if (fresh === 0) return 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  let head = 0;
  while (head < q.length && fresh > 0) {
    const size = q.length - head;
    for (let i = 0; i < size; i++) {
      const [r, c] = q[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== 1) continue;
        grid[nr][nc] = 2;
        fresh--;
        q.push([nr, nc]);
      }
    }
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
`,

  'walls-and-gates': `
function wallsAndGates(rooms) {
  const INF = 2147483647;
  const rows = rooms.length;
  const cols = rooms[0].length;
  const q = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rooms[r][c] === 0) q.push([r, c]);
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < q.length) {
    const [r, c] = q[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || rooms[nr][nc] !== INF) continue;
      rooms[nr][nc] = rooms[r][c] + 1;
      q.push([nr, nc]);
    }
  }
}
`,

  'course-schedule': `
function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indeg[course]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) q.push(i);
  }
  let head = 0;
  let taken = 0;
  while (head < q.length) {
    const cur = q[head++];
    taken++;
    for (const next of adj[cur]) {
      indeg[next]--;
      if (indeg[next] === 0) q.push(next);
    }
  }
  return taken === numCourses;
}
`,

  'course-schedule-ii': `
function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indeg[course]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) q.push(i);
  }
  const order = [];
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    order.push(cur);
    for (const next of adj[cur]) {
      indeg[next]--;
      if (indeg[next] === 0) q.push(next);
    }
  }
  return order.length === numCourses ? order : [];
}
`,

  'redundant-connection': `
function findRedundantConnection(edges) {
  const n = edges.length;
  const parent = Array.from({ length: n + 1 }, (_, i) => i);
  const rank = new Array(n + 1).fill(1);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  function union(a, b) {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    rank[ra] += rank[rb];
    return true;
  }
  for (const [u, v] of edges) {
    if (!union(u, v)) return [u, v];
  }
  return [];
}
`,

  'number-of-connected-components-in-an-undirected-graph': `
function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(1);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  let comps = n;
  for (const [u, v] of edges) {
    let ru = find(u);
    let rv = find(v);
    if (ru === rv) continue;
    if (rank[ru] < rank[rv]) [ru, rv] = [rv, ru];
    parent[rv] = ru;
    rank[ru] += rank[rv];
    comps--;
  }
  return comps;
}
`,

  'graph-valid-tree': `
function validTree(n, edges) {
  if (edges.length !== n - 1) return false;
  const parent = Array.from({ length: n }, (_, i) => i);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  for (const [u, v] of edges) {
    const ru = find(u);
    const rv = find(v);
    if (ru === rv) return false;
    parent[rv] = ru;
  }
  return true;
}
`,

  'word-ladder': `
function ladderLength(beginWord, endWord, wordList) {
  const wordSet = new Set(wordList);
  if (!wordSet.has(endWord)) return 0;
  const patterns = new Map();
  const len = beginWord.length;
  for (const w of wordSet) {
    for (let i = 0; i < len; i++) {
      const p = w.slice(0, i) + '*' + w.slice(i + 1);
      if (!patterns.has(p)) patterns.set(p, []);
      patterns.get(p).push(w);
    }
  }
  const visited = new Set([beginWord]);
  const q = [[beginWord, 1]];
  let head = 0;
  while (head < q.length) {
    const [word, steps] = q[head++];
    if (word === endWord) return steps;
    for (let i = 0; i < len; i++) {
      const p = word.slice(0, i) + '*' + word.slice(i + 1);
      const nexts = patterns.get(p);
      if (!nexts) continue;
      for (const next of nexts) {
        if (!visited.has(next)) {
          visited.add(next);
          q.push([next, steps + 1]);
        }
      }
      patterns.delete(p);
    }
  }
  return 0;
}
`,

  // === 12-advanced-graphs.json ===
  'reconstruct-itinerary': `
function findItinerary(tickets) {
  const adj = new Map();
  for (const [src, dst] of tickets) {
    if (!adj.has(src)) adj.set(src, []);
    adj.get(src).push(dst);
  }
  for (const dsts of adj.values()) {
    dsts.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
  }
  const route = [];
  function dfs(airport) {
    const dsts = adj.get(airport);
    while (dsts && dsts.length) {
      dfs(dsts.pop());
    }
    route.push(airport);
  }
  dfs('JFK');
  return route.reverse();
}
`,

  'min-cost-to-connect-all-points': `
function minCostConnectPoints(points) {
  const n = points.length;
  const inMst = new Array(n).fill(false);
  const minDist = new Array(n).fill(Infinity);
  minDist[0] = 0;
  let total = 0;
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!inMst[i] && (u === -1 || minDist[i] < minDist[u])) u = i;
    }
    inMst[u] = true;
    total += minDist[u];
    for (let v = 0; v < n; v++) {
      if (inMst[v]) continue;
      const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);
      if (d < minDist[v]) minDist[v] = d;
    }
  }
  return total;
}
`,

  'network-delay-time': `
function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = [[0, k]];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (nd < dist[v]) {
        dist[v] = nd;
        push([nd, v]);
      }
    }
  }
  let best = 0;
  for (let i = 1; i <= n; i++) {
    if (dist[i] === Infinity) return -1;
    best = Math.max(best, dist[i]);
  }
  return best;
}
`,

  'swim-in-rising-water': `
function swimInWater(grid) {
  const n = grid.length;
  const seen = Array.from({ length: n }, () => new Array(n).fill(false));
  const heap = [[grid[0][0], 0, 0]];
  seen[0][0] = true;
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (heap.length) {
    const [t, r, c] = pop();
    if (r === n - 1 && c === n - 1) return t;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;
      seen[nr][nc] = true;
      push([Math.max(t, grid[nr][nc]), nr, nc]);
    }
  }
  return -1;
}
`,

  'alien-dictionary': `
function alienOrder(words) {
  const adj = new Map();
  const indeg = new Map();
  for (const w of words) {
    for (const ch of w) {
      if (!adj.has(ch)) {
        adj.set(ch, new Set());
        indeg.set(ch, 0);
      }
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (a.length > b.length && a.startsWith(b)) return '';
    const minLen = Math.min(a.length, b.length);
    for (let j = 0; j < minLen; j++) {
      if (a[j] !== b[j]) {
        if (!adj.get(a[j]).has(b[j])) {
          adj.get(a[j]).add(b[j]);
          indeg.set(b[j], indeg.get(b[j]) + 1);
        }
        break;
      }
    }
  }
  const q = [];
  for (const [ch, d] of indeg.entries()) {
    if (d === 0) q.push(ch);
  }
  const out = [];
  let head = 0;
  while (head < q.length) {
    const ch = q[head++];
    out.push(ch);
    for (const next of adj.get(ch)) {
      const nd = indeg.get(next) - 1;
      indeg.set(next, nd);
      if (nd === 0) q.push(next);
    }
  }
  return out.length === indeg.size ? out.join('') : '';
}
`,

  'cheapest-flights-within-k-stops': `
function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let i = 0; i <= k; i++) {
    const next = [...dist];
    let changed = false;
    for (const [u, v, w] of flights) {
      if (dist[u] === Infinity) continue;
      if (dist[u] + w < next[v]) {
        next[v] = dist[u] + w;
        changed = true;
      }
    }
    dist = next;
    if (!changed) break;
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}
`,
};
