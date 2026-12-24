export const solutions = {
  'contains-duplicate': `function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(n)) return true;
    seen.add(n);
  }
  return false;
}`,

  'valid-anagram': `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = new Int32Array(26);
  for (let i = 0; i < s.length; i++) {
    count[s.charCodeAt(i) - 97]++;
    count[t.charCodeAt(i) - 97]--;
  }
  for (let i = 0; i < 26; i++) {
    if (count[i] !== 0) return false;
  }
  return true;
}`,

  'two-sum': `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,

  'group-anagrams': `function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const count = new Array(26).fill(0);
    for (let i = 0; i < s.length; i++) {
      count[s.charCodeAt(i) - 97]++;
    }
    const key = count.join('#');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.values()];
}`,

  'top-k-frequent-elements': `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [val, count] of freq.entries()) {
    buckets[count].push(val);
  }
  const out = [];
  for (let c = buckets.length - 1; c >= 0 && out.length < k; c--) {
    for (const val of buckets[c]) {
      out.push(val);
      if (out.length === k) break;
    }
  }
  return out;
}`,

  'product-except-self': `function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n);
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    out[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= suffix;
    if (Object.is(out[i], -0)) out[i] = 0;
    suffix *= nums[i];
  }
  return out;
}`,

  'valid-sudoku': `function isValidSudoku(board) {
  const rows = Array.from({ length: 9 }, () => new Set());
  const cols = Array.from({ length: 9 }, () => new Set());
  const boxes = Array.from({ length: 9 }, () => new Set());
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const ch = board[r][c];
      if (ch === '.') continue;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (rows[r].has(ch) || cols[c].has(ch) || boxes[b].has(ch)) return false;
      rows[r].add(ch);
      cols[c].add(ch);
      boxes[b].add(ch);
    }
  }
  return true;
}`,

  'encode-and-decode-strings': `function encode(strs) {
  return strs.map((s) => s.length + '#' + s).join('');
}

function decode(str) {
  const out = [];
  let i = 0;
  while (i < str.length) {
    const hash = str.indexOf('#', i);
    const len = Number(str.slice(i, hash));
    const start = hash + 1;
    out.push(str.slice(start, start + len));
    i = start + len;
  }
  return out;
}`,

  'longest-consecutive-sequence': `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (set.has(n - 1)) continue;
    let cur = n;
    while (set.has(cur)) cur++;
    best = Math.max(best, cur - n);
  }
  return best;
}`,

  'valid-palindrome': `function isPalindrome(s) {
  const isAlnum = (code) =>
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122);
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s.charCodeAt(l))) l++;
    while (l < r && !isAlnum(s.charCodeAt(r))) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++;
    r--;
  }
  return true;
}`,

  'two-sum-ii': `function twoSum(numbers, target) {
  let l = 0;
  let r = numbers.length - 1;
  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++;
    else r--;
  }
  return [];
}`,

  '3sum': `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) break;
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1;
    let r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        out.push([nums[i], nums[l], nums[r]]);
        l++;
        r--;
        while (l < r && nums[l] === nums[l - 1]) l++;
        while (l < r && nums[r] === nums[r + 1]) r--;
      }
    }
  }
  return out;
}`,

  'container-with-most-water': `function maxArea(height) {
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  while (l < r) {
    const h = Math.min(height[l], height[r]);
    best = Math.max(best, h * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,

  'trapping-rain-water': `function trap(height) {
  let l = 0;
  let r = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}`,

  'best-time-stock': `function maxProfit(prices) {
  let minPrice = Infinity;
  let best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else best = Math.max(best, p - minPrice);
  }
  return best;
}`,

  'longest-substring': `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) {
      left = last.get(ch) + 1;
    }
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,

  'longest-repeating-character-replacement': `function characterReplacement(s, k) {
  const count = new Int32Array(26);
  let left = 0;
  let maxFreq = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const idx = s.charCodeAt(right) - 65;
    count[idx]++;
    if (count[idx] > maxFreq) maxFreq = count[idx];
    while (right - left + 1 - maxFreq > k) {
      count[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,

  'permutation-in-string': `function checkInclusion(s1, s2) {
  if (s1.length > s2.length) return false;
  const need = new Int32Array(26);
  const win = new Int32Array(26);
  for (let i = 0; i < s1.length; i++) {
    need[s1.charCodeAt(i) - 97]++;
    win[s2.charCodeAt(i) - 97]++;
  }
  let matches = 0;
  for (let i = 0; i < 26; i++) {
    if (need[i] === win[i]) matches++;
  }
  for (let r = s1.length; r < s2.length; r++) {
    if (matches === 26) return true;
    const addIdx = s2.charCodeAt(r) - 97;
    win[addIdx]++;
    if (win[addIdx] === need[addIdx]) matches++;
    else if (win[addIdx] === need[addIdx] + 1) matches--;

    const remIdx = s2.charCodeAt(r - s1.length) - 97;
    win[remIdx]--;
    if (win[remIdx] === need[remIdx]) matches++;
    else if (win[remIdx] === need[remIdx] - 1) matches--;
  }
  return matches === 26;
}`,

  'minimum-window-substring': `function minWindow(s, t) {
  if (t.length === 0 || s.length < t.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const win = new Map();
  const required = need.size;
  let formed = 0;
  let left = 0;
  let bestLen = Infinity;
  let bestStart = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    win.set(ch, (win.get(ch) ?? 0) + 1);
    if (need.has(ch) && win.get(ch) === need.get(ch)) formed++;
    while (formed === required) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const lch = s[left];
      win.set(lch, win.get(lch) - 1);
      if (need.has(lch) && win.get(lch) < need.get(lch)) formed--;
      left++;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,

  'sliding-window-maximum': `function maxSlidingWindow(nums, k) {
  const dq = [];
  let head = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (head < dq.length && dq[head] <= i - k) head++;
    while (head < dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}`,
};
