export const solutions = {
  'min-and-max-of-array': `function minAndMax(nums) {
  const n = nums.length;
  let minVal;
  let maxVal;
  let i;
  if (n % 2 === 1) {
    minVal = nums[0];
    maxVal = nums[0];
    i = 1;
  } else {
    if (nums[0] < nums[1]) {
      minVal = nums[0];
      maxVal = nums[1];
    } else {
      minVal = nums[1];
      maxVal = nums[0];
    }
    i = 2;
  }
  for (; i < n; i += 2) {
    const a = nums[i];
    const b = nums[i + 1];
    if (a < b) {
      if (a < minVal) minVal = a;
      if (b > maxVal) maxVal = b;
    } else {
      if (b < minVal) minVal = b;
      if (a > maxVal) maxVal = a;
    }
  }
  return [minVal, maxVal];
}`,

  'move-negatives-to-one-side': `function moveNegativesLeft(nums) {
  const out = [];
  for (const x of nums) {
    if (x < 0) out.push(x);
  }
  for (const x of nums) {
    if (x >= 0) out.push(x);
  }
  return out;
}`,

  'count-pairs-with-given-sum': `function countPairsWithSum(nums, target) {
  const freq = new Map();
  let count = 0;
  for (const x of nums) {
    const need = target - x;
    count += freq.get(need) || 0;
    freq.set(x, (freq.get(x) || 0) + 1);
  }
  return count;
}`,

  'subarray-with-zero-sum': `function hasZeroSumSubarray(nums) {
  const seen = new Set([0]);
  let sum = 0;
  for (const x of nums) {
    sum += x;
    if (seen.has(sum)) return true;
    seen.add(sum);
  }
  return false;
}`,

  'factorial-of-large-number': `function factorialDigits(n) {
  const digits = [1];
  for (let m = 2; m <= n; m++) {
    let carry = 0;
    for (let i = 0; i < digits.length; i++) {
      const prod = digits[i] * m + carry;
      digits[i] = prod % 10;
      carry = Math.floor(prod / 10);
    }
    while (carry > 0) {
      digits.push(carry % 10);
      carry = Math.floor(carry / 10);
    }
  }
  digits.reverse();
  return digits;
}`,

  'elements-more-than-n-by-k': `function moreThanNByK(nums, k) {
  const threshold = Math.floor(nums.length / k);
  const freq = new Map();
  for (const x of nums) {
    freq.set(x, (freq.get(x) || 0) + 1);
  }
  const out = [];
  for (const [val, count] of freq.entries()) {
    if (count > threshold) out.push(val);
  }
  return out;
}`,

  'is-array-subset-of-another': `function isMultisetSubset(a, b) {
  if (b.length > a.length) return false;
  const freq = new Map();
  for (const x of a) {
    freq.set(x, (freq.get(x) || 0) + 1);
  }
  for (const x of b) {
    const rem = freq.get(x) || 0;
    if (rem === 0) return false;
    freq.set(x, rem - 1);
  }
  return true;
}`,

  'min-ops-to-make-array-palindrome': `function minPalindromeMerges(nums) {
  if (nums.length <= 1) return 0;
  let l = 0;
  let r = nums.length - 1;
  let leftSum = nums[l];
  let rightSum = nums[r];
  let ops = 0;
  while (l < r) {
    if (leftSum === rightSum) {
      l++;
      r--;
      leftSum = nums[l];
      rightSum = nums[r];
    } else if (leftSum < rightSum) {
      l++;
      leftSum += nums[l];
      ops++;
    } else {
      r--;
      rightSum += nums[r];
      ops++;
    }
  }
  return ops;
}`,

  'sort-matrix-elements': `function sortMatrix(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  const flat = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      flat.push(mat[r][c]);
    }
  }
  flat.sort((a, b) => a - b);
  const out = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(flat[idx++]);
    }
    out.push(row);
  }
  return out;
}`,

  'find-specific-pair-in-matrix': `function maxSpecificPair(mat) {
  const m = mat.length;
  const n = mat[0].length;
  let nextRow = new Array(n).fill(-Infinity);
  let best = -Infinity;
  for (let r = m - 1; r >= 0; r--) {
    const currRow = new Array(n).fill(-Infinity);
    for (let c = n - 1; c >= 0; c--) {
      if (r < m - 1 && c < n - 1) {
        const candidate = nextRow[c + 1] - mat[r][c];
        if (candidate > best) best = candidate;
      }
      const down = r < m - 1 ? nextRow[c] : -Infinity;
      const right = c < n - 1 ? currRow[c + 1] : -Infinity;
      currRow[c] = Math.max(mat[r][c], down, right);
    }
    nextRow = currRow;
  }
  return best;
}`,
};
