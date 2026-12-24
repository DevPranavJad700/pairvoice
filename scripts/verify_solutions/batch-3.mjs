export const solutions = {
  // ===== 07-trees.json (15) =====
  'invert-binary-tree': `
function invertTree(root) {
  if (!root) return null;
  const tmp = root.left;
  root.left = invertTree(root.right);
  root.right = invertTree(tmp);
  return root;
}
`,

  'maximum-depth-of-binary-tree': `
function maxDepth(root) {
  if (!root) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
`,

  'diameter-of-binary-tree': `
function diameterOfBinaryTree(root) {
  let best = 0;
  function height(node) {
    if (!node) return 0;
    const left = height(node.left);
    const right = height(node.right);
    if (left + right > best) best = left + right;
    return 1 + Math.max(left, right);
  }
  height(root);
  return best;
}
`,

  'balanced-binary-tree': `
function isBalanced(root) {
  function height(node) {
    if (!node) return 0;
    const left = height(node.left);
    if (left === -1) return -1;
    const right = height(node.right);
    if (right === -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return height(root) !== -1;
}
`,

  'same-tree': `
function isSameTree(p, q) {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}
`,

  'subtree-of-another-tree': `
function isSubtree(root, subRoot) {
  function isSame(a, b) {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return isSame(a.left, b.left) && isSame(a.right, b.right);
  }
  if (!subRoot) return true;
  if (!root) return false;
  if (isSame(root, subRoot)) return true;
  return isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
}
`,

  'lowest-common-ancestor-of-a-binary-search-tree': `
function lowestCommonAncestor(root, p, q) {
  let cur = root;
  while (cur) {
    if (p.val < cur.val && q.val < cur.val) {
      cur = cur.left;
    } else if (p.val > cur.val && q.val > cur.val) {
      cur = cur.right;
    } else {
      return cur;
    }
  }
  return null;
}
`,

  'binary-tree-level-order-traversal': `
function levelOrder(root) {
  if (!root) return [];
  const res = [];
  let q = [root];
  while (q.length) {
    const level = [];
    const next = [];
    for (const node of q) {
      level.push(node.val);
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    res.push(level);
    q = next;
  }
  return res;
}
`,

  'binary-tree-right-side-view': `
function rightSideView(root) {
  const res = [];
  function dfs(node, depth) {
    if (!node) return;
    if (depth === res.length) res.push(node.val);
    dfs(node.right, depth + 1);
    dfs(node.left, depth + 1);
  }
  dfs(root, 0);
  return res;
}
`,

  'count-good-nodes-in-binary-tree': `
function goodNodes(root) {
  function dfs(node, maxSoFar) {
    if (!node) return 0;
    const good = node.val >= maxSoFar ? 1 : 0;
    const nextMax = Math.max(maxSoFar, node.val);
    return good + dfs(node.left, nextMax) + dfs(node.right, nextMax);
  }
  return dfs(root, -Infinity);
}
`,

  'validate-binary-search-tree': `
function isValidBST(root) {
  function valid(node, low, high) {
    if (!node) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
  }
  return valid(root, -Infinity, Infinity);
}
`,

  'kth-smallest-element-in-a-bst': `
function kthSmallest(root, k) {
  const stack = [];
  let cur = root;
  while (cur || stack.length) {
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    cur = stack.pop();
    k--;
    if (k === 0) return cur.val;
    cur = cur.right;
  }
  return -1;
}
`,

  'construct-binary-tree-from-preorder-and-inorder-traversal': `
function buildTree(preorder, inorder) {
  const idxMap = new Map();
  for (let i = 0; i < inorder.length; i++) idxMap.set(inorder[i], i);
  let preIdx = 0;
  function build(left, right) {
    if (left > right) return null;
    const val = preorder[preIdx++];
    const mid = idxMap.get(val);
    return {
      val,
      left: build(left, mid - 1),
      right: build(mid + 1, right),
    };
  }
  return build(0, inorder.length - 1);
}
`,

  'binary-tree-maximum-path-sum': `
function maxPathSum(root) {
  let best = -Infinity;
  function dfs(node) {
    if (!node) return 0;
    const left = Math.max(0, dfs(node.left));
    const right = Math.max(0, dfs(node.right));
    best = Math.max(best, node.val + left + right);
    return node.val + Math.max(left, right);
  }
  dfs(root);
  return best;
}
`,

  'serialize-and-deserialize-binary-tree': `
class Codec {
  serialize(root) {
    const out = [];
    function dfs(node) {
      if (!node) {
        out.push('N');
        return;
      }
      out.push(String(node.val));
      dfs(node.left);
      dfs(node.right);
    }
    dfs(root);
    return out.join(',');
  }

  deserialize(data) {
    if (!data) return null;
    const tokens = data.split(',');
    let i = 0;
    function dfs() {
      const tok = tokens[i++];
      if (tok === undefined || tok === 'N') return null;
      return {
        val: Number(tok),
        left: dfs(),
        right: dfs(),
      };
    }
    return dfs();
  }
}
`,

  // ===== 08-tries.json (3) =====
  'implement-trie-prefix-tree': `
class Trie {
  constructor() {
    this.root = { children: Object.create(null), isEnd: false };
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) {
        node.children[ch] = { children: Object.create(null), isEnd: false };
      }
      node = node.children[ch];
    }
    node.isEnd = true;
  }

  _find(str) {
    let node = this.root;
    for (const ch of str) {
      if (!node.children[ch]) return null;
      node = node.children[ch];
    }
    return node;
  }

  search(word) {
    const node = this._find(word);
    return Boolean(node && node.isEnd);
  }

  startsWith(prefix) {
    return Boolean(this._find(prefix));
  }
}
`,

  'design-add-and-search-words-data-structure': `
class WordDictionary {
  constructor() {
    this.root = { children: Object.create(null), isEnd: false };
  }

  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) {
        node.children[ch] = { children: Object.create(null), isEnd: false };
      }
      node = node.children[ch];
    }
    node.isEnd = true;
  }

  search(word) {
    function dfs(idx, node) {
      if (idx === word.length) return node.isEnd;
      const ch = word[idx];
      if (ch === '.') {
        for (const key in node.children) {
          if (dfs(idx + 1, node.children[key])) return true;
        }
        return false;
      }
      const next = node.children[ch];
      return next ? dfs(idx + 1, next) : false;
    }
    return dfs(0, this.root);
  }
}
`,

  'word-search-ii': `
function findWords(board, words) {
  const root = { children: Object.create(null), word: null };
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      if (!node.children[ch]) {
        node.children[ch] = { children: Object.create(null), word: null };
      }
      node = node.children[ch];
    }
    node.word = w;
  }

  const rows = board.length;
  const cols = board[0].length;
  const res = [];

  function dfs(r, c, parent) {
    const ch = board[r][c];
    const node = parent.children[ch];
    if (!node) return;
    if (node.word !== null) {
      res.push(node.word);
      node.word = null;
    }
    board[r][c] = '#';
    if (r > 0 && board[r - 1][c] !== '#') dfs(r - 1, c, node);
    if (r + 1 < rows && board[r + 1][c] !== '#') dfs(r + 1, c, node);
    if (c > 0 && board[r][c - 1] !== '#') dfs(r, c - 1, node);
    if (c + 1 < cols && board[r][c + 1] !== '#') dfs(r, c + 1, node);
    board[r][c] = ch;
    if (Object.keys(node.children).length === 0) {
      delete parent.children[ch];
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dfs(r, c, root);
    }
  }
  return res;
}
`,

  // ===== 09-heap-priority-queue.json (7) =====
  'kth-largest-element-in-a-stream': `
class KthLargest {
  constructor(k, nums) {
    this.k = k;
    this.heap = [];
    for (const n of nums) this.add(n);
  }

  _push(val) {
    const h = this.heap;
    h.push(val);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p] <= h[i]) break;
      const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
      i = p;
    }
  }

  _pop() {
    const h = this.heap;
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < h.length && h[l] < h[s]) s = l;
        if (r < h.length && h[r] < h[s]) s = r;
        if (s === i) break;
        const tmp = h[i]; h[i] = h[s]; h[s] = tmp;
        i = s;
      }
    }
    return top;
  }

  add(val) {
    this._push(val);
    if (this.heap.length > this.k) this._pop();
    return this.heap[0];
  }
}
`,

  'last-stone-weight': `
function lastStoneWeight(stones) {
  const h = [];
  function push(val) {
    h.push(val);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p] >= h[i]) break;
      const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
      i = p;
    }
  }
  function pop() {
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let b = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < h.length && h[l] > h[b]) b = l;
        if (r < h.length && h[r] > h[b]) b = r;
        if (b === i) break;
        const tmp = h[i]; h[i] = h[b]; h[b] = tmp;
        i = b;
      }
    }
    return top;
  }
  for (const s of stones) push(s);
  while (h.length > 1) {
    const y = pop();
    const x = pop();
    if (y > x) push(y - x);
  }
  return h.length ? h[0] : 0;
}
`,

  'k-closest-points-to-origin': `
function kClosest(points, k) {
  const h = [];
  function push(item) {
    h.push(item);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p][0] >= h[i][0]) break;
      const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
      i = p;
    }
  }
  function pop() {
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let b = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < h.length && h[l][0] > h[b][0]) b = l;
        if (r < h.length && h[r][0] > h[b][0]) b = r;
        if (b === i) break;
        const tmp = h[i]; h[i] = h[b]; h[b] = tmp;
        i = b;
      }
    }
    return top;
  }
  for (const pt of points) {
    const d = pt[0] * pt[0] + pt[1] * pt[1];
    push([d, pt]);
    if (h.length > k) pop();
  }
  return h.map((item) => item[1]);
}
`,

  'kth-largest-element-in-an-array': `
function findKthLargest(nums, k) {
  const h = [];
  function push(val) {
    h.push(val);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[p] <= h[i]) break;
      const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
      i = p;
    }
  }
  function pop() {
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < h.length && h[l] < h[s]) s = l;
        if (r < h.length && h[r] < h[s]) s = r;
        if (s === i) break;
        const tmp = h[i]; h[i] = h[s]; h[s] = tmp;
        i = s;
      }
    }
    return top;
  }
  for (const n of nums) {
    push(n);
    if (h.length > k) pop();
  }
  return h[0];
}
`,

  'task-scheduler': `
function leastInterval(tasks, n) {
  const freq = new Array(26).fill(0);
  for (const ch of tasks) {
    freq[ch.charCodeAt(0) - 65]++;
  }
  let maxFreq = 0;
  for (const f of freq) if (f > maxFreq) maxFreq = f;
  let maxCount = 0;
  for (const f of freq) if (f === maxFreq) maxCount++;
  return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount);
}
`,

  'design-twitter': `
class Twitter {
  constructor() {
    this.time = 0;
    this.tweets = new Map();
    this.following = new Map();
  }

  postTweet(userId, tweetId) {
    if (!this.tweets.has(userId)) this.tweets.set(userId, []);
    this.tweets.get(userId).push([this.time++, tweetId]);
  }

  getNewsFeed(userId) {
    const sources = new Set(this.following.get(userId) || []);
    sources.add(userId);

    const h = [];
    function push(item) {
      h.push(item);
      let i = h.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (h[p][0] >= h[i][0]) break;
        const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
        i = p;
      }
    }
    function pop() {
      const top = h[0];
      const last = h.pop();
      if (h.length) {
        h[0] = last;
        let i = 0;
        while (true) {
          let b = i;
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          if (l < h.length && h[l][0] > h[b][0]) b = l;
          if (r < h.length && h[r][0] > h[b][0]) b = r;
          if (b === i) break;
          const tmp = h[i]; h[i] = h[b]; h[b] = tmp;
          i = b;
        }
      }
      return top;
    }

    for (const u of sources) {
      const list = this.tweets.get(u);
      if (list && list.length) {
        const idx = list.length - 1;
        push([list[idx][0], list[idx][1], u, idx]);
      }
    }

    const feed = [];
    while (h.length && feed.length < 10) {
      const [, id, u, idx] = pop();
      feed.push(id);
      if (idx > 0) {
        const list = this.tweets.get(u);
        push([list[idx - 1][0], list[idx - 1][1], u, idx - 1]);
      }
    }
    return feed;
  }

  follow(followerId, followeeId) {
    if (followerId === followeeId) return;
    if (!this.following.has(followerId)) this.following.set(followerId, new Set());
    this.following.get(followerId).add(followeeId);
  }

  unfollow(followerId, followeeId) {
    const set = this.following.get(followerId);
    if (set) set.delete(followeeId);
  }
}
`,

  'find-median-from-data-stream': `
class MedianFinder {
  constructor() {
    this.low = [];  // max-heap
    this.high = []; // min-heap
  }

  _push(h, val, isMax) {
    h.push(val);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      const ok = isMax ? h[p] >= h[i] : h[p] <= h[i];
      if (ok) break;
      const tmp = h[p]; h[p] = h[i]; h[i] = tmp;
      i = p;
    }
  }

  _pop(h, isMax) {
    const top = h[0];
    const last = h.pop();
    if (h.length) {
      h[0] = last;
      let i = 0;
      while (true) {
        let b = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < h.length && (isMax ? h[l] > h[b] : h[l] < h[b])) b = l;
        if (r < h.length && (isMax ? h[r] > h[b] : h[r] < h[b])) b = r;
        if (b === i) break;
        const tmp = h[i]; h[i] = h[b]; h[b] = tmp;
        i = b;
      }
    }
    return top;
  }

  addNum(num) {
    this._push(this.low, num, true);
    this._push(this.high, this._pop(this.low, true), false);
    if (this.high.length > this.low.length) {
      this._push(this.low, this._pop(this.high, false), true);
    }
  }

  findMedian() {
    if (this.low.length > this.high.length) return this.low[0];
    return (this.low[0] + this.high[0]) / 2;
  }
}
`,
};
