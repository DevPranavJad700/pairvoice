export const solutions = {
  'middle-of-three': `function middleOfThree(a, b, c) {
  if ((a >= b && a <= c) || (a <= b && a >= c)) return a;
  if ((b >= a && b <= c) || (b <= a && b >= c)) return b;
  return c;
}`,

  'optimum-point-on-line': `function minTotalDistanceToLine(a, b, c, points) {
  if (points.length === 0) return 0;
  const len = Math.hypot(a, b);
  let lo = Infinity;
  let hi = -Infinity;
  const proj = new Float64Array(points.length);
  const perp = new Float64Array(points.length);
  for (let i = 0; i < points.length; i++) {
    const x = points[i][0];
    const y = points[i][1];
    const s = (-b * x + a * y) / len;
    proj[i] = s;
    perp[i] = Math.abs(a * x + b * y + c) / len;
    if (s < lo) lo = s;
    if (s > hi) hi = s;
  }
  const totalDist = (t) => {
    let sum = 0;
    for (let i = 0; i < proj.length; i++) {
      sum += Math.hypot(t - proj[i], perp[i]);
    }
    return sum;
  };
  for (let iter = 0; iter < 120; iter++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (totalDist(m1) < totalDist(m2)) hi = m2;
    else lo = m1;
  }
  return totalDist((lo + hi) / 2);
}`,

  'search-adjacent-diff-at-most-k': `function searchStepArray(arr, k, x) {
  let i = 0;
  while (i < arr.length) {
    if (arr[i] === x) return i;
    if (k <= 0) return -1;
    const step = Math.max(1, Math.floor(Math.abs(arr[i] - x) / k));
    i += step;
  }
  return -1;
}`,

  'count-triplets-sum-smaller-than-x': `function countTripletsSmaller(arr, x) {
  const a = [...arr].sort((u, v) => u - v);
  const n = a.length;
  let count = 0;
  for (let i = 0; i < n - 2; i++) {
    let l = i + 1;
    let r = n - 1;
    while (l < r) {
      if (a[i] + a[l] + a[r] < x) {
        count += r - l;
        l++;
      } else {
        r--;
      }
    }
  }
  return count;
}`,

  'count-zero-sum-subarrays': `function countZeroSumSubarrays(arr) {
  const freq = new Map();
  freq.set(0, 1);
  let sum = 0;
  let count = 0;
  for (const val of arr) {
    sum += val;
    const prev = freq.get(sum) || 0;
    count += prev;
    freq.set(sum, prev + 1);
  }
  return count;
}`,

  'bishu-and-soldiers': `function bishuQueries(soldiers, powers) {
  const sorted = [...soldiers].sort((a, b) => a - b);
  const n = sorted.length;
  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + sorted[i];

  const out = new Array(powers.length);
  for (let q = 0; q < powers.length; q++) {
    const p = powers[q];
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid] <= p) lo = mid + 1;
      else hi = mid;
    }
    out[q] = [lo, prefix[lo]];
  }
  return out;
}`,

  'max-common-square-submatrix': `function maxCommonSquare(a, b) {
  const n1 = a.length;
  const m1 = n1 ? a[0].length : 0;
  const n2 = b.length;
  const m2 = n2 ? b[0].length : 0;
  const maxK = Math.min(n1, m1, n2, m2);
  if (maxK === 0) return 0;

  const M1 = 1000000007n;
  const M2 = 1000000009n;
  const C1 = 1000003n;
  const R1 = 1000033n;
  const C2 = 1000037n;
  const R2 = 1000039n;

  const norm = (v, m) => ((BigInt(v) % m) + m) % m + 1n;

  const computeSquareHashes = (mat, k, m, cBase, rBase) => {
    const rows = mat.length;
    const cols = mat[0].length;
    const outCols = cols - k + 1;
    const outRows = rows - k + 1;
    let powC = 1n;
    let powR = 1n;
    for (let i = 0; i < k; i++) {
      powC = (powC * cBase) % m;
      powR = (powR * rBase) % m;
    }
    const rowHash = new Array(rows);
    for (let r = 0; r < rows; r++) {
      const rh = new BigInt64Array(outCols);
      let h = 0n;
      for (let c = 0; c < k; c++) {
        h = (h * cBase + norm(mat[r][c], m)) % m;
      }
      rh[0] = h;
      for (let c = k; c < cols; c++) {
        const drop = (norm(mat[r][c - k], m) * powC) % m;
        h = (h * cBase + m - drop + norm(mat[r][c], m)) % m;
        rh[c - k + 1] = h;
      }
      rowHash[r] = rh;
    }
    const sq = new Array(outRows);
    for (let r = 0; r < outRows; r++) sq[r] = new BigInt64Array(outCols);
    for (let c = 0; c < outCols; c++) {
      let h = 0n;
      for (let r = 0; r < k; r++) {
        h = (h * rBase + rowHash[r][c]) % m;
      }
      sq[0][c] = h;
      for (let r = k; r < rows; r++) {
        const drop = (rowHash[r - k][c] * powR) % m;
        h = (h * rBase + m - drop + rowHash[r][c]) % m;
        sq[r - k + 1][c] = h;
      }
    }
    return sq;
  };

  const blocksEqual = (r1, c1, r2, c2, k) => {
    for (let dr = 0; dr < k; dr++) {
      for (let dc = 0; dc < k; dc++) {
        if (a[r1 + dr][c1 + dc] !== b[r2 + dr][c2 + dc]) return false;
      }
    }
    return true;
  };

  const hasCommon = (k) => {
    const a1 = computeSquareHashes(a, k, M1, C1, R1);
    const a2 = computeSquareHashes(a, k, M2, C2, R2);
    const b1 = computeSquareHashes(b, k, M1, C1, R1);
    const b2 = computeSquareHashes(b, k, M2, C2, R2);
    const map = new Map();
    for (let r = 0; r < a1.length; r++) {
      for (let c = 0; c < a1[0].length; c++) {
        const key = (a1[r][c] << 32n) | a2[r][c];
        let list = map.get(key);
        if (!list) {
          list = [];
          map.set(key, list);
        }
        list.push([r, c]);
      }
    }
    for (let r = 0; r < b1.length; r++) {
      for (let c = 0; c < b1[0].length; c++) {
        const key = (b1[r][c] << 32n) | b2[r][c];
        const list = map.get(key);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          if (blocksEqual(list[i][0], list[i][1], r, c, k)) return true;
        }
      }
    }
    return false;
  };

  let lo = 1;
  let hi = maxK;
  let ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (hasCommon(mid)) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}`,

  'kth-smallest-in-merged-intervals': `function kthInIntervals(ranges, queries) {
  if (ranges.length === 0) return queries.map(() => -1);
  const sorted = ranges.map((r) => [r[0], r[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    if (sorted[i][0] <= last[1] + 1) {
      if (sorted[i][1] > last[1]) last[1] = sorted[i][1];
    } else {
      merged.push(sorted[i]);
    }
  }
  const m = merged.length;
  const prefix = new Array(m);
  let total = 0;
  for (let i = 0; i < m; i++) {
    total += merged[i][1] - merged[i][0] + 1;
    prefix[i] = total;
  }
  return queries.map((k) => {
    if (k < 1 || k > total) return -1;
    let lo = 0;
    let hi = m - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (prefix[mid] < k) lo = mid + 1;
      else hi = mid;
    }
    const prev = lo === 0 ? 0 : prefix[lo - 1];
    return merged[lo][0] + (k - prev - 1);
  });
}`,

  'eko-wood-cutting': `function maxSawHeight(trees, needed) {
  if (trees.length === 0) return 0;
  let maxH = 0;
  for (const h of trees) if (h > maxH) maxH = h;
  let lo = 0;
  let hi = maxH;
  let ans = 0;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    let wood = 0;
    for (const h of trees) {
      if (h > mid) wood += h - mid;
    }
    if (wood >= needed) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}`,

  'weighted-job-scheduling': `function maxProfitJobs(startTime, endTime, profit) {
  const n = startTime.length;
  const jobs = new Array(n);
  for (let i = 0; i < n; i++) {
    jobs[i] = [startTime[i], endTime[i], profit[i]];
  }
  jobs.sort((a, b) => a[1] - b[1]);
  const ends = new Array(n);
  for (let i = 0; i < n; i++) ends[i] = jobs[i][1];

  const dp = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    const s = jobs[i][0];
    let lo = 0;
    let hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ends[mid] <= s) lo = mid + 1;
      else hi = mid;
    }
    const take = dp[lo] + jobs[i][2];
    dp[i + 1] = take > dp[i] ? take : dp[i];
  }
  return dp[n];
}`,

  'is-in-arithmetic-progression': `function inSequenceAP(a, b, c) {
  if (c === 0) return a === b;
  if (c > 0) return b >= a && (b - a) % c === 0;
  return b <= a && (a - b) % (-c) === 0;
}`,

  'smallest-factorial-trailing-zeroes': `function smallestNumWithTrailingZeroes(n) {
  if (n <= 0) return 0;
  const trailingZeroes = (x) => {
    let count = 0;
    for (let p = 5; p <= x; p *= 5) {
      count += Math.floor(x / p);
    }
    return count;
  };
  let lo = 0;
  let hi = 5 * n;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (trailingZeroes(mid) >= n) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,

  'roti-prata-spoj': `function minTimeForPratas(ranks, pratas) {
  if (pratas <= 0) return 0;
  let minRank = Infinity;
  for (const r of ranks) if (r < minRank) minRank = r;

  const canFinish = (t) => {
    let total = 0;
    for (const r of ranks) {
      let k = Math.floor((-1 + Math.sqrt(1 + (8 * t) / r)) / 2);
      if (k < 0) k = 0;
      while ((r * (k + 1) * (k + 2)) / 2 <= t) k++;
      while (k > 0 && (r * k * (k + 1)) / 2 > t) k--;
      total += k;
      if (total >= pratas) return true;
    }
    return false;
  };

  let lo = 0;
  let hi = (minRank * pratas * (pratas + 1)) / 2;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canFinish(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,

  'double-helix-spoj': `function maxDoubleHelixSum(a, b) {
  let i = 0;
  let j = 0;
  let sumA = 0;
  let sumB = 0;
  let total = 0;
  while (i < a.length && j < b.length) {
    if (a[i] < b[j]) {
      sumA += a[i++];
    } else if (a[i] > b[j]) {
      sumB += b[j++];
    } else {
      total += Math.max(sumA, sumB) + a[i];
      sumA = 0;
      sumB = 0;
      i++;
      j++;
    }
  }
  while (i < a.length) sumA += a[i++];
  while (j < b.length) sumB += b[j++];
  return total + Math.max(sumA, sumB);
}`,

  'in-place-merge-sort': `function inPlaceMergeSort(nums) {
  const n = nums.length;
  const mergeInPlace = (lo, hi) => {
    let gap = Math.ceil((hi - lo + 1) / 2);
    while (gap > 0) {
      for (let i = lo; i + gap <= hi; i++) {
        if (nums[i] > nums[i + gap]) {
          const tmp = nums[i];
          nums[i] = nums[i + gap];
          nums[i + gap] = tmp;
        }
      }
      if (gap === 1) break;
      gap = Math.ceil(gap / 2);
    }
  };
  for (let size = 1; size < n; size *= 2) {
    for (let lo = 0; lo + size < n; lo += size * 2) {
      const mid = lo + size - 1;
      const hi = Math.min(lo + size * 2 - 1, n - 1);
      if (nums[mid] <= nums[mid + 1]) continue;
      mergeInPlace(lo, hi);
    }
  }
}`,
};
