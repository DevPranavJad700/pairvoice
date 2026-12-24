export const solutions = {
  'most-stones-removed': `function removeStones(stones) {
  if (stones.length <= 1) return 0;
  const parent = new Map();
  const rank = new Map();

  const ensure = (x) => {
    if (!parent.has(x)) {
      parent.set(x, x);
      rank.set(x, 0);
    }
  };

  const find = (x) => {
    let root = x;
    while (parent.get(root) !== root) root = parent.get(root);
    let cur = x;
    while (parent.get(cur) !== root) {
      const next = parent.get(cur);
      parent.set(cur, root);
      cur = next;
    }
    return root;
  };

  const union = (a, b) => {
    ensure(a);
    ensure(b);
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return;
    if (rank.get(ra) < rank.get(rb)) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    parent.set(rb, ra);
    if (rank.get(ra) === rank.get(rb)) {
      rank.set(ra, rank.get(ra) + 1);
    }
  };

  for (const [r, c] of stones) {
    union(r * 2, c * 2 + 1);
  }

  const components = new Set();
  for (const [r] of stones) {
    components.add(find(r * 2));
  }
  return stones.length - components.size;
}`,

  'accounts-merge': `function accountsMerge(accounts) {
  const n = accounts.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);

  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };

  const union = (a, b) => {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return;
    if (rank[ra] < rank[rb]) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra] += 1;
  };

  const emailToAccount = new Map();
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < accounts[i].length; j++) {
      const email = accounts[i][j];
      if (emailToAccount.has(email)) {
        union(i, emailToAccount.get(email));
      } else {
        emailToAccount.set(email, i);
      }
    }
  }

  const groups = new Map();
  for (const [email, idx] of emailToAccount.entries()) {
    const root = find(idx);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(email);
  }

  const cmpLex = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const merged = [];
  for (const [root, emails] of groups.entries()) {
    emails.sort(cmpLex);
    merged.push([accounts[root][0], ...emails]);
  }
  return merged;
}`,

  'number-of-islands-ii': `function numIslands2(m, n, positions) {
  const total = m * n;
  const parent = new Int32Array(total);
  const rank = new Int32Array(total);
  const land = new Uint8Array(total);
  for (let i = 0; i < total; i++) parent[i] = i;

  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };

  const union = (a, b) => {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) {
      const tmp = ra;
      ra = rb;
      rb = tmp;
    }
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra] += 1;
    return true;
  };

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const result = [];
  let islands = 0;

  for (const [r, c] of positions) {
    const id = r * n + c;
    if (land[id]) {
      result.push(islands);
      continue;
    }
    land[id] = 1;
    islands += 1;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
        const nid = nr * n + nc;
        if (land[nid] && union(id, nid)) {
          islands -= 1;
        }
      }
    }
    result.push(islands);
  }
  return result;
}`,

  'making-a-large-island': `function largestIsland(grid) {
  const m = grid.length;
  if (m === 0) return 0;
  const n = grid[0].length;
  if (n === 0) return 0;

  const label = Array.from({ length: m }, () => new Int32Array(n));
  const area = [0, 0];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let nextId = 2;
  let best = 0;

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1 && label[r][c] === 0) {
        const id = nextId++;
        let size = 0;
        const stack = [[r, c]];
        label[r][c] = id;
        while (stack.length > 0) {
          const [cr, cc] = stack.pop();
          size += 1;
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1 && label[nr][nc] === 0) {
              label[nr][nc] = id;
              stack.push([nr, nc]);
            }
          }
        }
        area.push(size);
        if (size > best) best = size;
      }
    }
  }

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 0) {
        const seen = new Set();
        let candidate = 1;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
            const id = label[nr][nc];
            if (id >= 2 && !seen.has(id)) {
              seen.add(id);
              candidate += area[id];
            }
          }
        }
        if (candidate > best) best = candidate;
      }
    }
  }

  return best;
}`,

  'minimum-multiplications-to-reach-end': `function minimumMultiplications(arr, start, end) {
  const MOD = 100000;
  start = ((start % MOD) + MOD) % MOD;
  end = ((end % MOD) + MOD) % MOD;
  if (start === end) return 0;

  const dist = new Int32Array(MOD).fill(-1);
  const queue = new Int32Array(MOD);
  let head = 0;
  let tail = 0;

  dist[start] = 0;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const nextSteps = dist[cur] + 1;
    for (let i = 0; i < arr.length; i++) {
      const next = (cur * arr[i]) % MOD;
      if (next === end) return nextSteps;
      if (dist[next] === -1) {
        dist[next] = nextSteps;
        queue[tail++] = next;
      }
    }
  }
  return -1;
}`,

  'number-of-ways-to-arrive-at-destination': `function countPaths(n, roads) {
  if (n <= 1) return n === 1 ? 1 : 0;
  const MOD = 1000000007;
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of roads) {
    const bw = BigInt(w);
    adj[u].push([v, bw]);
    adj[v].push([u, bw]);
  }

  const dist = new Array(n).fill(-1n);
  const ways = new Array(n).fill(0);
  dist[0] = 0n;
  ways[0] = 1;

  // Binary min-heap of [distanceBigInt, node]
  const heap = [[0n, 0]];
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
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        let s = i;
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

  while (heap.length > 0) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (dist[v] === -1n || nd < dist[v]) {
        dist[v] = nd;
        ways[v] = ways[u];
        push([nd, v]);
      } else if (nd === dist[v]) {
        ways[v] = (ways[v] + ways[u]) % MOD;
      }
    }
  }

  return ways[n - 1];
}`,

  'shortest-path-undirected-unit-weight': `function shortestPath(n, edges, src) {
  if (n <= 0) return [];
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }

  const dist = new Array(n).fill(-1);
  dist[src] = 0;
  const queue = [src];
  let head = 0;

  while (head < queue.length) {
    const u = queue[head++];
    for (const v of adj[u]) {
      if (dist[v] === -1) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  return dist;
}`,

  'frog-jump-with-k-distance': `function minimizeCost(heights, k) {
  const n = heights.length;
  if (n <= 1) return 0;
  const dp = new Array(n).fill(Infinity);
  dp[0] = 0;

  for (let i = 1; i < n; i++) {
    const start = Math.max(0, i - k);
    for (let j = start; j < i; j++) {
      const cost = dp[j] + Math.abs(heights[i] - heights[j]);
      if (cost < dp[i]) dp[i] = cost;
    }
  }
  return dp[n - 1];
}`,

  'rod-cutting-problem': `function cutRod(price, n) {
  if (n <= 0) return 0;
  const dp = new Array(n + 1).fill(0);
  for (let len = 1; len <= n; len++) {
    let best = 0;
    for (let cut = 1; cut <= len; cut++) {
      const candidate = price[cut - 1] + dp[len - cut];
      if (candidate > best) best = candidate;
    }
    dp[len] = best;
  }
  return dp[n];
}`,

  'count-partitions-with-given-difference': `function countPartitions(nums, d) {
  const MOD = 1000000007;
  let total = 0;
  for (const x of nums) total += x;
  if (total < d || (total + d) % 2 !== 0) return 0;

  const target = (total + d) / 2;
  const dp = new Array(target + 1).fill(0);
  dp[0] = 1;

  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      dp[s] = (dp[s] + dp[s - x]) % MOD;
    }
  }
  return dp[target];
}`,

  'minimum-insertions-to-make-palindrome': `function minInsertions(s) {
  const n = s.length;
  if (n <= 1) return 0;
  const rev = s.split('').reverse().join('');
  let prev = new Int32Array(n + 1);
  let cur = new Int32Array(n + 1);

  for (let i = 1; i <= n; i++) {
    const ch = s[i - 1];
    for (let j = 1; j <= n; j++) {
      if (ch === rev[j - 1]) {
        cur[j] = prev[j - 1] + 1;
      } else {
        cur[j] = prev[j] > cur[j - 1] ? prev[j] : cur[j - 1];
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
    cur.fill(0);
  }
  return n - prev[n];
}`,

  'minimum-insertions-deletions-a-to-b': `function minOperations(s1, s2) {
  const m = s1.length;
  const n = s2.length;
  let prev = new Int32Array(n + 1);
  let cur = new Int32Array(n + 1);

  for (let i = 1; i <= m; i++) {
    const ch = s1[i - 1];
    for (let j = 1; j <= n; j++) {
      if (ch === s2[j - 1]) {
        cur[j] = prev[j - 1] + 1;
      } else {
        cur[j] = prev[j] > cur[j - 1] ? prev[j] : cur[j - 1];
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
    cur.fill(0);
  }
  return m + n - 2 * prev[n];
}`,

  'print-longest-increasing-subsequence': `function longestIncreasingSubsequence(nums) {
  const n = nums.length;
  if (n === 0) return [];
  const dp = new Int32Array(n).fill(1);
  const prev = new Int32Array(n).fill(-1);

  let bestLen = 1;
  let bestIdx = 0;
  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
        prev[i] = j;
      }
    }
    if (dp[i] > bestLen) {
      bestLen = dp[i];
      bestIdx = i;
    }
  }

  const seq = [];
  for (let cur = bestIdx; cur !== -1; cur = prev[cur]) {
    seq.push(nums[cur]);
  }
  seq.reverse();
  return seq;
}`,

  'largest-divisible-subset-len': `function largestDivisibleSubsetLen(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const dp = new Int32Array(n).fill(1);
  let best = 1;

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (sorted[i] % sorted[j] === 0 && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
      }
    }
    if (dp[i] > best) best = dp[i];
  }
  return best;
}`,

  'longest-bitonic-subsequence': `function longestBitonicSequence(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  const inc = new Int32Array(n).fill(1);
  const dec = new Int32Array(n).fill(1);

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && inc[j] + 1 > inc[i]) {
        inc[i] = inc[j] + 1;
      }
    }
  }

  for (let i = n - 2; i >= 0; i--) {
    for (let j = n - 1; j > i; j--) {
      if (nums[j] < nums[i] && dec[j] + 1 > dec[i]) {
        dec[i] = dec[j] + 1;
      }
    }
  }

  let best = 1;
  for (let i = 0; i < n; i++) {
    const candidate = inc[i] + dec[i] - 1;
    if (candidate > best) best = candidate;
  }
  return best;
}`,

  'partition-array-for-maximum-sum': `function maxSumAfterPartitioning(arr, k) {
  const n = arr.length;
  const dp = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    let maxVal = 0;
    let best = 0;
    const limit = Math.min(k, i);
    for (let len = 1; len <= limit; len++) {
      const v = arr[i - len];
      if (v > maxVal) maxVal = v;
      const candidate = dp[i - len] + maxVal * len;
      if (candidate > best) best = candidate;
    }
    dp[i] = best;
  }
  return dp[n];
}`,

  'count-square-submatrices-with-all-ones': `function countSquares(matrix) {
  const m = matrix.length;
  if (m === 0) return 0;
  const n = matrix[0].length;
  const dp = Array.from({ length: m }, () => new Int32Array(n));
  let total = 0;

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (matrix[i][j] === 1) {
        if (i === 0 || j === 0) {
          dp[i][j] = 1;
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
        total += dp[i][j];
      }
    }
  }
  return total;
}`,

  'minimum-absolute-sum-diff-partition': `function minimumDifference(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  let total = 0;
  for (const x of nums) total += x;
  const half = Math.floor(total / 2);
  const dp = new Uint8Array(half + 1);
  dp[0] = 1;

  for (const x of nums) {
    for (let s = half; s >= x; s--) {
      if (dp[s - x]) dp[s] = 1;
    }
  }

  for (let s = half; s >= 0; s--) {
    if (dp[s]) return total - 2 * s;
  }
  return total;
}`,
};
