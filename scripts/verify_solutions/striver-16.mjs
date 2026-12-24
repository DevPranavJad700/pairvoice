export const solutions = {
  'frog-jump-dp': `function frogJump(heights) {
  const n = heights.length;
  if (n <= 1) return 0;
  let prev2 = 0;
  let prev1 = Math.abs(heights[1] - heights[0]);
  for (let i = 2; i < n; i++) {
    const oneStep = prev1 + Math.abs(heights[i] - heights[i - 1]);
    const twoSteps = prev2 + Math.abs(heights[i] - heights[i - 2]);
    const cur = Math.min(oneStep, twoSteps);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,

  'ninjas-training-dp': `function ninjaTraining(points) {
  const n = points.length;
  if (n === 0) return 0;
  let prev = [points[0][0], points[0][1], points[0][2]];
  for (let day = 1; day < n; day++) {
    prev = [
      points[day][0] + Math.max(prev[1], prev[2]),
      points[day][1] + Math.max(prev[0], prev[2]),
      points[day][2] + Math.max(prev[0], prev[1]),
    ];
  }
  return Math.max(prev[0], prev[1], prev[2]);
}`,

  'unique-paths-ii': `function uniquePathsWithObstacles(grid) {
  const m = grid.length;
  const n = grid[0].length;
  if (grid[0][0] === 1 || grid[m - 1][n - 1] === 1) return 0;
  const dp = new Array(n).fill(0);
  dp[0] = 1;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1) {
        dp[c] = 0;
      } else if (c > 0) {
        dp[c] += dp[c - 1];
      }
    }
  }
  return dp[n - 1];
}`,

  'minimum-path-sum': `function minPathSum(grid) {
  const m = grid.length;
  const n = grid[0].length;
  const dp = new Array(n).fill(0);
  dp[0] = grid[0][0];
  for (let c = 1; c < n; c++) dp[c] = dp[c - 1] + grid[0][c];
  for (let r = 1; r < m; r++) {
    dp[0] += grid[r][0];
    for (let c = 1; c < n; c++) {
      dp[c] = Math.min(dp[c], dp[c - 1]) + grid[r][c];
    }
  }
  return dp[n - 1];
}`,

  'triangle-min-path-sum': `function minimumTotal(triangle) {
  const n = triangle.length;
  const dp = triangle[n - 1].slice();
  for (let r = n - 2; r >= 0; r--) {
    for (let c = 0; c <= r; c++) {
      dp[c] = triangle[r][c] + Math.min(dp[c], dp[c + 1]);
    }
  }
  return dp[0];
}`,

  'minimum-falling-path-sum': `function minFallingPathSum(matrix) {
  const n = matrix.length;
  let prev = matrix[0].slice();
  for (let r = 1; r < n; r++) {
    const cur = new Array(n);
    for (let c = 0; c < n; c++) {
      let best = prev[c];
      if (c > 0 && prev[c - 1] < best) best = prev[c - 1];
      if (c + 1 < n && prev[c + 1] < best) best = prev[c + 1];
      cur[c] = matrix[r][c] + best;
    }
    prev = cur;
  }
  return Math.min(...prev);
}`,

  'subset-sum-equals-target': `function isSubsetSum(nums, target) {
  const dp = new Uint8Array(target + 1);
  dp[0] = 1;
  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      if (dp[s - num]) dp[s] = 1;
    }
  }
  return dp[target] === 1;
}`,

  'count-subsets-with-sum-k': `function countSubsetsWithSum(nums, target) {
  const MOD = 1000000007;
  const dp = new Array(target + 1).fill(0);
  dp[0] = 1;
  for (const num of nums) {
    for (let s = target; s >= num; s--) {
      dp[s] = (dp[s] + dp[s - num]) % MOD;
    }
  }
  return dp[target];
}`,

  'zero-one-knapsack': `function knapsack01(weights, values, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    const v = values[i];
    for (let c = capacity; c >= w; c--) {
      const take = dp[c - w] + v;
      if (take > dp[c]) dp[c] = take;
    }
  }
  return dp[capacity];
}`,

  'longest-common-substring': `function longestCommonSubstring(s1, s2) {
  const m = s1.length;
  const n = s2.length;
  const dp = new Array(n + 1).fill(0);
  let best = 0;
  for (let i = 1; i <= m; i++) {
    for (let j = n; j >= 1; j--) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[j] = dp[j - 1] + 1;
        if (dp[j] > best) best = dp[j];
      } else {
        dp[j] = 0;
      }
    }
  }
  return best;
}`,

  'longest-palindromic-subsequence': `function longestPalindromeSubseq(s) {
  const n = s.length;
  if (n === 0) return 0;
  const dp = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    dp[i] = 1;
    let prevDiag = 0;
    for (let j = i + 1; j < n; j++) {
      const temp = dp[j];
      if (s[i] === s[j]) {
        dp[j] = prevDiag + 2;
      } else {
        dp[j] = Math.max(dp[j], dp[j - 1]);
      }
      prevDiag = temp;
    }
  }
  return dp[n - 1];
}`,

  'shortest-common-supersequence-length': `function shortestCommonSupersequenceLength(s1, s2) {
  const m = s1.length;
  const n = s2.length;
  const dp = new Array(n + 1).fill(0);
  for (let i = 1; i <= m; i++) {
    let prevDiag = 0;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (s1[i - 1] === s2[j - 1]) {
        dp[j] = prevDiag + 1;
      } else if (dp[j - 1] > dp[j]) {
        dp[j] = dp[j - 1];
      }
      prevDiag = temp;
    }
  }
  return m + n - dp[n];
}`,

  'wildcard-matching': `function isWildcardMatch(s, p) {
  const m = s.length;
  const n = p.length;
  let prev = new Uint8Array(n + 1);
  prev[0] = 1;
  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === '*') prev[j] = prev[j - 1];
  }
  for (let i = 1; i <= m; i++) {
    const cur = new Uint8Array(n + 1);
    for (let j = 1; j <= n; j++) {
      const pc = p[j - 1];
      if (pc === '*') {
        cur[j] = prev[j] || cur[j - 1] ? 1 : 0;
      } else if (pc === '?' || pc === s[i - 1]) {
        cur[j] = prev[j - 1];
      }
    }
    prev = cur;
  }
  return prev[n] === 1;
}`,

  'best-time-stock-ii': `function maxProfitII(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
  }
  return profit;
}`,

  'best-time-stock-iii': `function maxProfitIII(prices) {
  let buy1 = -Infinity;
  let sell1 = 0;
  let buy2 = -Infinity;
  let sell2 = 0;
  for (const price of prices) {
    if (-price > buy1) buy1 = -price;
    if (buy1 + price > sell1) sell1 = buy1 + price;
    if (sell1 - price > buy2) buy2 = sell1 - price;
    if (buy2 + price > sell2) sell2 = buy2 + price;
  }
  return sell2;
}`,

  'best-time-stock-with-fee': `function maxProfitWithFee(prices, fee) {
  if (prices.length === 0) return 0;
  let hold = -prices[0];
  let cash = 0;
  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    const nextCash = Math.max(cash, hold + price - fee);
    const nextHold = Math.max(hold, cash - price);
    cash = nextCash;
    hold = nextHold;
  }
  return cash;
}`,

  'number-of-longest-increasing-subsequence': `function findNumberOfLIS(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  const len = new Array(n).fill(1);
  const cnt = new Array(n).fill(1);
  let maxLen = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {
        if (len[j] + 1 > len[i]) {
          len[i] = len[j] + 1;
          cnt[i] = cnt[j];
        } else if (len[j] + 1 === len[i]) {
          cnt[i] += cnt[j];
        }
      }
    }
    if (len[i] > maxLen) maxLen = len[i];
  }
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (len[i] === maxLen) total += cnt[i];
  }
  return total;
}`,

  'longest-string-chain': `function longestStrChain(words) {
  words.sort((a, b) => a.length - b.length);
  const dp = new Map();
  let best = 0;
  for (const word of words) {
    let cur = 1;
    for (let i = 0; i < word.length; i++) {
      const pred = word.slice(0, i) + word.slice(i + 1);
      const prevLen = dp.get(pred);
      if (prevLen !== undefined && prevLen + 1 > cur) cur = prevLen + 1;
    }
    dp.set(word, cur);
    if (cur > best) best = cur;
  }
  return best;
}`,

  'matrix-chain-multiplication': `function matrixChainMultiplication(dims) {
  const n = dims.length - 1;
  if (n <= 1) return 0;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let chainLen = 2; chainLen <= n; chainLen++) {
    for (let i = 0; i <= n - chainLen; i++) {
      const j = i + chainLen - 1;
      let best = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < best) best = cost;
      }
      dp[i][j] = best;
    }
  }
  return dp[0][n - 1];
}`,

  'minimum-cost-to-cut-a-stick': `function minCostCutStick(n, cuts) {
  if (cuts.length === 0) return 0;
  const pts = [0, ...cuts.slice().sort((a, b) => a - b), n];
  const m = pts.length;
  const dp = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let span = 2; span < m; span++) {
    for (let i = 0; i + span < m; i++) {
      const j = i + span;
      let best = Infinity;
      const segLen = pts[j] - pts[i];
      for (let k = i + 1; k < j; k++) {
        const cost = dp[i][k] + dp[k][j] + segLen;
        if (cost < best) best = cost;
      }
      dp[i][j] = best;
    }
  }
  return dp[0][m - 1];
}`,

  'palindrome-partitioning-ii': `function minCutPalindrome(s) {
  const n = s.length;
  if (n <= 1) return 0;
  const isPal = Array.from({ length: n }, () => new Uint8Array(n));
  const cuts = new Array(n).fill(0);
  for (let end = 0; end < n; end++) {
    let best = end;
    for (let start = 0; start <= end; start++) {
      if (s[start] === s[end] && (end - start <= 2 || isPal[start + 1][end - 1])) {
        isPal[start][end] = 1;
        best = start === 0 ? 0 : Math.min(best, cuts[start - 1] + 1);
      }
    }
    cuts[end] = best;
  }
  return cuts[n - 1];
}`,

  'maximal-square': `function maximalSquare(matrix) {
  const m = matrix.length;
  const n = matrix[0].length;
  const dp = new Array(n + 1).fill(0);
  let maxSide = 0;
  for (let r = 1; r <= m; r++) {
    let prevDiag = 0;
    for (let c = 1; c <= n; c++) {
      const temp = dp[c];
      if (matrix[r - 1][c - 1] === '1') {
        dp[c] = Math.min(dp[c], dp[c - 1], prevDiag) + 1;
        if (dp[c] > maxSide) maxSide = dp[c];
      } else {
        dp[c] = 0;
      }
      prevDiag = temp;
    }
  }
  return maxSide * maxSide;
}`,
};
