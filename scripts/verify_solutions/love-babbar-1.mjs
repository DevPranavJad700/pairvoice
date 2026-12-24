export const solutions = {
  'chocolate-distribution-problem': `function minChocolateDiff(packets, students) {
  if (students === 0 || students > packets.length) return -1;
  const sorted = [...packets].sort((a, b) => a - b);
  let best = Infinity;
  for (let i = 0; i + students - 1 < sorted.length; i++) {
    best = Math.min(best, sorted[i + students - 1] - sorted[i]);
  }
  return best;
}`,

  'minimize-the-heights-ii': `function getMinDiffHeights(arr, k) {
  const n = arr.length;
  if (n <= 1) return 0;
  const a = [...arr].sort((x, y) => x - y);
  let ans = a[n - 1] - a[0];
  for (let i = 0; i < n - 1; i++) {
    if (a[i + 1] - k < 0) continue;
    const minH = Math.min(a[0] + k, a[i + 1] - k);
    const maxH = Math.max(a[i] + k, a[n - 1] - k);
    ans = Math.min(ans, maxH - minH);
  }
  return ans;
}`,

  'common-elements-in-three-sorted-arrays': `function commonInThreeSorted(a, b, c) {
  const res = [];
  let i = 0;
  let j = 0;
  let k = 0;
  while (i < a.length && j < b.length && k < c.length) {
    if (a[i] === b[j] && b[j] === c[k]) {
      if (res.length === 0 || res[res.length - 1] !== a[i]) {
        res.push(a[i]);
      }
      i++;
      j++;
      k++;
    } else if (a[i] < b[j]) {
      i++;
    } else if (b[j] < c[k]) {
      j++;
    } else {
      k++;
    }
  }
  return res;
}`,

  'smallest-subarray-with-sum-greater-than-x': `function smallestSubarrayGreaterX(nums, x) {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum > x && left <= right) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}`,

  'three-way-partitioning': `function threeWayPartition(arr, a, b) {
  const less = [];
  const mid = [];
  const greater = [];
  for (const x of arr) {
    if (x < a) less.push(x);
    else if (x <= b) mid.push(x);
    else greater.push(x);
  }
  return less.concat(mid, greater);
}`,

  'minimum-swaps-and-k-together': `function minSwapsKTogether(arr, k) {
  let good = 0;
  for (const x of arr) if (x <= k) good++;
  if (good <= 1 || good === arr.length) return 0;

  let bad = 0;
  for (let i = 0; i < good; i++) if (arr[i] > k) bad++;

  let best = bad;
  for (let right = good; right < arr.length; right++) {
    if (arr[right] > k) bad++;
    if (arr[right - good] > k) bad--;
    best = Math.min(best, bad);
  }
  return best;
}`,

  'kth-smallest-element-in-sorted-matrix': `function kthSmallestMatrix(matrix, k) {
  const n = matrix.length;
  const countLE = (mid) => {
    let count = 0;
    let r = n - 1;
    let c = 0;
    while (r >= 0 && c < n) {
      if (matrix[r][c] <= mid) {
        count += r + 1;
        c++;
      } else {
        r--;
      }
    }
    return count;
  };
  let lo = matrix[0][0];
  let hi = matrix[n - 1][n - 1];
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (countLE(mid) < k) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,

  'common-elements-in-all-rows': `function commonInAllRows(mat) {
  const m = mat.length;
  if (m === 0) return [];
  const seen = new Map();
  for (const x of mat[0]) seen.set(x, 0);
  for (let r = 1; r < m; r++) {
    for (const x of mat[r]) {
      if (seen.get(x) === r - 1) seen.set(x, r);
    }
  }
  const out = [];
  for (const [val, row] of seen.entries()) {
    if (row === m - 1) out.push(val);
  }
  return out;
}`,

  'find-duplicate-characters-in-string': `function duplicateChars(s) {
  const freq = new Map();
  for (const ch of s) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }
  const out = [];
  for (const [ch, count] of freq.entries()) {
    if (count >= 2) out.push(ch);
  }
  out.sort();
  return out;
}`,

  'count-bracket-reversals': `function minBracketReversals(s) {
  if (s.length % 2 !== 0) return -1;
  let open = 0;
  let close = 0;
  for (const ch of s) {
    if (ch === '{') {
      open++;
    } else if (open > 0) {
      open--;
    } else {
      close++;
    }
  }
  return Math.ceil(open / 2) + Math.ceil(close / 2);
}`,

  'longest-repeating-subsequence': `function longestRepeatingSubseq(s) {
  const n = s.length;
  let prev = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    const curr = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === s[j - 1] && i !== j) {
        curr[j] = 1 + prev[j - 1];
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    prev = curr;
  }
  return prev[n];
}`,

  'value-equal-to-index-value': `function valueEqualToIndex(nums) {
  const res = [];
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === i + 1) res.push(i + 1);
  }
  return res;
}`,

  'minimum-swaps-to-sort-array': `function minSwapsToSort(nums) {
  const n = nums.length;
  const pairs = nums.map((val, idx) => [val, idx]).sort((a, b) => a[0] - b[0]);
  const visited = new Array(n).fill(false);
  let swaps = 0;
  for (let i = 0; i < n; i++) {
    if (visited[i] || pairs[i][1] === i) continue;
    let cycleSize = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = true;
      j = pairs[j][1];
      cycleSize++;
    }
    if (cycleSize > 1) swaps += cycleSize - 1;
  }
  return swaps;
}`,

  'find-pair-given-difference': `function hasPairWithDiff(arr, targetDiff) {
  const d = Math.abs(targetDiff);
  const seen = new Set();
  for (const x of arr) {
    if (seen.has(x + d) || seen.has(x - d)) return true;
    seen.add(x);
  }
  return false;
}`,
};
