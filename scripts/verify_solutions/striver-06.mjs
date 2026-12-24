export const solutions = {
  'insert-at-head-of-linked-list': `function insertAtHead(head, val) {
  return { val, next: head };
}`,

  'insert-at-tail-of-linked-list': `function insertAtTail(head, val) {
  const node = { val, next: null };
  if (!head) return node;
  let cur = head;
  while (cur.next) cur = cur.next;
  cur.next = node;
  return head;
}`,

  'delete-value-from-linked-list': `function deleteValue(head, val) {
  const dummy = { val: 0, next: head };
  let cur = dummy;
  while (cur.next) {
    if (cur.next.val === val) {
      cur.next = cur.next.next;
      break;
    }
    cur = cur.next;
  }
  return dummy.next;
}`,

  'length-of-linked-list': `function getLength(head) {
  let count = 0;
  let cur = head;
  while (cur) {
    count++;
    cur = cur.next;
  }
  return count;
}`,

  'search-in-linked-list': `function searchList(head, val) {
  let cur = head;
  while (cur) {
    if (cur.val === val) return true;
    cur = cur.next;
  }
  return false;
}`,

  'insert-at-tail-of-dll': `function insertAtTailDLL(head, val) {
  const node = { val, prev: null, next: null };
  if (!head) return node;
  let cur = head;
  while (cur.next) cur = cur.next;
  cur.next = node;
  node.prev = cur;
  return head;
}`,

  'insert-at-head-of-dll': `function insertAtHeadDLL(head, val) {
  const node = { val, prev: null, next: head };
  if (head) head.prev = node;
  return node;
}`,

  'delete-kth-node-from-dll': `function deleteKthDLL(head, k) {
  if (!head || k < 1) return head;
  if (k === 1) {
    const newHead = head.next;
    if (newHead) newHead.prev = null;
    return newHead;
  }
  let cur = head;
  let i = 1;
  while (cur && i < k) {
    cur = cur.next;
    i++;
  }
  if (!cur) return head;
  if (cur.prev) cur.prev.next = cur.next;
  if (cur.next) cur.next.prev = cur.prev;
  return head;
}`,

  'reverse-a-doubly-linked-list': `function reverseDLL(head) {
  let cur = head;
  let newHead = null;
  while (cur) {
    const oldPrev = cur.prev;
    cur.prev = cur.next;
    cur.next = oldPrev;
    newHead = cur;
    cur = cur.prev;
  }
  if (newHead) newHead.prev = null;
  return newHead;
}`,

  'delete-all-occurrences-of-key-in-dll': `function deleteAllOccurrencesDLL(head, key) {
  let cur = head;
  while (cur) {
    const next = cur.next;
    if (cur.val === key) {
      if (cur.prev) {
        cur.prev.next = next;
      } else {
        head = next;
      }
      if (next) {
        next.prev = cur.prev;
      }
    }
    cur = next;
  }
  if (head) head.prev = null;
  return head;
}`,

  'middle-of-the-linked-list': `function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}`,

  'linked-list-cycle-ii': `function detectCycle(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let entry = head;
      while (entry !== slow) {
        entry = entry.next;
        slow = slow.next;
      }
      return entry.val;
    }
  }
  return -1;
}`,

  'length-of-loop-in-linked-list': `function lengthOfLoop(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let count = 1;
      let cur = slow.next;
      while (cur !== slow) {
        count++;
        cur = cur.next;
      }
      return count;
    }
  }
  return 0;
}`,

  'palindrome-linked-list': `function isPalindrome(head) {
  if (!head || !head.next) return true;
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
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
  let revHead = reverse(slow);
  let left = head;
  let right = revHead;
  let ok = true;
  while (right) {
    if (left.val !== right.val) {
      ok = false;
      break;
    }
    left = left.next;
    right = right.next;
  }
  reverse(revHead);
  return ok;
}`,

  'odd-even-linked-list': `function oddEvenList(head) {
  if (!head || !head.next) return head;
  let odd = head;
  let even = head.next;
  const evenHead = even;
  while (even && even.next) {
    odd.next = even.next;
    odd = odd.next;
    even.next = odd.next;
    even = even.next;
  }
  odd.next = evenHead;
  return head;
}`,

  'delete-the-middle-node-of-a-linked-list': `function deleteMiddle(head) {
  if (!head || !head.next) return null;
  let slow = head;
  let fast = head.next.next;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  slow.next = slow.next.next;
  return head;
}`,

  'sort-linked-list': `function sortList(head) {
  if (!head || !head.next) return head;
  let slow = head;
  let fast = head.next;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  const rightHead = slow.next;
  slow.next = null;
  const merge = (a, b) => {
    const dummy = { val: 0, next: null };
    let tail = dummy;
    while (a && b) {
      if (a.val <= b.val) {
        tail.next = a;
        a = a.next;
      } else {
        tail.next = b;
        b = b.next;
      }
      tail = tail.next;
    }
    tail.next = a || b;
    return dummy.next;
  };
  return merge(sortList(head), sortList(rightHead));
}`,

  'sort-linked-list-of-0s-1s-2s': `function sortZeroOneTwo(head) {
  const zeroD = { val: 0, next: null };
  const oneD = { val: 0, next: null };
  const twoD = { val: 0, next: null };
  let zeroT = zeroD;
  let oneT = oneD;
  let twoT = twoD;
  let cur = head;
  while (cur) {
    if (cur.val === 0) {
      zeroT.next = cur;
      zeroT = cur;
    } else if (cur.val === 1) {
      oneT.next = cur;
      oneT = cur;
    } else {
      twoT.next = cur;
      twoT = cur;
    }
    cur = cur.next;
  }
  zeroT.next = oneD.next || twoD.next;
  oneT.next = twoD.next;
  twoT.next = null;
  return zeroD.next;
}`,

  'add-one-to-linked-list-number': `function addOne(head) {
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
  const rev = reverse(head);
  let cur = rev;
  let carry = 1;
  let prev = null;
  while (cur && carry) {
    const sum = cur.val + carry;
    cur.val = sum % 10;
    carry = sum >= 10 ? 1 : 0;
    prev = cur;
    cur = cur.next;
  }
  if (carry) {
    const node = { val: 1, next: null };
    if (prev) prev.next = node;
    else return node;
  }
  return reverse(rev);
}`,

  'find-pairs-with-given-sum-in-dll': `function findPairsWithGivenSum(head, target) {
  if (!head || !head.next) return [];
  let left = head;
  let right = head;
  while (right.next) right = right.next;
  const out = [];
  while (left && right && left !== right && left.val < right.val) {
    const sum = left.val + right.val;
    if (sum === target) {
      out.push([left.val, right.val]);
      left = left.next;
      right = right.prev;
    } else if (sum < target) {
      left = left.next;
    } else {
      right = right.prev;
    }
  }
  return out;
}`,

  'remove-duplicates-from-sorted-dll': `function removeDuplicatesDLL(head) {
  let cur = head;
  while (cur) {
    let next = cur.next;
    while (next && next.val === cur.val) {
      next = next.next;
    }
    cur.next = next;
    if (next) next.prev = cur;
    cur = next;
  }
  if (head) head.prev = null;
  return head;
}`,

  'rotate-linked-list': `function rotateRight(head, k) {
  if (!head || !head.next || k === 0) return head;
  let len = 1;
  let tail = head;
  while (tail.next) {
    tail = tail.next;
    len++;
  }
  k %= len;
  if (k === 0) return head;
  tail.next = head;
  let cur = tail;
  let steps = len - k;
  while (steps > 0) {
    cur = cur.next;
    steps--;
  }
  const newHead = cur.next;
  cur.next = null;
  return newHead;
}`,
};
