export const solutions = {
  'bfs-of-graph': `function bfsOfGraph(adj) {
  if (adj.length === 0) return [];
  const visited = new Uint8Array(adj.length);
  const queue = [0];
  visited[0] = 1;
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    order.push(u);
    for (const v of adj[u]) {
      if (!visited[v]) {
        visited[v] = 1;
        queue.push(v);
      }
    }
  }
  return order;
}`,

  'dfs-of-graph': `function dfsOfGraph(adj) {
  if (adj.length === 0) return [];
  const visited = new Uint8Array(adj.length);
  const order = [];
  const dfs = (u) => {
    visited[u] = 1;
    order.push(u);
    for (const v of adj[u]) {
      if (!visited[v]) dfs(v);
    }
  };
  dfs(0);
  return order;
}`,

  'flood-fill': `function floodFill(image, sr, sc, color) {
  const m = image.length;
  const n = image[0].length;
  const orig = image[sr][sc];
  if (orig === color) return image;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const queue = [[sr, sc]];
  image[sr][sc] = color;
  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && image[nr][nc] === orig) {
        image[nr][nc] = color;
        queue.push([nr, nc]);
      }
    }
  }
  return image;
}`,

  'detect-cycle-undirected-graph': `function hasCycleUndirected(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const visited = new Uint8Array(n);
  for (let start = 0; start < n; start++) {
    if (visited[start]) continue;
    visited[start] = 1;
    const queue = [[start, -1]];
    let head = 0;
    while (head < queue.length) {
      const [u, parent] = queue[head++];
      for (const v of adj[u]) {
        if (!visited[v]) {
          visited[v] = 1;
          queue.push([v, u]);
        } else if (v !== parent) {
          return true;
        }
      }
    }
  }
  return false;
}`,

  '01-matrix-nearest-zero': `function updateMatrix(mat) {
  const m = mat.length;
  const n = mat[0].length;
  const dist = Array.from({ length: m }, () => new Array(n).fill(-1));
  const queue = [];
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r][c] === 0) {
        dist[r][c] = 0;
        queue.push([r, c]);
      }
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        queue.push([nr, nc]);
      }
    }
  }
  return dist;
}`,

  'number-of-enclaves': `function numEnclaves(grid) {
  const m = grid.length;
  const n = grid[0].length;
  const queue = [];
  const enqueueIfLand = (r, c) => {
    if (grid[r][c] === 1) {
      grid[r][c] = 0;
      queue.push([r, c]);
    }
  };
  for (let r = 0; r < m; r++) {
    enqueueIfLand(r, 0);
    enqueueIfLand(r, n - 1);
  }
  for (let c = 0; c < n; c++) {
    enqueueIfLand(0, c);
    enqueueIfLand(m - 1, c);
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
        grid[nr][nc] = 0;
        queue.push([nr, nc]);
      }
    }
  }
  let count = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1) count++;
    }
  }
  return count;
}`,

  'number-of-distinct-islands': `function numDistinctIslands(grid) {
  const m = grid.length;
  const n = grid[0].length;
  const visited = Array.from({ length: m }, () => new Uint8Array(n));
  const shapes = new Set();
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const dfs = (r, c, r0, c0, coords) => {
    visited[r][c] = 1;
    coords.push((r - r0) + ':' + (c - c0));
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && !visited[nr][nc] && grid[nr][nc] === 1) {
        dfs(nr, nc, r0, c0, coords);
      }
    }
  };
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 1 && !visited[r][c]) {
        const coords = [];
        dfs(r, c, r, c, coords);
        shapes.add(coords.join(','));
      }
    }
  }
  return shapes.size;
}`,

  'is-graph-bipartite': `function isBipartite(graph) {
  const n = graph.length;
  const color = new Int8Array(n).fill(-1);
  for (let start = 0; start < n; start++) {
    if (color[start] !== -1) continue;
    color[start] = 0;
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      for (const v of graph[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          queue.push(v);
        } else if (color[v] === color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}`,

  'directed-graph-cycle': `function hasCycleDirected(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) queue.push(i);
  }
  let popped = 0;
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    popped++;
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  return popped < n;
}`,

  'find-eventual-safe-states': `function eventualSafeNodes(graph) {
  const n = graph.length;
  const rev = Array.from({ length: n }, () => []);
  const outdeg = new Int32Array(n);
  for (let u = 0; u < n; u++) {
    outdeg[u] = graph[u].length;
    for (const v of graph[u]) {
      rev[v].push(u);
    }
  }
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (outdeg[i] === 0) queue.push(i);
  }
  const safe = new Uint8Array(n);
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    safe[u] = 1;
    for (const prev of rev[u]) {
      outdeg[prev]--;
      if (outdeg[prev] === 0) queue.push(prev);
    }
  }
  const res = [];
  for (let i = 0; i < n; i++) {
    if (safe[i]) res.push(i);
  }
  return res;
}`,

  'shortest-path-in-dag': `function shortestPathDAG(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    indeg[v]++;
  }
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (indeg[i] === 0) queue.push(i);
  }
  const topo = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    topo.push(u);
    for (const [v] of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) queue.push(v);
    }
  }
  const dist = new Array(n).fill(Infinity);
  dist[0] = 0;
  for (const u of topo) {
    if (dist[u] === Infinity) continue;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
      }
    }
  }
  return dist.map((d) => (d === Infinity ? -1 : d));
}`,

  'dijkstra-shortest-path': `function dijkstra(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) {
    adj[u].push([v, w]);
    adj[v].push([u, w]);
  }
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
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
      while (true) {
        let best = i;
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        if (l < heap.length && heap[l][0] < heap[best][0]) best = l;
        if (r < heap.length && heap[r][0] < heap[best][0]) best = r;
        if (best === i) break;
        const tmp = heap[i];
        heap[i] = heap[best];
        heap[best] = tmp;
        i = best;
      }
    }
    return top;
  };
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  push([0, src]);
  while (heap.length > 0) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      const nd = d + w;
      if (nd < dist[v]) {
        dist[v] = nd;
        push([nd, v]);
      }
    }
  }
  return dist.map((d) => (d === Infinity ? -1 : d));
}`,

  'shortest-path-in-binary-matrix': `function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;
  if (n === 1) return 1;
  const visited = Array.from({ length: n }, () => new Uint8Array(n));
  visited[0][0] = 1;
  const queue = [[0, 0, 1]];
  let head = 0;
  while (head < queue.length) {
    const [r, c, d] = queue[head++];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && !visited[nr][nc] && grid[nr][nc] === 0) {
          if (nr === n - 1 && nc === n - 1) return d + 1;
          visited[nr][nc] = 1;
          queue.push([nr, nc, d + 1]);
        }
      }
    }
  }
  return -1;
}`,

  'path-with-minimum-effort': `function minimumEffortPath(heights) {
  const m = heights.length;
  const n = heights[0].length;
  const effort = Array.from({ length: m }, () => new Array(n).fill(Infinity));
  effort[0][0] = 0;
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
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
      while (true) {
        let best = i;
        const l = i * 2 + 1;
        const r = i * 2 + 2;
        if (l < heap.length && heap[l][0] < heap[best][0]) best = l;
        if (r < heap.length && heap[r][0] < heap[best][0]) best = r;
        if (best === i) break;
        const tmp = heap[i];
        heap[i] = heap[best];
        heap[best] = tmp;
        i = best;
      }
    }
    return top;
  };
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  push([0, 0, 0]);
  while (heap.length > 0) {
    const [e, r, c] = pop();
    if (e > effort[r][c]) continue;
    if (r === m - 1 && c === n - 1) return e;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n) {
        const nextEffort = Math.max(e, Math.abs(heights[nr][nc] - heights[r][c]));
        if (nextEffort < effort[nr][nc]) {
          effort[nr][nc] = nextEffort;
          push([nextEffort, nr, nc]);
        }
      }
    }
  }
  return 0;
}`,

  'bellman-ford-shortest-path': `function bellmanFord(n, edges, src) {
  const INF = 100000000;
  const dist = new Array(n).fill(INF);
  dist[src] = 0;
  for (let i = 0; i < n - 1; i++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== INF && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  for (const [u, v, w] of edges) {
    if (dist[u] !== INF && dist[u] + w < dist[v]) {
      return [-1];
    }
  }
  return dist;
}`,

  'floyd-warshall-shortest-paths': `function floydWarshall(matrix) {
  const n = matrix.length;
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => {
      if (i === j) return 0;
      return matrix[i][j] === -1 ? Infinity : matrix[i][j];
    })
  );
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (dist[k][j] === Infinity) continue;
        const through = dist[i][k] + dist[k][j];
        if (through < dist[i][j]) dist[i][j] = through;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (dist[i][j] === Infinity) dist[i][j] = -1;
    }
  }
  return dist;
}`,

  'city-with-smallest-neighbors': `function findTheCity(n, edges, distanceThreshold) {
  const dist = Array.from({ length: n }, (_, i) => {
    const row = new Array(n).fill(Infinity);
    row[i] = 0;
    return row;
  });
  for (const [u, v, w] of edges) {
    if (w < dist[u][v]) {
      dist[u][v] = w;
      dist[v][u] = w;
    }
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (dist[k][j] === Infinity) continue;
        const through = dist[i][k] + dist[k][j];
        if (through < dist[i][j]) dist[i][j] = through;
      }
    }
  }
  let bestCity = 0;
  let bestCount = Infinity;
  for (let i = 0; i < n; i++) {
    let count = 0;
    for (let j = 0; j < n; j++) {
      if (i !== j && dist[i][j] <= distanceThreshold) count++;
    }
    if (count <= bestCount) {
      bestCount = count;
      bestCity = i;
    }
  }
  return bestCity;
}`,

  'kruskal-mst-weight': `function minimumSpanningTree(n, edges) {
  if (n <= 1) return 0;
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Int32Array(n);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) {
      parent[ra] = rb;
    } else if (rank[ra] > rank[rb]) {
      parent[rb] = ra;
    } else {
      parent[rb] = ra;
      rank[ra]++;
    }
    return true;
  };
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  let total = 0;
  let used = 0;
  for (const [u, v, w] of sorted) {
    if (union(u, v)) {
      total += w;
      used++;
      if (used === n - 1) break;
    }
  }
  return total;
}`,

  'make-network-connected': `function makeConnected(n, connections) {
  if (connections.length < n - 1) return -1;
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Int32Array(n);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  let components = n;
  for (const [a, b] of connections) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) continue;
    if (rank[ra] < rank[rb]) {
      parent[ra] = rb;
    } else if (rank[ra] > rank[rb]) {
      parent[rb] = ra;
    } else {
      parent[rb] = ra;
      rank[ra]++;
    }
    components--;
  }
  return components - 1;
}`,

  'critical-connections-bridges': `function criticalConnections(n, connections) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of connections) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const tin = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const bridges = [];
  let timer = 0;
  const dfs = (u, parent) => {
    tin[u] = low[u] = timer++;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (tin[v] === -1) {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > tin[u]) {
          bridges.push(u < v ? [u, v] : [v, u]);
        }
      } else {
        low[u] = Math.min(low[u], tin[v]);
      }
    }
  };
  for (let i = 0; i < n; i++) {
    if (tin[i] === -1) dfs(i, -1);
  }
  return bridges;
}`,

  'kosaraju-strongly-connected-components': `function countSCC(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const rev = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    rev[v].push(u);
  }
  const visited = new Uint8Array(n);
  const stack = [];
  const dfs1 = (u) => {
    visited[u] = 1;
    for (const v of adj[u]) {
      if (!visited[v]) dfs1(v);
    }
    stack.push(u);
  };
  for (let i = 0; i < n; i++) {
    if (!visited[i]) dfs1(i);
  }
  visited.fill(0);
  const dfs2 = (u) => {
    visited[u] = 1;
    for (const v of rev[u]) {
      if (!visited[v]) dfs2(v);
    }
  };
  let scc = 0;
  for (let i = stack.length - 1; i >= 0; i--) {
    const u = stack[i];
    if (!visited[u]) {
      scc++;
      dfs2(u);
    }
  }
  return scc;
}`,
};
