export const solutions = {
  'check-valid-bst-inorder': `function isValidBstInorder(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] <= arr[i - 1]) return false;
  }
  return true;
}`,

  'search-in-a-bst': `function searchBST(root, val) {
  let cur = root;
  while (cur) {
    if (cur.val === val) return cur;
    cur = val < cur.val ? cur.left : cur.right;
  }
  return null;
}`,

  'min-value-in-bst': `function minValueBST(root) {
  if (!root) return -1;
  let cur = root;
  while (cur.left) cur = cur.left;
  return cur.val;
}`,

  'ceil-in-bst': `function ceilInBST(root, key) {
  let ans = -1;
  let cur = root;
  while (cur) {
    if (cur.val === key) return key;
    if (cur.val > key) {
      ans = cur.val;
      cur = cur.left;
    } else {
      cur = cur.right;
    }
  }
  return ans;
}`,

  'floor-in-bst': `function floorInBST(root, key) {
  let ans = -1;
  let cur = root;
  while (cur) {
    if (cur.val === key) return key;
    if (cur.val < key) {
      ans = cur.val;
      cur = cur.right;
    } else {
      cur = cur.left;
    }
  }
  return ans;
}`,

  'insert-into-a-bst': `function insertIntoBST(root, val) {
  const node = { val, left: null, right: null };
  if (!root) return node;
  let cur = root;
  while (cur) {
    if (val < cur.val) {
      if (!cur.left) {
        cur.left = node;
        break;
      }
      cur = cur.left;
    } else {
      if (!cur.right) {
        cur.right = node;
        break;
      }
      cur = cur.right;
    }
  }
  return root;
}`,

  'delete-node-in-a-bst': `function deleteNodeBST(root, key) {
  if (!root) return null;
  if (key < root.val) {
    root.left = deleteNodeBST(root.left, key);
  } else if (key > root.val) {
    root.right = deleteNodeBST(root.right, key);
  } else {
    if (!root.left) return root.right;
    if (!root.right) return root.left;
    let succ = root.right;
    while (succ.left) succ = succ.left;
    root.val = succ.val;
    root.right = deleteNodeBST(root.right, succ.val);
  }
  return root;
}`,

  'construct-bst-from-preorder': `function bstFromPreorder(preorder) {
  let i = 0;
  function build(upper) {
    if (i === preorder.length || preorder[i] > upper) return null;
    const val = preorder[i++];
    const node = { val, left: null, right: null };
    node.left = build(val);
    node.right = build(upper);
    return node;
  }
  return build(Infinity);
}`,

  'inorder-successor-in-bst': `function inorderSuccessor(root, target) {
  let succ = -1;
  let cur = root;
  while (cur) {
    if (cur.val > target) {
      succ = cur.val;
      cur = cur.left;
    } else {
      cur = cur.right;
    }
  }
  return succ;
}`,

  'two-sum-in-bst': `function findTargetBST(root, k) {
  if (!root) return false;
  const leftStack = [];
  const rightStack = [];

  const pushLeft = (node) => {
    while (node) {
      leftStack.push(node);
      node = node.left;
    }
  };
  const pushRight = (node) => {
    while (node) {
      rightStack.push(node);
      node = node.right;
    }
  };

  pushLeft(root);
  pushRight(root);

  const nextLeft = () => {
    const node = leftStack.pop();
    pushLeft(node.right);
    return node.val;
  };
  const nextRight = () => {
    const node = rightStack.pop();
    pushRight(node.left);
    return node.val;
  };

  let lo = nextLeft();
  let hi = nextRight();
  while (lo < hi) {
    const sum = lo + hi;
    if (sum === k) return true;
    if (sum < k) lo = nextLeft();
    else hi = nextRight();
  }
  return false;
}`,

  'recover-binary-search-tree': `function recoverTree(root) {
  let prev = null;
  let first = null;
  let second = null;

  function inorder(node) {
    if (!node) return;
    inorder(node.left);
    if (prev && prev.val > node.val) {
      if (!first) first = prev;
      second = node;
    }
    prev = node;
    inorder(node.right);
  }

  inorder(root);
  if (first && second) {
    const tmp = first.val;
    first.val = second.val;
    second.val = tmp;
  }
  return root;
}`,

  'largest-bst-in-binary-tree': `function largestBstSubtree(root) {
  function dfs(node) {
    if (!node) return { min: Infinity, max: -Infinity, size: 0 };
    const left = dfs(node.left);
    const right = dfs(node.right);
    if (left.max < node.val && node.val < right.min) {
      return {
        min: Math.min(left.min, node.val),
        max: Math.max(right.max, node.val),
        size: left.size + right.size + 1,
      };
    }
    return {
      min: -Infinity,
      max: Infinity,
      size: Math.max(left.size, right.size),
    };
  }
  return dfs(root).size;
}`,
};
