export const solutions = {
  'binomial-coefficient-ncr': `function binomialCoeff(n, r) {
  const MOD = 1000000007;
  if (r < 0 || r > n) return 0;
  r = Math.min(r, n - r);
  if (r === 0) return 1;
  const dp = new Int32Array(r + 1);
  dp[0] = 1;
  for (let i = 1; i <= n; i++) {
    const limit = Math.min(i, r);
    for (let j = limit; j >= 1; j--) {
      let sum = dp[j] + dp[j - 1];
      if (sum >= MOD) sum -= MOD;
      dp[j] = sum;
    }
  }
  return dp[r];
}`,

  'permutation-coefficient-npr': `function permutationCoeff(n, r) {
  const MOD = 1000000007n;
  if (r < 0 || r > n) return 0;
  let res = 1n;
  const bn = BigInt(n);
  for (let i = 0; i < r; i++) {
    res = (res * (bn - BigInt(i))) % MOD;
  }
  return Number(res);
}`,

  'nth-catalan-number': `function catalanNumber(n) {
  const MOD = 1000000007n;
  if (n <= 1) return 1;
  const dp = new Array(n + 1).fill(0n);
  dp[0] = 1n;
  dp[1] = 1n;
  for (let i = 2; i <= n; i++) {
    let sum = 0n;
    for (let j = 0; j < i; j++) {
      sum = (sum + dp[j] * dp[i - 1 - j]) % MOD;
    }
    dp[i] = sum;
  }
  return Number(dp[n]);
}`,

  'friends-pairing-problem': `function countFriendsPairings(n) {
  const MOD = 1000000007n;
  if (n <= 1) return 1;
  let prev2 = 1n;
  let prev1 = 1n;
  for (let i = 2; i <= n; i++) {
    const cur = (prev1 + BigInt(i - 1) * prev2) % MOD;
    prev2 = prev1;
    prev1 = cur;
  }
  return Number(prev1);
}`,

  'gold-mine-problem': `function maxGoldMine(mine) {
  const m = mine.length;
  if (m === 0) return 0;
  const n = mine[0].length;
  if (n === 0) return 0;
  let prev = new Array(m);
  for (let r = 0; r < m; r++) prev[r] = mine[r][n - 1];
  for (let c = n - 2; c >= 0; c--) {
    const cur = new Array(m);
    for (let r = 0; r < m; r++) {
      let best = prev[r];
      if (r > 0 && prev[r - 1] > best) best = prev[r - 1];
      if (r + 1 < m && prev[r + 1] > best) best = prev[r + 1];
      cur[r] = mine[r][c] + best;
    }
    prev = cur;
  }
  let ans = prev[0];
  for (let r = 1; r < m; r++) {
    if (prev[r] > ans) ans = prev[r];
  }
  return ans;
}`,

  'assembly-line-scheduling': `function minAssemblyTime(station, transfer, entry, exit) {
  const n = station[0].length;
  if (n === 0) return Math.min(entry[0] + exit[0], entry[1] + exit[1]);
  let t0 = entry[0] + station[0][0];
  let t1 = entry[1] + station[1][0];
  for (let j = 1; j < n; j++) {
    const next0 = Math.min(t0, t1 + transfer[1][j]) + station[0][j];
    const next1 = Math.min(t1, t0 + transfer[0][j]) + station[1][j];
    t0 = next0;
    t1 = next1;
  }
  return Math.min(t0 + exit[0], t1 + exit[1]);
}`,

  'lcs-of-three-strings': `function lcsOfThree(a, b, c) {
  const n1 = a.length;
  const n2 = b.length;
  const n3 = c.length;
  if (n1 === 0 || n2 === 0 || n3 === 0) return 0;
  const stride = n3 + 1;
  const size = (n2 + 1) * stride;
  let prev = new Int32Array(size);
  let cur = new Int32Array(size);
  for (let i = 1; i <= n1; i++) {
    const chA = a.charCodeAt(i - 1);
    cur.fill(0);
    for (let j = 1; j <= n2; j++) {
      const chB = b.charCodeAt(j - 1);
      const row = j * stride;
      const prevRow = (j - 1) * stride;
      for (let k = 1; k <= n3; k++) {
        if (chA === chB && chA === c.charCodeAt(k - 1)) {
          cur[row + k] = prev[prevRow + k - 1] + 1;
        } else {
          let best = prev[row + k];
          if (cur[prevRow + k] > best) best = cur[prevRow + k];
          if (cur[row + k - 1] > best) best = cur[row + k - 1];
          cur[row + k] = best;
        }
      }
    }
    const tmp = prev;
    prev = cur;
    cur = tmp;
  }
  return prev[n2 * stride + n3];
}`,

  'max-sum-increasing-subsequence': `function maxSumIS(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  const dp = new Array(n);
  let best = -Infinity;
  for (let i = 0; i < n; i++) {
    dp[i] = nums[i];
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && dp[j] + nums[i] > dp[i]) {
        dp[i] = dp[j] + nums[i];
      }
    }
    if (dp[i] > best) best = dp[i];
  }
  return best;
}`,

  'count-subsequences-product-less-k': `function countSubseqProductLessK(nums, k) {
  if (k <= 1 || nums.length === 0) return 0;
  let dp = new Map();
  for (const x of nums) {
    if (x >= k) continue;
    const updates = [[x, 1]];
    for (const [prod, cnt] of dp) {
      const next = prod * x;
      if (next < k) updates.push([next, cnt]);
    }
    for (const [prod, cnt] of updates) {
      dp.set(prod, (dp.get(prod) || 0) + cnt);
    }
  }
  let total = 0;
  for (const cnt of dp.values()) total += cnt;
  return total;
}`,

  'longest-subsequence-adjacent-diff-one': `function longestDiffOneSubseq(nums) {
  if (nums.length === 0) return 0;
  const dp = new Map();
  let best = 1;
  for (const x of nums) {
    const prev = dp.get(x - 1) || 0;
    const next = dp.get(x + 1) || 0;
    const len = 1 + (prev > next ? prev : next);
    if (len > (dp.get(x) || 0)) dp.set(x, len);
    if (len > best) best = len;
  }
  return best;
}`,

  'max-sum-no-three-consecutive': `function maxSumNoThreeConsec(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];
  if (n === 2) return nums[0] + nums[1];
  let dp3 = 0;
  let dp2 = nums[0];
  let dp1 = nums[0] + nums[1];
  for (let i = 2; i < n; i++) {
    const skipCur = dp1;
    const skipPrev = dp2 + nums[i];
    const takePair = dp3 + nums[i - 1] + nums[i];
    const cur = Math.max(skipCur, skipPrev, takePair);
    dp3 = dp2;
    dp2 = dp1;
    dp1 = cur;
  }
  return dp1;
}`,

  'max-length-chain-of-pairs': `function findLongestChain(pairs) {
  if (pairs.length === 0) return 0;
  const sorted = pairs.slice().sort((a, b) => a[1] - b[1]);
  let count = 1;
  let end = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] > end) {
      count++;
      end = sorted[i][1];
    }
  }
  return count;
}`,

  'max-sum-pairs-specific-diff': `function maxSumPairDiffLessK(nums, k) {
  const n = nums.length;
  if (n < 2 || k <= 0) return 0;
  const sorted = nums.slice().sort((a, b) => a - b);
  let dp2 = 0;
  let dp1 = 0;
  for (let i = 1; i < n; i++) {
    let cur = dp1;
    if (sorted[i] - sorted[i - 1] < k) {
      const pairSum = dp2 + sorted[i] + sorted[i - 1];
      if (pairSum > cur) cur = pairSum;
    }
    dp2 = dp1;
    dp1 = cur;
  }
  return dp1;
}`,

  'max-diff-zeros-ones-binary': `function maxDiffZerosOnes(s) {
  let best = -Infinity;
  let cur = 0;
  for (let i = 0; i < s.length; i++) {
    const val = s[i] === '0' ? 1 : -1;
    cur = Math.max(val, cur + val);
    if (cur > best) best = cur;
  }
  return best;
}`,

  'min-cost-fill-given-weight': `function minCostFillBag(costs, weight) {
  if (weight === 0) return 0;
  const INF = 1e15;
  const dp = new Array(weight + 1).fill(INF);
  dp[0] = 0;
  for (let i = 0; i < costs.length; i++) {
    const c = costs[i];
    if (c === -1) continue;
    const w = i + 1;
    for (let cap = w; cap <= weight; cap++) {
      if (dp[cap - w] + c < dp[cap]) {
        dp[cap] = dp[cap - w] + c;
      }
    }
  }
  return dp[weight] >= INF ? -1 : dp[weight];
}`,

  'min-removals-max-minus-min-k': `function minRemovalsRangeK(nums, k) {
  const n = nums.length;
  if (n <= 1) return 0;
  const sorted = nums.slice().sort((a, b) => a - b);
  let left = 0;
  let maxKeep = 1;
  for (let right = 0; right < n; right++) {
    while (sorted[right] - sorted[left] > k) left++;
    const win = right - left + 1;
    if (win > maxKeep) maxKeep = win;
  }
  return n - maxKeep;
}`,
};
