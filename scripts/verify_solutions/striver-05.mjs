export const solutions = {
  'remove-outermost-parentheses': `function removeOuterParentheses(s) {
  let depth = 0;
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') {
      if (depth > 0) out.push(ch);
      depth++;
    } else {
      depth--;
      if (depth > 0) out.push(ch);
    }
  }
  return out.join('');
}`,

  'reverse-words-in-a-string': `function reverseWords(s) {
  const words = [];
  let i = s.length - 1;
  while (i >= 0) {
    while (i >= 0 && s[i] === ' ') i--;
    if (i < 0) break;
    const end = i;
    while (i >= 0 && s[i] !== ' ') i--;
    words.push(s.slice(i + 1, end + 1));
  }
  return words.join(' ');
}`,

  'largest-odd-number-in-string': `function largestOddNumber(num) {
  for (let i = num.length - 1; i >= 0; i--) {
    if ((num.charCodeAt(i) - 48) % 2 === 1) {
      return num.slice(0, i + 1);
    }
  }
  return '';
}`,

  'longest-common-prefix': `function longestCommonPrefix(strs) {
  if (strs.length === 0) return '';
  const first = strs[0];
  for (let i = 0; i < first.length; i++) {
    const ch = first[i];
    for (let j = 1; j < strs.length; j++) {
      if (i === strs[j].length || strs[j][i] !== ch) {
        return first.slice(0, i);
      }
    }
  }
  return first;
}`,

  'isomorphic-strings': `function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const sToT = new Map();
  const tToS = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i];
    const b = t[i];
    if ((sToT.has(a) && sToT.get(a) !== b) || (tToS.has(b) && tToS.get(b) !== a)) {
      return false;
    }
    sToT.set(a, b);
    tToS.set(b, a);
  }
  return true;
}`,

  'rotate-string': `function rotateString(s, goal) {
  if (s.length !== goal.length) return false;
  return (s + s).includes(goal);
}`,

  'sort-characters-by-frequency': `function frequencySort(s) {
  const freq = new Map();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    freq.set(ch, (freq.get(ch) ?? 0) + 1);
  }
  const buckets = Array.from({ length: s.length + 1 }, () => []);
  for (const [ch, count] of freq.entries()) {
    buckets[count].push(ch);
  }
  const out = [];
  for (let c = s.length; c >= 1; c--) {
    for (const ch of buckets[c]) {
      out.push(ch.repeat(c));
    }
  }
  return out.join('');
}`,

  'maximum-nesting-depth-of-parentheses': `function maxDepth(s) {
  let depth = 0;
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      depth++;
      if (depth > best) best = depth;
    } else if (s[i] === ')') {
      depth--;
    }
  }
  return best;
}`,

  'roman-to-integer': `function romanToInt(s) {
  const values = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = values[s[i]];
    const next = i + 1 < s.length ? values[s[i + 1]] : 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}`,

  'string-to-integer-atoi': `function myAtoi(s) {
  const INT_MAX = 2147483647;
  const INT_MIN = -2147483648;
  const MAX_DIV_10 = 214748364;
  let i = 0;
  const n = s.length;
  while (i < n && s[i] === ' ') i++;
  let sign = 1;
  if (i < n && (s[i] === '+' || s[i] === '-')) {
    sign = s[i] === '-' ? -1 : 1;
    i++;
  }
  let res = 0;
  while (i < n) {
    const d = s.charCodeAt(i) - 48;
    if (d < 0 || d > 9) break;
    if (res > MAX_DIV_10 || (res === MAX_DIV_10 && d > (sign === 1 ? 7 : 8))) {
      return sign === 1 ? INT_MAX : INT_MIN;
    }
    res = res * 10 + d;
    i++;
  }
  return res === 0 ? 0 : sign * res;
}`,

  'count-substrings-with-k-distinct': `function countSubstringsWithKDistinct(s, k) {
  const atMost = (m) => {
    if (m <= 0) return 0;
    const count = new Int32Array(26);
    let left = 0;
    let distinct = 0;
    let total = 0;
    for (let right = 0; right < s.length; right++) {
      const rIdx = s.charCodeAt(right) - 97;
      if (count[rIdx] === 0) distinct++;
      count[rIdx]++;
      while (distinct > m) {
        const lIdx = s.charCodeAt(left) - 97;
        count[lIdx]--;
        if (count[lIdx] === 0) distinct--;
        left++;
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,

  'sum-of-beauty-of-all-substrings': `function beautySum(s) {
  let total = 0;
  const n = s.length;
  for (let i = 0; i < n; i++) {
    const freq = new Int32Array(26);
    for (let j = i; j < n; j++) {
      freq[s.charCodeAt(j) - 97]++;
      let maxF = 0;
      let minF = Infinity;
      for (let c = 0; c < 26; c++) {
        const f = freq[c];
        if (f > 0) {
          if (f > maxF) maxF = f;
          if (f < minF) minF = f;
        }
      }
      total += maxF - minF;
    }
  }
  return total;
}`,

  'integer-to-roman': `function intToRoman(num) {
  const table = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  const out = [];
  for (const [val, sym] of table) {
    while (num >= val) {
      out.push(sym);
      num -= val;
    }
  }
  return out.join('');
}`,
};
