export interface StudyPlanDay {
  day: number;
  title: string;
  problemIds: string[];
}

export interface StudyPlan {
  id: string;
  label: string;
  durationLabel: string;
  category: 'timeline' | 'track';
  description: string;
  days: StudyPlanDay[];
}

export const STUDY_PLANS: StudyPlan[] = [
  {
    id: 'sprint-14',
    label: '14-Day Interview Sprint',
    durationLabel: '14 days · Core 28',
    category: 'timeline',
    description: 'High-leverage revision across every major pattern — 2 problems per day.',
    days: [
      { day: 1, title: 'Hashing Foundations', problemIds: ['contains-duplicate', 'two-sum'] },
      {
        day: 2,
        title: 'Grouping & Frequency',
        problemIds: ['group-anagrams', 'top-k-frequent-elements'],
      },
      {
        day: 3,
        title: 'Prefix & Sequence',
        problemIds: ['product-except-self', 'longest-consecutive-sequence'],
      },
      { day: 4, title: 'Two Pointers', problemIds: ['two-sum-ii', '3sum'] },
      { day: 5, title: 'Sliding Window', problemIds: ['best-time-stock', 'longest-substring'] },
      { day: 6, title: 'Stacks', problemIds: ['valid-parentheses', 'daily-temperatures'] },
      {
        day: 7,
        title: 'Binary Search',
        problemIds: ['binary-search', 'search-in-rotated-sorted-array'],
      },
      {
        day: 8,
        title: 'Linked Lists',
        problemIds: ['reverse-linked-list', 'merge-two-sorted-lists'],
      },
      {
        day: 9,
        title: 'Trees Basics',
        problemIds: ['invert-binary-tree', 'maximum-depth-of-binary-tree'],
      },
      { day: 10, title: 'Trees Depth', problemIds: ['diameter-of-binary-tree', 'same-tree'] },
      {
        day: 11,
        title: 'Heaps & Backtracking',
        problemIds: ['kth-largest-element-in-an-array', 'subsets'],
      },
      { day: 12, title: 'Graphs BFS/DFS', problemIds: ['number-of-islands', 'rotting-oranges'] },
      { day: 13, title: 'Dynamic Programming', problemIds: ['house-robber', 'coin-change'] },
      { day: 14, title: 'Greedy & Intervals', problemIds: ['maximum-subarray', 'merge-intervals'] },
    ],
  },
  {
    id: 'core-30',
    label: '30-Day Core Prep',
    durationLabel: '30 days · Essential 45',
    category: 'timeline',
    description:
      'Balanced month-long roadmap building from Easy fundamentals to interview-grade Medium/Hards.',
    days: [
      {
        day: 1,
        title: 'Arrays Warmup',
        problemIds: ['contains-duplicate', 'valid-anagram', 'two-sum'],
      },
      { day: 2, title: 'Hash Grouping', problemIds: ['group-anagrams', 'top-k-frequent-elements'] },
      {
        day: 3,
        title: 'Products & Runs',
        problemIds: ['product-except-self', 'longest-consecutive-sequence'],
      },
      { day: 4, title: 'Pointer Basics', problemIds: ['valid-palindrome', 'two-sum-ii'] },
      { day: 5, title: 'Pointer Hardening', problemIds: ['3sum', 'container-with-most-water'] },
      { day: 6, title: 'Window Intro', problemIds: ['best-time-stock', 'longest-substring'] },
      {
        day: 7,
        title: 'Window Mastery',
        problemIds: ['longest-repeating-character-replacement', 'permutation-in-string'],
      },
      { day: 8, title: 'Stack Basics', problemIds: ['valid-parentheses', 'min-stack'] },
      { day: 9, title: 'Monotonic Stack', problemIds: ['daily-temperatures', 'car-fleet'] },
      { day: 10, title: 'Binary Search', problemIds: ['binary-search', 'search-a-2d-matrix'] },
      {
        day: 11,
        title: 'Rotated & Answer Search',
        problemIds: ['koko-eating-bananas', 'find-minimum-in-rotated-sorted-array'],
      },
      {
        day: 12,
        title: 'List Pointers',
        problemIds: ['reverse-linked-list', 'merge-two-sorted-lists'],
      },
      {
        day: 13,
        title: 'List Rewiring',
        problemIds: ['reorder-list', 'remove-nth-node-from-end-of-list'],
      },
      {
        day: 14,
        title: 'Tree Warmup',
        problemIds: ['invert-binary-tree', 'maximum-depth-of-binary-tree'],
      },
      {
        day: 15,
        title: 'Tree Structural',
        problemIds: ['diameter-of-binary-tree', 'balanced-binary-tree'],
      },
      { day: 16, title: 'Trie', problemIds: ['implement-trie-prefix-tree'] },
      { day: 17, title: 'Heap', problemIds: ['k-closest-points-to-origin', 'task-scheduler'] },
      {
        day: 18,
        title: 'Backtracking',
        problemIds: ['subsets', 'combination-sum', 'permutations'],
      },
      { day: 19, title: 'Grid Graphs', problemIds: ['number-of-islands', 'max-area-of-island'] },
      { day: 20, title: 'Graph BFS', problemIds: ['rotting-oranges', 'clone-graph'] },
      { day: 21, title: '1-D DP', problemIds: ['climbing-stairs', 'house-robber'] },
      {
        day: 22,
        title: 'DP Strings',
        problemIds: ['longest-palindromic-substring', 'coin-change'],
      },
      { day: 23, title: '2-D DP', problemIds: ['unique-paths', 'longest-common-subsequence'] },
      {
        day: 24,
        title: 'Intervals & Greedy',
        problemIds: ['insert-interval', 'merge-intervals', 'jump-game'],
      },
    ],
  },
  {
    id: 'track-dp-graphs',
    label: 'DP & Graphs Deep Dive',
    durationLabel: 'Curated Track · 18 problems',
    category: 'track',
    description: 'Focused track for the two categories that decide most senior/FAANG onsite loops.',
    days: [
      {
        day: 1,
        title: '1-D Transitions',
        problemIds: [
          'climbing-stairs',
          'min-cost-climbing-stairs',
          'house-robber',
          'house-robber-ii',
        ],
      },
      {
        day: 2,
        title: 'Subsequence & Knapsack',
        problemIds: [
          'coin-change',
          'longest-increasing-subsequence',
          'coin-change-ii',
          'target-sum',
        ],
      },
      {
        day: 3,
        title: '2-D Tables',
        problemIds: ['unique-paths', 'longest-common-subsequence', 'interleaving-string'],
      },
      {
        day: 4,
        title: 'Grid & Clone BFS/DFS',
        problemIds: [
          'number-of-islands',
          'clone-graph',
          'pacific-atlantic-water-flow',
          'rotting-oranges',
        ],
      },
      {
        day: 5,
        title: 'Shortest Paths & Ordering',
        problemIds: ['network-delay-time', 'cheapest-flights-within-k-stops', 'alien-dictionary'],
      },
    ],
  },
  {
    id: 'track-systems-hard',
    label: 'Design & Hard Onsite Track',
    durationLabel: 'Curated Track · 12 problems',
    category: 'track',
    description:
      'Class-design problems and signature Hards (no fake company claims — pure interview rigor).',
    days: [
      {
        day: 1,
        title: 'Data-Structure Design',
        problemIds: [
          'min-stack',
          'time-based-key-value-store',
          'implement-trie-prefix-tree',
          'design-twitter',
        ],
      },
      {
        day: 2,
        title: 'Pointer & Window Hards',
        problemIds: [
          'trapping-rain-water',
          'minimum-window-substring',
          'sliding-window-maximum',
          'largest-rectangle-histogram',
        ],
      },
      {
        day: 3,
        title: 'Graph & Search Hards',
        problemIds: [
          'word-search-ii',
          'swim-in-rising-water',
          'alien-dictionary',
          'reconstruct-itinerary',
        ],
      },
    ],
  },
];

export function computePlanProgress(plan: StudyPlan, solved: Record<string, boolean>) {
  const uniqueIds = [...new Set(plan.days.flatMap((d) => d.problemIds))];
  const done = uniqueIds.filter((id) => Boolean(solved[id])).length;
  return {
    solved: done,
    total: uniqueIds.length,
    pct: uniqueIds.length > 0 ? Math.round((done / uniqueIds.length) * 100) : 0,
  };
}
