export const solutions = {
  'implement-lower-bound': `function lowerBound(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  let ans = nums.length;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] >= target) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'implement-upper-bound': `function upperBound(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  let ans = nums.length;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] > target) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'search-insert-position': `function searchInsert(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return left;
}`,

  'floor-and-ceil-in-sorted-array': `function floorAndCeil(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  let floorVal = -1;
  let ceilVal = -1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return [nums[mid], nums[mid]];
    if (nums[mid] < target) {
      floorVal = nums[mid];
      left = mid + 1;
    } else {
      ceilVal = nums[mid];
      right = mid - 1;
    }
  }
  return [floorVal, ceilVal];
}`,

  'find-first-and-last-position': `function searchRange(nums, target) {
  const lower = (t) => {
    let l = 0, r = nums.length - 1, ans = nums.length;
    while (l <= r) {
      const mid = l + Math.floor((r - l) / 2);
      if (nums[mid] >= t) {
        ans = mid;
        r = mid - 1;
      } else {
        l = mid + 1;
      }
    }
    return ans;
  };
  const first = lower(target);
  if (first === nums.length || nums[first] !== target) return [-1, -1];
  const last = lower(target + 1) - 1;
  return [first, last];
}`,

  'count-occurrences-in-sorted-array': `function countOccurrences(nums, target) {
  const bound = (strict) => {
    let l = 0, r = nums.length - 1, ans = nums.length;
    while (l <= r) {
      const mid = l + Math.floor((r - l) / 2);
      if (strict ? nums[mid] > target : nums[mid] >= target) {
        ans = mid;
        r = mid - 1;
      } else {
        l = mid + 1;
      }
    }
    return ans;
  };
  return bound(true) - bound(false);
}`,

  'search-in-rotated-sorted-array-ii': `function search(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return true;
    if (nums[left] === nums[mid] && nums[mid] === nums[right]) {
      left++;
      right--;
      continue;
    }
    if (nums[left] <= nums[mid]) {
      if (nums[left] <= target && target < nums[mid]) right = mid - 1;
      else left = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[right]) left = mid + 1;
      else right = mid - 1;
    }
  }
  return false;
}`,

  'find-rotation-count': `function findRotationCount(nums) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] > nums[right]) left = mid + 1;
    else right = mid;
  }
  return left;
}`,

  'single-element-in-a-sorted-array': `function singleNonDuplicate(nums) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    let mid = left + Math.floor((right - left) / 2);
    if (mid % 2 === 1) mid--;
    if (nums[mid] === nums[mid + 1]) left = mid + 2;
    else right = mid;
  }
  return nums[left];
}`,

  'find-peak-element': `function findPeakElement(nums) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] < nums[mid + 1]) left = mid + 1;
    else right = mid;
  }
  return left;
}`,

  'sqrt-of-number': `function mySqrt(x) {
  if (x < 2) return x;
  let left = 1;
  let right = Math.floor(x / 2);
  let ans = 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (mid <= Math.floor(x / mid)) {
      ans = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return ans;
}`,

  'nth-root-of-integer': `function nthRoot(n, m) {
  const powerCmp = (base) => {
    let prod = 1;
    for (let i = 0; i < n; i++) {
      prod *= base;
      if (prod > m) return 1;
    }
    return prod === m ? 0 : -1;
  };
  let left = 1;
  let right = m;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const cmp = powerCmp(mid);
    if (cmp === 0) return mid;
    if (cmp < 0) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,

  'minimum-days-to-make-m-bouquets': `function minDays(bloomDay, m, k) {
  if (m * k > bloomDay.length) return -1;
  let left = Infinity;
  let right = -Infinity;
  for (const d of bloomDay) {
    if (d < left) left = d;
    if (d > right) right = d;
  }
  const canMake = (day) => {
    let bouquets = 0;
    let streak = 0;
    for (const d of bloomDay) {
      if (d <= day) {
        streak++;
        if (streak === k) {
          bouquets++;
          streak = 0;
          if (bouquets >= m) return true;
        }
      } else {
        streak = 0;
      }
    }
    return bouquets >= m;
  };
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canMake(mid)) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'find-the-smallest-divisor-given-a-threshold': `function smallestDivisor(nums, threshold) {
  let left = 1;
  let right = 0;
  for (const v of nums) if (v > right) right = v;
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    let total = 0;
    for (const v of nums) total += Math.ceil(v / mid);
    if (total <= threshold) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'capacity-to-ship-packages-within-d-days': `function shipWithinDays(weights, days) {
  let left = 0;
  let right = 0;
  for (const w of weights) {
    if (w > left) left = w;
    right += w;
  }
  const canShip = (cap) => {
    let usedDays = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        usedDays++;
        load = w;
      } else {
        load += w;
      }
    }
    return usedDays <= days;
  };
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canShip(mid)) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'kth-missing-positive-number': `function findKthPositive(arr, k) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const missing = arr[mid] - (mid + 1);
    if (missing < k) left = mid + 1;
    else right = mid - 1;
  }
  return left + k;
}`,

  'aggressive-cows': `function aggressiveCows(stalls, k) {
  const sorted = [...stalls].sort((a, b) => a - b);
  let left = 1;
  let right = sorted[sorted.length - 1] - sorted[0];
  let ans = 1;
  const canPlace = (dist) => {
    let placed = 1;
    let last = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - last >= dist) {
        placed++;
        last = sorted[i];
        if (placed >= k) return true;
      }
    }
    return false;
  };
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canPlace(mid)) {
      ans = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return ans;
}`,

  'book-allocation-problem': `function findPages(arr, m) {
  if (m > arr.length) return -1;
  let left = 0;
  let right = 0;
  for (const pages of arr) {
    if (pages > left) left = pages;
    right += pages;
  }
  const canAllocate = (cap) => {
    let students = 1;
    let current = 0;
    for (const pages of arr) {
      if (current + pages > cap) {
        students++;
        current = pages;
      } else {
        current += pages;
      }
    }
    return students <= m;
  };
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canAllocate(mid)) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'split-array-largest-sum': `function splitArray(nums, k) {
  let left = 0;
  let right = 0;
  for (const v of nums) {
    if (v > left) left = v;
    right += v;
  }
  const canSplit = (cap) => {
    let parts = 1;
    let current = 0;
    for (const v of nums) {
      if (current + v > cap) {
        parts++;
        current = v;
      } else {
        current += v;
      }
    }
    return parts <= k;
  };
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canSplit(mid)) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'painters-partition-problem': `function paintersPartition(boards, k) {
  let left = 0;
  let right = 0;
  for (const len of boards) {
    if (len > left) left = len;
    right += len;
  }
  if (k >= boards.length) return left;
  const canPaint = (cap) => {
    let painters = 1;
    let current = 0;
    for (const len of boards) {
      if (current + len > cap) {
        painters++;
        current = len;
      } else {
        current += len;
      }
    }
    return painters <= k;
  };
  let ans = right;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canPaint(mid)) {
      ans = mid;
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  return ans;
}`,

  'minimize-max-distance-to-gas-station': `function minmaxGasDist(stations, k) {
  let low = 0;
  let high = 0;
  for (let i = 1; i < stations.length; i++) {
    high = Math.max(high, stations[i] - stations[i - 1]);
  }
  const needed = (dist) => {
    let count = 0;
    for (let i = 1; i < stations.length; i++) {
      const gap = stations[i] - stations[i - 1];
      if (gap > dist) count += Math.ceil(gap / dist) - 1;
    }
    return count;
  };
  for (let iter = 0; iter < 80; iter++) {
    const mid = (low + high) / 2;
    if (needed(mid) <= k) high = mid;
    else low = mid;
  }
  return high;
}`,

  'kth-element-of-two-sorted-arrays': `function kthElement(nums1, nums2, k) {
  if (nums1.length > nums2.length) return kthElement(nums2, nums1, k);
  const m = nums1.length;
  const n = nums2.length;
  let left = Math.max(0, k - n);
  let right = Math.min(k, m);
  while (left <= right) {
    const cut1 = left + Math.floor((right - left) / 2);
    const cut2 = k - cut1;
    const l1 = cut1 === 0 ? -Infinity : nums1[cut1 - 1];
    const r1 = cut1 === m ? Infinity : nums1[cut1];
    const l2 = cut2 === 0 ? -Infinity : nums2[cut2 - 1];
    const r2 = cut2 === n ? Infinity : nums2[cut2];
    if (l1 <= r2 && l2 <= r1) return Math.max(l1, l2);
    if (l1 > r2) right = cut1 - 1;
    else left = cut1 + 1;
  }
  return -1;
}`,

  'row-with-max-ones': `function rowWithMaxOnes(mat) {
  const cols = mat[0].length;
  const firstOne = (row) => {
    let l = 0, r = cols - 1, ans = cols;
    while (l <= r) {
      const mid = l + Math.floor((r - l) / 2);
      if (row[mid] >= 1) {
        ans = mid;
        r = mid - 1;
      } else {
        l = mid + 1;
      }
    }
    return ans;
  };
  let bestRow = -1;
  let maxOnes = 0;
  for (let i = 0; i < mat.length; i++) {
    const ones = cols - firstOne(mat[i]);
    if (ones > maxOnes) {
      maxOnes = ones;
      bestRow = i;
    }
  }
  return bestRow;
}`,

  'search-a-2d-matrix-ii': `function searchMatrixII(matrix, target) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let r = 0;
  let c = cols - 1;
  while (r < rows && c >= 0) {
    const val = matrix[r][c];
    if (val === target) return true;
    if (val > target) c--;
    else r++;
  }
  return false;
}`,

  'find-a-peak-element-ii': `function findPeakGrid(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  let left = 0;
  let right = cols - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    let maxRow = 0;
    for (let r = 1; r < rows; r++) {
      if (mat[r][mid] > mat[maxRow][mid]) maxRow = r;
    }
    const val = mat[maxRow][mid];
    const leftVal = mid > 0 ? mat[maxRow][mid - 1] : -1;
    const rightVal = mid < cols - 1 ? mat[maxRow][mid + 1] : -1;
    if (val > leftVal && val > rightVal) return [maxRow, mid];
    if (leftVal > val) right = mid - 1;
    else left = mid + 1;
  }
  return [-1, -1];
}`,

  'matrix-median': `function matrixMedian(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  let low = Infinity;
  let high = -Infinity;
  for (let r = 0; r < rows; r++) {
    if (mat[r][0] < low) low = mat[r][0];
    if (mat[r][cols - 1] > high) high = mat[r][cols - 1];
  }
  const upperBound = (row, target) => {
    let l = 0, r = cols - 1, ans = cols;
    while (l <= r) {
      const mid = l + Math.floor((r - l) / 2);
      if (row[mid] > target) {
        ans = mid;
        r = mid - 1;
      } else {
        l = mid + 1;
      }
    }
    return ans;
  };
  const required = Math.floor((rows * cols) / 2) + 1;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    let count = 0;
    for (let r = 0; r < rows; r++) count += upperBound(mat[r], mid);
    if (count < required) low = mid + 1;
    else high = mid;
  }
  return low;
}`,
};
