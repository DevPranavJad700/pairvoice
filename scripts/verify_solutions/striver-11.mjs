export const solutions = {
  'check-if-array-is-min-heap': `function isMinHeap(nums) {
  const n = nums.length;
  const lastParent = Math.floor(n / 2) - 1;
  for (let i = 0; i <= lastParent; i++) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < n && nums[i] > nums[left]) return false;
    if (right < n && nums[i] > nums[right]) return false;
  }
  return true;
}`,

  'convert-min-heap-to-max-heap': `function minHeapToMaxHeap(nums) {
  const n = nums.length;
  function siftDown(i) {
    while (true) {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && nums[left] > nums[largest]) largest = left;
      if (right < n && nums[right] > nums[largest]) largest = right;
      if (largest === i) break;
      const tmp = nums[i];
      nums[i] = nums[largest];
      nums[largest] = tmp;
      i = largest;
    }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(i);
  }
}`,

  'kth-smallest-element-in-an-array': `function findKthSmallest(nums, k) {
  class MaxHeap {
    constructor() {
      this.data = [];
    }
    get size() {
      return this.data.length;
    }
    peek() {
      return this.data[0];
    }
    push(val) {
      this.data.push(val);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent] >= this.data[i]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let largest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left] > this.data[largest]) largest = left;
        if (right < n && this.data[right] > this.data[largest]) largest = right;
        if (largest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[largest];
        this.data[largest] = tmp;
        i = largest;
      }
    }
  }

  const heap = new MaxHeap();
  for (const num of nums) {
    if (heap.size < k) {
      heap.push(num);
    } else if (num < heap.peek()) {
      heap.pop();
      heap.push(num);
    }
  }
  return heap.peek();
}`,

  'sort-k-sorted-array': `function sortKSortedArray(nums, k) {
  class MinHeap {
    constructor() {
      this.data = [];
    }
    get size() {
      return this.data.length;
    }
    push(val) {
      this.data.push(val);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent] <= this.data[i]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left] < this.data[smallest]) smallest = left;
        if (right < n && this.data[right] < this.data[smallest]) smallest = right;
        if (smallest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[smallest];
        this.data[smallest] = tmp;
        i = smallest;
      }
    }
  }

  const n = nums.length;
  if (n <= 1) return [...nums];
  const heap = new MinHeap();
  const window = Math.min(n, k + 1);
  for (let i = 0; i < window; i++) {
    heap.push(nums[i]);
  }
  const out = [];
  for (let i = window; i < n; i++) {
    out.push(heap.pop());
    heap.push(nums[i]);
  }
  while (heap.size > 0) {
    out.push(heap.pop());
  }
  return out;
}`,

  'replace-elements-by-rank': `function replaceWithRank(nums) {
  class MinHeap {
    constructor() {
      this.data = [];
    }
    get size() {
      return this.data.length;
    }
    push(item) {
      this.data.push(item);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent][0] <= this.data[i][0]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left][0] < this.data[smallest][0]) smallest = left;
        if (right < n && this.data[right][0] < this.data[smallest][0]) smallest = right;
        if (smallest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[smallest];
        this.data[smallest] = tmp;
        i = smallest;
      }
    }
  }

  const n = nums.length;
  if (n === 0) return [];
  const heap = new MinHeap();
  for (let i = 0; i < n; i++) {
    heap.push([nums[i], i]);
  }
  const result = new Array(n);
  let rank = 0;
  let hasPrev = false;
  let prev = 0;
  while (heap.size > 0) {
    const [val, idx] = heap.pop();
    if (!hasPrev || val !== prev) {
      rank++;
      prev = val;
      hasPrev = true;
    }
    result[idx] = rank;
  }
  return result;
}`,

  'minimum-cost-to-connect-ropes': `function minCostToConnectRopes(ropes) {
  class MinHeap {
    constructor(values) {
      this.data = [...values];
      for (let i = Math.floor(this.data.length / 2) - 1; i >= 0; i--) {
        this._siftDown(i);
      }
    }
    get size() {
      return this.data.length;
    }
    push(val) {
      this.data.push(val);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent] <= this.data[i]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left] < this.data[smallest]) smallest = left;
        if (right < n && this.data[right] < this.data[smallest]) smallest = right;
        if (smallest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[smallest];
        this.data[smallest] = tmp;
        i = smallest;
      }
    }
  }

  if (ropes.length <= 1) return 0;
  const heap = new MinHeap(ropes);
  let totalCost = 0;
  while (heap.size > 1) {
    const first = heap.pop();
    const second = heap.pop();
    const merged = first + second;
    totalCost += merged;
    heap.push(merged);
  }
  return totalCost;
}`,

  'maximum-sum-combinations': `function maxSumCombinations(a, b, k) {
  class MaxHeap {
    constructor() {
      this.data = [];
    }
    get size() {
      return this.data.length;
    }
    push(item) {
      this.data.push(item);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent][0] >= this.data[i][0]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let largest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left][0] > this.data[largest][0]) largest = left;
        if (right < n && this.data[right][0] > this.data[largest][0]) largest = right;
        if (largest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[largest];
        this.data[largest] = tmp;
        i = largest;
      }
    }
  }

  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0 || k <= 0) return [];
  const x = [...a].sort((p, q) => q - p);
  const y = [...b].sort((p, q) => q - p);
  const limit = Math.min(k, m * n);
  const heap = new MaxHeap();
  const seen = new Set();
  const key = (i, j) => i * n + j;

  heap.push([x[0] + y[0], 0, 0]);
  seen.add(key(0, 0));

  const result = [];
  while (result.length < limit && heap.size > 0) {
    const [sum, i, j] = heap.pop();
    result.push(sum);
    if (i + 1 < m) {
      const nk = key(i + 1, j);
      if (!seen.has(nk)) {
        seen.add(nk);
        heap.push([x[i + 1] + y[j], i + 1, j]);
      }
    }
    if (j + 1 < n) {
      const nk = key(i, j + 1);
      if (!seen.has(nk)) {
        seen.add(nk);
        heap.push([x[i] + y[j + 1], i, j + 1]);
      }
    }
  }
  return result;
}`,

  'find-k-pairs-with-smallest-sums': `function kSmallestPairs(nums1, nums2, k) {
  class MinHeap {
    constructor() {
      this.data = [];
    }
    get size() {
      return this.data.length;
    }
    push(item) {
      this.data.push(item);
      this._siftUp(this.data.length - 1);
    }
    pop() {
      const top = this.data[0];
      const last = this.data.pop();
      if (this.data.length > 0) {
        this.data[0] = last;
        this._siftDown(0);
      }
      return top;
    }
    _siftUp(i) {
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.data[parent][0] <= this.data[i][0]) break;
        const tmp = this.data[parent];
        this.data[parent] = this.data[i];
        this.data[i] = tmp;
        i = parent;
      }
    }
    _siftDown(i) {
      const n = this.data.length;
      while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < n && this.data[left][0] < this.data[smallest][0]) smallest = left;
        if (right < n && this.data[right][0] < this.data[smallest][0]) smallest = right;
        if (smallest === i) break;
        const tmp = this.data[i];
        this.data[i] = this.data[smallest];
        this.data[smallest] = tmp;
        i = smallest;
      }
    }
  }

  const m = nums1.length;
  const n = nums2.length;
  if (m === 0 || n === 0 || k <= 0) return [];
  const heap = new MinHeap();
  const rows = Math.min(m, k);
  for (let i = 0; i < rows; i++) {
    heap.push([nums1[i] + nums2[0], i, 0]);
  }
  const result = [];
  while (result.length < k && heap.size > 0) {
    const [, i, j] = heap.pop();
    result.push([nums1[i], nums2[j]]);
    if (j + 1 < n) {
      heap.push([nums1[i] + nums2[j + 1], i, j + 1]);
    }
  }
  return result;
}`,
};
