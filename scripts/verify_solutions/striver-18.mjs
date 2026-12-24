export const solutions = {
  'minimum-add-to-make-parentheses-valid': `function minAddToMakeValid(s) {
  let open = 0;
  let additions = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      open++;
    } else if (open > 0) {
      open--;
    } else {
      additions++;
    }
  }
  return open + additions;
}`,

  'count-and-say': `function countAndSay(n) {
  let cur = '1';
  for (let step = 1; step < n; step++) {
    const out = [];
    let i = 0;
    while (i < cur.length) {
      let j = i + 1;
      while (j < cur.length && cur[j] === cur[i]) j++;
      out.push(String(j - i), cur[i]);
      i = j;
    }
    cur = out.join('');
  }
  return cur;
}`,

  'repeated-string-match': `function repeatedStringMatch(a, b) {
  if (b.length === 0) return 0;
  const rabinKarp = (text, pat) => {
    const n = text.length;
    const m = pat.length;
    if (m > n) return false;
    const base = 131;
    const mod = 1000000007;
    let pow = 1;
    let patHash = 0;
    let winHash = 0;
    for (let i = 0; i < m; i++) {
      patHash = (patHash * base + pat.charCodeAt(i)) % mod;
      winHash = (winHash * base + text.charCodeAt(i)) % mod;
      if (i > 0) pow = (pow * base) % mod;
    }
    const matchesAt = (start) => {
      for (let k = 0; k < m; k++) {
        if (text[start + k] !== pat[k]) return false;
      }
      return true;
    };
    if (winHash === patHash && matchesAt(0)) return true;
    for (let i = m; i < n; i++) {
      const drop = (text.charCodeAt(i - m) * pow) % mod;
      winHash = ((winHash - drop + mod) * base + text.charCodeAt(i)) % mod;
      if (winHash === patHash && matchesAt(i - m + 1)) return true;
    }
    return false;
  };
  const minReps = Math.ceil(b.length / a.length);
  const baseStr = a.repeat(minReps);
  if (rabinKarp(baseStr, b)) return minReps;
  if (rabinKarp(baseStr + a, b)) return minReps + 1;
  return -1;
}`,

  'find-index-of-first-occurrence': `function strStr(haystack, needle) {
  const m = needle.length;
  if (m === 0) return 0;
  const n = haystack.length;
  if (m > n) return -1;
  const lps = new Int32Array(m);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (needle[i] === needle[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  let hi = 0;
  let ni = 0;
  while (hi < n) {
    if (haystack[hi] === needle[ni]) {
      hi++;
      ni++;
      if (ni === m) return hi - m;
    } else if (ni > 0) {
      ni = lps[ni - 1];
    } else {
      hi++;
    }
  }
  return -1;
}`,

  'z-function-pattern-search': `function searchPattern(text, pattern) {
  const m = pattern.length;
  const n = text.length;
  if (m === 0 || m > n) return [];
  const total = m + 1 + n;
  const combined = new Int32Array(total);
  for (let i = 0; i < m; i++) combined[i] = pattern.charCodeAt(i);
  combined[m] = -1;
  for (let i = 0; i < n; i++) combined[m + 1 + i] = text.charCodeAt(i);
  const z = new Int32Array(total);
  let l = 0;
  let r = 0;
  const matches = [];
  for (let i = 1; i < total; i++) {
    if (i <= r) {
      const k = i - l;
      z[i] = z[k] < r - i + 1 ? z[k] : r - i + 1;
    }
    while (i + z[i] < total && combined[z[i]] === combined[i + z[i]]) {
      z[i]++;
    }
    if (i + z[i] - 1 > r) {
      l = i;
      r = i + z[i] - 1;
    }
    if (i > m && z[i] === m) {
      matches.push(i - m - 1);
    }
  }
  return matches;
}`,

  'longest-happy-prefix': `function longestPrefix(s) {
  const n = s.length;
  if (n <= 1) return '';
  const lps = new Int32Array(n);
  let len = 0;
  let i = 1;
  while (i < n) {
    if (s[i] === s[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  return s.slice(0, lps[n - 1]);
}`,

  'shortest-palindrome': `function shortestPalindrome(s) {
  const n = s.length;
  if (n <= 1) return s;
  const rev = s.split('').reverse().join('');
  const combined = s + '#' + rev;
  const m = combined.length;
  const lps = new Int32Array(m);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (combined[i] === combined[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  const palLen = lps[m - 1];
  return rev.slice(0, n - palLen) + s;
}`,

  'minimum-chars-for-palindrome': `function minCharsToMakePalindrome(s) {
  const n = s.length;
  if (n <= 1) return 0;
  const rev = s.split('').reverse().join('');
  const combined = s + '#' + rev;
  const m = combined.length;
  const lps = new Int32Array(m);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (combined[i] === combined[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  return n - lps[m - 1];
}`,
};
