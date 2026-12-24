export const solutions = {
  'remove-loop-in-linked-list': `function removeLoop(head) {
  if (!head || !head.next) return;
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) break;
  }
  if (!fast || !fast.next) return;
  slow = head;
  if (slow === fast) {
    while (fast.next !== slow) fast = fast.next;
  } else {
    while (slow.next !== fast.next) {
      slow = slow.next;
      fast = fast.next;
    }
  }
  fast.next = null;
}`,

  'remove-duplicates-from-sorted-ll': `function removeDuplicatesSortedLL(head) {
  let cur = head;
  while (cur && cur.next) {
    if (cur.val === cur.next.val) {
      cur.next = cur.next.next;
    } else {
      cur = cur.next;
    }
  }
  return head;
}`,

  'remove-duplicates-from-unsorted-ll': `function removeDuplicatesUnsortedLL(head) {
  if (!head) return null;
  const seen = new Set([head.val]);
  let cur = head;
  while (cur.next) {
    if (seen.has(cur.next.val)) {
      cur.next = cur.next.next;
    } else {
      seen.add(cur.next.val);
      cur = cur.next;
    }
  }
  return head;
}`,

  'move-last-to-front-ll': `function moveLastToFront(head) {
  if (!head || !head.next) return head;
  let prev = null;
  let cur = head;
  while (cur.next) {
    prev = cur;
    cur = cur.next;
  }
  prev.next = null;
  cur.next = head;
  return cur;
}`,

  'intersection-of-two-sorted-ll': `function intersectSortedLists(headA, headB) {
  const dummy = { val: 0, next: null };
  let tail = dummy;
  let a = headA;
  let b = headB;
  while (a && b) {
    if (a.val === b.val) {
      tail.next = { val: a.val, next: null };
      tail = tail.next;
      a = a.next;
      b = b.next;
    } else if (a.val < b.val) {
      a = a.next;
    } else {
      b = b.next;
    }
  }
  return dummy.next;
}`,

  'intersection-point-y-ll': `function getIntersectionVal(headA, headB) {
  let a = headA;
  let b = headB;
  while (a !== b) {
    a = a ? a.next : headB;
    b = b ? b.next : headA;
  }
  return a;
}`,

  'quicksort-linked-list': `function quickSortList(head) {
  const sortRange = (node) => {
    if (!node) return { head: null, tail: null };
    if (!node.next) return { head: node, tail: node };

    let slow = node;
    let fast = node.next;
    while (fast && fast.next) {
      slow = slow.next;
      fast = fast.next.next;
    }
    const pivot = slow.val;

    const lessDummy = { val: 0, next: null };
    const eqDummy = { val: 0, next: null };
    const gtDummy = { val: 0, next: null };
    let lessTail = lessDummy;
    let eqTail = eqDummy;
    let gtTail = gtDummy;

    let cur = node;
    while (cur) {
      const next = cur.next;
      cur.next = null;
      if (cur.val < pivot) {
        lessTail.next = cur;
        lessTail = cur;
      } else if (cur.val > pivot) {
        gtTail.next = cur;
        gtTail = cur;
      } else {
        eqTail.next = cur;
        eqTail = cur;
      }
      cur = next;
    }

    const left = sortRange(lessDummy.next);
    const right = sortRange(gtDummy.next);

    let outHead = eqDummy.next;
    let outTail = eqTail;
    if (left.head) {
      left.tail.next = outHead;
      outHead = left.head;
    }
    if (right.head) {
      outTail.next = right.head;
      outTail = right.tail;
    }
    return { head: outHead, tail: outTail };
  };

  return sortRange(head).head;
}`,

  'is-circular-linked-list': `function isCircularList(head) {
  if (!head) return false;
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let cur = slow;
      do {
        if (cur === head) return true;
        cur = cur.next;
      } while (cur !== slow);
      return false;
    }
  }
  return false;
}`,

  'split-circular-linked-list': `function splitCircularValues(arr) {
  if (arr.length === 0) return [[], []];
  if (arr.length === 1) return [[arr[0]], []];

  const nodes = arr.map((val) => ({ val, next: null }));
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].next = nodes[(i + 1) % nodes.length];
  }
  const head = nodes[0];
  let slow = head;
  let fast = head;
  while (fast.next !== head && fast.next.next !== head) {
    slow = slow.next;
    fast = fast.next.next;
  }
  if (fast.next.next === head) fast = fast.next;

  const head1 = head;
  const head2 = slow.next;
  fast.next = head2;
  slow.next = head1;

  const readRing = (start) => {
    const out = [];
    let cur = start;
    do {
      out.push(cur.val);
      cur = cur.next;
    } while (cur !== start);
    return out;
  };
  return [readRing(head1), readRing(head2)];
}`,

  'delete-from-circular-linked-list': `function deleteFromCircular(arr, key) {
  if (arr.length === 0) return [];
  const nodes = arr.map((val) => ({ val, next: null }));
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].next = nodes[(i + 1) % nodes.length];
  }
  let head = nodes[0];
  let prev = nodes[nodes.length - 1];
  let cur = head;
  do {
    if (cur.val === key) {
      if (cur === head && cur.next === head) return [];
      prev.next = cur.next;
      if (cur === head) head = cur.next;
      break;
    }
    prev = cur;
    cur = cur.next;
  } while (cur !== head);

  const out = [];
  let p = head;
  do {
    out.push(p.val);
    p = p.next;
  } while (p !== head);
  return out;
}`,

  'count-triplets-sorted-dll': `function countTripletsDLL(head, x) {
  if (!head || !head.next || !head.next.next) return 0;
  let tail = head;
  while (tail.next) tail = tail.next;

  let count = 0;
  for (let anchor = head; anchor; anchor = anchor.next) {
    let left = anchor.next;
    let right = tail;
    const need = x - anchor.val;
    while (left && right && left !== right && right.next !== left) {
      const sum = left.val + right.val;
      if (sum === need) {
        count++;
        left = left.next;
        right = right.prev;
      } else if (sum < need) {
        left = left.next;
      } else {
        right = right.prev;
      }
    }
  }
  return count;
}`,

  'sort-k-sorted-dll': `function sortKSortedDLL(head, k) {
  if (!head || !head.next || k <= 0) return head;
  const heap = [];
  const push = (node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].val <= heap[i].val) break;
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
        let best = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l < n && heap[l].val < heap[best].val) best = l;
        if (r < n && heap[r].val < heap[best].val) best = r;
        if (best === i) break;
        const tmp = heap[i];
        heap[i] = heap[best];
        heap[best] = tmp;
        i = best;
      }
    }
    return top;
  };

  let cur = head;
  for (let i = 0; i <= k && cur; i++) {
    push(cur);
    cur = cur.next;
  }

  let newHead = null;
  let tail = null;
  while (heap.length > 0) {
    const node = pop();
    node.prev = tail;
    node.next = null;
    if (!newHead) newHead = node;
    else tail.next = node;
    tail = node;
    if (cur) {
      push(cur);
      cur = cur.next;
    }
  }
  return newHead;
}`,

  'rotate-dll-by-n': `function rotateDLLLeft(head, n) {
  if (!head || !head.next || n <= 0) return head;
  let len = 1;
  let tail = head;
  while (tail.next) {
    tail = tail.next;
    len++;
  }
  const shift = n % len;
  if (shift === 0) return head;

  let newHead = head;
  for (let i = 0; i < shift; i++) newHead = newHead.next;
  const newTail = newHead.prev;
  newTail.next = null;
  newHead.prev = null;
  tail.next = head;
  head.prev = tail;
  return newHead;
}`,

  'reverse-dll-in-groups-of-k': `function reverseDLLGroups(head, k) {
  if (!head || k <= 1) return head;
  let newHead = null;
  let prevGroupTail = null;
  let cur = head;
  while (cur) {
    const groupOrigHead = cur;
    let groupPrev = null;
    let count = 0;
    while (cur && count < k) {
      const next = cur.next;
      cur.next = groupPrev;
      cur.prev = next;
      groupPrev = cur;
      cur = next;
      count++;
    }
    groupPrev.prev = prevGroupTail;
    if (prevGroupTail) prevGroupTail.next = groupPrev;
    else newHead = groupPrev;
    prevGroupTail = groupOrigHead;
  }
  if (prevGroupTail) prevGroupTail.next = null;
  return newHead;
}`,

  'flatten-multilevel-sorted-lists': `function flattenSortedLists(lists) {
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].val <= heap[i].val) break;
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
        let best = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l < n && heap[l].val < heap[best].val) best = l;
        if (r < n && heap[r].val < heap[best].val) best = r;
        if (best === i) break;
        const tmp = heap[i];
        heap[i] = heap[best];
        heap[best] = tmp;
        i = best;
      }
    }
    return top;
  };

  for (let r = 0; r < lists.length; r++) {
    if (lists[r].length > 0) push({ val: lists[r][0], r, c: 0 });
  }
  const out = [];
  while (heap.length > 0) {
    const { val, r, c } = pop();
    out.push(val);
    if (c + 1 < lists[r].length) {
      push({ val: lists[r][c + 1], r, c: c + 1 });
    }
  }
  return out;
}`,

  'multiply-two-linked-lists': `function multiplyLists(head1, head2) {
  const MOD = 1000000007n;
  let a = 0n;
  let b = 0n;
  for (let cur = head1; cur; cur = cur.next) {
    a = (a * 10n + BigInt(cur.val)) % MOD;
  }
  for (let cur = head2; cur; cur = cur.next) {
    b = (b * 10n + BigInt(cur.val)) % MOD;
  }
  return Number((a * b) % MOD);
}`,

  'delete-nodes-greater-on-right': `function removeNodesGreaterRight(head) {
  if (!head || !head.next) return head;
  const reverse = (node) => {
    let prev = null;
    let cur = node;
    while (cur) {
      const next = cur.next;
      cur.next = prev;
      prev = cur;
      cur = next;
    }
    return prev;
  };

  const revHead = reverse(head);
  let maxVal = revHead.val;
  let cur = revHead;
  while (cur.next) {
    if (cur.next.val < maxVal) {
      cur.next = cur.next.next;
    } else {
      maxVal = cur.next.val;
      cur = cur.next;
    }
  }
  return reverse(revHead);
}`,

  'segregate-even-and-odd-ll': `function segregateEvenOdd(head) {
  const evenDummy = { val: 0, next: null };
  const oddDummy = { val: 0, next: null };
  let evenTail = evenDummy;
  let oddTail = oddDummy;
  let cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = null;
    if (cur.val % 2 === 0) {
      evenTail.next = cur;
      evenTail = cur;
    } else {
      oddTail.next = cur;
      oddTail = cur;
    }
    cur = next;
  }
  evenTail.next = oddDummy.next;
  return evenDummy.next;
}`,

  'first-non-repeating-in-stream': `function firstNonRepeatingStream(stream) {
  const freq = new Int32Array(26);
  const queue = [];
  let qHead = 0;
  const out = new Array(stream.length);
  for (let i = 0; i < stream.length; i++) {
    const ch = stream[i];
    const idx = ch.charCodeAt(0) - 97;
    freq[idx]++;
    if (freq[idx] === 1) queue.push(ch);
    while (qHead < queue.length && freq[queue[qHead].charCodeAt(0) - 97] > 1) {
      qHead++;
    }
    out[i] = qHead < queue.length ? queue[qHead] : '#';
  }
  return out.join('');
}`,
};
