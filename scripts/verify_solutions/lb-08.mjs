export const solutions = {
  'remove-invalid-parentheses': `function removeInvalidParentheses(s) {
  let remL = 0;
  let remR = 0;
  for (const ch of s) {
    if (ch === '(') {
      remL++;
    } else if (ch === ')') {
      if (remL > 0) remL--;
      else remR++;
    }
  }
  const results = new Set();
  const n = s.length;
  function dfs(i, open, leftLeft, rightLeft, path) {
    if (leftLeft < 0 || rightLeft < 0 || open < 0) return;
    if (leftLeft + rightLeft > n - i) return;
    if (i === n) {
      if (leftLeft === 0 && rightLeft === 0 && open === 0) {
        results.add(path);
      }
      return;
    }
    const ch = s[i];
    if (ch === '(') {
      dfs(i + 1, open, leftLeft - 1, rightLeft, path);
      dfs(i + 1, open + 1, leftLeft, rightLeft, path + ch);
    } else if (ch === ')') {
      dfs(i + 1, open, leftLeft, rightLeft - 1, path);
      dfs(i + 1, open - 1, leftLeft, rightLeft, path + ch);
    } else {
      dfs(i + 1, open, leftLeft, rightLeft, path + ch);
    }
  }
  dfs(0, 0, remL, remR, '');
  return [...results];
}`,

  'knights-tour-exists': `function hasKnightsTour(n, startR, startC) {
  if (n <= 0 || startR < 0 || startR >= n || startC < 0 || startC >= n) return false;
  if (n === 1) return true;
  if (n <= 4) return false;
  if (n % 2 === 1 && (startR + startC) % 2 === 1) return false;

  const dirs = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  const board = Array.from({ length: n }, () => new Array(n).fill(false));
  const total = n * n;

  const degree = (r, c) => {
    let cnt = 0;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !board[nr][nc]) cnt++;
    }
    return cnt;
  };

  function dfs(r, c, visited) {
    if (visited === total) return true;
    const moves = [];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && !board[nr][nc]) {
        moves.push([nr, nc, degree(nr, nc)]);
      }
    }
    moves.sort((a, b) => a[2] - b[2]);
    for (const [nr, nc] of moves) {
      board[nr][nc] = true;
      if (dfs(nr, nc, visited + 1)) return true;
      board[nr][nc] = false;
    }
    return false;
  }

  board[startR][startC] = true;
  return dfs(startR, startC, 1);
}`,

  'tug-of-war-min-diff': `function tugOfWarMinDiff(nums) {
  const n = nums.length;
  const targetSize = Math.floor(n / 2);
  let total = 0;
  for (const x of nums) total += x;
  let best = Infinity;

  function dfs(idx, count, curSum) {
    if (count === targetSize) {
      const diff = Math.abs(total - 2 * curSum);
      if (diff < best) best = diff;
      return;
    }
    if (n - idx < targetSize - count) return;
    dfs(idx + 1, count + 1, curSum + nums[idx]);
    dfs(idx + 1, count, curSum);
  }

  dfs(0, 0, 0);
  return best;
}`,

  'shortest-safe-route-landmines': `function shortestSafeRoute(grid) {
  const rows = grid.length;
  if (rows === 0) return -1;
  const cols = grid[0].length;
  if (cols === 0) return -1;

  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const safe = Array.from({ length: rows }, () => new Array(cols).fill(true));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 0) {
        safe[r][c] = false;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            safe[nr][nc] = false;
          }
        }
      }
    }
  }

  const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  const queue = [];
  for (let r = 0; r < rows; r++) {
    if (safe[r][0]) {
      if (cols === 1) return 1;
      dist[r][0] = 1;
      queue.push([r, 0]);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && safe[nr][nc] && dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        if (nc === cols - 1) return dist[nr][nc];
        queue.push([nr, nc]);
      }
    }
  }
  return -1;
}`,

  'largest-number-in-k-swaps': `function findMaximumNum(s, k) {
  const arr = s.split('');
  const n = arr.length;
  let best = s;

  function dfs(idx, rem) {
    if (rem === 0 || idx === n) return;
    let maxCh = arr[idx];
    for (let j = idx + 1; j < n; j++) {
      if (arr[j] > maxCh) maxCh = arr[j];
    }
    if (maxCh === arr[idx]) {
      dfs(idx + 1, rem);
      return;
    }
    for (let j = n - 1; j > idx; j--) {
      if (arr[j] === maxCh) {
        const tmp = arr[idx];
        arr[idx] = arr[j];
        arr[j] = tmp;
        const cand = arr.join('');
        if (cand > best) best = cand;
        dfs(idx + 1, rem - 1);
        arr[j] = arr[idx];
        arr[idx] = tmp;
      }
    }
  }

  dfs(0, k);
  return best;
}`,

  'path-more-than-k-length': `function hasPathMoreThanK(n, edges, src, k) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const visited = new Array(n).fill(false);

  function dfs(u, dist) {
    if (dist > k) return true;
    for (const [v, w] of adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        if (dfs(v, dist + w)) return true;
        visited[v] = false;
      }
    }
    return false;
  }

  visited[src] = true;
  return dfs(src, 0);
}`,

  'longest-possible-route-matrix': `function longestMatrixRoute(grid, sr, sc, dr, dc) {
  const rows = grid.length;
  if (rows === 0) return -1;
  const cols = grid[0].length;
  if (
    sr < 0 || sr >= rows || sc < 0 || sc >= cols ||
    dr < 0 || dr >= rows || dc < 0 || dc >= cols ||
    grid[sr][sc] === 0 || grid[dr][dc] === 0
  ) {
    return -1;
  }

  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));
  let best = -1;

  function dfs(r, c, steps) {
    if (r === dr && c === dc) {
      if (steps > best) best = steps;
      return;
    }
    for (const [vr, vc] of dirs) {
      const nr = r + vr;
      const nc = c + vc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !visited[nr][nc]) {
        visited[nr][nc] = true;
        dfs(nr, nc, steps + 1);
        visited[nr][nc] = false;
      }
    }
  }

  visited[sr][sc] = true;
  dfs(sr, sc, 0);
  return best;
}`,

  'all-matrix-paths-right-down': `function allRightDownPaths(grid) {
  const rows = grid.length;
  if (rows === 0 || grid[0].length === 0) return [];
  const cols = grid[0].length;
  const res = [];
  const path = [];

  function dfs(r, c) {
    path.push(grid[r][c]);
    if (r === rows - 1 && c === cols - 1) {
      res.push([...path]);
    } else {
      if (r + 1 < rows) dfs(r + 1, c);
      if (c + 1 < cols) dfs(r, c + 1);
    }
    path.pop();
  }

  dfs(0, 0);
  return res;
}`,

  'partition-to-k-equal-sum-subsets': `function canPartitionKSubsets(nums, k) {
  if (k <= 0 || k > nums.length) return false;
  let total = 0;
  for (const x of nums) total += x;
  if (total % k !== 0) return false;
  const target = total / k;
  const sorted = [...nums].sort((a, b) => b - a);
  if (sorted[0] > target) return false;
  const buckets = new Array(k).fill(0);

  function dfs(idx) {
    if (idx === sorted.length) return true;
    const val = sorted[idx];
    for (let b = 0; b < k; b++) {
      if (buckets[b] + val > target) continue;
      if (b > 0 && buckets[b] === buckets[b - 1]) continue;
      buckets[b] += val;
      if (dfs(idx + 1)) return true;
      buckets[b] -= val;
      if (buckets[b] === 0) break;
    }
    return false;
  }

  return dfs(0);
}`,

  'implement-two-stacks-array': `class TwoStacks {
  constructor() {
    this.data = new Array(8);
    this.top1 = -1;
    this.top2 = this.data.length;
  }

  _grow() {
    const oldCap = this.data.length;
    const newCap = oldCap * 2;
    const next = new Array(newCap);
    for (let i = 0; i <= this.top1; i++) next[i] = this.data[i];
    const count2 = oldCap - this.top2;
    const newTop2 = newCap - count2;
    for (let i = 0; i < count2; i++) next[newTop2 + i] = this.data[this.top2 + i];
    this.data = next;
    this.top2 = newTop2;
  }

  push1(x) {
    if (this.top1 + 1 === this.top2) this._grow();
    this.data[++this.top1] = x;
  }

  push2(x) {
    if (this.top1 + 1 === this.top2) this._grow();
    this.data[--this.top2] = x;
  }

  pop1() {
    if (this.top1 < 0) return -1;
    return this.data[this.top1--];
  }

  pop2() {
    if (this.top2 >= this.data.length) return -1;
    return this.data[this.top2++];
  }
}`,

  'middle-element-stack': `class MidStack {
  constructor() {
    this.tail = null;
    this.mid = null;
    this.size = 0;
  }

  push(x) {
    const node = { val: x, prev: this.tail, next: null };
    if (this.tail) this.tail.next = node;
    this.tail = node;
    this.size++;
    if (this.size === 1) {
      this.mid = node;
    } else if (this.size % 2 === 1) {
      this.mid = this.mid.next;
    }
  }

  pop() {
    if (this.size === 0) return -1;
    const val = this.tail.val;
    if (this.size === 1) {
      this.tail = null;
      this.mid = null;
      this.size = 0;
      return val;
    }
    this.tail = this.tail.prev;
    this.tail.next = null;
    this.size--;
    if (this.size % 2 === 0) {
      this.mid = this.mid.prev;
    }
    return val;
  }

  findMiddle() {
    return this.size === 0 ? -1 : this.mid.val;
  }

  deleteMiddle() {
    if (this.size === 0) return -1;
    const node = this.mid;
    const prev = node.prev;
    const next = node.next;
    if (prev) prev.next = next;
    if (next) next.prev = prev;
    if (node === this.tail) this.tail = prev;
    this.size--;
    if (this.size === 0) {
      this.mid = null;
    } else if (this.size % 2 === 1) {
      this.mid = next;
    } else {
      this.mid = prev;
    }
    return node.val;
  }
}`,

  'implement-k-stacks-array': `class KStacks {
  constructor(k, capacity) {
    this.k = k;
    this.arr = new Array(capacity);
    this.top = new Array(k).fill(-1);
    this.next = Array.from({ length: capacity }, (_, i) => (i + 1 < capacity ? i + 1 : -1));
    this.free = capacity > 0 ? 0 : -1;
  }

  push(stackIdx, val) {
    if (this.free === -1 || stackIdx < 0 || stackIdx >= this.k) return false;
    const i = this.free;
    this.free = this.next[i];
    this.next[i] = this.top[stackIdx];
    this.top[stackIdx] = i;
    this.arr[i] = val;
    return true;
  }

  pop(stackIdx) {
    if (stackIdx < 0 || stackIdx >= this.k || this.top[stackIdx] === -1) return -1;
    const i = this.top[stackIdx];
    this.top[stackIdx] = this.next[i];
    this.next[i] = this.free;
    this.free = i;
    return this.arr[i];
  }
}`,

  'reverse-string-using-stack': `function reverseStringStack(s) {
  const stack = [];
  for (let i = 0; i < s.length; i++) stack.push(s[i]);
  let out = '';
  while (stack.length) out += stack.pop();
  return out;
}`,

  'evaluate-infix-expression': `function evaluateInfix(expr) {
  const vals = [];
  const ops = [];
  const prec = (op) => (op === '+' || op === '-' ? 1 : op === '*' || op === '/' ? 2 : 0);
  const apply = () => {
    const b = vals.pop();
    const a = vals.pop();
    const op = ops.pop();
    let res = 0;
    if (op === '+') res = a + b;
    else if (op === '-') res = a - b;
    else if (op === '*') res = a * b;
    else if (op === '/') res = Math.trunc(a / b);
    vals.push(res === 0 ? 0 : res);
  };

  let i = 0;
  const n = expr.length;
  while (i < n) {
    const ch = expr[i];
    if (ch === ' ') {
      i++;
      continue;
    }
    if (ch >= '0' && ch <= '9') {
      let num = 0;
      while (i < n && expr[i] >= '0' && expr[i] <= '9') {
        num = num * 10 + (expr.charCodeAt(i) - 48);
        i++;
      }
      vals.push(num);
      continue;
    }
    if (ch === '(') {
      ops.push(ch);
    } else if (ch === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') apply();
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== '(' && prec(ops[ops.length - 1]) >= prec(ch)) {
        apply();
      }
      ops.push(ch);
    }
    i++;
  }
  while (ops.length) apply();
  const ans = vals.length ? vals[0] : 0;
  return ans === 0 ? 0 : ans;
}`,

  'insert-at-bottom-of-stack': `function insertAtBottom(stack, x) {
  const s = [...stack];
  function helper() {
    if (s.length === 0) {
      s.push(x);
      return;
    }
    const top = s.pop();
    helper();
    s.push(top);
  }
  helper();
  return s;
}`,

  'has-redundant-brackets': `function hasRedundantBrackets(expr) {
  const stack = [];
  for (const ch of expr) {
    if (ch === ' ') continue;
    if (ch !== ')') {
      stack.push(ch);
    } else {
      let hasOp = false;
      while (stack.length && stack[stack.length - 1] !== '(') {
        const top = stack.pop();
        if (top === '+' || top === '-' || top === '*' || top === '/') {
          hasOp = true;
        }
      }
      if (stack.length) stack.pop();
      if (!hasOp) return true;
    }
  }
  return false;
}`,

  'implement-stack-using-deque': `class DequeStack {
  constructor() {
    this.head = null;
    this.tail = null;
  }

  push(x) {
    const node = { val: x, prev: this.tail, next: null };
    if (this.tail) this.tail.next = node;
    else this.head = node;
    this.tail = node;
  }

  pop() {
    if (!this.tail) return -1;
    const val = this.tail.val;
    this.tail = this.tail.prev;
    if (this.tail) this.tail.next = null;
    else this.head = null;
    return val;
  }

  top() {
    return this.tail ? this.tail.val : -1;
  }

  isEmpty() {
    return this.tail === null;
  }
}`,

  'validate-stack-sequences': `function validateStackSequences(pushed, popped) {
  const stack = [];
  let j = 0;
  for (const val of pushed) {
    stack.push(val);
    while (stack.length && j < popped.length && stack[stack.length - 1] === popped[j]) {
      stack.pop();
      j++;
    }
  }
  return j === popped.length;
}`,

  'implement-k-queues-array': `class KQueues {
  constructor(k, capacity) {
    this.k = k;
    this.arr = new Array(capacity);
    this.front = new Array(k).fill(-1);
    this.rear = new Array(k).fill(-1);
    this.next = Array.from({ length: capacity }, (_, i) => (i + 1 < capacity ? i + 1 : -1));
    this.free = capacity > 0 ? 0 : -1;
  }

  enqueue(queueIdx, val) {
    if (this.free === -1 || queueIdx < 0 || queueIdx >= this.k) return false;
    const i = this.free;
    this.free = this.next[i];
    if (this.front[queueIdx] === -1) {
      this.front[queueIdx] = i;
    } else {
      this.next[this.rear[queueIdx]] = i;
    }
    this.next[i] = -1;
    this.rear[queueIdx] = i;
    this.arr[i] = val;
    return true;
  }

  dequeue(queueIdx) {
    if (queueIdx < 0 || queueIdx >= this.k || this.front[queueIdx] === -1) return -1;
    const i = this.front[queueIdx];
    this.front[queueIdx] = this.next[i];
    if (this.front[queueIdx] === -1) {
      this.rear[queueIdx] = -1;
    }
    this.next[i] = this.free;
    this.free = i;
    return this.arr[i];
  }
}`,

  'design-circular-queue': `class MyCircularQueue {
  constructor(k) {
    this.buf = new Array(k);
    this.cap = k;
    this.head = 0;
    this.size = 0;
  }

  enQueue(val) {
    if (this.isFull()) return false;
    this.buf[(this.head + this.size) % this.cap] = val;
    this.size++;
    return true;
  }

  deQueue() {
    if (this.isEmpty()) return false;
    this.head = (this.head + 1) % this.cap;
    this.size--;
    return true;
  }

  Front() {
    return this.isEmpty() ? -1 : this.buf[this.head];
  }

  Rear() {
    return this.isEmpty() ? -1 : this.buf[(this.head + this.size - 1) % this.cap];
  }

  isEmpty() {
    return this.size === 0;
  }

  isFull() {
    return this.size === this.cap;
  }
}`,

  'reverse-queue-recursion': `function reverseQueue(queue) {
  const q = [...queue];
  let head = 0;
  function helper() {
    if (head >= q.length) return;
    const front = q[head++];
    helper();
    q.push(front);
  }
  const n = q.length;
  helper();
  return q.slice(n);
}`,

  'interleave-queue-halves': `function interleaveQueue(queue) {
  const n = queue.length;
  const half = n >> 1;
  const res = [];
  for (let i = 0; i < half; i++) {
    res.push(queue[i], queue[i + half]);
  }
  return res;
}`,

  'check-anagram-levels-binary-trees': `function areLevelsAnagrams(root1, root2) {
  if (!root1 && !root2) return true;
  if (!root1 || !root2) return false;
  const q1 = [root1];
  const q2 = [root2];
  let h1 = 0;
  let h2 = 0;
  while (h1 < q1.length && h2 < q2.length) {
    const size1 = q1.length - h1;
    const size2 = q2.length - h2;
    if (size1 !== size2) return false;
    const freq = new Map();
    for (let i = 0; i < size1; i++) {
      const n1 = q1[h1++];
      freq.set(n1.val, (freq.get(n1.val) || 0) + 1);
      if (n1.left) q1.push(n1.left);
      if (n1.right) q1.push(n1.right);
    }
    for (let i = 0; i < size2; i++) {
      const n2 = q2[h2++];
      const c = freq.get(n2.val);
      if (!c) return false;
      if (c === 1) freq.delete(n2.val);
      else freq.set(n2.val, c - 1);
      if (n2.left) q2.push(n2.left);
      if (n2.right) q2.push(n2.right);
    }
    if (freq.size !== 0) return false;
  }
  return h1 === q1.length && h2 === q2.length;
}`,

  'sum-min-max-window-k': `function sumMinMaxWindows(nums, k) {
  const n = nums.length;
  if (n === 0 || k <= 0 || k > n) return 0;
  const minDq = [];
  const maxDq = [];
  let minHead = 0;
  let maxHead = 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    while (minHead < minDq.length && minDq[minHead] <= i - k) minHead++;
    while (maxHead < maxDq.length && maxDq[maxHead] <= i - k) maxHead++;
    while (minHead < minDq.length && nums[minDq[minDq.length - 1]] >= nums[i]) minDq.pop();
    while (maxHead < maxDq.length && nums[maxDq[maxDq.length - 1]] <= nums[i]) maxDq.pop();
    minDq.push(i);
    maxDq.push(i);
    if (i >= k - 1) {
      sum += nums[minDq[minHead]] + nums[maxDq[maxHead]];
    }
  }
  return sum === 0 ? 0 : sum;
}`,

  'min-sum-squares-after-k-removals': `function minStringValue(s, k) {
  if (k >= s.length) return 0;
  const counts = new Array(26).fill(0);
  let maxFreq = 0;
  for (let i = 0; i < s.length; i++) {
    const idx = s.charCodeAt(i) - 97;
    counts[idx]++;
    if (counts[idx] > maxFreq) maxFreq = counts[idx];
  }
  const bucket = new Array(maxFreq + 1).fill(0);
  for (const c of counts) {
    if (c > 0) bucket[c]++;
  }
  let rem = k;
  for (let f = maxFreq; f > 0 && rem > 0; f--) {
    if (bucket[f] === 0) continue;
    const take = Math.min(bucket[f], rem);
    bucket[f] -= take;
    bucket[f - 1] += take;
    rem -= take;
  }
  let ans = 0;
  for (let f = 1; f <= maxFreq; f++) {
    ans += bucket[f] * f * f;
  }
  return ans;
}`,
};
