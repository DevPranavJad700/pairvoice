export type VisualizerPatternId =
  | 'hashmap'
  | 'two-pointers'
  | 'sliding-window'
  | 'binary-search'
  | 'stack'
  | 'dp';

export interface VisualizerStep {
  title: string;
  caption: string;
  array?: (number | string)[];
  highlights?: number[];
  matched?: number[];
  dimmed?: number[];
  pointers?: { label: string; index: number }[];
  mapEntries?: [string, string][];
  stack?: string[];
  dpCells?: (number | string)[];
  dpActive?: number;
  dpDeps?: number[];
  variables?: [string, string][];
  best?: string;
}

export interface VisualizerMeta {
  id: VisualizerPatternId;
  label: string;
  defaultInput: string;
  inputHint: string;
}

export const VISUALIZER_PATTERNS: VisualizerMeta[] = [
  {
    id: 'hashmap',
    label: 'Hash Map (Two Sum)',
    defaultInput: '2, 7, 11, 15 | 9',
    inputHint: 'nums | target',
  },
  {
    id: 'two-pointers',
    label: 'Two Pointers (Container)',
    defaultInput: '1, 8, 6, 2, 5, 4, 8, 3, 7',
    inputHint: 'heights (comma-separated)',
  },
  {
    id: 'sliding-window',
    label: 'Sliding Window (Max Sum k)',
    defaultInput: '2, 1, 5, 1, 3, 2 | 3',
    inputHint: 'nums | k',
  },
  {
    id: 'binary-search',
    label: 'Binary Search',
    defaultInput: '-1, 0, 3, 5, 9, 12 | 9',
    inputHint: 'sorted nums | target',
  },
  {
    id: 'stack',
    label: 'Stack (Valid Parens)',
    defaultInput: '({[]})',
    inputHint: 'brackets string',
  },
  {
    id: 'dp',
    label: '1-D DP (Coin Change)',
    defaultInput: '1, 3, 4 | 6',
    inputHint: 'coins | amount (<= 16)',
  },
];

function parseNums(raw: string, fallback: number[], maxLen = 14): number[] {
  const parts = raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  if (parts.length === 0) return fallback;
  return parts.slice(0, maxLen).map((n) => Math.trunc(n));
}

