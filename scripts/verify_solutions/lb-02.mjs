export const solutions = {
  'reverse-string-chars': `function reverseString(s) {
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    const tmp = s[l];
    s[l] = s[r];
    s[r] = tmp;
    l++;
    r--;
  }
}`,

  'check-valid-shuffle': `function isValidShuffle(first, second, result) {
  let a = first;
  let b = second;
  if (a.length + b.length !== result.length) return false;
  if (b.length > a.length) {
    const tmp = a;
    a = b;
    b = tmp;
  }
  const n = a.length;
  const m = b.length;
  const dp = new Array(m + 1).fill(false);
  dp[0] = true;
  for (let j = 1; j <= m; j++) {
    dp[j] = dp[j - 1] && b[j - 1] === result[j - 1];
  }
  for (let i = 1; i <= n; i++) {
    dp[0] = dp[0] && a[i - 1] === result[i - 1];
    for (let j = 1; j <= m; j++) {
      const ch = result[i + j - 1];
      dp[j] = (dp[j] && a[i - 1] === ch) || (dp[j - 1] && b[j - 1] === ch);
    }
  }
  return dp[m];
}`,

  'split-binary-string-equal-0s-1s': `function maxBalancedSplits(s) {
  let balance = 0;
  let splits = 0;
  for (let i = 0; i < s.length; i++) {
    balance += s[i] === '1' ? 1 : -1;
    if (balance === 0) splits++;
  }
  return balance === 0 && splits > 0 ? splits : -1;
}`,

  'word-wrap-problem': `function wordWrapCost(nums, k) {
  const n = nums.length;
  const dp = new Array(n + 1).fill(Infinity);
  dp[n] = 0;
  for (let i = n - 1; i >= 0; i--) {
    let lineLen = -1;
    for (let j = i; j < n; j++) {
      lineLen += nums[j] + 1;
      if (lineLen > k) break;
      const cost = j === n - 1 ? 0 : (k - lineLen) * (k - lineLen) + dp[j + 1];
      if (cost < dp[i]) dp[i] = cost;
    }
  }
  return dp[0];
}`,

  'sentence-to-mobile-keypad': `function toKeypadSequence(s) {
  const map = [
    '2', '22', '222',
    '3', '33', '333',
    '4', '44', '444',
    '5', '55', '555',
    '6', '66', '666',
    '7', '77', '777', '7777',
    '8', '88', '888',
    '9', '99', '999', '9999',
  ];
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === ' ') out.push('0');
    else out.push(map[ch.charCodeAt(0) - 65]);
  }
  return out.join('');
}`,

  'count-palindromic-subsequences': `function countPalindromicSubseq(s) {
  const MOD = 1000000007;
  const n = s.length;
  if (n === 0) return 0;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        dp[i][j] = (dp[i + 1][j] + dp[i][j - 1] + 1) % MOD;
      } else {
        dp[i][j] = (dp[i + 1][j] + dp[i][j - 1] - dp[i + 1][j - 1] + MOD) % MOD;
      }
    }
  }
  return dp[0][n - 1];
}`,

  'count-word-in-2d-grid': `function countWordInGrid(grid, word) {
  const rows = grid.length;
  if (rows === 0 || word.length === 0) return 0;
  const cols = grid[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c, idx) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return 0;
    if (grid[r][c] !== word[idx]) return 0;
    if (idx === word.length - 1) return 1;
    const saved = grid[r][c];
    grid[r][c] = '#';
    let total = 0;
    for (const [dr, dc] of dirs) {
      total += dfs(r + dr, c + dc, idx + 1);
    }
    grid[r][c] = saved;
    return total;
  };
  let ans = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === word[0]) ans += dfs(r, c, 0);
    }
  }
  return ans;
}`,

  'search-word-in-8-directions': `function searchWord8Dir(grid, word) {
  const rows = grid.length;
  if (rows === 0 || word.length === 0) return [];
  const cols = grid[0].length;
  const dirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== word[0]) continue;
      if (word.length === 1) {
        out.push([r, c]);
        continue;
      }
      for (const [dr, dc] of dirs) {
        let k = 1;
        while (k < word.length) {
          const nr = r + k * dr;
          const nc = c + k * dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) break;
          if (grid[nr][nc] !== word[k]) break;
          k++;
        }
        if (k === word.length) {
          out.push([r, c]);
          break;
        }
      }
    }
  }
  return out;
}`,

  'boyer-moore-pattern-search': `function boyerMooreSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  if (m === 0 || m > n) return [];
  const last = new Map();
  for (let i = 0; i < m; i++) {
    last.set(pattern[i], i);
  }
  const out = [];
  let shift = 0;
  while (shift <= n - m) {
    let j = m - 1;
    while (j >= 0 && pattern[j] === text[shift + j]) j--;
    if (j < 0) {
      out.push(shift);
      if (shift + m < n) {
        const nextIdx = last.has(text[shift + m]) ? last.get(text[shift + m]) : -1;
        shift += m - nextIdx;
      } else {
        shift += 1;
      }
    } else {
      const badIdx = last.has(text[shift + j]) ? last.get(text[shift + j]) : -1;
      shift += Math.max(1, j - badIdx);
    }
  }
  return out;
}`,

  'min-flips-binary-string-alternate': `function minFlipsAlternate(s) {
  let mismatches = 0;
  for (let i = 0; i < s.length; i++) {
    const expected = i % 2 === 0 ? '0' : '1';
    if (s[i] !== expected) mismatches++;
  }
  return Math.min(mismatches, s.length - mismatches);
}`,

  'second-most-repeated-string': `function secondMostRepeated(words) {
  const freq = new Map();
  for (const w of words) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  if (freq.size < 2) return '';
  let firstWord = '';
  let firstCount = -1;
  let secondWord = '';
  let secondCount = -1;
  for (const [word, count] of freq.entries()) {
    if (count > firstCount) {
      secondWord = firstWord;
      secondCount = firstCount;
      firstWord = word;
      firstCount = count;
    } else if (count > secondCount) {
      secondWord = word;
      secondCount = count;
    }
  }
  return secondWord;
}`,

  'min-swaps-for-bracket-balancing': `function minSwapsBracketBalance(s) {
  let open = 0;
  let close = 0;
  let imbalance = 0;
  let swaps = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '[') {
      open++;
      if (imbalance > 0) {
        swaps += imbalance;
        imbalance--;
      }
    } else {
      close++;
      imbalance = close - open;
    }
  }
  return swaps;
}`,

  'restore-ip-addresses': `function restoreIpAddresses(s) {
  const n = s.length;
  if (n < 4 || n > 12) return [];
  const res = [];
  const parts = [];
  const dfs = (start) => {
    const remParts = 4 - parts.length;
    const remChars = n - start;
    if (remChars < remParts || remChars > remParts * 3) return;
    if (remParts === 0) {
      if (start === n) res.push(parts.join('.'));
      return;
    }
    for (let len = 1; len <= 3 && start + len <= n; len++) {
      if (len > 1 && s[start] === '0') break;
      const seg = s.slice(start, start + len);
      if (Number(seg) > 255) continue;
      parts.push(seg);
      dfs(start + len);
      parts.pop();
    }
  };
  dfs(0);
  return res;
}`,

  'smallest-distinct-window': `function smallestDistinctWindow(s) {
  if (s.length === 0) return 0;
  const need = new Set(s).size;
  const counts = new Map();
  let formed = 0;
  let left = 0;
  let best = s.length;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    const next = (counts.get(ch) || 0) + 1;
    counts.set(ch, next);
    if (next === 1) formed++;
    while (formed === need) {
      best = Math.min(best, right - left + 1);
      const lch = s[left];
      const dec = counts.get(lch) - 1;
      counts.set(lch, dec);
      if (dec === 0) formed--;
      left++;
    }
  }
  return best;
}`,

  'remove-consecutive-duplicates': `function removeConsecutiveChars(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (i === 0 || s[i] !== s[i - 1]) out.push(s[i]);
  }
  return out.join('');
}`,

  'customers-without-computer': `function unservedCustomers(computers, events) {
  const state = new Map();
  let occupied = 0;
  let unserved = 0;
  for (let i = 0; i < events.length; i++) {
    const ch = events[i];
    const cur = state.get(ch) || 0;
    if (cur === 0) {
      if (occupied < computers) {
        occupied++;
        state.set(ch, 2);
      } else {
        unserved++;
        state.set(ch, 1);
      }
    } else if (cur === 2) {
      occupied--;
      state.set(ch, 0);
    } else {
      state.set(ch, 0);
    }
  }
  return unserved;
}`,

  'transform-string-move-to-front': `function minMoveToFrontOps(a, b) {
  if (a.length !== b.length) return -1;
  const freq = new Map();
  for (let i = 0; i < a.length; i++) {
    freq.set(a[i], (freq.get(a[i]) || 0) + 1);
    freq.set(b[i], (freq.get(b[i]) || 0) - 1);
  }
  for (const count of freq.values()) {
    if (count !== 0) return -1;
  }
  let i = a.length - 1;
  let j = b.length - 1;
  let ops = 0;
  while (i >= 0) {
    if (a[i] === b[j]) {
      i--;
      j--;
    } else {
      ops++;
      i--;
    }
  }
  return ops;
}`,

  'sentences-from-word-lists': `function buildSentences(lists) {
  if (lists.length === 0) return [];
  for (const row of lists) {
    if (row.length === 0) return [];
  }
  const out = [];
  const path = [];
  const dfs = (idx) => {
    if (idx === lists.length) {
      out.push(path.join(' '));
      return;
    }
    for (const word of lists[idx]) {
      path.push(word);
      dfs(idx + 1);
      path.pop();
    }
  };
  dfs(0);
  return out;
}`,
};
