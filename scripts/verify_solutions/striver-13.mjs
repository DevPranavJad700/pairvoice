export const solutions = {
  'binary-tree-preorder-traversal': `function preorderTraversal(root) {
  const out = [];
  if (!root) return out;
  const stack = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    out.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return out;
}`,

  'binary-tree-inorder-traversal': `function inorderTraversal(root) {
  const out = [];
  const stack = [];
  let cur = root;
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    cur = stack.pop();
    out.push(cur.val);
    cur = cur.right;
  }
  return out;
}`,

  'binary-tree-postorder-traversal': `function postorderTraversal(root) {
  const out = [];
  const stack = [];
  let cur = root;
  let lastVisited = null;
  while (cur || stack.length > 0) {
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    const peek = stack[stack.length - 1];
    if (peek.right && lastVisited !== peek.right) {
      cur = peek.right;
    } else {
      out.push(peek.val);
      lastVisited = stack.pop();
    }
  }
  return out;
}`,

  'all-dfs-traversals': `function allTraversals(root) {
  const pre = [];
  const ino = [];
  const post = [];
  if (!root) return [pre, ino, post];
  const stack = [[root, 1]];
  while (stack.length > 0) {
    const top = stack.pop();
    const node = top[0];
    const state = top[1];
    if (state === 1) {
      pre.push(node.val);
      stack.push([node, 2]);
      if (node.left) stack.push([node.left, 1]);
    } else if (state === 2) {
      ino.push(node.val);
      stack.push([node, 3]);
      if (node.right) stack.push([node.right, 1]);
    } else {
      post.push(node.val);
    }
  }
  return [pre, ino, post];
}`,

  'binary-tree-zigzag-level-order': `function zigzagLevelOrder(root) {
  if (!root) return [];
  const result = [];
  const queue = [root];
  let head = 0;
  let leftToRight = true;
  while (head < queue.length) {
    const size = queue.length - head;
    const level = new Array(size);
    for (let i = 0; i < size; i++) {
      const node = queue[head++];
      const idx = leftToRight ? i : size - 1 - i;
      level[idx] = node.val;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
    leftToRight = !leftToRight;
  }
  return result;
}`,

  'boundary-traversal-of-binary-tree': `function boundaryOfBinaryTree(root) {
  if (!root) return [];
  const isLeaf = (node) => !node.left && !node.right;
  if (isLeaf(root)) return [root.val];

  const out = [root.val];

  let cur = root.left;
  while (cur) {
    if (!isLeaf(cur)) out.push(cur.val);
    cur = cur.left ? cur.left : cur.right;
  }

  const collectLeaves = (node) => {
    if (!node) return;
    if (isLeaf(node)) {
      out.push(node.val);
      return;
    }
    collectLeaves(node.left);
    collectLeaves(node.right);
  };
  collectLeaves(root);

  const rightPart = [];
  cur = root.right;
  while (cur) {
    if (!isLeaf(cur)) rightPart.push(cur.val);
    cur = cur.right ? cur.right : cur.left;
  }
  for (let i = rightPart.length - 1; i >= 0; i--) {
    out.push(rightPart[i]);
  }
  return out;
}`,

  'vertical-order-traversal': `function verticalTraversal(root) {
  if (!root) return [];
  const nodes = [];
  const dfs = (node, row, col) => {
    if (!node) return;
    nodes.push([col, row, node.val]);
    dfs(node.left, row + 1, col - 1);
    dfs(node.right, row + 1, col + 1);
  };
  dfs(root, 0, 0);
  nodes.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

  const result = [];
  let prevCol = null;
  for (const [col, , val] of nodes) {
    if (col !== prevCol) {
      result.push([val]);
      prevCol = col;
    } else {
      result[result.length - 1].push(val);
    }
  }
  return result;
}`,

  'top-view-of-binary-tree': `function topView(root) {
  if (!root) return [];
  const byCol = new Map();
  const queue = [[root, 0]];
  let head = 0;
  let minCol = 0;
  let maxCol = 0;
  while (head < queue.length) {
    const [node, col] = queue[head++];
    if (!byCol.has(col)) {
      byCol.set(col, node.val);
      if (col < minCol) minCol = col;
      if (col > maxCol) maxCol = col;
    }
    if (node.left) queue.push([node.left, col - 1]);
    if (node.right) queue.push([node.right, col + 1]);
  }
  const out = [];
  for (let c = minCol; c <= maxCol; c++) {
    out.push(byCol.get(c));
  }
  return out;
}`,

  'symmetric-tree': `function isSymmetric(root) {
  if (!root) return true;
  const isMirror = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return isMirror(a.left, b.right) && isMirror(a.right, b.left);
  };
  return isMirror(root.left, root.right);
}`,

  'bottom-view-of-binary-tree': `function bottomView(root) {
  if (!root) return [];
  const byCol = new Map();
  const queue = [[root, 0]];
  let head = 0;
  let minCol = 0;
  let maxCol = 0;
  while (head < queue.length) {
    const [node, col] = queue[head++];
    byCol.set(col, node.val);
    if (col < minCol) minCol = col;
    if (col > maxCol) maxCol = col;
    if (node.left) queue.push([node.left, col - 1]);
    if (node.right) queue.push([node.right, col + 1]);
  }
  const out = [];
  for (let c = minCol; c <= maxCol; c++) {
    out.push(byCol.get(c));
  }
  return out;
}`,

  'root-to-leaf-paths': `function rootToLeafPaths(root) {
  const result = [];
  const path = [];
  const dfs = (node) => {
    if (!node) return;
    path.push(node.val);
    if (!node.left && !node.right) {
      result.push([...path]);
    } else {
      dfs(node.left);
      dfs(node.right);
    }
    path.pop();
  };
  dfs(root);
  return result;
}`,

  'lowest-common-ancestor-of-a-binary-tree': `function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left || right;
}`,

  'maximum-width-of-binary-tree': `function widthOfBinaryTree(root) {
  if (!root) return 0;
  let maxWidth = 0n;
  const queue = [[root, 0n]];
  let head = 0;
  while (head < queue.length) {
    const size = queue.length - head;
    const base = queue[head][1];
    let last = 0n;
    for (let i = 0; i < size; i++) {
      const [node, idx] = queue[head++];
      const rel = idx - base;
      last = rel;
      if (node.left) queue.push([node.left, rel * 2n]);
      if (node.right) queue.push([node.right, rel * 2n + 1n]);
    }
    const width = last + 1n;
    if (width > maxWidth) maxWidth = width;
  }
  return Number(maxWidth);
}`,

  'children-sum-property': `function isChildrenSum(root) {
  if (!root || (!root.left && !root.right)) return true;
  const sum = (root.left ? root.left.val : 0) + (root.right ? root.right.val : 0);
  return root.val === sum && isChildrenSum(root.left) && isChildrenSum(root.right);
}`,

  'all-nodes-distance-k-in-binary-tree': `function distanceK(root, targetVal, k) {
  if (!root) return [];
  const parent = new Map();
  let target = null;
  const mapParents = (node, par) => {
    if (!node) return;
    parent.set(node, par);
    if (node.val === targetVal) target = node;
    mapParents(node.left, node);
    mapParents(node.right, node);
  };
  mapParents(root, null);
  if (!target) return [];

  const visited = new Set([target]);
  let layer = [target];
  let dist = 0;
  while (layer.length > 0 && dist < k) {
    const next = [];
    for (const node of layer) {
      for (const nei of [node.left, node.right, parent.get(node)]) {
        if (nei && !visited.has(nei)) {
          visited.add(nei);
          next.push(nei);
        }
      }
    }
    layer = next;
    dist++;
  }
  return dist === k ? layer.map((node) => node.val) : [];
}`,

  'count-complete-tree-nodes': `function countNodes(root) {
  if (!root) return 0;
  let leftH = 0;
  let cur = root;
  while (cur) {
    leftH++;
    cur = cur.left;
  }
  let rightH = 0;
  cur = root;
  while (cur) {
    rightH++;
    cur = cur.right;
  }
  if (leftH === rightH) {
    return (1 << leftH) - 1;
  }
  return 1 + countNodes(root.left) + countNodes(root.right);
}`,

  'construct-binary-tree-from-inorder-and-postorder': `function buildTreeInPost(inorder, postorder) {
  const indexMap = new Map();
  for (let i = 0; i < inorder.length; i++) {
    indexMap.set(inorder[i], i);
  }
  let postIdx = postorder.length - 1;
  const build = (left, right) => {
    if (left > right) return null;
    const val = postorder[postIdx--];
    const mid = indexMap.get(val);
    const node = { val, left: null, right: null };
    node.right = build(mid + 1, right);
    node.left = build(left, mid - 1);
    return node;
  };
  return build(0, inorder.length - 1);
}`,

  'flatten-binary-tree-to-linked-list': `function flattenToRightList(root) {
  let cur = root;
  while (cur) {
    if (cur.left) {
      let pred = cur.left;
      while (pred.right) {
        pred = pred.right;
      }
      pred.right = cur.right;
      cur.right = cur.left;
      cur.left = null;
    }
    cur = cur.right;
  }
  return root;
}`,
};
