export interface StressTestCase {
  label: string;
  args: unknown[];
  expected: unknown;
}

export interface StressSuite {
  problemId: string;
  targetComplexity: string;
  timeoutMs: number;
  buildCases: () => StressTestCase[];
}

function range(n: number, start = 0, step = 1): number[] {
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) out[i] = start + i * step;
  return out;
}

function seededShuffle(arr: number[], seed = 1337): number[] {
  const copy = [...arr];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

const STRESS_SUITES: Record<string, StressSuite> = {
  'contains-duplicate': {
    problemId: 'contains-duplicate',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const distinct = range(n);
      const dupEnd = [...distinct];
      dupEnd[n - 1] = 0;
      return [
        { label: '20,000 distinct integers', args: [distinct], expected: false },
        { label: '20,000 integers with duplicate at tail', args: [dupEnd], expected: true },
      ];
    },
  },
  'valid-anagram': {
    problemId: 'valid-anagram',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const block = 'abcdefghijklmnopqrstuvwxyz';
      const s = block.repeat(800);
      const t = 'zyxwvutsrqponmlkjihgfedcba'.repeat(800);
      const tBad = t.slice(0, -1) + 'z';
      return [
        { label: '20,800-char valid anagram', args: [s, t], expected: true },
        { label: '20,800-char single-char mismatch at tail', args: [s, tBad], expected: false },
      ];
    },
  },
  'two-sum': {
    problemId: 'two-sum',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const nums = range(n, 1);
      return [
        {
          label: '20,000 integers, pair at very end',
          args: [nums, n + (n - 1)],
          expected: [n - 2, n - 1],
        },
        {
          label: '20,000 integers, negative complement',
          args: [range(n, -10_000), 19_997],
          expected: [19_998, 19_999],
        },
      ];
    },
  },
  'group-anagrams': {
    problemId: 'group-anagrams',
    targetComplexity: 'O(n · k)',
    timeoutMs: 1500,
    buildCases: () => {
      const groupA = Array.from({ length: 1_000 }, (_, i) => ['abc', 'bca', 'cab'][i % 3]);
      const groupB = Array.from({ length: 1_000 }, (_, i) => ['xyz', 'zyx', 'yxz'][i % 3]);
      return [
        {
          label: '2,000 strings into 2 anagram groups',
          args: [[...groupA, ...groupB]],
          expected: [groupA, groupB],
        },
      ];
    },
  },
  'top-k-frequent-elements': {
    problemId: 'top-k-frequent-elements',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const nums: number[] = [];
      for (let i = 0; i < 4_000; i++) nums.push(1);
      for (let i = 0; i < 3_000; i++) nums.push(2);
      for (let i = 0; i < 2_000; i++) nums.push(3);
      for (let i = 10; i < 11_010; i++) nums.push(i);
      return [{ label: '20,000 integers with top-3 skew', args: [nums, 3], expected: [1, 2, 3] }];
    },
  },
  'product-except-self': {
    problemId: 'product-except-self',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const ones = Array<number>(n).fill(1);
      ones[10_000] = 2;
      const expected = Array<number>(n).fill(2);
      expected[10_000] = 1;
      const smallZero = [0, 2, 3, 4];
      return [
        { label: '20,000 elements with one factor of 2', args: [ones], expected },
        { label: 'Single zero edge case', args: [smallZero], expected: [24, 0, 0, 0] },
      ];
    },
  },
  'longest-consecutive-sequence': {
    problemId: 'longest-consecutive-sequence',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      return [
        {
          label: '20,000 shuffled consecutive integers',
          args: [seededShuffle(range(n))],
          expected: n,
        },
        {
          label: '10,000 duplicated zeros edge case',
          args: [Array<number>(10_000).fill(0)],
          expected: 1,
        },
      ];
    },
  },
  'valid-palindrome': {
    problemId: 'valid-palindrome',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const half = 'a1b2c3! '.repeat(2_500);
      const rev = [...half].reverse().join('');
      return [
        { label: '40,000-char noisy palindrome', args: [half + rev], expected: true },
        { label: '40,000-char mismatch at center', args: [half + 'xy' + rev], expected: false },
      ];
    },
  },
  'two-sum-ii': {
    problemId: 'two-sum-ii',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const nums = range(n, 1);
      return [
        {
          label: '20,000 sorted elements, tail pair',
          args: [nums, n + (n - 1)],
          expected: [n - 1, n],
        },
      ];
    },
  },
  '3sum': {
    problemId: '3sum',
    targetComplexity: 'O(n²)',
    timeoutMs: 1500,
    buildCases: () => {
      const zeros = Array<number>(1_000).fill(0);
      return [{ label: '1,000 zeros deduplication stress', args: [zeros], expected: [[0, 0, 0]] }];
    },
  },
  'container-with-most-water': {
    problemId: 'container-with-most-water',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const h = Array<number>(n).fill(1);
      h[0] = 10_000;
      h[n - 1] = 10_000;
      return [
        { label: '20,000 bars, wide optimal container', args: [h], expected: 10_000 * (n - 1) },
      ];
    },
  },
  'trapping-rain-water': {
    problemId: 'trapping-rain-water',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const h = Array<number>(n).fill(0);
      h[0] = 1_000;
      h[n - 1] = 1_000;
      return [
        { label: '20,000-wide basin', args: [h], expected: 1_000 * (n - 2) },
        { label: 'Strictly increasing (zero trapped)', args: [range(n)], expected: 0 },
      ];
    },
  },
  'best-time-stock': {
    problemId: 'best-time-stock',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const prices = range(n).reverse();
      prices.push(0, 10_000);
      return [
        { label: '20,002 prices, profit at very end', args: [prices], expected: 10_000 },
        { label: '20,000 strictly falling prices', args: [range(n).reverse()], expected: 0 },
      ];
    },
  },
  'longest-repeating-character-replacement': {
    problemId: 'longest-repeating-character-replacement',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const s = 'A'.repeat(10_000) + 'B'.repeat(10_000);
      return [{ label: '20,000 chars, k=10 window', args: [s, 10], expected: 10_010 }];
    },
  },
  'minimum-window-substring': {
    problemId: 'minimum-window-substring',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const s = 'a'.repeat(20_000) + 'bc';
      return [
        { label: '20,002 chars, window at very tail', args: [s, 'abc'], expected: 'abc' },
        { label: '20,000 chars, impossible match', args: ['a'.repeat(20_000), 'ab'], expected: '' },
      ];
    },
  },
  'sliding-window-maximum': {
    problemId: 'sliding-window-maximum',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const k = 5_000;
      const nums = range(n, 1);
      return [
        {
          label: '20,000 increasing, k=5,000 monotonic deque',
          args: [nums, k],
          expected: range(n - k + 1, k),
        },
      ];
    },
  },
  'valid-parentheses': {
    problemId: 'valid-parentheses',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const half = 10_000;
      return [
        {
          label: '20,000 deeply nested parens',
          args: ['('.repeat(half) + ')'.repeat(half)],
          expected: true,
        },
        {
          label: '20,000 parens with single center mismatch',
          args: ['('.repeat(half) + ']' + ')'.repeat(half - 1)],
          expected: false,
        },
      ];
    },
  },
  'daily-temperatures': {
    problemId: 'daily-temperatures',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const dec = range(n, 1).reverse();
      const inc = range(n, 1);
      const expInc = Array<number>(n).fill(1);
      expInc[n - 1] = 0;
      return [
        {
          label: '20,000 strictly decreasing days',
          args: [dec],
          expected: Array<number>(n).fill(0),
        },
        { label: '20,000 strictly increasing days', args: [inc], expected: expInc },
      ];
    },
  },
  'largest-rectangle-histogram': {
    problemId: 'largest-rectangle-histogram',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      return [
        {
          label: '10,000 flat bars of height 5',
          args: [Array<number>(n).fill(5)],
          expected: 5 * n,
        },
        { label: '10,000 ascending bars', args: [range(n, 1)], expected: 5_000 * 5_001 },
      ];
    },
  },
  'binary-search': {
    problemId: 'binary-search',
    targetComplexity: 'O(log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 50_000;
      const nums = range(n, 0, 2);
      return [
        { label: '50,000 sorted elements, tail hit', args: [nums, (n - 1) * 2], expected: n - 1 },
        { label: '50,000 sorted elements, miss', args: [nums, 99_999], expected: -1 },
      ];
    },
  },
  'search-in-rotated-sorted-array': {
    problemId: 'search-in-rotated-sorted-array',
    targetComplexity: 'O(log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 50_000;
      const pivot = 17_321;
      const sorted = range(n, 0, 2);
      const rotated = [...sorted.slice(pivot), ...sorted.slice(0, pivot)];
      return [
        {
          label: '50,000 rotated elements, hit near pivot',
          args: [rotated, sorted[pivot - 1]],
          expected: n - 1,
        },
        { label: '50,000 rotated elements, miss', args: [rotated, 1], expected: -1 },
      ];
    },
  },
  'koko-eating-bananas': {
    problemId: 'koko-eating-bananas',
    targetComplexity: 'O(n log M)',
    timeoutMs: 1500,
    buildCases: () => {
      const piles = Array<number>(10_000).fill(1_000_000);
      return [
        { label: '10,000 piles, exact h=n', args: [piles, 10_000], expected: 1_000_000 },
        { label: '10,000 piles, h=2n', args: [piles, 20_000], expected: 500_000 },
      ];
    },
  },
  'climbing-stairs': {
    problemId: 'climbing-stairs',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'n=45 (kills exponential recursion)', args: [45], expected: 1_836_311_903 },
    ],
  },
  'house-robber': {
    problemId: 'house-robber',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const alt = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 10 : 1));
      return [
        {
          label: '40 houses (kills exponential recursion)',
          args: [Array<number>(40).fill(100)],
          expected: 2_000,
        },
        { label: '10,000 alternating houses', args: [alt], expected: 50_000 },
      ];
    },
  },
  'coin-change': {
    problemId: 'coin-change',
    targetComplexity: 'O(amount · k)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'amount=6,000 non-greedy optimal', args: [[1, 3, 4], 6_000], expected: 1_500 },
      { label: 'amount=9,999 unreachable odd sum', args: [[2, 4, 6], 9_999], expected: -1 },
    ],
  },
  'longest-increasing-subsequence': {
    problemId: 'longest-increasing-subsequence',
    targetComplexity: 'O(n log n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: '2,500 strictly increasing', args: [range(2_500)], expected: 2_500 },
      { label: '2,500 strictly decreasing', args: [range(2_500).reverse()], expected: 1 },
    ],
  },
  'maximum-subarray': {
    problemId: 'maximum-subarray',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const alt = Array.from({ length: 19_999 }, (_, i) => (i % 2 === 0 ? 5 : -2));
      return [
        { label: '19,999 alternating gains/dips', args: [alt], expected: 30_002 },
        {
          label: '20,000 all-negative elements',
          args: [Array<number>(20_000).fill(-5)],
          expected: -5,
        },
      ];
    },
  },
  'jump-game': {
    problemId: 'jump-game',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const trap = Array.from({ length: 5_000 }, (_, i) => (i === 4_999 ? 1 : 4_998 - i));
      return [
        {
          label: '20,000 unit jumps (reachable)',
          args: [Array<number>(20_000).fill(1)],
          expected: true,
        },
        { label: '5,000 zero-pit trap (unreachable)', args: [trap], expected: false },
      ];
    },
  },
  'jump-game-ii': {
    problemId: 'jump-game-ii',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: '20,000 unit jumps', args: [Array<number>(20_000).fill(1)], expected: 19_999 },
      { label: '20,000 stride-2 jumps', args: [Array<number>(20_000).fill(2)], expected: 10_000 },
    ],
  },
  'merge-intervals': {
    problemId: 'merge-intervals',
    targetComplexity: 'O(n log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const overlapping = Array.from({ length: n }, (_, i) => [i, i + 2]);
      const disjoint = Array.from({ length: n }, (_, i) => [i * 2, i * 2 + 1]);
      return [
        {
          label: '10,000 overlapping chain intervals',
          args: [overlapping],
          expected: [[0, n + 1]],
        },
        { label: '10,000 disjoint intervals', args: [disjoint], expected: disjoint },
      ];
    },
  },
  'single-number': {
    problemId: 'single-number',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const half = 9_999;
      const arr = [...range(half, 1), 424_242, ...range(half, 1)];
      return [{ label: '19,999 elements XOR stress', args: [arr], expected: 424_242 }];
    },
  },
  'subarray-sum-equals-k': {
    problemId: 'subarray-sum-equals-k',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const ones = Array<number>(n).fill(1);
      const pm = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 1 : -1));
      return [
        { label: '20,000 ones, k=5', args: [ones, 5], expected: n - 4 },
        { label: '20,000 alternating +1/-1, k=0', args: [pm, 0], expected: 100_000_000 },
      ];
    },
  },
  'longest-substring': {
    problemId: 'longest-substring',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      {
        label: '20,000 repeating abcdefghij chars',
        args: ['abcdefghij'.repeat(2_000)],
        expected: 10,
      },
      { label: '20,000 identical chars', args: ['a'.repeat(20_000)], expected: 1 },
    ],
  },
  'permutation-in-string': {
    problemId: 'permutation-in-string',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      {
        label: '20,005 chars, match at very tail',
        args: ['xyz', 'a'.repeat(20_000) + 'zyx'],
        expected: true,
      },
      { label: '20,000 chars, no match', args: ['ab', 'c'.repeat(20_000)], expected: false },
    ],
  },
  'search-a-2d-matrix': {
    problemId: 'search-a-2d-matrix',
    targetComplexity: 'O(log(m · n))',
    timeoutMs: 1500,
    buildCases: () => {
      const rows = 100;
      const cols = 100;
      const mat = Array.from({ length: rows }, (_, r) => range(cols, r * cols * 2, 2));
      return [
        { label: '100x100 sorted matrix, tail hit', args: [mat, mat[99][99]], expected: true },
        { label: '100x100 sorted matrix, odd miss', args: [mat, 10_001], expected: false },
      ];
    },
  },
  'find-minimum-in-rotated-sorted-array': {
    problemId: 'find-minimum-in-rotated-sorted-array',
    targetComplexity: 'O(log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 50_000;
      const pivot = 31_415;
      const sorted = range(n, 1);
      const rotated = [...sorted.slice(pivot), ...sorted.slice(0, pivot)];
      return [{ label: '50,000 rotated elements', args: [rotated], expected: 1 }];
    },
  },
  'car-fleet': {
    problemId: 'car-fleet',
    targetComplexity: 'O(n log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const pos = range(n, 0, 1);
      const speed = Array<number>(n).fill(1);
      return [
        { label: '10,000 uniform speed fleets', args: [n + 100, pos, speed], expected: n },
        {
          label: '10,000 cars merging into 1 fleet',
          args: [20_000, range(n, 0, 1), Array.from({ length: n }, (_, i) => n + 1 - i)],
          expected: 1,
        },
      ];
    },
  },
  'evaluate-reverse-polish-notation': {
    problemId: 'evaluate-reverse-polish-notation',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const tokens: string[] = ['1'];
      for (let i = 0; i < 5_000; i++) tokens.push('1', '+');
      return [{ label: '10,001-token RPN expression', args: [tokens], expected: 5_001 }];
    },
  },
  'min-cost-climbing-stairs': {
    problemId: 'min-cost-climbing-stairs',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: '10,000 uniform steps', args: [Array<number>(10_000).fill(5)], expected: 25_000 },
      {
        label: '40 steps (kills exponential recursion)',
        args: [Array<number>(40).fill(1)],
        expected: 20,
      },
    ],
  },
  'house-robber-ii': {
    problemId: 'house-robber-ii',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => [
      {
        label: '10,000 alternating ring houses',
        args: [Array.from({ length: 10_000 }, (_, i) => (i % 2 === 0 ? 10 : 1))],
        expected: 50_000,
      },
      {
        label: '10,001 odd ring uniform houses',
        args: [Array<number>(10_001).fill(3)],
        expected: 15_000,
      },
    ],
  },
  'insert-interval': {
    problemId: 'insert-interval',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const disjoint = Array.from({ length: n }, (_, i) => [i * 2, i * 2 + 1]);
      return [
        {
          label: '10,000 intervals merged into one',
          args: [disjoint, [0, n * 2]],
          expected: [[0, n * 2]],
        },
      ];
    },
  },
  'non-overlapping-intervals': {
    problemId: 'non-overlapping-intervals',
    targetComplexity: 'O(n log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const identical = Array.from({ length: n }, () => [0, 10]);
      const disjoint = Array.from({ length: n }, (_, i) => [i * 2, i * 2 + 1]);
      return [
        { label: '10,000 fully overlapping intervals', args: [identical], expected: n - 1 },
        { label: '10,000 disjoint intervals', args: [disjoint], expected: 0 },
      ];
    },
  },
  'meeting-rooms': {
    problemId: 'meeting-rooms',
    targetComplexity: 'O(n log n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const disjoint = Array.from({ length: n }, (_, i) => [i * 2, i * 2 + 1]);
      const overlap = [...disjoint, [n, n + 1]];
      return [
        { label: '10,000 non-overlapping meetings', args: [disjoint], expected: true },
        { label: '10,001 meetings with 1 collision', args: [overlap], expected: false },
      ];
    },
  },
  'gas-station': {
    problemId: 'gas-station',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const gas = Array<number>(n).fill(1);
      const cost = Array<number>(n).fill(1);
      gas[n - 1] = 2;
      cost[n - 2] = 2;
      return [
        { label: '20,000 stations, valid start at tail', args: [gas, cost], expected: n - 1 },
        {
          label: '20,000 stations, impossible total',
          args: [Array<number>(n).fill(1), Array<number>(n).fill(2)],
          expected: -1,
        },
      ];
    },
  },
  'majority-element': {
    problemId: 'majority-element',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const arr = [...range(10_000, 1), ...Array<number>(10_001).fill(99_999)];
      return [
        {
          label: '20,001 elements Boyer-Moore stress',
          args: [seededShuffle(arr)],
          expected: 99_999,
        },
      ];
    },
  },
  'missing-number': {
    problemId: 'missing-number',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 20_000;
      const missing = 12_345;
      const nums = range(n + 1).filter((x) => x !== missing);
      return [
        { label: '20,000 shuffled elements', args: [seededShuffle(nums)], expected: missing },
      ];
    },
  },
  'number-of-1-bits': {
    problemId: 'number-of-1-bits',
    targetComplexity: 'O(1)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'Max signed 31-bit mask', args: [0x7fffffff], expected: 31 },
      { label: 'Zero bits edge case', args: [0], expected: 0 },
    ],
  },
  'counting-bits': {
    problemId: 'counting-bits',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      const expected = new Array<number>(n + 1).fill(0);
      for (let i = 1; i <= n; i++) expected[i] = expected[i >> 1] + (i & 1);
      return [{ label: 'n=10,000 popcount table', args: [n], expected }];
    },
  },
  'reverse-bits': {
    problemId: 'reverse-bits',
    targetComplexity: 'O(1)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'Standard 32-bit pattern', args: [43261596], expected: 964176192 },
      { label: 'Zero edge case', args: [0], expected: 0 },
    ],
  },
  'happy-number': {
    problemId: 'happy-number',
    targetComplexity: 'O(log n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'Large happy number', args: [1_000_000_000], expected: true },
      { label: 'Cycle detection (unhappy)', args: [999_999_999], expected: false },
    ],
  },
  'plus-one': {
    problemId: 'plus-one',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 10_000;
      return [
        {
          label: '10,000 nines full carry cascade',
          args: [Array<number>(n).fill(9)],
          expected: [1, ...Array<number>(n).fill(0)],
        },
      ];
    },
  },
  'powx-n': {
    problemId: 'powx-n',
    targetComplexity: 'O(log n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'Binary exponentiation n=1,000,000', args: [1.0, 1_000_000], expected: 1.0 },
      { label: 'Negative exponent 2^-10', args: [2.0, -10], expected: 1 / 1024 },
    ],
  },
  'unique-paths': {
    problemId: 'unique-paths',
    targetComplexity: 'O(m · n)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: '15x15 grid (kills exponential recursion)', args: [15, 15], expected: 40_116_600 },
      { label: '1x1000 corridor', args: [1, 1_000], expected: 1 },
    ],
  },
  'longest-common-subsequence': {
    problemId: 'longest-common-subsequence',
    targetComplexity: 'O(m · n)',
    timeoutMs: 1500,
    buildCases: () => [
      {
        label: '250x250 identical strings',
        args: ['a'.repeat(250), 'a'.repeat(250)],
        expected: 250,
      },
      { label: '250x250 disjoint strings', args: ['a'.repeat(250), 'b'.repeat(250)], expected: 0 },
    ],
  },
  'coin-change-ii': {
    problemId: 'coin-change-ii',
    targetComplexity: 'O(amount · k)',
    timeoutMs: 1500,
    buildCases: () => [
      { label: 'amount=500 with [1,2,5]', args: [500, [1, 2, 5]], expected: 12_701 },
      { label: 'amount=1,000 unreachable', args: [1_001, [2, 4, 6]], expected: 0 },
    ],
  },
  'reverse-linked-list': {
    problemId: 'reverse-linked-list',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 2_000;
      return [
        { label: '2,000-node list reversal', args: [range(n, 1)], expected: range(n, 1).reverse() },
      ];
    },
  },
  'merge-two-sorted-lists': {
    problemId: 'merge-two-sorted-lists',
    targetComplexity: 'O(n + m)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 1_000;
      return [
        {
          label: 'Two 1,000-node sorted lists',
          args: [range(n, 0, 2), range(n, 1, 2)],
          expected: range(n * 2),
        },
      ];
    },
  },
  'linked-list-cycle': {
    problemId: 'linked-list-cycle',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const n = 2_000;
      const arr = range(n);
      return [
        { label: '2,000-node list with tail→mid cycle', args: [arr, 1_000], expected: true },
        { label: '2,000-node acyclic list', args: [arr, -1], expected: false },
      ];
    },
  },
  'maximum-product-subarray': {
    problemId: 'maximum-product-subarray',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const arr = Array<number>(20_000).fill(1);
      arr[5_000] = -2;
      arr[15_000] = -3;
      arr[19_999] = 5;
      return [
        { label: '20,000 elements with double negative', args: [arr], expected: 30 },
        { label: '20,000 zeros edge case', args: [Array<number>(20_000).fill(0)], expected: 0 },
      ];
    },
  },
  'sort-colors': {
    problemId: 'sort-colors',
    targetComplexity: 'O(n)',
    timeoutMs: 1500,
    buildCases: () => {
      const k = 5_000;
      const sorted = [
        ...Array<number>(k).fill(0),
        ...Array<number>(k).fill(1),
        ...Array<number>(k).fill(2),
      ];
      return [
        { label: '15,000 shuffled 0/1/2 values', args: [seededShuffle(sorted)], expected: sorted },
      ];
    },
  },
};

export function hasStressSuite(problemId: string): boolean {
  return Object.prototype.hasOwnProperty.call(STRESS_SUITES, problemId);
}

export function getStressSuite(problemId: string): StressSuite | undefined {
  return Object.prototype.hasOwnProperty.call(STRESS_SUITES, problemId)
    ? STRESS_SUITES[problemId]
    : undefined;
}

export function listStressSuiteIds(): string[] {
  return Object.keys(STRESS_SUITES);
}