export function buildVisualizerTrace(
  pattern: VisualizerPatternId,
  rawInput?: string
): VisualizerStep[] {
  const text = (rawInput ?? '').trim();

  if (pattern === 'hashmap') {
    const [arrPart, tgtPart] = text.split('|');
    const nums = parseNums(arrPart || '2, 7, 11, 15', [2, 7, 11, 15]);
    const target = Number.isFinite(Number(tgtPart?.trim()))
      ? Math.trunc(Number(tgtPart.trim()))
      : 9;
    const seen = new Map<number, number>();
    const steps: VisualizerStep[] = [
      {
        title: 'Initialize',
        caption: `Scan nums once while keeping seen[value] = index to hit target = ${target}.`,
        array: nums,
        mapEntries: [],
        variables: [['target', String(target)]],
      },
    ];
    for (let i = 0; i < nums.length; i++) {
      const val = nums[i];
      const need = target - val;
      if (seen.has(need)) {
        const j = seen.get(need)!;
        steps.push({
          title: `Match found at [${j}, ${i}]`,
          caption: `need = ${target} - ${val} = ${need} is already in seen at index ${j}. Return [${j}, ${i}].`,
          array: nums,
          pointers: [{ label: 'i', index: i }],
          matched: [j, i],
          mapEntries: [...seen.entries()].map(([k, v]) => [String(k), String(v)]),
          variables: [
            ['nums[i]', String(val)],
            ['need', String(need)],
            ['answer', `[${j}, ${i}]`],
          ],
          best: `[${j}, ${i}]`,
        });
        return steps;
      }
      seen.set(val, i);
      steps.push({
        title: `Store ${val} → ${i}`,
        caption: `need = ${target} - ${val} = ${need} is not in seen yet. Record seen[${val}] = ${i}.`,
        array: nums,
        pointers: [{ label: 'i', index: i }],
        highlights: [i],
        mapEntries: [...seen.entries()].map(([k, v]) => [String(k), String(v)]),
        variables: [
          ['nums[i]', String(val)],
          ['need', String(need)],
        ],
      });
    }
    steps.push({
      title: 'No pair found',
      caption: 'Reached end of array without finding a matching complement.',
      array: nums,
      mapEntries: [...seen.entries()].map(([k, v]) => [String(k), String(v)]),
      best: '[]',
    });
    return steps;
  }

  if (pattern === 'two-pointers') {
    const heights = parseNums(text || '1, 8, 6, 2, 5, 4, 8, 3, 7', [1, 8, 6, 2, 5, 4, 8, 3, 7]).map(
      (n) => Math.max(0, n)
    );
    let l = 0;
    let r = heights.length - 1;
    let bestArea = 0;
    const steps: VisualizerStep[] = [
      {
        title: 'Initialize pointers',
        caption: 'Start l at 0 and r at the last bar. Move whichever side is shorter.',
        array: heights,
        pointers: [
          { label: 'L', index: l },
          { label: 'R', index: r },
        ],
        best: '0',
      },
    ];
    while (l < r) {
      const width = r - l;
      const h = Math.min(heights[l], heights[r]);
      const area = width * h;
      const isBest = area > bestArea;
      if (isBest) bestArea = area;
      const moveLeft = heights[l] <= heights[r];
      steps.push({
        title: isBest ? `New max area: ${area}` : `Area = ${area}`,
        caption: `min(${heights[l]}, ${heights[r]}) × ${width} = ${area}. ${moveLeft ? 'Left is shorter → L++.' : 'Right is shorter → R--.'}`,
        array: heights,
        pointers: [
          { label: 'L', index: l },
          { label: 'R', index: r },
        ],
        highlights: [l, r],
        matched: isBest ? [l, r] : undefined,
        variables: [
          ['width', String(width)],
          ['height', String(h)],
          ['area', String(area)],
        ],
        best: String(bestArea),
      });
      if (moveLeft) l++;
      else r--;
    }
    steps.push({
      title: 'Done',
      caption: `Pointers met. Maximum container area is ${bestArea}.`,
      array: heights,
      best: String(bestArea),
    });
    return steps;
  }

  if (pattern === 'sliding-window') {
    const [arrPart, kPart] = text.split('|');
    const nums = parseNums(arrPart || '2, 1, 5, 1, 3, 2', [2, 1, 5, 1, 3, 2]);
    const kRaw = Number.isFinite(Number(kPart?.trim())) ? Math.trunc(Number(kPart.trim())) : 3;
    const k = Math.max(1, Math.min(nums.length, kRaw));
    let sum = 0;
    let best = -Infinity;
    const steps: VisualizerStep[] = [];
    for (let r = 0; r < nums.length; r++) {
      sum += nums[r];
      const l = Math.max(0, r - k + 1);
      if (r >= k) sum -= nums[r - k];
      const windowIdx = Array.from({ length: r - l + 1 }, (_, i) => l + i);
      const isFull = r >= k - 1;
      const isBest = isFull && sum > best;
      if (isBest) best = sum;
      steps.push({
        title: isFull ? `Window [${l}..${r}] sum = ${sum}` : `Grow window [${l}..${r}]`,
        caption:
          r >= k
            ? `Slide right: add nums[${r}]=${nums[r]}, drop nums[${r - k}]=${nums[r - k]}.`
            : `Add nums[${r}]=${nums[r]} until window reaches size k=${k}.`,
        array: nums,
        pointers: [
          { label: 'L', index: l },
          { label: 'R', index: r },
        ],
        highlights: windowIdx,
        matched: isBest ? windowIdx : undefined,
        variables: [
          ['k', String(k)],
          ['windowSum', String(sum)],
        ],
        best: best === -Infinity ? '—' : String(best),
      });
    }
    return steps;
  }

  if (pattern === 'binary-search') {
    const [arrPart, tgtPart] = text.split('|');
    const nums = parseNums(arrPart || '-1, 0, 3, 5, 9, 12', [-1, 0, 3, 5, 9, 12]).sort(
      (a, b) => a - b
    );
    const target = Number.isFinite(Number(tgtPart?.trim()))
      ? Math.trunc(Number(tgtPart.trim()))
      : 9;
    let lo = 0;
    let hi = nums.length - 1;
    const steps: VisualizerStep[] = [];
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const dimmed = nums.map((_, i) => i).filter((i) => i < lo || i > hi);
      if (nums[mid] === target) {
        steps.push({
          title: `Found target at index ${mid}`,
          caption: `nums[${mid}] == ${target}. Return ${mid}.`,
          array: nums,
          dimmed,
          matched: [mid],
          pointers: [{ label: 'mid', index: mid }],
          variables: [
            ['lo', String(lo)],
            ['mid', String(mid)],
            ['hi', String(hi)],
          ],
          best: String(mid),
        });
        return steps;
      }
      const goRight = nums[mid] < target;
      steps.push({
        title: `Check mid=${mid} (${nums[mid]})`,
        caption: goRight
          ? `${nums[mid]} < ${target}, so discard left half and set lo = ${mid + 1}.`
          : `${nums[mid]} > ${target}, so discard right half and set hi = ${mid - 1}.`,
        array: nums,
        dimmed,
        highlights: [mid],
        pointers: [
          { label: 'lo', index: lo },
          { label: 'mid', index: mid },
          { label: 'hi', index: hi },
        ],
        variables: [
          ['target', String(target)],
          ['nums[mid]', String(nums[mid])],
        ],
      });
      if (goRight) lo = mid + 1;
      else hi = mid - 1;
    }
    steps.push({
      title: 'Target not found',
      caption: `lo (${lo}) crossed hi (${hi}). Return -1.`,
      array: nums,
      dimmed: nums.map((_, i) => i),
      best: '-1',
    });
    return steps;
  }

  if (pattern === 'stack') {
    const s = (text || '({[]})').replace(/\s+/g, '').slice(0, 16);
    const chars = [...s];
    const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
    const stack: string[] = [];
    const steps: VisualizerStep[] = [];
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (!pairs[ch]) {
        stack.push(ch);
        steps.push({
          title: `Push '${ch}'`,
          caption: `Opening bracket at index ${i} — push onto stack.`,
          array: chars,
          highlights: [i],
          pointers: [{ label: 'i', index: i }],
          stack: [...stack],
        });
      } else {
        const top = stack[stack.length - 1];
        if (top !== pairs[ch]) {
          steps.push({
            title: `Mismatch at index ${i}`,
            caption: `Saw '${ch}', expected '${pairs[ch]}' but stack top is ${top ? `'${top}'` : 'empty'}. Return false.`,
            array: chars,
            highlights: [i],
            pointers: [{ label: 'i', index: i }],
            stack: [...stack],
            best: 'false',
          });
          return steps;
        }
        stack.pop();
        steps.push({
          title: `Match & pop '${top}${ch}'`,
          caption: `Closing '${ch}' matches stack top '${top}' — pop it.`,
          array: chars,
          matched: [i],
          pointers: [{ label: 'i', index: i }],
          stack: [...stack],
        });
      }
    }
    const valid = stack.length === 0;
    steps.push({
      title: valid ? 'Valid (stack empty)' : 'Invalid (unclosed brackets)',
      caption: valid
        ? 'Every bracket matched cleanly. Return true.'
        : `Remaining unclosed items in stack: [${stack.join(', ')}]. Return false.`,
      array: chars,
      stack: [...stack],
      best: String(valid),
    });
    return steps;
  }

  // 1-D DP: Coin Change
  const [coinPart, amtPart] = text.split('|');
  const coins = parseNums(coinPart || '1, 3, 4', [1, 3, 4], 6).filter((c) => c > 0);
  const amtRaw = Number.isFinite(Number(amtPart?.trim())) ? Math.trunc(Number(amtPart.trim())) : 6;
  const amount = Math.max(0, Math.min(16, amtRaw));
  const INF = amount + 1;
  const dp = Array<number>(amount + 1).fill(INF);
  dp[0] = 0;
  const steps: VisualizerStep[] = [
    {
      title: 'Base case dp[0] = 0',
      caption: `Coins [${coins.join(', ')}]. Fill minimum coins for sums 1..${amount}.`,
      dpCells: dp.map((v) => (v === INF ? '∞' : v)),
      dpActive: 0,
      variables: [['coins', `[${coins.join(', ')}]`]],
    },
  ];
  for (let a = 1; a <= amount; a++) {
    const deps: number[] = [];
    for (const c of coins) {
      if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
        dp[a] = dp[a - c] + 1;
        deps.push(a - c);
      }
    }
    steps.push({
      title: `dp[${a}] = ${dp[a] === INF ? '∞' : dp[a]}`,
      caption:
        deps.length > 0
          ? `Best transition uses coin(s) from ${deps.map((d) => `dp[${d}]=${dp[d]}`).join(', ')}.`
          : `No coin reaches sum ${a} cleanly.`,
      dpCells: dp.map((v) => (v === INF ? '∞' : v)),
      dpActive: a,
      dpDeps: deps,
      best: dp[amount] === INF ? '-1' : String(dp[amount]),
    });
  }
  return steps;
}

export function defaultPatternForProblem(
  problemId: string,
  topic = '',
  section = ''
): VisualizerPatternId {
  const hay = `${problemId} ${topic} ${section}`.toLowerCase();
  if (hay.includes('binary search') || hay.includes('rotated') || hay.includes('koko')) {
    return 'binary-search';
  }
  if (hay.includes('sliding window') || hay.includes('substring') || hay.includes('window')) {
    return 'sliding-window';
  }
  if (hay.includes('stack') || hay.includes('parenthes') || hay.includes('temperature')) {
    return 'stack';
  }
  if (
    hay.includes('dp') ||
    hay.includes('dynamic') ||
    hay.includes('coin') ||
    hay.includes('rob')
  ) {
    return 'dp';
  }
  if (
    hay.includes('two pointer') ||
    hay.includes('container') ||
    hay.includes('3sum') ||
    hay.includes('rain')
  ) {
    return 'two-pointers';
  }
  return 'hashmap';
}
