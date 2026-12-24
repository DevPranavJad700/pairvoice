export const solutions = {
  'reverse-level-order-traversal': `function reverseLevelOrder(root) {
  if (!root) return [];
  const q = [root];
  const out = [];
  let head = 0;
  while (head < q.length) {
    const node = q[head++];
    out.push(node.val);
    if (node.right) q.push(node.right);
    if (node.left) q.push(node.left);
  }
  out.reverse();
  return out;
}`,

  'construct-tree-from-brackets': `function str2tree(s) {
  if (!s) return null;
  let i = 0;
  const parse = () => {
    let sign = 1;
    if (s[i] === '-') {
      sign = -1;
      i++;
    }
    let val = 0;
    while (i < s.length && s[i] >= '0' && s[i] <= '9') {
      val = val * 10 + (s.charCodeAt(i) - 48);
      i++;
    }
    const node = { val: sign * val, left: null, right: null };
    if (i < s.length && s[i] === '(') {
      i++;
      node.left = parse();
      i++;
    }
    if (i < s.length && s[i] === '(') {
      i++;
      node.right = parse();
      i++;
    }
    return node;
  };
  return parse();
}`,

  'binary-tree-to-dll': `function bTreeToDLL(root) {
  let head = null;
  let prev = null;
  const inorder = (node) => {
    if (!node) return;
    inorder(node.left);
    const dllNode = { val: node.val, prev, next: null };
    if (prev) prev.next = dllNode;
    else head = dllNode;
    prev = dllNode;
    inorder(node.right);
  };
  inorder(root);
  return head;
}`,

  'transform-to-sum-tree': `function toSumTree(root) {
  const dfs = (node) => {
    if (!node) return 0;
    const leftSum = dfs(node.left);
    const rightSum = dfs(node.right);
    const oldVal = node.val;
    node.val = leftSum + rightSum;
    return oldVal + node.val;
  };
  dfs(root);
  return root;
}`,

  'min-swaps-binary-tree-to-bst': `function minSwapsTreeToBST(levelOrder) {
  const n = levelOrder.length;
  if (n <= 1) return 0;
  const inorder = [];
  const stack = [];
  let idx = 0;
  while (idx < n || stack.length > 0) {
    while (idx < n) {
      stack.push(idx);
      idx = 2 * idx + 1;
    }
    const cur = stack.pop();
    inorder.push(levelOrder[cur]);
    idx = 2 * cur + 2;
  }
  const paired = inorder.map((val, i) => [val, i]);
  paired.sort((a, b) => a[0] - b[0]);
  const visited = new Uint8Array(n);
  let swaps = 0;
  for (let i = 0; i < n; i++) {
    if (visited[i] || paired[i][1] === i) continue;
    let cycleLen = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = 1;
      j = paired[j][1];
      cycleLen++;
    }
    if (cycleLen > 1) swaps += cycleLen - 1;
  }
  return swaps;
}`,

  'is-sum-tree': `function isSumTree(root) {
  const dfs = (node) => {
    if (!node) return [true, 0];
    if (!node.left && !node.right) return [true, node.val];
    const [okL, sumL] = dfs(node.left);
    const [okR, sumR] = dfs(node.right);
    const ok = okL && okR && node.val === sumL + sumR;
    return [ok, node.val + sumL + sumR];
  };
  return dfs(root)[0];
}`,

  'leaves-at-same-level': `function leavesAtSameLevel(root) {
  let targetDepth = -1;
  const dfs = (node, depth) => {
    if (!node) return true;
    if (!node.left && !node.right) {
      if (targetDepth === -1) {
        targetDepth = depth;
        return true;
      }
      return depth === targetDepth;
    }
    return dfs(node.left, depth + 1) && dfs(node.right, depth + 1);
  };
  return dfs(root, 0);
}`,

  'has-duplicate-subtree': `function hasDuplicateSubtree(root) {
  const idMap = new Map();
  const freq = new Map();
  let nextId = 1;
  let found = false;
  const dfs = (node) => {
    if (!node || found) return 0;
    const leftId = dfs(node.left);
    const rightId = dfs(node.right);
    if (found) return 0;
    const key = node.val + ',' + leftId + ',' + rightId;
    let id = idMap.get(key);
    if (id === undefined) {
      id = nextId++;
      idMap.set(key, id);
    }
    if (leftId !== 0 || rightId !== 0) {
      const cnt = (freq.get(id) || 0) + 1;
      freq.set(id, cnt);
      if (cnt === 2) found = true;
    }
    return id;
  };
  dfs(root);
  return found;
}`,

  'sum-longest-root-to-leaf-path': `function sumOfLongRootToLeafPath(root) {
  if (!root) return 0;
  let bestLen = 0;
  let bestSum = -Infinity;
  const dfs = (node, len, sum) => {
    if (!node) return;
    const curLen = len + 1;
    const curSum = sum + node.val;
    if (!node.left && !node.right) {
      if (curLen > bestLen || (curLen === bestLen && curSum > bestSum)) {
        bestLen = curLen;
        bestSum = curSum;
      }
      return;
    }
    dfs(node.left, curLen, curSum);
    dfs(node.right, curLen, curSum);
  };
  dfs(root, 0, 0);
  return bestSum;
}`,

  'largest-subtree-sum': `function findLargestSubtreeSum(root) {
  if (!root) return 0;
  let best = -Infinity;
  const dfs = (node) => {
    if (!node) return 0;
    const total = node.val + dfs(node.left) + dfs(node.right);
    if (total > best) best = total;
    return total;
  };
  dfs(root);
  return best;
}`,

  'max-sum-non-adjacent-nodes': `function getMaxSumTree(root) {
  const dfs = (node) => {
    if (!node) return [0, 0];
    const [lt, ls] = dfs(node.left);
    const [rt, rs] = dfs(node.right);
    const take = node.val + ls + rs;
    const skip = Math.max(lt, ls) + Math.max(rt, rs);
    return [take, skip];
  };
  const [t, s] = dfs(root);
  return Math.max(t, s);
}`,

  'count-k-sum-paths': `function pathSumIII(root, targetSum) {
  const prefix = new Map();
  prefix.set(0, 1);
  let count = 0;
  const dfs = (node, curr) => {
    if (!node) return;
    const sum = curr + node.val;
    count += prefix.get(sum - targetSum) || 0;
    prefix.set(sum, (prefix.get(sum) || 0) + 1);
    dfs(node.left, sum);
    dfs(node.right, sum);
    prefix.set(sum, prefix.get(sum) - 1);
  };
  dfs(root, 0);
  return count;
}`,

  'kth-ancestor-in-binary-tree': `function kthAncestor(root, target, k) {
  const path = [];
  const dfs = (node) => {
    if (!node) return -1;
    path.push(node.val);
    if (node.val === target) {
      const idx = path.length - 1 - k;
      const ans = idx >= 0 ? path[idx] : -1;
      path.pop();
      return ans;
    }
    const leftAns = dfs(node.left);
    if (leftAns !== -1) {
      path.pop();
      return leftAns;
    }
    const rightAns = dfs(node.right);
    path.pop();
    return rightAns;
  };
  return dfs(root);
}`,

  'find-duplicate-subtrees': `function findDuplicateSubtrees(root) {
  const idMap = new Map();
  const freq = new Map();
  const dupRoots = [];
  let nextId = 1;
  const assign = (node) => {
    if (!node) return 0;
    const leftId = assign(node.left);
    const rightId = assign(node.right);
    const key = node.val + ',' + leftId + ',' + rightId;
    let id = idMap.get(key);
    if (id === undefined) {
      id = nextId++;
      idMap.set(key, id);
    }
    const cnt = (freq.get(id) || 0) + 1;
    freq.set(id, cnt);
    if (cnt === 2) dupRoots.push(node);
    return id;
  };
  const serialize = (node, parts) => {
    if (!node) {
      parts.push('#');
      return;
    }
    parts.push(String(node.val));
    serialize(node.left, parts);
    serialize(node.right, parts);
  };
  assign(root);
  return dupRoots.map((node) => {
    const parts = [];
    serialize(node, parts);
    return parts.join(',');
  });
}`,

  'isomorphic-binary-trees': `function isIsomorphic(root1, root2) {
  const idMap = new Map();
  let nextId = 1;
  const canonical = (node) => {
    if (!node) return 0;
    const l = canonical(node.left);
    const r = canonical(node.right);
    const lo = l < r ? l : r;
    const hi = l < r ? r : l;
    const key = node.val + ',' + lo + ',' + hi;
    let id = idMap.get(key);
    if (id === undefined) {
      id = nextId++;
      idMap.set(key, id);
    }
    return id;
  };
  return canonical(root1) === canonical(root2);
}`,
};
