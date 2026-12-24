export const solutions = {
  'implement-stack-using-array': `class ArrayStack {
  constructor() {
    this.data = [];
    this.topIdx = -1;
  }

  push(x) {
    this.topIdx++;
    this.data[this.topIdx] = x;
  }

  pop() {
    if (this.topIdx < 0) return -1;
    const val = this.data[this.topIdx];
    this.topIdx--;
    return val;
  }

  top() {
    if (this.topIdx < 0) return -1;
    return this.data[this.topIdx];
  }

  isEmpty() {
    return this.topIdx < 0;
  }
}`,

  'implement-queue-using-array': `class ArrayQueue {
  constructor() {
    this.data = [];
    this.head = 0;
  }

  push(x) {
    this.data.push(x);
  }

  pop() {
    if (this.head >= this.data.length) return -1;
    const val = this.data[this.head];
    this.head++;
    if (this.head === this.data.length) {
      this.data = [];
      this.head = 0;
    }
    return val;
  }

  peek() {
    if (this.head >= this.data.length) return -1;
    return this.data[this.head];
  }

  isEmpty() {
    return this.head >= this.data.length;
  }
}`,

  'implement-stack-using-queues': `class MyStack {
  constructor() {
    this.q = [];
    this.head = 0;
  }

  _size() {
    return this.q.length - this.head;
  }

  _enqueue(x) {
    this.q.push(x);
  }

  _dequeue() {
    const v = this.q[this.head++];
    if (this.head === this.q.length) {
      this.q = [];
      this.head = 0;
    }
    return v;
  }

  push(x) {
    const rot = this._size();
    this._enqueue(x);
    for (let i = 0; i < rot; i++) {
      this._enqueue(this._dequeue());
    }
  }

  pop() {
    return this._dequeue();
  }

  top() {
    return this.q[this.head];
  }

  empty() {
    return this._size() === 0;
  }
}`,

  'implement-queue-using-stacks': `class MyQueue {
  constructor() {
    this.inStack = [];
    this.outStack = [];
  }

  _pour() {
    if (this.outStack.length === 0) {
      while (this.inStack.length > 0) {
        this.outStack.push(this.inStack.pop());
      }
    }
  }

  push(x) {
    this.inStack.push(x);
  }

  pop() {
    this._pour();
    return this.outStack.pop();
  }

  peek() {
    this._pour();
    return this.outStack[this.outStack.length - 1];
  }

  empty() {
    return this.inStack.length === 0 && this.outStack.length === 0;
  }
}`,

  'infix-to-postfix': `function infixToPostfix(s) {
  const prec = { '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 };
  const isOperand = (ch) =>
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9');
  const stack = [];
  const out = [];

  for (const ch of s) {
    if (isOperand(ch)) {
      out.push(ch);
    } else if (ch === '(') {
      stack.push(ch);
    } else if (ch === ')') {
      while (stack.length && stack[stack.length - 1] !== '(') {
        out.push(stack.pop());
      }
      stack.pop();
    } else {
      while (
        stack.length &&
        stack[stack.length - 1] !== '(' &&
        (prec[stack[stack.length - 1]] > prec[ch] ||
          (prec[stack[stack.length - 1]] === prec[ch] && ch !== '^'))
      ) {
        out.push(stack.pop());
      }
      stack.push(ch);
    }
  }

  while (stack.length) {
    out.push(stack.pop());
  }
  return out.join('');
}`,

  'prefix-to-infix': `function prefixToInfix(s) {
  const isOperand = (ch) =>
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9');
  const stack = [];

  for (let i = s.length - 1; i >= 0; i--) {
    const ch = s[i];
    if (isOperand(ch)) {
      stack.push(ch);
    } else {
      const left = stack.pop();
      const right = stack.pop();
      stack.push('(' + left + ch + right + ')');
    }
  }
  return stack[0];
}`,

  'postfix-to-infix': `function postfixToInfix(s) {
  const isOperand = (ch) =>
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9');
  const stack = [];

  for (const ch of s) {
    if (isOperand(ch)) {
      stack.push(ch);
    } else {
      const right = stack.pop();
      const left = stack.pop();
      stack.push('(' + left + ch + right + ')');
    }
  }
  return stack[0];
}`,

  'postfix-to-prefix': `function postfixToPrefix(s) {
  const isOperand = (ch) =>
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9');
  const stack = [];

  for (const ch of s) {
    if (isOperand(ch)) {
      stack.push(ch);
    } else {
      const right = stack.pop();
      const left = stack.pop();
      stack.push(ch + left + right);
    }
  }
  return stack[0];
}`,

  'prefix-to-postfix': `function prefixToPostfix(s) {
  const isOperand = (ch) =>
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9');
  const stack = [];

  for (let i = s.length - 1; i >= 0; i--) {
    const ch = s[i];
    if (isOperand(ch)) {
      stack.push(ch);
    } else {
      const left = stack.pop();
      const right = stack.pop();
      stack.push(left + right + ch);
    }
  }
  return stack[0];
}`,

  'next-greater-element-i': `function nextGreaterElement(nums1, nums2) {
  const nextMap = new Map();
  const stack = [];

  for (const x of nums2) {
    while (stack.length && x > stack[stack.length - 1]) {
      nextMap.set(stack.pop(), x);
    }
    stack.push(x);
  }

  return nums1.map((x) => (nextMap.has(x) ? nextMap.get(x) : -1));
}`,

  'next-greater-element-ii': `function nextGreaterElements(nums) {
  const n = nums.length;
  const ans = new Array(n).fill(-1);
  const stack = [];

  for (let i = 0; i < 2 * n; i++) {
    const cur = nums[i % n];
    while (stack.length && cur > nums[stack[stack.length - 1]]) {
      ans[stack.pop()] = cur;
    }
    if (i < n) stack.push(i);
  }

  return ans;
}`,

  'next-smaller-element': `function nearestSmallerLeft(nums) {
  const ans = [];
  const stack = [];

  for (const x of nums) {
    while (stack.length && stack[stack.length - 1] >= x) {
      stack.pop();
    }
    ans.push(stack.length ? stack[stack.length - 1] : -1);
    stack.push(x);
  }

  return ans;
}`,

  'sum-of-subarray-minimums': `function sumSubarrayMins(arr) {
  const MOD = 1000000007;
  const n = arr.length;
  const left = new Array(n);
  const right = new Array(n);

  let stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && arr[stack[stack.length - 1]] >= arr[i]) {
      stack.pop();
    }
    left[i] = stack.length ? i - stack[stack.length - 1] : i + 1;
    stack.push(i);
  }

  stack = [];
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length && arr[stack[stack.length - 1]] > arr[i]) {
      stack.pop();
    }
    right[i] = stack.length ? stack[stack.length - 1] - i : n - i;
    stack.push(i);
  }

  let total = 0;
  for (let i = 0; i < n; i++) {
    const contrib = ((((arr[i] % MOD) * left[i]) % MOD) * right[i]) % MOD;
    total = (total + contrib) % MOD;
  }
  return total;
}`,

  'asteroid-collision': `function asteroidCollision(asteroids) {
  const stack = [];

  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && stack.length && stack[stack.length - 1] > 0) {
      const top = stack[stack.length - 1];
      if (top < -a) {
        stack.pop();
      } else if (top === -a) {
        stack.pop();
        alive = false;
      } else {
        alive = false;
      }
    }
    if (alive) stack.push(a);
  }

  return stack;
}`,

  'sum-of-subarray-ranges': `function subArrayRanges(nums) {
  const n = nums.length;

  const sumContributions = (isMax) => {
    const left = new Array(n);
    const right = new Array(n);

    let stack = [];
    for (let i = 0; i < n; i++) {
      while (
        stack.length &&
        (isMax
          ? nums[stack[stack.length - 1]] <= nums[i]
          : nums[stack[stack.length - 1]] >= nums[i])
      ) {
        stack.pop();
      }
      left[i] = stack.length ? i - stack[stack.length - 1] : i + 1;
      stack.push(i);
    }

    stack = [];
    for (let i = n - 1; i >= 0; i--) {
      while (
        stack.length &&
        (isMax
          ? nums[stack[stack.length - 1]] < nums[i]
          : nums[stack[stack.length - 1]] > nums[i])
      ) {
        stack.pop();
      }
      right[i] = stack.length ? stack[stack.length - 1] - i : n - i;
      stack.push(i);
    }

    let total = 0;
    for (let i = 0; i < n; i++) {
      total += nums[i] * left[i] * right[i];
    }
    return total;
  };

  return sumContributions(true) - sumContributions(false);
}`,

  'remove-k-digits': `function removeKdigits(num, k) {
  const stack = [];
  let rem = k;

  for (const ch of num) {
    while (rem > 0 && stack.length && stack[stack.length - 1] > ch) {
      stack.pop();
      rem--;
    }
    stack.push(ch);
  }

  while (rem > 0 && stack.length) {
    stack.pop();
    rem--;
  }

  let start = 0;
  while (start < stack.length && stack[start] === '0') {
    start++;
  }
  const res = stack.slice(start).join('');
  return res.length === 0 ? '0' : res;
}`,

  'maximal-rectangle': `function maximalRectangle(matrix) {
  if (!matrix.length || !matrix[0].length) return 0;
  const cols = matrix[0].length;
  const heights = new Array(cols).fill(0);
  let best = 0;

  const largestHistogram = (h) => {
    const stack = [];
    let maxArea = 0;
    for (let i = 0; i <= h.length; i++) {
      const cur = i === h.length ? 0 : h[i];
      while (stack.length && h[stack[stack.length - 1]] > cur) {
        const height = h[stack.pop()];
        const width = stack.length ? i - stack[stack.length - 1] - 1 : i;
        maxArea = Math.max(maxArea, height * width);
      }
      stack.push(i);
    }
    return maxArea;
  };

  for (const row of matrix) {
    for (let c = 0; c < cols; c++) {
      heights[c] = row[c] === '1' ? heights[c] + 1 : 0;
    }
    best = Math.max(best, largestHistogram(heights));
  }

  return best;
}`,

  'online-stock-span': `class StockSpanner {
  constructor() {
    this.stack = [];
  }

  next(price) {
    let span = 1;
    while (this.stack.length && this.stack[this.stack.length - 1][0] <= price) {
      span += this.stack.pop()[1];
    }
    this.stack.push([price, span]);
    return span;
  }
}`,

  'the-celebrity-problem': `function findCelebrity(mat) {
  const n = mat.length;
  let top = 0;
  let down = n - 1;

  while (top < down) {
    if (mat[top][down] === 1) {
      top++;
    } else {
      down--;
    }
  }

  const cand = top;
  for (let i = 0; i < n; i++) {
    if (i === cand) continue;
    if (mat[cand][i] === 1 || mat[i][cand] === 0) return -1;
  }
  return cand;
}`,

  'lfu-cache': `class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.keyToNode = new Map();
    this.freqToList = new Map();
    this.minFreq = 0;
  }

  _makeList() {
    const head = { key: -1, val: -1, freq: 0, prev: null, next: null };
    const tail = { key: -1, val: -1, freq: 0, prev: head, next: null };
    head.next = tail;
    return { head, tail, size: 0 };
  }

  _getList(freq) {
    if (!this.freqToList.has(freq)) {
      this.freqToList.set(freq, this._makeList());
    }
    return this.freqToList.get(freq);
  }

  _removeNode(list, node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
    list.size--;
  }

  _appendNode(list, node) {
    node.prev = list.tail.prev;
    node.next = list.tail;
    list.tail.prev.next = node;
    list.tail.prev = node;
    list.size++;
  }

  _touch(node) {
    const oldFreq = node.freq;
    const oldList = this.freqToList.get(oldFreq);
    this._removeNode(oldList, node);
    if (oldList.size === 0) {
      this.freqToList.delete(oldFreq);
      if (this.minFreq === oldFreq) {
        this.minFreq++;
      }
    }
    node.freq = oldFreq + 1;
    this._appendNode(this._getList(node.freq), node);
  }

  get(key) {
    if (this.capacity === 0 || !this.keyToNode.has(key)) return -1;
    const node = this.keyToNode.get(key);
    this._touch(node);
    return node.val;
  }

  put(key, value) {
    if (this.capacity === 0) return;
    if (this.keyToNode.has(key)) {
      const node = this.keyToNode.get(key);
      node.val = value;
      this._touch(node);
      return;
    }
    if (this.keyToNode.size === this.capacity) {
      const minList = this.freqToList.get(this.minFreq);
      const evicted = minList.head.next;
      this._removeNode(minList, evicted);
      if (minList.size === 0) {
        this.freqToList.delete(this.minFreq);
      }
      this.keyToNode.delete(evicted.key);
    }
    const node = { key, val: value, freq: 1, prev: null, next: null };
    this._appendNode(this._getList(1), node);
    this.keyToNode.set(key, node);
    this.minFreq = 1;
  }
}`
};
