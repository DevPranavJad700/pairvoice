export const solutions = {
  'max-value-in-bst': `function maxValueBST(root) {
  if (!root) return -1;
  let cur = root;
  while (cur.right) cur = cur.right;
  return cur.val;
}`,

  'inorder-predecessor-and-successor-bst': `function predAndSuccBST(root, key) {
  let pred = -1;
  let succ = -1;
  let cur = root;
  while (cur) {
    if (cur.val < key) {
      pred = cur.val;
      cur = cur.right;
    } else if (cur.val > key) {
      succ = cur.val;
      cur = cur.left;
    } else {
      let l = cur.left;
      while (l && l.right) l = l.right;
      if (l) pred = l.val;
      let r = cur.right;
      while (r && r.left) r = r.left;
      if (r) succ = r.val;
      break;
    }
  }
  return [pred, succ];
}`,

  'inorder-successor-pairs-bst': `function allInorderSuccessors(root) {
  const out = [];
  let nextVal = -1;
  function reverseInorder(node) {
    if (!node) return;
    reverseInorder(node.right);
    out.push([node.val, nextVal]);
    nextVal = node.val;
    reverseInorder(node.left);
  }
  reverseInorder(root);
  out.reverse();
  return out;
}`,

  'binary-tree-to-bst': `function binaryTreeToBST(root) {
  const vals = [];
  function collect(node) {
    if (!node) return;
    vals.push(node.val);
    collect(node.left);
    collect(node.right);
  }
  collect(root);
  vals.sort((a, b) => a - b);
  let i = 0;
  function assign(node) {
    if (!node) return;
    assign(node.left);
    node.val = vals[i++];
    assign(node.right);
  }
  assign(root);
  return root;
}`,

  'balance-a-bst': `function balanceBST(root) {
  const vals = [];
  function inorder(node) {
    if (!node) return;
    inorder(node.left);
    vals.push(node.val);
    inorder(node.right);
  }
  inorder(root);
  function build(l, r) {
    if (l > r) return null;
    const mid = Math.floor((l + r) / 2);
    return {
      val: vals[mid],
      left: build(l, mid - 1),
      right: build(mid + 1, r),
    };
  }
  return build(0, vals.length - 1);
}`,

  'merge-two-bsts': `function mergeTwoBSTs(root1, root2) {
  const s1 = [];
  const s2 = [];
  const pushLeft = (stack, node) => {
    while (node) {
      stack.push(node);
      node = node.left;
    }
  };
  pushLeft(s1, root1);
  pushLeft(s2, root2);
  const res = [];
  while (s1.length || s2.length) {
    const v1 = s1.length ? s1[s1.length - 1].val : Infinity;
    const v2 = s2.length ? s2[s2.length - 1].val : Infinity;
    if (v1 <= v2) {
      const node = s1.pop();
      res.push(node.val);
      pushLeft(s1, node.right);
    } else {
      const node = s2.pop();
      res.push(node.val);
      pushLeft(s2, node.right);
    }
  }
  return res;
}`,

  'kth-largest-in-bst': `function kthLargestBST(root, k) {
  const stack = [];
  let cur = root;
  while (cur || stack.length) {
    while (cur) {
      stack.push(cur);
      cur = cur.right;
    }
    cur = stack.pop();
    k--;
    if (k === 0) return cur.val;
    cur = cur.left;
  }
  return -1;
}`,

  'count-pairs-two-bsts': `function countPairsTwoBSTs(root1, root2, x) {
  const s1 = [];
  const s2 = [];
  const pushLeft = (node) => {
    while (node) {
      s1.push(node);
      node = node.left;
    }
  };
  const pushRight = (node) => {
    while (node) {
      s2.push(node);
      node = node.right;
    }
  };
  pushLeft(root1);
  pushRight(root2);
  let count = 0;
  while (s1.length && s2.length) {
    const sum = s1[s1.length - 1].val + s2[s2.length - 1].val;
    if (sum === x) {
      count++;
      pushLeft(s1.pop().right);
      pushRight(s2.pop().left);
    } else if (sum < x) {
      pushLeft(s1.pop().right);
    } else {
      pushRight(s2.pop().left);
    }
  }
  return count;
}`,

  'median-of-bst': `function medianOfBST(root) {
  if (!root) return 0;
  function morris(visit) {
    let cur = root;
    while (cur) {
      if (!cur.left) {
        visit(cur.val);
        cur = cur.right;
      } else {
        let pred = cur.left;
        while (pred.right && pred.right !== cur) pred = pred.right;
        if (!pred.right) {
          pred.right = cur;
          cur = cur.left;
        } else {
          pred.right = null;
          visit(cur.val);
          cur = cur.right;
        }
      }
    }
  }
  let n = 0;
  morris(() => {
    n++;
  });
  const t1 = Math.floor((n - 1) / 2);
  const t2 = Math.floor(n / 2);
  let idx = 0;
  let v1 = 0;
  let v2 = 0;
  morris((val) => {
    if (idx === t1) v1 = val;
    if (idx === t2) v2 = val;
    idx++;
  });
  return (v1 + v2) / 2;
}`,

  'count-bst-nodes-in-range': `function countNodesInRange(root, low, high) {
  if (!root) return 0;
  if (root.val < low) return countNodesInRange(root.right, low, high);
  if (root.val > high) return countNodesInRange(root.left, low, high);
  return (
    1 +
    countNodesInRange(root.left, low, high) +
    countNodesInRange(root.right, low, high)
  );
}`,

  'replace-with-least-greater-right': `function leastGreaterRight(nums) {
  const n = nums.length;
  const res = new Array(n).fill(-1);
  let root = null;
  for (let i = n - 1; i >= 0; i--) {
    const val = nums[i];
    if (!root) {
      root = { val, left: null, right: null };
      res[i] = -1;
      continue;
    }
    let cur = root;
    let succ = -1;
    while (cur) {
      if (val < cur.val) {
        succ = cur.val;
        if (!cur.left) {
          cur.left = { val, left: null, right: null };
          break;
        }
        cur = cur.left;
      } else {
        if (!cur.right) {
          cur.right = { val, left: null, right: null };
          break;
        }
        cur = cur.right;
      }
    }
    res[i] = succ;
  }
  return res;
}`,

  'conflicting-appointments': `function conflictingAppointments(appointments) {
  const n = appointments.length;
  const order = Array.from({ length: n }, (_, i) => i);
  order.sort(
    (a, b) =>
      appointments[a][0] - appointments[b][0] ||
      appointments[a][1] - appointments[b][1] ||
      a - b
  );
  const pairs = [];
  for (let p = 0; p < n; p++) {
    const i = order[p];
    const [si, ei] = appointments[i];
    for (let q = p + 1; q < n; q++) {
      const j = order[q];
      const [sj, ej] = appointments[j];
      if (sj >= ei) break;
      if (si < ej) {
        pairs.push(i < j ? [i, j] : [j, i]);
      }
    }
  }
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return pairs;
}`,

  'is-valid-bst-preorder': `function verifyPreorderBST(preorder) {
  let low = -Infinity;
  const stack = [];
  for (const val of preorder) {
    if (val <= low) return false;
    while (stack.length && val > stack[stack.length - 1]) {
      low = stack.pop();
    }
    stack.push(val);
  }
  return true;
}`,

  'bst-contains-dead-end': `function hasDeadEndBST(root) {
  function dfs(node, lo, hi) {
    if (!node) return false;
    if (!node.left && !node.right && lo === hi) return true;
    return (
      dfs(node.left, lo, node.val - 1) ||
      dfs(node.right, node.val + 1, hi)
    );
  }
  return dfs(root, 1, Infinity);
}`,

  'flatten-bst-to-sorted-list': `function flattenBST(root) {
  const dummy = { val: 0, left: null, right: null };
  let tail = dummy;
  function inorder(node) {
    if (!node) return;
    const right = node.right;
    inorder(node.left);
    node.left = null;
    tail.right = node;
    tail = node;
    inorder(right);
  }
  inorder(root);
  tail.right = null;
  return dummy.right;
}`,
};
