export const solutions = {
  'max-consecutive-ones-iii': `function longestOnes(nums, k) {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) {
      if (nums[left] === 0) zeros--;
      left++;
    }
    const len = right - left + 1;
    if (len > best) best = len;
  }
  return best;
}`,

  'fruit-into-baskets': `function totalFruit(fruits) {
  const counts = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < fruits.length; right++) {
    const f = fruits[right];
    counts.set(f, (counts.get(f) ?? 0) + 1);
    while (counts.size > 2) {
      const drop = fruits[left++];
      const next = counts.get(drop) - 1;
      if (next === 0) counts.delete(drop);
      else counts.set(drop, next);
    }
    const len = right - left + 1;
    if (len > best) best = len;
  }
  return best;
}`,

  'binary-subarrays-with-sum': `function numSubarraysWithSum(nums, goal) {
  const atMost = (limit) => {
    if (limit < 0) return 0;
    let left = 0;
    let sum = 0;
    let count = 0;
    for (let right = 0; right < nums.length; right++) {
      sum += nums[right];
      while (sum > limit) {
        sum -= nums[left++];
      }
      count += right - left + 1;
    }
    return count;
  };
  return atMost(goal) - atMost(goal - 1);
}`,

  'count-number-of-nice-subarrays': `function numberOfSubarrays(nums, k) {
  const atMost = (limit) => {
    if (limit < 0) return 0;
    let left = 0;
    let odds = 0;
    let count = 0;
    for (let right = 0; right < nums.length; right++) {
      odds += nums[right] & 1;
      while (odds > limit) {
        odds -= nums[left++] & 1;
      }
      count += right - left + 1;
    }
    return count;
  };
  return atMost(k) - atMost(k - 1);
}`,

  'number-of-substrings-containing-all-three-characters': `function numberOfSubstrings(s) {
  const last = [-1, -1, -1];
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    last[s.charCodeAt(i) - 97] = i;
    const minLast = Math.min(last[0], last[1], last[2]);
    if (minLast >= 0) count += minLast + 1;
  }
  return count;
}`,

  'maximum-points-you-can-obtain-from-cards': `function maxScore(cardPoints, k) {
  const n = cardPoints.length;
  let total = 0;
  for (let i = 0; i < k; i++) total += cardPoints[i];
  let best = total;
  for (let i = 1; i <= k; i++) {
    total = total - cardPoints[k - i] + cardPoints[n - i];
    if (total > best) best = total;
  }
  return best;
}`,

  'longest-substring-with-at-most-k-distinct-characters': `function lengthOfLongestSubstringKDistinct(s, k) {
  if (k <= 0 || s.length === 0) return 0;
  const freq = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
    while (freq.size > k) {
      const drop = s[left++];
      const next = freq.get(drop) - 1;
      if (next === 0) freq.delete(drop);
      else freq.set(drop, next);
    }
    const len = right - left + 1;
    if (len > best) best = len;
  }
  return best;
}`,

  'subarrays-with-k-different-integers': `function subarraysWithKDistinct(nums, k) {
  const atMost = (limit) => {
    if (limit <= 0) return 0;
    const freq = new Map();
    let left = 0;
    let count = 0;
    for (let right = 0; right < nums.length; right++) {
      const v = nums[right];
      freq.set(v, (freq.get(v) ?? 0) + 1);
      while (freq.size > limit) {
        const drop = nums[left++];
        const next = freq.get(drop) - 1;
        if (next === 0) freq.delete(drop);
        else freq.set(drop, next);
      }
      count += right - left + 1;
    }
    return count;
  };
  return atMost(k) - atMost(k - 1);
}`,

  'minimum-window-subsequence': `function minWindowSubsequence(s1, s2) {
  const n = s1.length;
  const m = s2.length;
  if (m === 0 || m > n) return '';
  let bestStart = -1;
  let bestLen = Infinity;
  let i = 0;
  while (i < n) {
    let j = 0;
    while (i < n && j < m) {
      if (s1[i] === s2[j]) j++;
      i++;
    }
    if (j < m) break;
    const end = i - 1;
    let start = end;
    j = m - 1;
    while (j >= 0) {
      if (s1[start] === s2[j]) j--;
      start--;
    }
    start++;
    const len = end - start + 1;
    if (len < bestLen) {
      bestLen = len;
      bestStart = start;
    }
    i = start + 1;
  }
  return bestStart === -1 ? '' : s1.slice(bestStart, bestStart + bestLen);
}`,
};
