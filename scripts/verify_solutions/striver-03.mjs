export const solutions = {
  'largest-element-in-array': `function largestElement(nums) {
  let maxVal = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > maxVal) maxVal = nums[i];
  }
  return maxVal;
}`,

  'second-largest-element': `function secondLargest(nums) {
  let first = -Infinity;
  let second = -Infinity;
  for (const x of nums) {
    if (x > first) {
      second = first;
      first = x;
    } else if (x > second && x < first) {
      second = x;
    }
  }
  return second === -Infinity ? -1 : second;
}`,

  'check-if-array-is-sorted-and-rotated': `function check(nums) {
  let drops = 0;
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    if (nums[i] > nums[(i + 1) % n]) drops++;
    if (drops > 1) return false;
  }
  return true;
}`,

  'remove-duplicates-from-sorted-array': `function removeDuplicates(nums) {
  if (nums.length === 0) return [];
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) {
      nums[write++] = nums[read];
    }
  }
  return nums.slice(0, write);
}`,

  'left-rotate-array-by-one': `function leftRotateByOne(nums) {
  if (nums.length <= 1) return;
  const first = nums[0];
  for (let i = 0; i < nums.length - 1; i++) {
    nums[i] = nums[i + 1];
  }
  nums[nums.length - 1] = first;
}`,

  'rotate-array-by-k': `function rotate(nums, k) {
  const n = nums.length;
  if (n <= 1) return;
  k %= n;
  if (k === 0) return;
  const reverse = (l, r) => {
    while (l < r) {
      const tmp = nums[l];
      nums[l] = nums[r];
      nums[r] = tmp;
      l++;
      r--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
}`,

  'move-zeroes': `function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      if (write !== read) {
        const tmp = nums[write];
        nums[write] = nums[read];
        nums[read] = tmp;
      }
      write++;
    }
  }
}`,

  'linear-search': `function linearSearch(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === target) return i;
  }
  return -1;
}`,

  'union-of-two-sorted-arrays': `function unionOfSortedArrays(a, b) {
  const out = [];
  const pushUnique = (val) => {
    if (out.length === 0 || out[out.length - 1] !== val) out.push(val);
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      pushUnique(a[i++]);
    } else {
      pushUnique(b[j++]);
    }
  }
  while (i < a.length) pushUnique(a[i++]);
  while (j < b.length) pushUnique(b[j++]);
  return out;
}`,

  'max-consecutive-ones': `function findMaxConsecutiveOnes(nums) {
  let cur = 0;
  let best = 0;
  for (const n of nums) {
    if (n === 1) {
      cur++;
      if (cur > best) best = cur;
    } else {
      cur = 0;
    }
  }
  return best;
}`,

  'longest-subarray-with-sum-k-positives': `function longestSubarrayPositives(nums, k) {
  let left = 0;
  let sum = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (left <= right && sum > k) {
      sum -= nums[left++];
    }
    if (sum === k) {
      const len = right - left + 1;
      if (len > best) best = len;
    }
  }
  return best;
}`,

  'longest-subarray-with-sum-k': `function longestSubarrayWithSumK(nums, k) {
  const firstIdx = new Map([[0, -1]]);
  let sum = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (firstIdx.has(sum - k)) {
      const len = i - firstIdx.get(sum - k);
      if (len > best) best = len;
    }
    if (!firstIdx.has(sum)) firstIdx.set(sum, i);
  }
  return best;
}`,

  'sort-colors': `function sortColors(nums) {
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      const tmp = nums[low];
      nums[low] = nums[mid];
      nums[mid] = tmp;
      low++;
      mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      const tmp = nums[mid];
      nums[mid] = nums[high];
      nums[high] = tmp;
      high--;
    }
  }
}`,

  'majority-element': `function majorityElement(nums) {
  let candidate = 0;
  let count = 0;
  for (const n of nums) {
    if (count === 0) candidate = n;
    count += n === candidate ? 1 : -1;
  }
  return candidate;
}`,

  'print-subarray-with-max-sum': `function maxSubArraySlice(nums) {
  let curSum = nums[0];
  let curStart = 0;
  let bestSum = nums[0];
  let bestStart = 0;
  let bestEnd = 0;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] >= curSum + nums[i]) {
      curSum = nums[i];
      curStart = i;
    } else {
      curSum += nums[i];
    }
    if (curSum > bestSum) {
      bestSum = curSum;
      bestStart = curStart;
      bestEnd = i;
    }
  }
  return nums.slice(bestStart, bestEnd + 1);
}`,

  'rearrange-array-elements-by-sign': `function rearrangeArray(nums) {
  const out = new Array(nums.length);
  let pos = 0;
  let neg = 1;
  for (const x of nums) {
    if (x > 0) {
      out[pos] = x;
      pos += 2;
    } else {
      out[neg] = x;
      neg += 2;
    }
  }
  return out;
}`,

  'next-permutation': `function nextPermutation(nums) {
  const n = nums.length;
  let i = n - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = n - 1;
    while (nums[j] <= nums[i]) j--;
    const tmp = nums[i];
    nums[i] = nums[j];
    nums[j] = tmp;
  }
  let l = i + 1;
  let r = n - 1;
  while (l < r) {
    const tmp = nums[l];
    nums[l] = nums[r];
    nums[r] = tmp;
    l++;
    r--;
  }
}`,

  'leaders-in-an-array': `function leaders(nums) {
  const out = [];
  let maxRight = -Infinity;
  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[i] >= maxRight) {
      out.push(nums[i]);
      maxRight = nums[i];
    }
  }
  out.reverse();
  return out;
}`,

  'subarray-sum-equals-k': `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const n of nums) {
    sum += n;
    count += freq.get(sum - k) ?? 0;
    freq.set(sum, (freq.get(sum) ?? 0) + 1);
  }
  return count;
}`,

  'pascals-triangle': `function generate(numRows) {
  const tri = [];
  for (let r = 0; r < numRows; r++) {
    const row = new Array(r + 1).fill(1);
    for (let j = 1; j < r; j++) {
      row[j] = tri[r - 1][j - 1] + tri[r - 1][j];
    }
    tri.push(row);
  }
  return tri;
}`,

  'majority-element-ii': `function majorityElementII(nums) {
  let c1 = 0;
  let c2 = 0;
  let cand1 = null;
  let cand2 = null;
  for (const x of nums) {
    if (x === cand1) {
      c1++;
    } else if (x === cand2) {
      c2++;
    } else if (c1 === 0) {
      cand1 = x;
      c1 = 1;
    } else if (c2 === 0) {
      cand2 = x;
      c2 = 1;
    } else {
      c1--;
      c2--;
    }
  }
  const threshold = Math.floor(nums.length / 3);
  let f1 = 0;
  let f2 = 0;
  for (const x of nums) {
    if (x === cand1) f1++;
    else if (x === cand2) f2++;
  }
  const out = [];
  if (cand1 !== null && f1 > threshold) out.push(cand1);
  if (cand2 !== null && f2 > threshold) out.push(cand2);
  return out;
}`,

  '4sum': `function fourSum(nums, target) {
  nums.sort((a, b) => a - b);
  const n = nums.length;
  const out = [];
  for (let i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) continue;
      let l = j + 1;
      let r = n - 1;
      while (l < r) {
        const sum = nums[i] + nums[j] + nums[l] + nums[r];
        if (sum === target) {
          out.push([nums[i], nums[j], nums[l], nums[r]]);
          l++;
          r--;
          while (l < r && nums[l] === nums[l - 1]) l++;
          while (l < r && nums[r] === nums[r + 1]) r--;
        } else if (sum < target) {
          l++;
        } else {
          r--;
        }
      }
    }
  }
  return out;
}`,

  'largest-subarray-with-zero-sum': `function maxLenZeroSum(nums) {
  const firstIdx = new Map([[0, -1]]);
  let sum = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (firstIdx.has(sum)) {
      const len = i - firstIdx.get(sum);
      if (len > best) best = len;
    } else {
      firstIdx.set(sum, i);
    }
  }
  return best;
}`,

  'count-subarrays-with-xor-k': `function subarraysWithXorK(nums, k) {
  const freq = new Map([[0, 1]]);
  let xr = 0;
  let count = 0;
  for (const n of nums) {
    xr ^= n;
    count += freq.get(xr ^ k) ?? 0;
    freq.set(xr, (freq.get(xr) ?? 0) + 1);
  }
  return count;
}`,

  'merge-sorted-array': `function merge(nums1, m, nums2, n) {
  let i = m - 1;
  let j = n - 1;
  let write = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) {
      nums1[write--] = nums1[i--];
    } else {
      nums1[write--] = nums2[j--];
    }
  }
}`,

  'count-inversions': `function countInversions(nums) {
  const arr = nums.slice();
  const temp = new Array(arr.length);
  const sortCount = (lo, hi) => {
    if (lo >= hi) return 0;
    const mid = (lo + hi) >> 1;
    let count = sortCount(lo, mid) + sortCount(mid + 1, hi);
    let i = lo;
    let j = mid + 1;
    let k = lo;
    while (i <= mid && j <= hi) {
      if (arr[i] <= arr[j]) {
        temp[k++] = arr[i++];
      } else {
        temp[k++] = arr[j++];
        count += mid - i + 1;
      }
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= hi) temp[k++] = arr[j++];
    for (let idx = lo; idx <= hi; idx++) arr[idx] = temp[idx];
    return count;
  };
  return sortCount(0, arr.length - 1);
}`,

  'reverse-pairs': `function reversePairs(nums) {
  const arr = nums.slice();
  const temp = new Array(arr.length);
  const sortCount = (lo, hi) => {
    if (lo >= hi) return 0;
    const mid = (lo + hi) >> 1;
    let count = sortCount(lo, mid) + sortCount(mid + 1, hi);
    let j = mid + 1;
    for (let i = lo; i <= mid; i++) {
      while (j <= hi && arr[i] > 2 * arr[j]) j++;
      count += j - (mid + 1);
    }
    let i = lo;
    j = mid + 1;
    let k = lo;
    while (i <= mid && j <= hi) {
      if (arr[i] <= arr[j]) temp[k++] = arr[i++];
      else temp[k++] = arr[j++];
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= hi) temp[k++] = arr[j++];
    for (let idx = lo; idx <= hi; idx++) arr[idx] = temp[idx];
    return count;
  };
  return sortCount(0, arr.length - 1);
}`,

  'find-missing-and-repeating-number': `function findMissingRepeating(nums) {
  const n = nums.length;
  let actualSum = 0;
  let actualSq = 0;
  for (const x of nums) {
    actualSum += x;
    actualSq += x * x;
  }
  const expectedSum = (n * (n + 1)) / 2;
  const expectedSq = (n * (n + 1) * (2 * n + 1)) / 6;
  const diff = actualSum - expectedSum; // R - M
  const sumRM = (actualSq - expectedSq) / diff; // R + M
  const repeating = (diff + sumRM) / 2;
  const missing = sumRM - repeating;
  return [repeating, missing];
}`,
};
