import type { VisualizerPatternId } from './visualizer';

export interface PatternPlaybook {
  id: string;
  title: string;
  complexity: string;
  visualizer?: VisualizerPatternId;
  summary: string;
  signals: string[];
  traps: string[];
  starterIds: string[];
  jsTemplate: string;
  pyTemplate: string;
}

export const PATTERN_PLAYBOOKS: PatternPlaybook[] = [
  {
    id: 'hash-map',
    title: 'Hash Maps & Sets',
    complexity: 'O(n) time · O(n) space',
    visualizer: 'hashmap',
    summary: 'Trade linear memory for O(1) complement, frequency, or seen-state lookups.',
    signals: [
      'Need to check if a complement, duplicate, or seen value existed before',
      'Group items by canonical signature (counts, sorted key)',
      'Subarray sum equals k using prefix-sum frequencies',
    ],
    traps: [
      'Inserting the current element before checking for its complement (reuses same index)',
      'Forgetting negative numbers or zero counts in frequency maps',
    ],
    starterIds: ['two-sum', 'contains-duplicate', 'group-anagrams', 'longest-consecutive-sequence'],
    jsTemplate: `const seen = new Map();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);
}`,
    pyTemplate: `seen = {}
for i, x in enumerate(nums):
    need = target - x
    if need in seen:
        return [seen[need], i]
    seen[x] = i`,
  },
  {
    id: 'two-pointers',
    title: 'Two Pointers',
    complexity: 'O(n) time · O(1) space',
    visualizer: 'two-pointers',
    summary: 'Move two indices toward each other or in lockstep to prune impossible pairs.',
    signals: [
      'Sorted array pair/triplet sum or palindrome comparison',
      'Area/height optimization from both ends',
      'In-place array partitioning or deduplication',
    ],
    traps: [
      'Not skipping duplicate values in 3Sum-style enumeration',
      'Advancing the wrong pointer (always prove why discarding the side is safe)',
    ],
    starterIds: ['valid-palindrome', 'two-sum-ii', '3sum', 'container-with-most-water'],
    jsTemplate: `let l = 0, r = nums.length - 1;
while (l < r) {
  if (condition(nums[l], nums[r])) {
    l++;
  } else {
    r--;
  }
}`,
    pyTemplate: `l, r = 0, len(nums) - 1
while l < r:
    if condition(nums[l], nums[r]):
        l += 1
    else:
        r -= 1`,
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window',
    complexity: 'O(n) time · O(k) space',
    visualizer: 'sliding-window',
    summary:
      'Maintain a contiguous [l..r] window dynamically instead of restarting at every index.',
    signals: [
      'Longest/shortest contiguous subarray or substring meeting a constraint',
      'Fixed-size k window aggregates or anagram matching',
    ],
    traps: [
      'Updating best answer before shrinking an invalid window (or after shrinking for min-window)',
      'Using an inner loop that forgets to advance l monotonically',
    ],
    starterIds: [
      'best-time-stock',
      'longest-substring',
      'longest-repeating-character-replacement',
      'minimum-window-substring',
    ],
    jsTemplate: `let l = 0;
for (let r = 0; r < arr.length; r++) {
  add(arr[r]);
  while (!isValid()) {
    remove(arr[l++]);
  }
  best = Math.max(best, r - l + 1);
}`,
    pyTemplate: `l = 0
for r, ch in enumerate(arr):
    add(ch)
    while not is_valid():
        remove(arr[l])
        l += 1
    best = max(best, r - l + 1)`,
  },
  {
    id: 'monotonic-stack',
    title: 'Stack & Monotonic Stack',
    complexity: 'O(n) time · O(n) space',
    visualizer: 'stack',
    summary:
      'Store unresolved items in LIFO order to resolve matching delimiters or next greater/smaller elements in one pass.',
    signals: [
      'Balanced brackets, nested evaluation, or undo/path parsing',
      'Next greater/warmer element or largest rectangle in a histogram',
    ],
    traps: [
      'Forgetting to check stack.length > 0 before popping/peeking',
      'Storing values instead of indices when distance or span matters',
    ],
    starterIds: [
      'valid-parentheses',
      'min-stack',
      'daily-temperatures',
      'largest-rectangle-histogram',
    ],
    jsTemplate: `const st = [];
for (let i = 0; i < nums.length; i++) {
  while (st.length && nums[i] > nums[st[st.length - 1]]) {
    const idx = st.pop();
    ans[idx] = i - idx;
  }
  st.push(i);
}`,
    pyTemplate: `st = []
for i, x in enumerate(nums):
    while st and x > nums[st[-1]]:
        idx = st.pop()
        ans[idx] = i - idx
    st.append(i)`,
  },
  {
    id: 'binary-search',
    title: 'Binary Search & Search on Answer',
    complexity: 'O(log n) or O(n log M)',
    visualizer: 'binary-search',
    summary: 'Halve a monotonic search space — either sorted indices or feasible answer values.',
    signals: [
      'Sorted or rotated sorted array lookup',
      'Find minimum speed/capacity/time such that feasible(mid) is true',
    ],
    traps: [
      'Off-by-one loops with lo < hi vs lo <= hi',
      'Returning the wrong boundary (lo vs hi) when searching for the first true value',
    ],
    starterIds: [
      'binary-search',
      'search-in-rotated-sorted-array',
      'find-minimum-in-rotated-sorted-array',
      'koko-eating-bananas',
    ],
    jsTemplate: `let lo = minAns, hi = maxAns;
while (lo < hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  if (feasible(mid)) hi = mid;
  else lo = mid + 1;
}
return lo;`,
    pyTemplate: `lo, hi = min_ans, max_ans
while lo < hi:
    mid = lo + (hi - lo) // 2
    if feasible(mid):
        hi = mid
    else:
        lo = mid + 1
return lo`,
  },
  {
    id: 'linked-list',
    title: 'Linked Lists (Fast/Slow & Rewiring)',
    complexity: 'O(n) time · O(1) space',
    summary: 'Use dummy heads, prev/cur/next reversal, and Floyd’s tortoise-hare pointers safely.',
    signals: [
      'In-place reversal, merging, reordering, or removing nth from end',
      'Cycle detection or finding the midpoint without extra memory',
    ],
    traps: [
      'Losing cur.next before reassigning pointers',
      'Forgetting null checks on fast and fast.next or handling single-node lists',
    ],
    starterIds: [
      'reverse-linked-list',
      'merge-two-sorted-lists',
      'reorder-list',
      'remove-nth-node-from-end-of-list',
    ],
    jsTemplate: `let prev = null, cur = head;
while (cur) {
  const nxt = cur.next;
  cur.next = prev;
  prev = cur;
  cur = nxt;
}
return prev;`,
    pyTemplate: `prev, cur = None, head
while cur:
    nxt = cur.next
    cur.next = prev
    prev = cur
    cur = nxt
return prev`,
  },
  {
    id: 'trees',
    title: 'Trees (DFS & BFS)',
    complexity: 'O(n) time · O(h) / O(w) space',
    summary:
      'Break tree questions into clean postorder return values, preorder state passing, or level-order queues.',
    signals: [
      'Height, diameter, balanced check, LCA, or subtree comparison',
      'Level-order traversal or BST invariant validation',
    ],
    traps: [
      'Validating BST only against immediate children instead of (min, max) bounds',
      'Confusing height in edges vs height in nodes',
    ],
    starterIds: [
      'invert-binary-tree',
      'maximum-depth-of-binary-tree',
      'diameter-of-binary-tree',
      'same-tree',
    ],
    jsTemplate: `function dfs(node) {
  if (!node) return baseValue;
  const left = dfs(node.left);
  const right = dfs(node.right);
  return combine(node.val, left, right);
}`,
    pyTemplate: `def dfs(node):
    if not node:
        return base_value
    left = dfs(node.left)
    right = dfs(node.right)
    return combine(node.val, left, right)`,
  },
  {
    id: 'heap',
    title: 'Heap / Priority Queue',
    complexity: 'O(n log k) time · O(k) space',
    summary:
      'Keep a bounded min/max heap to pull top-k items or schedule next highest priority events.',
    signals: [
      'Top-K frequent, Kth largest, K closest, or streaming median',
      'Task scheduling or merging K sorted lists',
    ],
    traps: [
      'Using a max-heap of size n when a min-heap of size k beats it',
      'Re-inserting cooled-down tasks before checking remaining count > 0',
    ],
    starterIds: [
      'kth-largest-element-in-a-stream',
      'last-stone-weight',
      'k-closest-points-to-origin',
      'task-scheduler',
    ],
    jsTemplate: `// Keep a min-heap of size k
for (const x of nums) {
  heap.push(x);
  if (heap.size() > k) heap.pop();
}
return heap.peek();`,
    pyTemplate: `import heapq
heap = []
for x in nums:
    heapq.heappush(heap, x)
    if len(heap) > k:
        heapq.heappop(heap)
return heap[0]`,
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    complexity: 'Exponential · O(n) stack',
    summary:
      'Explore decision trees via choose → recurse → undo while pruning duplicate branches early.',
    signals: [
      'Generate all subsets, permutations, combinations, or board paths',
      'Constraint satisfaction (N-Queens, Sudoku, Word Search)',
    ],
    traps: [
      'Pushing a live reference to path instead of a shallow copy [...path]',
      'Skipping duplicate pruning after sorting when input contains duplicates',
    ],
    starterIds: ['subsets', 'combination-sum', 'permutations', 'word-search'],
    jsTemplate: `function backtrack(start, path) {
  if (isSolution(path)) {
    res.push([...path]);
    return;
  }
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]);
    backtrack(i + 1, path);
    path.pop();
  }
}`,
    pyTemplate: `def backtrack(start, path):
    if is_solution(path):
        res.append(path[:])
        return
    for i in range(start, len(nums)):
        path.append(nums[i])
        backtrack(i + 1, path)
        path.pop()`,
  },
  {
    id: 'graphs',
    title: 'Graphs (BFS / DFS / Shortest Path)',
    complexity: 'O(V + E) or O(E log V)',
    summary:
      'Model grids, dependencies, and networks with visited guards, multi-source BFS, topological sort, or Dijkstra.',
    signals: [
      'Connected components / islands in a grid or adjacency list',
      'Minimum steps/time to spread (multi-source BFS) or prerequisite ordering',
    ],
    traps: [
      'Marking nodes visited on pop instead of push (duplicates blow up BFS queue)',
      'Forgetting cycle detection in topological sort or graph cloning',
    ],
    starterIds: ['number-of-islands', 'clone-graph', 'rotting-oranges', 'network-delay-time'],
    jsTemplate: `const q = [...sources];
let steps = 0;
while (q.length) {
  for (let s = q.length; s > 0; s--) {
    const node = q.shift();
    for (const nxt of neighbors(node)) {
      if (visited.has(nxt)) continue;
      visited.add(nxt);
      q.push(nxt);
    }
  }
  steps++;
}`,
    pyTemplate: `from collections import deque
q = deque(sources)
steps = 0
while q:
    for _ in range(len(q)):
        node = q.popleft()
        for nxt in neighbors(node):
            if nxt not in visited:
                visited.add(nxt)
                q.append(nxt)
    steps += 1`,
  },
  {
    id: 'dp',
    title: 'Dynamic Programming (1-D / 2-D)',
    complexity: 'States × Transitions',
    visualizer: 'dp',
    summary:
      'Define minimal subproblem state, base cases, and recurrence order — then compress space when possible.',
    signals: [
      'Count ways or find min/max cost with overlapping subproblems',
      'Choices at index i depend on previous indices or remaining capacity/amount',
    ],
    traps: [
      'Greedy failing on non-canonical cases (e.g. Coin Change [1,3,4], target 6)',
      'Wrong loop direction in 0/1 knapsack vs unbounded knapsack',
    ],
    starterIds: ['climbing-stairs', 'house-robber', 'coin-change', 'longest-common-subsequence'],
    jsTemplate: `const dp = Array(n + 1).fill(INIT);
dp[0] = BASE;
for (let i = 1; i <= n; i++) {
  for (const choice of choices) {
    if (i >= choice) dp[i] = Math.min(dp[i], dp[i - choice] + 1);
  }
}
return dp[n];`,
    pyTemplate: `dp = [INIT] * (n + 1)
dp[0] = BASE
for i in range(1, n + 1):
    for choice in choices:
        if i >= choice:
            dp[i] = min(dp[i], dp[i - choice] + 1)
return dp[n]`,
  },
  {
    id: 'intervals-greedy',
    title: 'Intervals & Greedy',
    complexity: 'O(n log n) time',
    summary:
      'Sort by start or end time, then merge overlaps or pick the earliest-finishing interval safely.',
    signals: [
      'Merge overlapping intervals, insert interval, or count minimum meeting rooms',
      'Reachability / jump counts or local optimal choices that stay globally valid',
    ],
    traps: [
      'Sorting by start time when interval removal needs end-time sorting',
      'Forgetting touching boundaries (<= vs <) in overlap checks',
    ],
    starterIds: ['merge-intervals', 'insert-interval', 'non-overlapping-intervals', 'jump-game'],
    jsTemplate: `intervals.sort((a, b) => a[0] - b[0]);
const out = [intervals[0]];
for (let i = 1; i < intervals.length; i++) {
  const last = out[out.length - 1];
  if (intervals[i][0] <= last[1]) last[1] = Math.max(last[1], intervals[i][1]);
  else out.push(intervals[i]);
}`,
    pyTemplate: `intervals.sort(key=lambda x: x[0])
out = [intervals[0]]
for start, end in intervals[1:]:
    if start <= out[-1][1]:
        out[-1][1] = max(out[-1][1], end)
    else:
        out.append([start, end])`,
  },
];
