export const solutions = {
  // 13 — 1-D Dynamic Programming
  'climbing-stairs': `
    function climbStairs(n) {
      if (n <= 2) return n;
      let a = 1;
      let b = 2;
      for (let i = 3; i <= n; i++) {
        const next = a + b;
        a = b;
        b = next;
      }
      return b;
    }
  `,
  'min-cost-climbing-stairs': `
    function minCostClimbingStairs(cost) {
      let prev2 = 0;
      let prev1 = 0;
      for (let i = 2; i <= cost.length; i++) {
        const next = Math.min(prev1 + cost[i - 1], prev2 + cost[i - 2]);
        prev2 = prev1;
        prev1 = next;
      }
      return prev1;
    }
  `,
  'house-robber': `
    function rob(nums) {
      let prev2 = 0;
      let prev1 = 0;
      for (const n of nums) {
        const next = Math.max(prev1, prev2 + n);
        prev2 = prev1;
        prev1 = next;
      }
      return prev1;
    }
  `,
  'house-robber-ii': `
    function rob(nums) {
      if (nums.length === 1) return nums[0];
      const robRange = (lo, hi) => {
        let prev2 = 0;
        let prev1 = 0;
        for (let i = lo; i <= hi; i++) {
          const next = Math.max(prev1, prev2 + nums[i]);
          prev2 = prev1;
          prev1 = next;
        }
        return prev1;
      };
      return Math.max(robRange(0, nums.length - 2), robRange(1, nums.length - 1));
    }
  `,
  'longest-palindromic-substring': `
    function longestPalindrome(s) {
      let bestStart = 0;
      let bestLen = 1;
      const expand = (l, r) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          if (r - l + 1 > bestLen) {
            bestStart = l;
            bestLen = r - l + 1;
          }
          l--;
          r++;
        }
      };
      for (let i = 0; i < s.length; i++) {
        expand(i, i);
        expand(i, i + 1);
      }
      return s.slice(bestStart, bestStart + bestLen);
    }
  `,
  'palindromic-substrings': `
    function countSubstrings(s) {
      let count = 0;
      const expand = (l, r) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          count++;
          l--;
          r++;
        }
      };
      for (let i = 0; i < s.length; i++) {
        expand(i, i);
        expand(i, i + 1);
      }
      return count;
    }
  `,
  'decode-ways': `
    function numDecodings(s) {
      if (s[0] === '0') return 0;
      let prev2 = 1;
      let prev1 = 1;
      for (let i = 2; i <= s.length; i++) {
        let cur = 0;
        if (s[i - 1] !== '0') cur += prev1;
        const two = Number(s.slice(i - 2, i));
        if (two >= 10 && two <= 26) cur += prev2;
        prev2 = prev1;
        prev1 = cur;
      }
      return prev1;
    }
  `,
  'coin-change': `
    function coinChange(coins, amount) {
      const dp = new Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
          if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        }
      }
      return dp[amount] === Infinity ? -1 : dp[amount];
    }
  `,
  'maximum-product-subarray': `
    function maxProduct(nums) {
      let curMax = nums[0];
      let curMin = nums[0];
      let best = nums[0];
      for (let i = 1; i < nums.length; i++) {
        const x = nums[i];
        const a = x * curMax;
        const b = x * curMin;
        curMax = Math.max(x, a, b);
        curMin = Math.min(x, a, b);
        best = Math.max(best, curMax);
      }
      return best;
    }
  `,
  'word-break': `
    function wordBreak(s, wordDict) {
      const n = s.length;
      const dp = new Array(n + 1).fill(false);
      dp[0] = true;
      for (let i = 1; i <= n; i++) {
        for (const w of wordDict) {
          const len = w.length;
          if (i >= len && dp[i - len] && s.slice(i - len, i) === w) {
            dp[i] = true;
            break;
          }
        }
      }
      return dp[n];
    }
  `,
  'longest-increasing-subsequence': `
    function lengthOfLIS(nums) {
      const tails = [];
      for (const x of nums) {
        let lo = 0;
        let hi = tails.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (tails[mid] < x) lo = mid + 1;
          else hi = mid;
        }
        tails[lo] = x;
      }
      return tails.length;
    }
  `,
  'partition-equal-subset-sum': `
    function canPartition(nums) {
      const total = nums.reduce((a, b) => a + b, 0);
      if (total % 2 !== 0) return false;
      const target = total / 2;
      const dp = new Array(target + 1).fill(false);
      dp[0] = true;
      for (const num of nums) {
        for (let s = target; s >= num; s--) {
          if (dp[s - num]) dp[s] = true;
        }
      }
      return dp[target];
    }
  `,

  // 14 — 2-D Dynamic Programming
  'unique-paths': `
    function uniquePaths(m, n) {
      const row = new Array(n).fill(1);
      for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
          row[c] += row[c - 1];
        }
      }
      return row[n - 1];
    }
  `,
  'longest-common-subsequence': `
    function longestCommonSubsequence(text1, text2) {
      const m = text1.length;
      const n = text2.length;
      let prev = new Array(n + 1).fill(0);
      for (let i = 1; i <= m; i++) {
        const cur = new Array(n + 1).fill(0);
        for (let j = 1; j <= n; j++) {
          if (text1[i - 1] === text2[j - 1]) cur[j] = 1 + prev[j - 1];
          else cur[j] = Math.max(prev[j], cur[j - 1]);
        }
        prev = cur;
      }
      return prev[n];
    }
  `,
  'best-time-to-buy-and-sell-stock-with-cooldown': `
    function maxProfit(prices) {
      let hold = -prices[0];
      let sold = 0;
      let rest = 0;
      for (let i = 1; i < prices.length; i++) {
        const p = prices[i];
        const nextHold = Math.max(hold, rest - p);
        const nextSold = hold + p;
        const nextRest = Math.max(rest, sold);
        hold = nextHold;
        sold = nextSold;
        rest = nextRest;
      }
      return Math.max(sold, rest);
    }
  `,
  'coin-change-ii': `
    function change(amount, coins) {
      const dp = new Array(amount + 1).fill(0);
      dp[0] = 1;
      for (const c of coins) {
        for (let a = c; a <= amount; a++) {
          dp[a] += dp[a - c];
        }
      }
      return dp[amount];
    }
  `,
  'target-sum': `
    function findTargetSumWays(nums, target) {
      const total = nums.reduce((a, b) => a + b, 0);
      if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;
      const pos = (total + target) / 2;
      const dp = new Array(pos + 1).fill(0);
      dp[0] = 1;
      for (const num of nums) {
        for (let s = pos; s >= num; s--) {
          dp[s] += dp[s - num];
        }
      }
      return dp[pos];
    }
  `,
  'interleaving-string': `
    function isInterleave(s1, s2, s3) {
      const m = s1.length;
      const n = s2.length;
      if (m + n !== s3.length) return false;
      const dp = new Array(n + 1).fill(false);
      dp[0] = true;
      for (let j = 1; j <= n; j++) {
        dp[j] = dp[j - 1] && s2[j - 1] === s3[j - 1];
      }
      for (let i = 1; i <= m; i++) {
        dp[0] = dp[0] && s1[i - 1] === s3[i - 1];
        for (let j = 1; j <= n; j++) {
          dp[j] =
            (dp[j] && s1[i - 1] === s3[i + j - 1]) ||
            (dp[j - 1] && s2[j - 1] === s3[i + j - 1]);
        }
      }
      return dp[n];
    }
  `,
  'longest-increasing-path-in-a-matrix': `
    function longestIncreasingPath(matrix) {
      const m = matrix.length;
      const n = matrix[0].length;
      const memo = Array.from({ length: m }, () => new Array(n).fill(0));
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const dfs = (r, c) => {
        if (memo[r][c] !== 0) return memo[r][c];
        let best = 1;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < m && nc >= 0 && nc < n && matrix[nr][nc] > matrix[r][c]) {
            best = Math.max(best, 1 + dfs(nr, nc));
          }
        }
        memo[r][c] = best;
        return best;
      };
      let ans = 0;
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          ans = Math.max(ans, dfs(r, c));
        }
      }
      return ans;
    }
  `,
  'distinct-subsequences': `
    function numDistinct(s, t) {
      if (t.length > s.length) return 0;
      const dp = new Array(t.length + 1).fill(0);
      dp[0] = 1;
      for (let i = 0; i < s.length; i++) {
        for (let j = t.length; j >= 1; j--) {
          if (s[i] === t[j - 1]) dp[j] += dp[j - 1];
        }
      }
      return dp[t.length];
    }
  `,
  'edit-distance': `
    function minDistance(word1, word2) {
      const m = word1.length;
      const n = word2.length;
      let prev = Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) {
        const cur = new Array(n + 1).fill(0);
        cur[0] = i;
        for (let j = 1; j <= n; j++) {
          if (word1[i - 1] === word2[j - 1]) cur[j] = prev[j - 1];
          else cur[j] = 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
        }
        prev = cur;
      }
      return prev[n];
    }
  `,
  'burst-balloons': `
    function maxCoins(nums) {
      const arr = [1, ...nums, 1];
      const n = arr.length;
      const dp = Array.from({ length: n }, () => new Array(n).fill(0));
      for (let len = 2; len < n; len++) {
        for (let l = 0; l + len < n; l++) {
          const r = l + len;
          let best = 0;
          for (let k = l + 1; k < r; k++) {
            best = Math.max(best, arr[l] * arr[k] * arr[r] + dp[l][k] + dp[k][r]);
          }
          dp[l][r] = best;
        }
      }
      return dp[0][n - 1];
    }
  `,
  'regular-expression-matching': `
    function isMatch(s, p) {
      const m = s.length;
      const n = p.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
      dp[0][0] = true;
      for (let j = 2; j <= n; j++) {
        if (p[j - 1] === '*') dp[0][j] = dp[0][j - 2];
      }
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          if (p[j - 1] === '.' || p[j - 1] === s[i - 1]) {
            dp[i][j] = dp[i - 1][j - 1];
          } else if (p[j - 1] === '*') {
            dp[i][j] = dp[i][j - 2];
            if (p[j - 2] === '.' || p[j - 2] === s[i - 1]) {
              dp[i][j] = dp[i][j] || dp[i - 1][j];
            }
          }
        }
      }
      return dp[m][n];
    }
  `,

  // 15 — Greedy
  'maximum-subarray': `
    function maxSubArray(nums) {
      let cur = nums[0];
      let best = nums[0];
      for (let i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
      }
      return best;
    }
  `,
  'jump-game': `
    function canJump(nums) {
      let farthest = 0;
      for (let i = 0; i < nums.length; i++) {
        if (i > farthest) return false;
        farthest = Math.max(farthest, i + nums[i]);
        if (farthest >= nums.length - 1) return true;
      }
      return true;
    }
  `,
  'jump-game-ii': `
    function jump(nums) {
      let jumps = 0;
      let currentEnd = 0;
      let farthest = 0;
      for (let i = 0; i < nums.length - 1; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i === currentEnd) {
          jumps++;
          currentEnd = farthest;
        }
      }
      return jumps;
    }
  `,
  'gas-station': `
    function canCompleteCircuit(gas, cost) {
      let total = 0;
      let tank = 0;
      let start = 0;
      for (let i = 0; i < gas.length; i++) {
        const diff = gas[i] - cost[i];
        total += diff;
        tank += diff;
        if (tank < 0) {
          start = i + 1;
          tank = 0;
        }
      }
      return total >= 0 ? start : -1;
    }
  `,
  'hand-of-straights': `
    function isNStraightHand(hand, groupSize) {
      if (hand.length % groupSize !== 0) return false;
      const counts = new Map();
      for (const card of hand) counts.set(card, (counts.get(card) || 0) + 1);
      const keys = [...counts.keys()].sort((a, b) => a - b);
      for (const start of keys) {
        const need = counts.get(start);
        if (need === 0) continue;
        for (let offset = 0; offset < groupSize; offset++) {
          const val = start + offset;
          const have = counts.get(val) || 0;
          if (have < need) return false;
          counts.set(val, have - need);
        }
      }
      return true;
    }
  `,
  'merge-triplets-to-form-target-triplet': `
    function mergeTriplets(triplets, target) {
      const [tx, ty, tz] = target;
      let mx = false;
      let my = false;
      let mz = false;
      for (const [a, b, c] of triplets) {
        if (a > tx || b > ty || c > tz) continue;
        if (a === tx) mx = true;
        if (b === ty) my = true;
        if (c === tz) mz = true;
        if (mx && my && mz) return true;
      }
      return mx && my && mz;
    }
  `,
  'partition-labels': `
    function partitionLabels(s) {
      const last = new Map();
      for (let i = 0; i < s.length; i++) last.set(s[i], i);
      const out = [];
      let start = 0;
      let end = 0;
      for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last.get(s[i]));
        if (i === end) {
          out.push(i - start + 1);
          start = i + 1;
        }
      }
      return out;
    }
  `,
  'valid-parenthesis-string': `
    function checkValidString(s) {
      let low = 0;
      let high = 0;
      for (const ch of s) {
        if (ch === '(') {
          low++;
          high++;
        } else if (ch === ')') {
          low--;
          high--;
        } else {
          low--;
          high++;
        }
        if (high < 0) return false;
        if (low < 0) low = 0;
      }
      return low === 0;
    }
  `,
};
