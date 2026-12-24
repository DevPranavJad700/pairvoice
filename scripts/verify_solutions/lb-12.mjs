export const solutions = {
  'count-ways-reach-score': `function countScoreWays(n) {
  if (n < 0) return 0;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  for (const move of [3, 5, 10]) {
    for (let s = move; s <= n; s++) {
      dp[s] += dp[s - move];
    }
  }
  return dp[n];
}`,

  'count-balanced-binary-trees-height-h': `function countBalancedTrees(h) {
  if (h <= 1) return 1;
  const MOD = 1000000007n;
  let prev2 = 1n;
  let prev1 = 1n;
  for (let i = 2; i <= h; i++) {
    const cur = (prev1 * ((prev1 + 2n * prev2) % MOD)) % MOD;
    prev2 = prev1;
    prev1 = cur;
  }
  return Number(prev1);
}`,

  'smallest-sum-contiguous-subarray': `function smallestSubarraySum(nums) {
  let cur = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    cur = x < cur + x ? x : cur + x;
    if (cur < best) best = cur;
  }
  return best;
}`,

  'unbounded-knapsack': `function unboundedKnapsack(weights, values, capacity) {
  if (capacity <= 0 || weights.length === 0) return 0;
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    const v = values[i];
    for (let cap = w; cap <= capacity; cap++) {
      const cand = dp[cap - w] + v;
      if (cand > dp[cap]) dp[cap] = cand;
    }
  }
  return dp[capacity];
}`,

  'largest-independent-set-tree': `function largestIndepSetTree(root) {
  if (!root) return 0;
  const order = [];
  const stack = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    order.push(node);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  const excl = new Map();
  const incl = new Map();
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i];
    const lEx = node.left ? excl.get(node.left) : 0;
    const lIn = node.left ? incl.get(node.left) : 0;
    const rEx = node.right ? excl.get(node.right) : 0;
    const rIn = node.right ? incl.get(node.right) : 0;
    incl.set(node, 1 + lEx + rEx);
    excl.set(node, Math.max(lEx, lIn) + Math.max(rEx, rIn));
  }
  return Math.max(excl.get(root), incl.get(root));
}`,

  'coin-game-winner-three-choices': `function canFirstWinCoinGame(n, x, y) {
  if (n <= 0) return false;
  const dp = new Uint8Array(n + 1);
  dp[0] = 0;
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    if (!dp[i - 1] || (i >= x && !dp[i - x]) || (i >= y && !dp[i - y])) {
      dp[i] = 1;
    }
  }
  return dp[n] === 1;
}`,

  'count-derangements': `function countDerangements(n) {
  if (n === 0) return 1;
  if (n === 1) return 0;
  const MOD = 1000000007n;
  let prev2 = 1n;
  let prev1 = 0n;
  for (let i = 2; i <= n; i++) {
    const cur = (BigInt(i - 1) * ((prev1 + prev2) % MOD)) % MOD;
    prev2 = prev1;
    prev1 = cur;
  }
  return Number(prev1);
}`,

  'optimal-strategy-for-a-game': `function maxFirstPlayerScore(coins) {
  const n = coins.length;
  if (n === 0) return 0;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    dp[i][i] = coins[i];
  }
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      const takeLeft =
        coins[l] + Math.min(l + 2 <= r ? dp[l + 2][r] : 0, l + 1 <= r - 1 ? dp[l + 1][r - 1] : 0);
      const takeRight =
        coins[r] + Math.min(l + 1 <= r - 1 ? dp[l + 1][r - 1] : 0, l <= r - 2 ? dp[l][r - 2] : 0);
      dp[l][r] = Math.max(takeLeft, takeRight);
    }
  }
  return dp[0][n - 1];
}`,

  'optimal-binary-search-tree': `function optimalBSTCost(keys, freq) {
  const n = keys.length;
  if (n === 0) return 0;
  const pref = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    pref[i + 1] = pref[i] + freq[i];
  }
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    dp[i][i] = freq[i];
  }
  for (let len = 2; len <= n; len++) {
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1;
      const totalFreq = pref[r + 1] - pref[l];
      let best = Infinity;
      for (let root = l; root <= r; root++) {
        const leftCost = root > l ? dp[l][root - 1] : 0;
        const rightCost = root < r ? dp[root + 1][r] : 0;
        const cand = leftCost + rightCost + totalFreq;
        if (cand < best) best = cand;
      }
      dp[l][r] = best;
    }
  }
  return dp[0][n - 1];
}`,

  'mobile-numeric-keypad': `function countKeypadSequences(n) {
  if (n <= 0) return 0;
  if (n === 1) return 10;
  const MOD = 1000000007n;
  const moves = [
    [0, 8],
    [1, 2, 4],
    [2, 1, 3, 5],
    [3, 2, 6],
    [4, 1, 5, 7],
    [5, 2, 4, 6, 8],
    [6, 3, 5, 9],
    [7, 4, 8],
    [8, 0, 5, 7, 9],
    [9, 6, 8],
  ];
  let prev = new Array(10).fill(1n);
  for (let step = 2; step <= n; step++) {
    const next = new Array(10).fill(0n);
    for (let d = 0; d <= 9; d++) {
      let sum = 0n;
      for (const nxt of moves[d]) {
        sum += prev[nxt];
      }
      next[d] = sum % MOD;
    }
    prev = next;
  }
  let total = 0n;
  for (const cnt of prev) total = (total + cnt) % MOD;
  return Number(total);
}`,

  'boolean-parenthesization': `function countWaysTrue(expr) {
  const MOD = 1003;
  const m = (expr.length + 1) >> 1;
  const dpT = Array.from({ length: m }, () => new Array(m).fill(0));
  const dpF = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let i = 0; i < m; i++) {
    const isTrue = expr[2 * i] === 'T';
    dpT[i][i] = isTrue ? 1 : 0;
    dpF[i][i] = isTrue ? 0 : 1;
  }
  for (let len = 2; len <= m; len++) {
    for (let l = 0; l + len - 1 < m; l++) {
      const r = l + len - 1;
      let waysT = 0;
      let waysF = 0;
      for (let k = l; k < r; k++) {
        const op = expr[2 * k + 1];
        const lt = dpT[l][k];
        const lf = dpF[l][k];
        const rt = dpT[k + 1][r];
        const rf = dpF[k + 1][r];
        if (op === '&') {
          waysT += lt * rt;
          waysF += lt * rf + lf * rt + lf * rf;
        } else if (op === '|') {
          waysT += lt * rt + lt * rf + lf * rt;
          waysF += lf * rf;
        } else {
          waysT += lt * rf + lf * rt;
          waysF += lt * rt + lf * rf;
        }
      }
      dpT[l][r] = waysT % MOD;
      dpF[l][r] = waysF % MOD;
    }
  }
  return dpT[0][m - 1];
}`,

  'largest-zero-sum-submatrix': `function largestZeroSumSubmatrix(mat) {
  const rows = mat.length;
  if (rows === 0) return 0;
  const cols = mat[0].length;
  if (cols === 0) return 0;
  const rowMajor = rows <= cols;
  const outer = rowMajor ? rows : cols;
  const inner = rowMajor ? cols : rows;
  let maxArea = 0;
  const acc = new Array(inner);
  for (let a = 0; a < outer; a++) {
    acc.fill(0);
    for (let b = a; b < outer; b++) {
      const thickness = b - a + 1;
      const firstIdx = new Map();
      firstIdx.set(0, -1);
      let prefix = 0;
      for (let k = 0; k < inner; k++) {
        acc[k] += rowMajor ? mat[b][k] : mat[k][b];
        prefix += acc[k];
        if (firstIdx.has(prefix)) {
          const area = thickness * (k - firstIdx.get(prefix));
          if (area > maxArea) maxArea = area;
        } else {
          firstIdx.set(prefix, k);
        }
      }
    }
  }
  return maxArea;
}`,

  'largest-equal-0s-1s-submatrix': `function largestEqualZeroOneSubmatrix(mat) {
  const rows = mat.length;
  if (rows === 0) return 0;
  const cols = mat[0].length;
  if (cols === 0) return 0;
  const rowMajor = rows <= cols;
  const outer = rowMajor ? rows : cols;
  const inner = rowMajor ? cols : rows;
  let maxArea = 0;
  const acc = new Array(inner);
  for (let a = 0; a < outer; a++) {
    acc.fill(0);
    for (let b = a; b < outer; b++) {
      const thickness = b - a + 1;
      const firstIdx = new Map();
      firstIdx.set(0, -1);
      let prefix = 0;
      for (let k = 0; k < inner; k++) {
        const val = rowMajor ? mat[b][k] : mat[k][b];
        acc[k] += val === 1 ? 1 : -1;
        prefix += acc[k];
        if (firstIdx.has(prefix)) {
          const area = thickness * (k - firstIdx.get(prefix));
          if (area > maxArea) maxArea = area;
        } else {
          firstIdx.set(prefix, k);
        }
      }
    }
  }
  return maxArea;
}`,

  'maximum-sum-rectangle-2d': `function maxSumRectangle(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  const rowMajor = rows <= cols;
  const outer = rowMajor ? rows : cols;
  const inner = rowMajor ? cols : rows;
  let best = -Infinity;
  const acc = new Array(inner);
  for (let a = 0; a < outer; a++) {
    acc.fill(0);
    for (let b = a; b < outer; b++) {
      let cur = 0;
      for (let k = 0; k < inner; k++) {
        acc[k] += rowMajor ? mat[b][k] : mat[k][b];
        cur = k === 0 ? acc[k] : Math.max(acc[k], cur + acc[k]);
        if (cur > best) best = cur;
      }
    }
  }
  return best;
}`,

  'best-time-stock-k-transactions': `function maxProfitK(k, prices) {
  const n = prices.length;
  if (k <= 0 || n <= 1) return 0;
  if (k >= (n >> 1)) {
    let profit = 0;
    for (let i = 1; i < n; i++) {
      if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return profit;
  }
  const buy = new Array(k + 1).fill(-Infinity);
  const sell = new Array(k + 1).fill(0);
  for (const p of prices) {
    for (let t = k; t >= 1; t--) {
      const nextSell = buy[t] + p;
      if (nextSell > sell[t]) sell[t] = nextSell;
      const nextBuy = sell[t - 1] - p;
      if (nextBuy > buy[t]) buy[t] = nextBuy;
    }
  }
  return sell[k];
}`,
};
