export const solutions = {
  'minimum-steps-by-knight': `function minStepToReachTarget(n, start, target) {
  const [sr, sc] = start;
  const [tr, tc] = target;
  if (sr === tr && sc === tc) return 0;
  const dirs = [
    [2, 1], [2, -1], [-2, 1], [-2, -1],
    [1, 2], [1, -2], [-1, 2], [-1, -2],
  ];
  const visited = new Uint8Array((n + 1) * (n + 1));
  const idx = (r, c) => r * (n + 1) + c;
  visited[idx(sr, sc)] = 1;
  const qR = [sr];
  const qC = [sc];
  const qD = [0];
  let head = 0;
  while (head < qR.length) {
    const r = qR[head];
    const c = qC[head];
    const d = qD[head];
    head++;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 1 || nr > n || nc < 1 || nc > n) continue;
      if (nr === tr && nc === tc) return d + 1;
      const k = idx(nr, nc);
      if (!visited[k]) {
        visited[k] = 1;
        qR.push(nr);
        qC.push(nc);
        qD.push(d + 1);
      }
    }
  }
  return -1;
}`,

  'topological-sort-order': `function topoSortLex(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const len = heap.length;
      while (true) {
        let s = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < len && heap[l] < heap[s]) s = l;
        if (r < len && heap[r] < heap[s]) s = r;
        if (s === i) break;
        const tmp = heap[i];
        heap[i] = heap[s];
        heap[s] = tmp;
        i = s;
      }
    }
    return top;
  };
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) push(i);
  }
  const order = [];
  while (heap.length > 0) {
    const u = pop();
    order.push(u);
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) push(v);
    }
  }
  return order;
}`,

  'min-time-each-job-dag': `function minTimeJobsDAG(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }
  const time = new Array(n).fill(1);
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) queue.push(i);
  }
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    for (const v of adj[u]) {
      if (time[u] + 1 > time[v]) time[v] = time[u] + 1;
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return time;
}`,

  'prims-mst-weight': `function primMSTWeight(n, edges) {
  if (n <= 1) return 0;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const visited = new Uint8Array(n);
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const len = heap.length;
      while (true) {
        let s = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < len && heap[l][0] < heap[s][0]) s = l;
        if (r < len && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        const tmp = heap[i];
        heap[i] = heap[s];
        heap[s] = tmp;
        i = s;
      }
    }
    return top;
  };
  push([0, 0]);
  let total = 0;
  let picked = 0;
  while (heap.length > 0 && picked < n) {
    const [w, u] = pop();
    if (visited[u]) continue;
    visited[u] = 1;
    total += w;
    picked++;
    for (const [v, ew] of adj[u]) {
      if (!visited[v]) push([ew, v]);
    }
  }
  return total;
}`,

  'total-spanning-trees': `function countSpanningTrees(n, edges) {
  if (n <= 1) return 1;
  const m = n - 1;
  const mat = Array.from({ length: m }, () => new Array(m).fill(0));
  for (const [u, v] of edges) {
    if (u === v) continue;
    if (u < m) mat[u][u] += 1;
    if (v < m) mat[v][v] += 1;
    if (u < m && v < m) {
      mat[u][v] -= 1;
      mat[v][u] -= 1;
    }
  }
  let det = 1;
  for (let col = 0; col < m; col++) {
    let pivot = col;
    for (let r = col + 1; r < m; r++) {
      if (Math.abs(mat[r][col]) > Math.abs(mat[pivot][col])) pivot = r;
    }
    if (Math.abs(mat[pivot][col]) < 1e-12) return 0;
    if (pivot !== col) {
      const tmp = mat[col];
      mat[col] = mat[pivot];
      mat[pivot] = tmp;
      det = -det;
    }
    det *= mat[col][col];
    for (let r = col + 1; r < m; r++) {
      const factor = mat[r][col] / mat[col][col];
      if (factor === 0) continue;
      for (let c = col; c < m; c++) {
        mat[r][c] -= factor * mat[col][c];
      }
    }
  }
  return Math.round(Math.abs(det));
}`,

  'travelling-salesman-problem': `function tspMinCost(dist) {
  const n = dist.length;
  if (n <= 1) return 0;
  const totalMasks = 1 << n;
  const INF = 1e15;
  const dp = Array.from({ length: totalMasks }, () => new Float64Array(n).fill(INF));
  dp[1][0] = 0;
  for (let mask = 1; mask < totalMasks; mask += 2) {
    for (let u = 0; u < n; u++) {
      const cur = dp[mask][u];
      if (cur >= INF) continue;
      for (let v = 1; v < n; v++) {
        if (mask & (1 << v)) continue;
        const nextMask = mask | (1 << v);
        const cand = cur + dist[u][v];
        if (cand < dp[nextMask][v]) dp[nextMask][v] = cand;
      }
    }
  }
  const full = totalMasks - 1;
  let ans = INF;
  for (let u = 1; u < n; u++) {
    const cand = dp[full][u] + dist[u][0];
    if (cand < ans) ans = cand;
  }
  return ans;
}`,

  'snakes-and-ladders': `function snakesAndLadders(board) {
  const n = board.length;
  const target = n * n;
  const toRC = (sq) => {
    const idx = sq - 1;
    const rowFromBottom = Math.floor(idx / n);
    const offset = idx % n;
    const r = n - 1 - rowFromBottom;
    const c = rowFromBottom % 2 === 0 ? offset : n - 1 - offset;
    return [r, c];
  };
  const visited = new Uint8Array(target + 1);
  visited[1] = 1;
  const queue = [[1, 0]];
  let head = 0;
  while (head < queue.length) {
    const [sq, moves] = queue[head++];
    for (let roll = 1; roll <= 6; roll++) {
      let next = sq + roll;
      if (next > target) break;
      const [r, c] = toRC(next);
      if (board[r][c] !== -1) next = board[r][c];
      if (next === target) return moves + 1;
      if (!visited[next]) {
        visited[next] = 1;
        queue.push([next, moves + 1]);
      }
    }
  }
  return -1;
}`,

  'has-negative-weight-cycle': `function hasNegWeightCycle(n, edges) {
  const dist = new Float64Array(n);
  for (let iter = 0; iter < n - 1; iter++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) return false;
  }
  for (const [u, v, w] of edges) {
    if (dist[u] + w < dist[v]) return true;
  }
  return false;
}`,

  'longest-path-in-dag': `function longestPathDAG(n, edges, src) {
  const UNREACHABLE = -1000000000;
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    indeg[v]++;
  }
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) queue.push(i);
  }
  const topo = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    topo.push(u);
    for (const [v] of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  const dist = new Array(n).fill(-Infinity);
  dist[src] = 0;
  for (const u of topo) {
    if (dist[u] === -Infinity) continue;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w > dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist.map((d) => (d === -Infinity ? UNREACHABLE : d));
}`,

  'journey-to-the-moon': `function journeyToMoon(n, pairs) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of pairs) {
    if (u === v) continue;
    adj[u].push(v);
    adj[v].push(u);
  }
  const visited = new Uint8Array(n);
  let remaining = n;
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    visited[i] = 1;
    const queue = [i];
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (const v of adj[u]) {
        if (!visited[v]) {
          visited[v] = 1;
          queue.push(v);
        }
      }
    }
    const size = queue.length;
    remaining -= size;
    total += size * remaining;
  }
  return total;
}`,

  'oliver-and-the-game': `function oliverQueries(n, edges, queries) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const tin = new Int32Array(n);
  const tout = new Int32Array(n);
  const parent = new Int32Array(n).fill(-1);
  const iter = new Int32Array(n);
  const stack = [0];
  let timer = 0;
  tin[0] = timer++;
  while (stack.length > 0) {
    const u = stack[stack.length - 1];
    if (iter[u] < adj[u].length) {
      const v = adj[u][iter[u]++];
      if (v === parent[u]) continue;
      parent[v] = u;
      tin[v] = timer++;
      stack.push(v);
    } else {
      tout[u] = timer - 1;
      stack.pop();
    }
  }
  const isAncestor = (a, b) => tin[a] <= tin[b] && tout[b] <= tout[a];
  return queries.map(([dir, x, y]) => (dir === 0 ? isAncestor(x, y) : isAncestor(y, x)));
}`,

  'water-jug-bfs': `function minWaterJugSteps(cap1, cap2, target) {
  if (target === 0) return 0;
  if (target < 0 || target > Math.max(cap1, cap2)) return -1;
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(cap1, cap2);
  if (g === 0 || target % g !== 0) return -1;
  const visited = new Set(['0,0']);
  const queue = [[0, 0, 0]];
  let head = 0;
  while (head < queue.length) {
    const [a, b, steps] = queue[head++];
    const pour12 = Math.min(a, cap2 - b);
    const pour21 = Math.min(b, cap1 - a);
    const nextStates = [
      [cap1, b],
      [a, cap2],
      [0, b],
      [a, 0],
      [a - pour12, b + pour12],
      [a + pour21, b - pour21],
    ];
    for (const [na, nb] of nextStates) {
      if (na === target || nb === target) return steps + 1;
      const key = na + ',' + nb;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([na, nb, steps + 1]);
      }
    }
  }
  return -1;
}`,

  'min-edges-to-reverse': `function minEdgeReversals(n, edges, src, dst) {
  if (src === dst) return 0;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push([v, 0]);
    adj[v].push([u, 1]);
  }
  const INF = 1e9;
  const dist = new Int32Array(n).fill(INF);
  dist[src] = 0;
  const front = [];
  const back = [src];
  let backHead = 0;
  while (front.length > 0 || backHead < back.length) {
    const u = front.length > 0 ? front.pop() : back[backHead++];
    const du = dist[u];
    for (const [v, w] of adj[u]) {
      const nd = du + w;
      if (nd < dist[v]) {
        dist[v] = nd;
        if (w === 0) front.push(v);
        else back.push(v);
      }
    }
  }
  return dist[dst] >= INF ? -1 : dist[dst];
}`,

  'has-eulerian-path-or-circuit': `function eulerianStatus(n, edges) {
  if (edges.length === 0) return 2;
  const adj = Array.from({ length: n }, () => []);
  const deg = new Int32Array(n);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
    deg[u]++;
    deg[v]++;
  }
  let start = -1;
  let active = 0;
  let odd = 0;
  for (let i = 0; i < n; i++) {
    if (deg[i] > 0) {
      if (start === -1) start = i;
      active++;
      if (deg[i] % 2 === 1) odd++;
    }
  }
  const visited = new Uint8Array(n);
  visited[start] = 1;
  const queue = [start];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    for (const v of adj[u]) {
      if (!visited[v]) {
        visited[v] = 1;
        queue.push(v);
      }
    }
  }
  if (queue.length !== active) return 0;
  if (odd === 0) return 2;
  if (odd === 2) return 1;
  return 0;
}`,

  'vertex-cover-min-size': `function minVertexCover(n, edges) {
  const adj = new Int32Array(n);
  let forced = 0;
  let forcedMask = 0;
  for (const [u, v] of edges) {
    if (u === v) {
      if (!(forcedMask & (1 << u))) {
        forcedMask |= 1 << u;
        forced++;
      }
      continue;
    }
    adj[u] |= 1 << v;
    adj[v] |= 1 << u;
  }
  let activeMask = 0;
  for (let i = 0; i < n; i++) {
    if (!(forcedMask & (1 << i)) && (adj[i] & ~forcedMask) !== 0) {
      activeMask |= 1 << i;
    }
  }
  const popcount = (x) => {
    let c = 0;
    while (x) {
      x &= x - 1;
      c++;
    }
    return c;
  };
  let best = popcount(activeMask);
  const dfs = (remaining, picked) => {
    if (picked >= best) return;
    let maxDeg = 0;
    let pickNode = -1;
    let rem = remaining;
    while (rem) {
      const bit = rem & -rem;
      const u = 31 - Math.clz32(bit);
      const deg = popcount(adj[u] & remaining);
      if (deg > maxDeg) {
        maxDeg = deg;
        pickNode = u;
      }
      rem ^= bit;
    }
    if (maxDeg === 0) {
      best = picked;
      return;
    }
    const nbrs = adj[pickNode] & remaining;
    const withoutU = remaining ^ (1 << pickNode);
    dfs(withoutU, picked + 1);
    const nbrCount = popcount(nbrs);
    if (picked + nbrCount < best) {
      dfs(withoutU & ~nbrs, picked + nbrCount);
    }
  };
  dfs(activeMask, 0);
  return forced + best;
}`,

  'count-triangles-graph': `function countTriangles(adj, directed) {
  const n = adj.length;
  let count = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j || !adj[i][j]) continue;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j) continue;
        if (adj[j][k] && adj[k][i]) count++;
      }
    }
  }
  return directed ? count / 3 : count / 6;
}`,

  'two-clique-problem': `function canDivideTwoCliques(adj) {
  const n = adj.length;
  const color = new Int8Array(n).fill(-1);
  for (let start = 0; start < n; start++) {
    if (color[start] !== -1) continue;
    color[start] = 0;
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (let v = 0; v < n; v++) {
        if (v === u || adj[u][v] !== 0) continue;
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          queue.push(v);
        } else if (color[v] === color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}`,
};
