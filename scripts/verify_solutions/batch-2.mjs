export const solutions = {
  // Section 4: Stack
  'valid-parentheses': `
    function isValid(s) {
      const pairs = { ')': '(', '}': '{', ']': '[' };
      const stack = [];
      for (const ch of s) {
        if (pairs[ch]) {
          if (stack.pop() !== pairs[ch]) return false;
        } else {
          stack.push(ch);
        }
      }
      return stack.length === 0;
    }
  `,
  'min-stack': `
    class MinStack {
      constructor() {
        this.stack = [];
        this.mins = [];
      }
      push(val) {
        this.stack.push(val);
        const curMin = this.mins.length === 0 ? val : Math.min(val, this.mins[this.mins.length - 1]);
        this.mins.push(curMin);
      }
      pop() {
        this.stack.pop();
        this.mins.pop();
      }
      top() {
        return this.stack[this.stack.length - 1];
      }
      getMin() {
        return this.mins[this.mins.length - 1];
      }
    }
  `,
  'evaluate-reverse-polish-notation': `
    function evalRPN(tokens) {
      const stack = [];
      for (const t of tokens) {
        if (t === '+' || t === '-' || t === '*' || t === '/') {
          const b = stack.pop();
          const a = stack.pop();
          if (t === '+') stack.push(a + b);
          else if (t === '-') stack.push(a - b);
          else if (t === '*') stack.push(a * b);
          else stack.push(Math.trunc(a / b));
        } else {
          stack.push(Number(t));
        }
      }
      return stack[0];
    }
  `,
  'generate-parentheses': `
    function generateParenthesis(n) {
      const out = [];
      const path = [];
      function dfs(open, close) {
        if (path.length === 2 * n) {
          out.push(path.join(''));
          return;
        }
        if (open < n) {
          path.push('(');
          dfs(open + 1, close);
          path.pop();
        }
        if (close < open) {
          path.push(')');
          dfs(open, close + 1);
          path.pop();
        }
      }
      dfs(0, 0);
      return out;
    }
  `,
  'daily-temperatures': `
    function dailyTemperatures(temperatures) {
      const ans = new Array(temperatures.length).fill(0);
      const stack = [];
      for (let i = 0; i < temperatures.length; i++) {
        while (stack.length && temperatures[i] > temperatures[stack[stack.length - 1]]) {
          const prev = stack.pop();
          ans[prev] = i - prev;
        }
        stack.push(i);
      }
      return ans;
    }
  `,
  'car-fleet': `
    function carFleet(target, position, speed) {
      const cars = position.map((p, i) => [p, (target - p) / speed[i]]);
      cars.sort((a, b) => b[0] - a[0]);
      let fleets = 0;
      let leadTime = -1;
      for (const [, time] of cars) {
        if (time > leadTime) {
          fleets++;
          leadTime = time;
        }
      }
      return fleets;
    }
  `,
  'largest-rectangle-histogram': `
    function largestRectangleArea(heights) {
      const stack = [];
      let best = 0;
      for (let i = 0; i <= heights.length; i++) {
        const h = i === heights.length ? 0 : heights[i];
        while (stack.length && heights[stack[stack.length - 1]] > h) {
          const barH = heights[stack.pop()];
          const width = stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
          best = Math.max(best, barH * width);
        }
        stack.push(i);
      }
      return best;
    }
  `,

  // Section 5: Binary Search
  'binary-search': `
    function search(nums, target) {
      let left = 0;
      let right = nums.length - 1;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
      }
      return -1;
    }
  `,
  'search-a-2d-matrix': `
    function searchMatrix(matrix, target) {
      const rows = matrix.length;
      const cols = matrix[0].length;
      let left = 0;
      let right = rows * cols - 1;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const val = matrix[Math.floor(mid / cols)][mid % cols];
        if (val === target) return true;
        if (val < target) left = mid + 1;
        else right = mid - 1;
      }
      return false;
    }
  `,
  'koko-eating-bananas': `
    function minEatingSpeed(piles, h) {
      let left = 1;
      let right = 0;
      for (const p of piles) if (p > right) right = p;
      let ans = right;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        let hours = 0;
        for (const p of piles) hours += Math.ceil(p / mid);
        if (hours <= h) {
          ans = mid;
          right = mid - 1;
        } else {
          left = mid + 1;
        }
      }
      return ans;
    }
  `,
  'find-minimum-in-rotated-sorted-array': `
    function findMin(nums) {
      let left = 0;
      let right = nums.length - 1;
      while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] > nums[right]) left = mid + 1;
        else right = mid;
      }
      return nums[left];
    }
  `,
  'search-in-rotated-sorted-array': `
    function search(nums, target) {
      let left = 0;
      let right = nums.length - 1;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        if (nums[left] <= nums[mid]) {
          if (nums[left] <= target && target < nums[mid]) right = mid - 1;
          else left = mid + 1;
        } else {
          if (nums[mid] < target && target <= nums[right]) left = mid + 1;
          else right = mid - 1;
        }
      }
      return -1;
    }
  `,
  'time-based-key-value-store': `
    class TimeMap {
      constructor() {
        this.store = new Map();
      }
      set(key, value, timestamp) {
        if (!this.store.has(key)) this.store.set(key, []);
        this.store.get(key).push([timestamp, value]);
      }
      get(key, timestamp) {
        const list = this.store.get(key);
        if (!list) return '';
        let left = 0;
        let right = list.length - 1;
        let res = '';
        while (left <= right) {
          const mid = Math.floor((left + right) / 2);
          if (list[mid][0] <= timestamp) {
            res = list[mid][1];
            left = mid + 1;
          } else {
            right = mid - 1;
          }
        }
        return res;
      }
    }
  `,
  'median-of-two-sorted-arrays': `
    function findMedianSortedArrays(nums1, nums2) {
      if (nums1.length > nums2.length) [nums1, nums2] = [nums2, nums1];
      const m = nums1.length;
      const n = nums2.length;
      const half = Math.floor((m + n + 1) / 2);
      let left = 0;
      let right = m;
      while (left <= right) {
        const i = Math.floor((left + right) / 2);
        const j = half - i;
        const left1 = i > 0 ? nums1[i - 1] : -Infinity;
        const right1 = i < m ? nums1[i] : Infinity;
        const left2 = j > 0 ? nums2[j - 1] : -Infinity;
        const right2 = j < n ? nums2[j] : Infinity;
        if (left1 <= right2 && left2 <= right1) {
          if ((m + n) % 2 === 1) return Math.max(left1, left2);
          return (Math.max(left1, left2) + Math.min(right1, right2)) / 2;
        }
        if (left1 > right2) right = i - 1;
        else left = i + 1;
      }
      return 0;
    }
  `,

  // Section 6: Linked List
  'reverse-linked-list': `
    function reverseList(head) {
      let prev = null;
      let cur = head;
      while (cur) {
        const next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
      }
      return prev;
    }
  `,
  'merge-two-sorted-lists': `
    function mergeTwoLists(list1, list2) {
      const dummy = { val: 0, next: null };
      let tail = dummy;
      while (list1 && list2) {
        if (list1.val <= list2.val) {
          tail.next = list1;
          list1 = list1.next;
        } else {
          tail.next = list2;
          list2 = list2.next;
        }
        tail = tail.next;
      }
      tail.next = list1 || list2;
      return dummy.next;
    }
  `,
  'reorder-list': `
    function reorderList(head) {
      if (!head || !head.next) return;
      let slow = head;
      let fast = head;
      while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
      }
      let prev = null;
      let cur = slow.next;
      slow.next = null;
      while (cur) {
        const next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
      }
      let first = head;
      let second = prev;
      while (second) {
        const tmp1 = first.next;
        const tmp2 = second.next;
        first.next = second;
        second.next = tmp1;
        first = tmp1;
        second = tmp2;
      }
    }
  `,
  'remove-nth-node-from-end-of-list': `
    function removeNthFromEnd(head, n) {
      const dummy = { val: 0, next: head };
      let slow = dummy;
      let fast = dummy;
      for (let i = 0; i < n; i++) fast = fast.next;
      while (fast.next) {
        slow = slow.next;
        fast = fast.next;
      }
      slow.next = slow.next.next;
      return dummy.next;
    }
  `,
  'copy-list-with-random-pointer': `
    function copyRandomList(head) {
      if (!head) return null;
      const map = new Map();
      let cur = head;
      while (cur) {
        map.set(cur, { val: cur.val, next: null, random: null });
        cur = cur.next;
      }
      cur = head;
      while (cur) {
        const copy = map.get(cur);
        copy.next = cur.next ? map.get(cur.next) : null;
        copy.random = cur.random ? map.get(cur.random) : null;
        cur = cur.next;
      }
      return map.get(head);
    }
  `,
  'add-two-numbers': `
    function addTwoNumbers(l1, l2) {
      const dummy = { val: 0, next: null };
      let tail = dummy;
      let carry = 0;
      while (l1 || l2 || carry) {
        const sum = (l1 ? l1.val : 0) + (l2 ? l2.val : 0) + carry;
        carry = Math.floor(sum / 10);
        tail.next = { val: sum % 10, next: null };
        tail = tail.next;
        if (l1) l1 = l1.next;
        if (l2) l2 = l2.next;
      }
      return dummy.next;
    }
  `,
  'linked-list-cycle': `
    function hasCycle(head) {
      let slow = head;
      let fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
      }
      return false;
    }
  `,
  'find-the-duplicate-number': `
    function findDuplicate(nums) {
      let slow = nums[0];
      let fast = nums[nums[0]];
      while (slow !== fast) {
        slow = nums[slow];
        fast = nums[nums[fast]];
      }
      let slow2 = 0;
      while (slow !== slow2) {
        slow = nums[slow];
        slow2 = nums[slow2];
      }
      return slow;
    }
  `,
  'lru-cache': `
    class LRUCache {
      constructor(capacity) {
        this.capacity = capacity;
        this.map = new Map();
        this.head = { key: 0, val: 0, prev: null, next: null };
        this.tail = { key: 0, val: 0, prev: null, next: null };
        this.head.next = this.tail;
        this.tail.prev = this.head;
      }
      _remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
      }
      _insertTail(node) {
        node.prev = this.tail.prev;
        node.next = this.tail;
        this.tail.prev.next = node;
        this.tail.prev = node;
      }
      get(key) {
        if (!this.map.has(key)) return -1;
        const node = this.map.get(key);
        this._remove(node);
        this._insertTail(node);
        return node.val;
      }
      put(key, value) {
        if (this.map.has(key)) {
          const existing = this.map.get(key);
          existing.val = value;
          this._remove(existing);
          this._insertTail(existing);
          return;
        }
        const node = { key, val: value, prev: null, next: null };
        this.map.set(key, node);
        this._insertTail(node);
        if (this.map.size > this.capacity) {
          const lru = this.head.next;
          this._remove(lru);
          this.map.delete(lru.key);
        }
      }
    }
  `,
  'merge-k-sorted-lists': `
    function mergeKLists(lists) {
      if (!lists.length) return null;
      const mergeTwo = (l1, l2) => {
        const dummy = { val: 0, next: null };
        let tail = dummy;
        while (l1 && l2) {
          if (l1.val <= l2.val) {
            tail.next = l1;
            l1 = l1.next;
          } else {
            tail.next = l2;
            l2 = l2.next;
          }
          tail = tail.next;
        }
        tail.next = l1 || l2;
        return dummy.next;
      };
      let current = lists.slice();
      while (current.length > 1) {
        const nextRound = [];
        for (let i = 0; i < current.length; i += 2) {
          nextRound.push(i + 1 < current.length ? mergeTwo(current[i], current[i + 1]) : current[i]);
        }
        current = nextRound;
      }
      return current[0] || null;
    }
  `,
  'reverse-nodes-in-k-group': `
    function reverseKGroup(head, k) {
      const dummy = { val: 0, next: head };
      let groupPrev = dummy;
      while (true) {
        let kth = groupPrev;
        for (let i = 0; i < k && kth; i++) kth = kth.next;
        if (!kth) break;
        const groupNext = kth.next;
        let prev = groupNext;
        let cur = groupPrev.next;
        while (cur !== groupNext) {
          const next = cur.next;
          cur.next = prev;
          prev = cur;
          cur = next;
        }
        const oldHead = groupPrev.next;
        groupPrev.next = kth;
        groupPrev = oldHead;
      }
      return dummy.next;
    }
  `,
};
