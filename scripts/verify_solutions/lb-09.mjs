export const solutions = {
  'heap-sort': `function heapSort(nums) {
  const n = nums.length;
  const siftDown = (start, size) => {
    let i = start;
    while (true) {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < size && nums[left] > nums[largest]) largest = left;
      if (right < size && nums[right] > nums[largest]) largest = right;
      if (largest === i) break;
      const tmp = nums[i];
      nums[i] = nums[largest];
      nums[largest] = tmp;
      i = largest;
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(i, n);
  }
  for (let end = n - 1; end > 0; end--) {
    const tmp = nums[0];
    nums[0] = nums[end];
    nums[end] = tmp;
    siftDown(0, end);
  }
}`,

  'k-largest-elements': `function kLargest(nums, k) {
  if (k === 0) return [];
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heap[l] < heap[smallest]) smallest = l;
        if (r < n && heap[r] < heap[smallest]) smallest = r;
        if (smallest === i) break;
        const tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };
  for (const x of nums) {
    if (heap.length < k) {
      push(x);
    } else if (x > heap[0]) {
      pop();
      push(x);
    }
  }
  const out = [];
  while (heap.length > 0) out.push(pop());
  out.reverse();
  return out;
}`,

  'merge-k-sorted-arrays': `function mergeKSortedArrays(arrays) {
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heap[l][0] < heap[smallest][0]) smallest = l;
        if (r < n && heap[r][0] < heap[smallest][0]) smallest = r;
        if (smallest === i) break;
        const tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };
  for (let i = 0; i < arrays.length; i++) {
    if (arrays[i].length > 0) push([arrays[i][0], i, 0]);
  }
  const res = [];
  while (heap.length > 0) {
    const [val, ai, ei] = pop();
    res.push(val);
    if (ei + 1 < arrays[ai].length) {
      push([arrays[ai][ei + 1], ai, ei + 1]);
    }
  }
  return res;
}`,

  'merge-two-binary-max-heaps': `function mergeMaxHeaps(a, b) {
  const merged = [...a, ...b];
  const n = merged.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    let cur = i;
    while (true) {
      let largest = cur;
      const left = 2 * cur + 1;
      const right = 2 * cur + 2;
      if (left < n && merged[left] > merged[largest]) largest = left;
      if (right < n && merged[right] > merged[largest]) largest = right;
      if (largest === cur) break;
      const tmp = merged[cur];
      merged[cur] = merged[largest];
      merged[largest] = tmp;
      cur = largest;
    }
  }
  return merged;
}`,

  'kth-largest-sum-subarray': `function kthLargestSubarraySum(nums, k) {
  const heap = [];
  const push = (val) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heap[l] < heap[smallest]) smallest = l;
        if (r < n && heap[r] < heap[smallest]) smallest = r;
        if (smallest === i) break;
        const tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };
  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (heap.length < k) {
        push(sum);
      } else if (sum > heap[0]) {
        pop();
        push(sum);
      }
    }
  }
  return heap[0];
}`,

  'reorganize-string': `function reorganizeString(s) {
  if (s.length === 0) return '';
  const freq = new Map();
  let maxFreq = 0;
  for (const ch of s) {
    const c = (freq.get(ch) || 0) + 1;
    freq.set(ch, c);
    if (c > maxFreq) maxFreq = c;
  }
  if (maxFreq > Math.ceil(s.length / 2)) return '';
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] >= heap[i][0]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        let largest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heap[l][0] > heap[largest][0]) largest = l;
        if (r < n && heap[r][0] > heap[largest][0]) largest = r;
        if (largest === i) break;
        const tmp = heap[i];
        heap[i] = heap[largest];
        heap[largest] = tmp;
        i = largest;
      }
    }
    return top;
  };
  for (const [ch, count] of freq.entries()) push([count, ch]);
  const out = [];
  let prev = null;
  while (heap.length > 0) {
    const [count, ch] = pop();
    out.push(ch);
    if (prev && prev[0] > 0) push(prev);
    prev = count - 1 > 0 ? [count - 1, ch] : null;
  }
  return out.join('');
}`,

  'smallest-range-k-lists': `function smallestRangeKLists(lists) {
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      const n = heap.length;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && heap[l][0] < heap[smallest][0]) smallest = l;
        if (r < n && heap[r][0] < heap[smallest][0]) smallest = r;
        if (smallest === i) break;
        const tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };
  let curMax = -Infinity;
  for (let i = 0; i < lists.length; i++) {
    const val = lists[i][0];
    push([val, i, 0]);
    if (val > curMax) curMax = val;
  }
  let bestL = heap[0][0];
  let bestR = curMax;
  while (true) {
    const [curMin, li, ei] = pop();
    if (curMax - curMin < bestR - bestL || (curMax - curMin === bestR - bestL && curMin < bestL)) {
      bestL = curMin;
      bestR = curMax;
    }
    if (ei + 1 === lists[li].length) break;
    const nextVal = lists[li][ei + 1];
    if (nextVal > curMax) curMax = nextVal;
    push([nextVal, li, ei + 1]);
  }
  return [bestL, bestR];
}`,

  'is-binary-tree-heap': `function isBinaryTreeHeap(root) {
  if (!root) return true;
  const q = [root];
  let head = 0;
  let seenNull = false;
  while (head < q.length) {
    const node = q[head++];
    for (const child of [node.left, node.right]) {
      if (!child) {
        seenNull = true;
      } else {
        if (seenNull || child.val > node.val) return false;
        q.push(child);
      }
    }
  }
  return true;
}`,

  'convert-bst-to-min-heap': `function bstToMinHeap(root) {
  const vals = [];
  const inorder = (node) => {
    if (!node) return;
    inorder(node.left);
    vals.push(node.val);
    inorder(node.right);
  };
  inorder(root);
  let idx = 0;
  const preorder = (node) => {
    if (!node) return;
    node.val = vals[idx++];
    preorder(node.left);
    preorder(node.right);
  };
  preorder(root);
  return root;
}`,

  'min-sum-from-digits': `function minSumTwoNumbers(digits) {
  const counts = new Array(10).fill(0);
  for (const d of digits) counts[d]++;
  const a = [];
  const b = [];
  let turn = 0;
  for (let d = 0; d <= 9; d++) {
    while (counts[d] > 0) {
      if (turn === 0) a.push(d);
      else b.push(d);
      turn ^= 1;
      counts[d]--;
    }
  }
  let i = a.length - 1;
  let j = b.length - 1;
  let carry = 0;
  const rev = [];
  while (i >= 0 || j >= 0 || carry > 0) {
    const sum = (i >= 0 ? a[i--] : 0) + (j >= 0 ? b[j--] : 0) + carry;
    rev.push(sum % 10);
    carry = Math.floor(sum / 10);
  }
  while (rev.length > 1 && rev[rev.length - 1] === 0) rev.pop();
  if (rev.length === 0) return '0';
  rev.reverse();
  return rev.join('');
}`,

  'shortest-unique-prefix': `function shortestUniquePrefixes(words) {
  const root = { children: Object.create(null), count: 0 };
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      if (!node.children[ch]) {
        node.children[ch] = { children: Object.create(null), count: 0 };
      }
      node = node.children[ch];
      node.count++;
    }
  }
  const res = [];
  for (const w of words) {
    let node = root;
    let i = 0;
    while (i < w.length) {
      node = node.children[w[i]];
      i++;
      if (node.count === 1) break;
    }
    res.push(w.slice(0, i));
  }
  return res;
}`,

  'phone-directory-suggestions': `function phoneDirectory(contacts, query) {
  const root = { children: new Array(26).fill(null), isEnd: false };
  for (const word of contacts) {
    let node = root;
    for (let i = 0; i < word.length; i++) {
      const idx = word.charCodeAt(i) - 97;
      if (!node.children[idx]) {
        node.children[idx] = { children: new Array(26).fill(null), isEnd: false };
      }
      node = node.children[idx];
    }
    node.isEnd = true;
  }
  const collect = (node, buf, out) => {
    if (node.isEnd) out.push(buf.join(''));
    for (let c = 0; c < 26; c++) {
      if (node.children[c]) {
        buf.push(String.fromCharCode(97 + c));
        collect(node.children[c], buf, out);
        buf.pop();
      }
    }
  };
  const res = [];
  let node = root;
  const prefix = [];
  for (let i = 0; i < query.length; i++) {
    const ch = query[i];
    const idx = query.charCodeAt(i) - 97;
    if (!node || !node.children[idx]) {
      node = null;
      res.push(['0']);
      continue;
    }
    node = node.children[idx];
    prefix.push(ch);
    const out = [];
    collect(node, prefix, out);
    res.push(out);
  }
  return res;
}`,

  'unique-rows-boolean-matrix': `function uniqueBooleanRows(mat) {
  const root = { c0: null, c1: null, isEnd: false };
  const out = [];
  for (const row of mat) {
    let node = root;
    for (let j = 0; j < row.length; j++) {
      if (row[j] === 0) {
        if (!node.c0) node.c0 = { c0: null, c1: null, isEnd: false };
        node = node.c0;
      } else {
        if (!node.c1) node.c1 = { c0: null, c1: null, isEnd: false };
        node = node.c1;
      }
    }
    if (!node.isEnd) {
      node.isEnd = true;
      out.push(row.slice());
    }
  }
  return out;
}`,

  'position-of-only-set-bit': `function onlySetBitPos(n) {
  if (n <= 0 || (n & (n - 1)) !== 0) return -1;
  let pos = 0;
  let cur = n;
  while (cur > 0) {
    cur >>= 1;
    pos++;
  }
  return pos;
}`,

  'square-without-mul-div': `function squareBitwise(n) {
  const m = n < 0 ? -n : n;
  let res = 0;
  let shifted = m;
  let rem = m;
  while (rem > 0) {
    if (rem & 1) res += shifted;
    shifted <<= 1;
    rem >>= 1;
  }
  return res;
}`,
};
