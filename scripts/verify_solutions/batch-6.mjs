export const solutions = {
  // Section 16: Intervals
  'insert-interval': `
    function insert(intervals, newInterval) {
      const out = [];
      let [ns, ne] = newInterval;
      let i = 0;
      while (i < intervals.length && intervals[i][1] < ns) {
        out.push(intervals[i]);
        i++;
      }
      while (i < intervals.length && intervals[i][0] <= ne) {
        ns = Math.min(ns, intervals[i][0]);
        ne = Math.max(ne, intervals[i][1]);
        i++;
      }
      out.push([ns, ne]);
      while (i < intervals.length) {
        out.push(intervals[i]);
        i++;
      }
      return out;
    }
  `,
  'merge-intervals': `
    function merge(intervals) {
      const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
      const out = [sorted[0].slice()];
      for (let i = 1; i < sorted.length; i++) {
        const [s, e] = sorted[i];
        const last = out[out.length - 1];
        if (s <= last[1]) last[1] = Math.max(last[1], e);
        else out.push([s, e]);
      }
      return out;
    }
  `,
  'non-overlapping-intervals': `
    function eraseOverlapIntervals(intervals) {
      const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
      let removed = 0;
      let prevEnd = -Infinity;
      for (const [s, e] of sorted) {
        if (s < prevEnd) removed++;
        else prevEnd = e;
      }
      return removed;
    }
  `,
  'meeting-rooms': `
    function canAttendMeetings(intervals) {
      const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) return false;
      }
      return true;
    }
  `,
  'meeting-rooms-ii': `
    function minMeetingRooms(intervals) {
      const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
      const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
      let s = 0;
      let e = 0;
      let active = 0;
      let best = 0;
      while (s < starts.length) {
        if (starts[s] < ends[e]) {
          active++;
          if (active > best) best = active;
          s++;
        } else {
          active--;
          e++;
        }
      }
      return best;
    }
  `,
  'minimum-interval-to-include-each-query': `
    function minInterval(intervals, queries) {
      const sortedIntervals = [...intervals].sort((a, b) => a[0] - b[0]);
      const sortedQueries = queries
        .map((q, idx) => [q, idx])
        .sort((a, b) => a[0] - b[0]);

      // Min-heap of [length, end] ordered by length, then end.
      const heap = [];
      const push = (item) => {
        heap.push(item);
        let i = heap.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (heap[p][0] < heap[i][0] || (heap[p][0] === heap[i][0] && heap[p][1] <= heap[i][1])) {
            break;
          }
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
            const l = 2 * i + 1;
            const r = 2 * i + 2;
            if (l < n && (heap[l][0] < heap[best][0] || (heap[l][0] === heap[best][0] && heap[l][1] < heap[best][1]))) {
              best = l;
            }
            if (r < n && (heap[r][0] < heap[best][0] || (heap[r][0] === heap[best][0] && heap[r][1] < heap[best][1]))) {
              best = r;
            }
            if (best === i) break;
            const tmp = heap[i];
            heap[i] = heap[best];
            heap[best] = tmp;
            i = best;
          }
        }
        return top;
      };

      const ans = new Array(queries.length).fill(-1);
      let idx = 0;
      for (const [q, origIdx] of sortedQueries) {
        while (idx < sortedIntervals.length && sortedIntervals[idx][0] <= q) {
          const [l, r] = sortedIntervals[idx];
          push([r - l + 1, r]);
          idx++;
        }
        while (heap.length > 0 && heap[0][1] < q) {
          pop();
        }
        if (heap.length > 0) ans[origIdx] = heap[0][0];
      }
      return ans;
    }
  `,

  // Section 17: Math & Geometry
  'rotate-image': `
    function rotate(matrix) {
      const n = matrix.length;
      for (let r = 0; r < n; r++) {
        for (let c = r + 1; c < n; c++) {
          const tmp = matrix[r][c];
          matrix[r][c] = matrix[c][r];
          matrix[c][r] = tmp;
        }
      }
      for (let r = 0; r < n; r++) {
        matrix[r].reverse();
      }
    }
  `,
  'spiral-matrix': `
    function spiralOrder(matrix) {
      const out = [];
      let top = 0;
      let bottom = matrix.length - 1;
      let left = 0;
      let right = matrix[0].length - 1;
      while (top <= bottom && left <= right) {
        for (let c = left; c <= right; c++) out.push(matrix[top][c]);
        top++;
        for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
        right--;
        if (top <= bottom) {
          for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
          bottom--;
        }
        if (left <= right) {
          for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
          left++;
        }
      }
      return out;
    }
  `,
  'set-matrix-zeroes': `
    function setZeroes(matrix) {
      const m = matrix.length;
      const n = matrix[0].length;
      let firstRowZero = false;
      let firstColZero = false;
      for (let c = 0; c < n; c++) if (matrix[0][c] === 0) firstRowZero = true;
      for (let r = 0; r < m; r++) if (matrix[r][0] === 0) firstColZero = true;

      for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
          if (matrix[r][c] === 0) {
            matrix[r][0] = 0;
            matrix[0][c] = 0;
          }
        }
      }
      for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
          if (matrix[r][0] === 0 || matrix[0][c] === 0) {
            matrix[r][c] = 0;
          }
        }
      }
      if (firstRowZero) for (let c = 0; c < n; c++) matrix[0][c] = 0;
      if (firstColZero) for (let r = 0; r < m; r++) matrix[r][0] = 0;
    }
  `,
  'happy-number': `
    function isHappy(n) {
      const next = (x) => {
        let sum = 0;
        while (x > 0) {
          const d = x % 10;
          sum += d * d;
          x = Math.floor(x / 10);
        }
        return sum;
      };
      let slow = n;
      let fast = next(n);
      while (fast !== 1 && slow !== fast) {
        slow = next(slow);
        fast = next(next(fast));
      }
      return fast === 1;
    }
  `,
  'plus-one': `
    function plusOne(digits) {
      const out = digits.slice();
      for (let i = out.length - 1; i >= 0; i--) {
        if (out[i] < 9) {
          out[i]++;
          return out;
        }
        out[i] = 0;
      }
      return [1, ...out];
    }
  `,
  'powx-n': `
    function myPow(x, n) {
      let exp = n;
      let base = x;
      if (exp < 0) {
        base = 1 / base;
        exp = -exp;
      }
      let res = 1;
      while (exp > 0) {
        if (exp % 2 === 1) res *= base;
        base *= base;
        exp = Math.floor(exp / 2);
      }
      return res;
    }
  `,
  'multiply-strings': `
    function multiply(num1, num2) {
      if (num1 === '0' || num2 === '0') return '0';
      const m = num1.length;
      const n = num2.length;
      const pos = new Array(m + n).fill(0);
      for (let i = m - 1; i >= 0; i--) {
        const d1 = num1.charCodeAt(i) - 48;
        for (let j = n - 1; j >= 0; j--) {
          const d2 = num2.charCodeAt(j) - 48;
          const sum = d1 * d2 + pos[i + j + 1];
          pos[i + j + 1] = sum % 10;
          pos[i + j] += Math.floor(sum / 10);
        }
      }
      let start = 0;
      while (start < pos.length && pos[start] === 0) start++;
      return start === pos.length ? '0' : pos.slice(start).join('');
    }
  `,
  'detect-squares': `
    class DetectSquares {
      constructor() {
        this.byX = new Map();
      }

      add(point) {
        const [x, y] = point;
        if (!this.byX.has(x)) this.byX.set(x, new Map());
        const ys = this.byX.get(x);
        ys.set(y, (ys.get(y) || 0) + 1);
      }

      count(point) {
        const [qx, qy] = point;
        const sameX = this.byX.get(qx);
        if (!sameX) return 0;
        let total = 0;
        for (const [y, c1] of sameX.entries()) {
          if (y === qy) continue;
          const side = Math.abs(y - qy);
          for (const nx of [qx - side, qx + side]) {
            const col = this.byX.get(nx);
            if (!col) continue;
            const c2 = col.get(qy) || 0;
            const c3 = col.get(y) || 0;
            total += c1 * c2 * c3;
          }
        }
        return total;
      }
    }
  `,

  // Section 18: Bit Manipulation
  'single-number': `
    function singleNumber(nums) {
      let acc = 0;
      for (const n of nums) acc ^= n;
      return acc;
    }
  `,
  'number-of-1-bits': `
    function hammingWeight(n) {
      let count = 0;
      let val = n >>> 0;
      while (val !== 0) {
        val &= val - 1;
        count++;
      }
      return count;
    }
  `,
  'counting-bits': `
    function countBits(n) {
      const dp = new Array(n + 1).fill(0);
      for (let i = 1; i <= n; i++) {
        dp[i] = dp[i >> 1] + (i & 1);
      }
      return dp;
    }
  `,
  'reverse-bits': `
    function reverseBits(n) {
      let res = 0;
      let val = n >>> 0;
      for (let i = 0; i < 32; i++) {
        res = (res << 1) | (val & 1);
        val >>>= 1;
      }
      return res >>> 0;
    }
  `,
  'missing-number': `
    function missingNumber(nums) {
      let xor = nums.length;
      for (let i = 0; i < nums.length; i++) {
        xor ^= i ^ nums[i];
      }
      return xor;
    }
  `,
  'sum-of-two-integers': `
    function getSum(a, b) {
      let x = a;
      let y = b;
      while (y !== 0) {
        const carry = (x & y) << 1;
        x = x ^ y;
        y = carry;
      }
      return x;
    }
  `,
  'reverse-integer': `
    function reverse(x) {
      const MAX_DIV = 214748364;
      const MIN_DIV = -214748364;
      let num = x;
      let res = 0;
      while (num !== 0) {
        const digit = num % 10;
        num = Math.trunc(num / 10);
        if (res > MAX_DIV || (res === MAX_DIV && digit > 7)) return 0;
        if (res < MIN_DIV || (res === MIN_DIV && digit < -8)) return 0;
        res = res * 10 + digit;
      }
      return res;
    }
  `,
};
