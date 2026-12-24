export const solutions = {
  'left-view-of-binary-tree': `function leftView(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  let head = 0;
  while (head < q.length) {
    const size = q.length - head;
    for (let i = 0; i < size; i++) {
      const node = q[head++];
      if (i === 0) res.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
  }
  return res;
}`,

  'diagonal-traversal-of-binary-tree': `function diagonalTraversal(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  let head = 0;
  while (head < q.length) {
    let cur = q[head++];
    while (cur) {
      res.push(cur.val);
      if (cur.left) q.push(cur.left);
      cur = cur.right;
    }
  }
  return res;
}`,

  'check-if-binary-trees-are-mirror': `function areMirrorTrees(a, b) {
  if (!a && !b) return true;
  if (!a || !b || a.val !== b.val) return false;
  return areMirrorTrees(a.left, b.right) && areMirrorTrees(a.right, b.left);
}`,

  'min-distance-between-two-nodes': `function minDistBetweenNodes(root, a, b) {
  const depthOf = (node, target, depth) => {
    if (!node) return -1;
    if (node.val === target) return depth;
    const left = depthOf(node.left, target, depth + 1);
    if (left !== -1) return left;
    return depthOf(node.right, target, depth + 1);
  };
  const findLca = (node) => {
    if (!node || node.val === a || node.val === b) return node;
    const left = findLca(node.left);
    const right = findLca(node.right);
    if (left && right) return node;
    return left || right;
  };
  const da = depthOf(root, a, 0);
  const db = depthOf(root, b, 0);
  if (da === -1 || db === -1) return -1;
  const lca = findLca(root);
  return depthOf(lca, a, 0) + depthOf(lca, b, 0);
}`,

  'first-negative-in-every-window-k': `function firstNegativeInWindow(arr, k) {
  const res = [];
  const q = [];
  let head = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] < 0) q.push(i);
    if (i >= k - 1) {
      const start = i - k + 1;
      while (head < q.length && q[head] < start) head++;
      res.push(head < q.length ? arr[q[head]] : 0);
    }
  }
  return res;
}`,

  'reverse-first-k-elements-of-queue': `function reverseFirstK(queue, k) {
  const out = queue.slice();
  if (k <= 1 || k > out.length) return out;
  let l = 0;
  let r = k - 1;
  while (l < r) {
    const tmp = out[l];
    out[l] = out[r];
    out[r] = tmp;
    l++;
    r--;
  }
  return out;
}`,

  'longest-valid-parentheses-substring': `function longestValidParentheses(s) {
  const stack = [-1];
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop();
      if (stack.length === 0) {
        stack.push(i);
      } else {
        best = Math.max(best, i - stack[stack.length - 1]);
      }
    }
  }
  return best;
}`,

  'egg-dropping-puzzle': `function superEggDrop(eggs, floors) {
  const dp = new Int32Array(eggs + 1);
  let moves = 0;
  while (dp[eggs] < floors) {
    moves++;
    for (let e = eggs; e >= 1; e--) {
      dp[e] = dp[e] + dp[e - 1] + 1;
    }
  }
  return moves;
}`,

  'maximize-the-cut-segments': `function maximizeCuts(n, x, y, z) {
  const dp = new Int32Array(n + 1).fill(-1);
  dp[0] = 0;
  for (let i = 1; i <= n; i++) {
    let best = -1;
    if (i >= x && dp[i - x] !== -1 && dp[i - x] + 1 > best) best = dp[i - x] + 1;
    if (i >= y && dp[i - y] !== -1 && dp[i - y] + 1 > best) best = dp[i - y] + 1;
    if (i >= z && dp[i - z] !== -1 && dp[i - z] + 1 > best) best = dp[i - z] + 1;
    dp[i] = best;
  }
  return dp[n] === -1 ? 0 : dp[n];
}`,

  'longest-alternating-subsequence': `function wiggleMaxLength(nums) {
  if (nums.length <= 1) return nums.length;
  let up = 1;
  let down = 1;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > nums[i - 1]) {
      up = down + 1;
    } else if (nums[i] < nums[i - 1]) {
      down = up + 1;
    }
  }
  return Math.max(up, down);
}`,

  'painting-the-fence': `function paintFenceWays(n, k) {
  const MOD = 1000000007n;
  if (n === 0 || k === 0) return 0;
  const K = BigInt(k);
  if (n === 1) return Number(K % MOD);
  let same = K % MOD;
  let diff = (K * (K - 1n)) % MOD;
  for (let i = 3; i <= n; i++) {
    const prevTotal = (same + diff) % MOD;
    same = diff;
    diff = (prevTotal * (K - 1n)) % MOD;
  }
  return Number((same + diff) % MOD);
}`,

  'count-total-set-bits': `function countTotalSetBits(n) {
  const total = n + 1;
  let count = 0;
  for (let p = 1; p <= n; p *= 2) {
    const cycle = p * 2;
    count += Math.floor(total / cycle) * p + Math.max(0, (total % cycle) - p);
  }
  return count;
}`,

  'copy-set-bits-in-range': `function copySetBits(x, y, l, r) {
  const width = BigInt(r - l + 1);
  const mask = ((1n << width) - 1n) << BigInt(l - 1);
  return Number(BigInt(x) | (BigInt(y) & mask));
}`,

  'sort-by-number-of-1-bits': `function sortByBits(arr) {
  const popcount = (num) => {
    let n = num;
    let c = 0;
    while (n > 0) {
      n &= n - 1;
      c++;
    }
    return c;
  };
  return arr
    .map((val) => [val, popcount(val)])
    .sort((a, b) => a[1] - b[1] || a[0] - b[0])
    .map((pair) => pair[0]);
}`,
};
