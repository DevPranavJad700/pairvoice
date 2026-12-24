export const solutions = {
  'lcm-and-gcd': `function lcmAndGcd(a, b) {
  let x = a;
  let y = b;
  while (y !== 0) {
    const rem = x % y;
    x = y;
    y = rem;
  }
  const g = x;
  const l = (a / g) * b;
  return [l, g];
}`,

  'sum-of-all-divisors-1-to-n': `function sumOfDivisors(n) {
  let total = 0;
  for (let d = 1; d <= n; d++) {
    total += d * Math.floor(n / d);
  }
  return total;
}`,

  'insert-before-value-in-dll': `function insertBeforeValue(head, val, target) {
  if (head === null) return null;

  let cur = head;
  while (cur !== null && cur.val !== target) {
    cur = cur.next;
  }
  if (cur === null) return head;

  const node = { val, prev: cur.prev, next: cur };
  if (cur.prev !== null) {
    cur.prev.next = node;
    cur.prev = node;
    return head;
  }
  cur.prev = node;
  return node;
}`,

  'delete-head-of-dll': `function deleteHead(head) {
  if (head === null || head.next === null) return null;
  const newHead = head.next;
  newHead.prev = null;
  head.next = null;
  return newHead;
}`,

  'delete-tail-of-dll': `function deleteTail(head) {
  if (head === null || head.next === null) return null;
  let cur = head;
  while (cur.next !== null) {
    cur = cur.next;
  }
  const newTail = cur.prev;
  newTail.next = null;
  cur.prev = null;
  return head;
}`,

  'design-browser-history': `class BrowserHistory {
  constructor(homepage) {
    this.history = [homepage];
    this.cur = 0;
    this.end = 0;
  }

  visit(url) {
    this.cur += 1;
    this.history[this.cur] = url;
    this.end = this.cur;
  }

  back(steps) {
    this.cur = Math.max(0, this.cur - steps);
    return this.history[this.cur];
  }

  forward(steps) {
    this.cur = Math.min(this.end, this.cur + steps);
    return this.history[this.cur];
  }
}`,

  'clear-kth-bit': `function clearKthBit(n, k) {
  return n & ~(1 << k);
}`,

  'toggle-kth-bit': `function toggleKthBit(n, k) {
  return n ^ (1 << k);
}`,

  'remove-last-set-bit': `function removeLastSetBit(n) {
  return n === 0 ? 0 : n & (n - 1);
}`,

  'implement-min-heap': `class MinHeap {
  constructor() {
    this.heap = [];
  }

  push(val) {
    this.heap.push(val);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return -1;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return min;
  }

  peek() {
    return this.heap.length === 0 ? -1 : this.heap[0];
  }

  size() {
    return this.heap.length;
  }

  _siftUp(idx) {
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.heap[idx] < this.heap[parent]) {
        const tmp = this.heap[idx];
        this.heap[idx] = this.heap[parent];
        this.heap[parent] = tmp;
        idx = parent;
      } else {
        break;
      }
    }
  }

  _siftDown(idx) {
    const n = this.heap.length;
    while (true) {
      const left = idx * 2 + 1;
      const right = left + 1;
      let smallest = idx;
      if (left < n && this.heap[left] < this.heap[smallest]) smallest = left;
      if (right < n && this.heap[right] < this.heap[smallest]) smallest = right;
      if (smallest === idx) break;
      const tmp = this.heap[idx];
      this.heap[idx] = this.heap[smallest];
      this.heap[smallest] = tmp;
      idx = smallest;
    }
  }
}`,

  'implement-max-heap': `class MaxHeap {
  constructor() {
    this.heap = [];
  }

  push(val) {
    this.heap.push(val);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return -1;
    const max = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return max;
  }

  peek() {
    return this.heap.length === 0 ? -1 : this.heap[0];
  }

  size() {
    return this.heap.length;
  }

  _siftUp(idx) {
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.heap[idx] > this.heap[parent]) {
        const tmp = this.heap[idx];
        this.heap[idx] = this.heap[parent];
        this.heap[parent] = tmp;
        idx = parent;
      } else {
        break;
      }
    }
  }

  _siftDown(idx) {
    const n = this.heap.length;
    while (true) {
      const left = idx * 2 + 1;
      const right = left + 1;
      let largest = idx;
      if (left < n && this.heap[left] > this.heap[largest]) largest = left;
      if (right < n && this.heap[right] > this.heap[largest]) largest = right;
      if (largest === idx) break;
      const tmp = this.heap[idx];
      this.heap[idx] = this.heap[largest];
      this.heap[largest] = tmp;
      idx = largest;
    }
  }
}`,

  'minimum-time-to-burn-binary-tree': `function minTimeToBurn(root, target) {
  if (root === null) return 0;

  const parent = new Map();
  let start = null;
  const q = [root];
  while (q.length > 0) {
    const node = q.shift();
    if (node.val === target) start = node;
    if (node.left !== null) {
      parent.set(node.left, node);
      q.push(node.left);
    }
    if (node.right !== null) {
      parent.set(node.right, node);
      q.push(node.right);
    }
  }

  if (start === null) return 0;

  const visited = new Set([start]);
  let level = [start];
  let minutes = 0;

  while (level.length > 0) {
    const next = [];
    for (const node of level) {
      const neighbors = [node.left, node.right, parent.get(node) ?? null];
      for (const nbr of neighbors) {
        if (nbr !== null && !visited.has(nbr)) {
          visited.add(nbr);
          next.push(nbr);
        }
      }
    }
    if (next.length > 0) minutes += 1;
    level = next;
  }

  return minutes;
}`,

  'morris-inorder-traversal': `function morrisInorder(root) {
  const result = [];
  let curr = root;

  while (curr !== null) {
    if (curr.left === null) {
      result.push(curr.val);
      curr = curr.right;
    } else {
      let pre = curr.left;
      while (pre.right !== null && pre.right !== curr) {
        pre = pre.right;
      }
      if (pre.right === null) {
        pre.right = curr;
        curr = curr.left;
      } else {
        pre.right = null;
        result.push(curr.val);
        curr = curr.right;
      }
    }
  }

  return result;
}`,

  'requirements-for-unique-tree': `function isPossible(a, b) {
  return a !== b && (a === 2 || b === 2);
}`,

  'bst-iterator': `class BSTIterator {
  constructor(preorder) {
    this.stack = [];
    if (!Array.isArray(preorder) || preorder.length === 0) return;

    const root = { val: preorder[0], left: null, right: null };
    const buildStack = [root];
    for (let i = 1; i < preorder.length; i++) {
      const node = { val: preorder[i], left: null, right: null };
      if (node.val < buildStack[buildStack.length - 1].val) {
        buildStack[buildStack.length - 1].left = node;
      } else {
        let parent = null;
        while (buildStack.length > 0 && buildStack[buildStack.length - 1].val < node.val) {
          parent = buildStack.pop();
        }
        parent.right = node;
      }
      buildStack.push(node);
    }

    this._pushLeft(root);
  }

  _pushLeft(node) {
    while (node !== null) {
      this.stack.push(node);
      node = node.left;
    }
  }

  next() {
    const node = this.stack.pop();
    if (node.right !== null) {
      this._pushLeft(node.right);
    }
    return node.val;
  }

  hasNext() {
    return this.stack.length > 0;
  }
}`,

  'disjoint-set-union': `class DisjointSet {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.size = new Array(n).fill(1);
    this.count = n;
  }

  _find(x) {
    let root = x;
    while (this.parent[root] !== root) {
      root = this.parent[root];
    }
    let cur = x;
    while (this.parent[cur] !== root) {
      const next = this.parent[cur];
      this.parent[cur] = root;
      cur = next;
    }
    return root;
  }

  unionByRank(u, v) {
    let ru = this._find(u);
    let rv = this._find(v);
    if (ru === rv) return;
    if (this.rank[ru] < this.rank[rv]) {
      this.parent[ru] = rv;
      this.size[rv] += this.size[ru];
    } else if (this.rank[ru] > this.rank[rv]) {
      this.parent[rv] = ru;
      this.size[ru] += this.size[rv];
    } else {
      this.parent[rv] = ru;
      this.rank[ru] += 1;
      this.size[ru] += this.size[rv];
    }
    this.count -= 1;
  }

  unionBySize(u, v) {
    let ru = this._find(u);
    let rv = this._find(v);
    if (ru === rv) return;
    if (this.size[ru] < this.size[rv]) {
      this.parent[ru] = rv;
      this.size[rv] += this.size[ru];
      if (this.rank[rv] <= this.rank[ru]) this.rank[rv] = this.rank[ru] + 1;
    } else {
      this.parent[rv] = ru;
      this.size[ru] += this.size[rv];
      if (this.rank[ru] <= this.rank[rv]) this.rank[ru] = this.rank[rv] + 1;
    }
    this.count -= 1;
  }

  connected(u, v) {
    return this._find(u) === this._find(v);
  }

  getSize(x) {
    return this.size[this._find(x)];
  }

  getCount() {
    return this.count;
  }
}`,

  'articulation-points': `function articulationPoints(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    if (u === v) continue;
    adj[u].push(v);
    adj[v].push(u);
  }

  const tin = new Array(n).fill(-1);
  const low = new Array(n).fill(0);
  const isAP = new Array(n).fill(false);
  let timer = 0;

  const dfs = (u, parent) => {
    tin[u] = low[u] = timer++;
    let children = 0;

    for (const v of adj[u]) {
      if (v === parent) continue;
      if (tin[v] !== -1) {
        low[u] = Math.min(low[u], tin[v]);
      } else {
        children += 1;
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (parent !== -1 && low[v] >= tin[u]) {
          isAP[u] = true;
        }
      }
    }

    if (parent === -1 && children > 1) {
      isAP[u] = true;
    }
  };

  for (let i = 0; i < n; i++) {
    if (tin[i] === -1) {
      dfs(i, -1);
    }
  }

  const ans = [];
  for (let i = 0; i < n; i++) {
    if (isAP[i]) ans.push(i);
  }
  return ans.length > 0 ? ans : [-1];
}`,
};
