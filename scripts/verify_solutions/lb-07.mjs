export const solutions = {
  'huffman-encoding': `function huffmanCodes(chars, freqs) {
  const n = chars.length;
  if (n === 0) return [];
  if (n === 1) return ['0'];

  const heap = [];
  const cmp = (a, b) => a.freq - b.freq || a.seq - b.seq;
  const push = (node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (cmp(heap[p], heap[i]) <= 0) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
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
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < heap.length && cmp(heap[l], heap[best]) < 0) best = l;
        if (r < heap.length && cmp(heap[r], heap[best]) < 0) best = r;
        if (best === i) break;
        [heap[i], heap[best]] = [heap[best], heap[i]];
        i = best;
      }
    }
    return top;
  };

  let seq = 0;
  for (let i = 0; i < n; i++) {
    push({ freq: freqs[i], seq: seq++, left: null, right: null });
  }
  while (heap.length > 1) {
    const a = pop();
    const b = pop();
    push({ freq: a.freq + b.freq, seq: seq++, left: a, right: b });
  }

  const out = [];
  function preorder(node, code) {
    if (!node.left && !node.right) {
      out.push(code);
      return;
    }
    preorder(node.left, code + '0');
    preorder(node.right, code + '1');
  }
  preorder(heap[0], '');
  return out;
}`,

  'water-connection-problem': `function waterConnections(n, pipes) {
  const next = new Array(n + 1).fill(0);
  const diam = new Array(n + 1).fill(0);
  const hasIn = new Array(n + 1).fill(false);

  for (const [u, v, d] of pipes) {
    next[u] = v;
    diam[u] = d;
    hasIn[v] = true;
  }

  const res = [];
  for (let i = 1; i <= n; i++) {
    if (next[i] !== 0 && !hasIn[i]) {
      let cur = i;
      let minD = Infinity;
      while (next[cur] !== 0) {
        if (diam[cur] < minD) minD = diam[cur];
        cur = next[cur];
      }
      res.push([i, cur, minD]);
    }
  }
  return res;
}`,

  'max-trains-stoppage': `function maxTrainsStoppage(platforms, trains) {
  if (platforms <= 0 || trains.length === 0) return 0;
  const groups = Array.from({ length: platforms + 1 }, () => []);
  for (const [arr, dep, pid] of trains) {
    if (pid >= 1 && pid <= platforms) {
      groups[pid].push([arr, dep]);
    }
  }

  let total = 0;
  for (let p = 1; p <= platforms; p++) {
    const list = groups[p];
    if (list.length === 0) continue;
    list.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let lastDep = -Infinity;
    for (const [arr, dep] of list) {
      if (arr >= lastDep) {
        total++;
        lastDep = dep;
      }
    }
  }
  return total;
}`,

  'buy-max-stocks': `function buyMaxStocks(prices, budget) {
  const pairs = prices.map((price, i) => [price, i + 1]);
  pairs.sort((a, b) => a[0] - b[0]);

  let rem = budget;
  let bought = 0;
  for (const [price, limit] of pairs) {
    if (price > rem) break;
    const take = Math.min(limit, Math.floor(rem / price));
    bought += take;
    rem -= take * price;
  }
  return bought;
}`,

  'candy-store-min-max': `function candyStoreCost(prices, k) {
  const n = prices.length;
  if (n === 0) return [0, 0];
  const sorted = [...prices].sort((a, b) => a - b);
  const need = Math.ceil(n / (k + 1));

  let minCost = 0;
  let maxCost = 0;
  for (let i = 0; i < need; i++) {
    minCost += sorted[i];
    maxCost += sorted[n - 1 - i];
  }
  return [minCost, maxCost];
}`,

  'minimize-cash-flow': `function minCashFlowAmount(debts) {
  const n = debts.length;
  const net = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      net[i] -= debts[i][j];
      net[j] += debts[i][j];
    }
  }
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (net[i] > 0) total += net[i];
  }
  return total;
}`,

  'min-cost-cut-board-squares': `function minCutBoardCost(xCosts, yCosts) {
  const xs = [...xCosts].sort((a, b) => b - a);
  const ys = [...yCosts].sort((a, b) => b - a);
  let i = 0;
  let j = 0;
  let vPieces = 1;
  let hPieces = 1;
  let cost = 0;

  while (i < xs.length && j < ys.length) {
    if (xs[i] >= ys[j]) {
      cost += xs[i] * hPieces;
      vPieces++;
      i++;
    } else {
      cost += ys[j] * vPieces;
      hPieces++;
      j++;
    }
  }
  while (i < xs.length) {
    cost += xs[i] * hPieces;
    i++;
  }
  while (j < ys.length) {
    cost += ys[j] * vPieces;
    j++;
  }
  return cost;
}`,

  'survive-on-island': `function minDaysToSurvive(days, dailyNeed, dailyBuy) {
  if (days <= 0 || dailyNeed <= 0) return 0;
  if (dailyNeed > dailyBuy) return -1;
  if (days >= 7 && 6 * dailyBuy < 7 * dailyNeed) return -1;
  return Math.ceil((days * dailyNeed) / dailyBuy);
}`,

  'max-product-subset': `function maxProductSubset(nums) {
  const n = nums.length;
  if (n === 1) return nums[0];

  let zeroCount = 0;
  let negCount = 0;
  let maxNeg = -Infinity;
  let prod = 1;

  for (const x of nums) {
    if (x === 0) {
      zeroCount++;
      continue;
    }
    if (x < 0) {
      negCount++;
      if (x > maxNeg) maxNeg = x;
    }
    prod *= x;
  }

  if (zeroCount === n) return 0;
  if (negCount % 2 === 1) {
    if (negCount === 1 && zeroCount + negCount === n) return 0;
    prod = Math.trunc(prod / maxNeg);
  }
  return prod === 0 ? 0 : prod;
}`,

  'maximize-sum-after-k-negations': `function largestSumAfterKNegations(nums, k) {
  const arr = [...nums].sort((a, b) => a - b);
  let flips = k;
  for (let i = 0; i < arr.length && flips > 0 && arr[i] < 0; i++) {
    arr[i] = -arr[i];
    flips--;
  }
  let sum = 0;
  let minVal = Infinity;
  for (const x of arr) {
    sum += x;
    if (x < minVal) minVal = x;
  }
  if (flips % 2 === 1) {
    sum -= 2 * minVal;
  }
  return sum;
}`,

  'maximize-arr-i-times-i': `function maxIndexProductSum(nums) {
  const MOD = 1000000007;
  const arr = [...nums].sort((a, b) => a - b);
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    total = (total + (arr[i] % MOD) * i) % MOD;
  }
  return total;
}`,

  'max-sum-absolute-diff': `function maxAbsoluteDiffSum(nums) {
  const n = nums.length;
  if (n <= 1) return 0;
  const arr = [...nums].sort((a, b) => a - b);
  let total = 0;
  for (let i = 0; i < Math.floor(n / 2); i++) {
    total += 2 * (arr[n - 1 - i] - arr[i]);
  }
  return total;
}`,

  'min-sum-abs-diff-pairs': `function minAbsDiffPairs(a, b) {
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  let total = 0;
  for (let i = 0; i < sa.length; i++) {
    total += Math.abs(sa[i] - sb[i]);
  }
  return total;
}`,

  'smallest-subset-greater-sum': `function smallestSubsetMajority(nums) {
  const arr = [...nums].sort((a, b) => b - a);
  let total = 0;
  for (const x of arr) total += x;
  let picked = 0;
  for (let i = 0; i < arr.length; i++) {
    picked += arr[i];
    if (picked > total - picked) return i + 1;
  }
  return arr.length;
}`,

  'defkin-defense-of-kingdom': `function maxUndefendedRect(width, height, towers) {
  const xs = [0, width + 1];
  const ys = [0, height + 1];
  for (const [x, y] of towers) {
    xs.push(x);
    ys.push(y);
  }
  xs.sort((a, b) => a - b);
  ys.sort((a, b) => a - b);

  let maxDx = 0;
  for (let i = 1; i < xs.length; i++) {
    const gap = xs[i] - xs[i - 1] - 1;
    if (gap > maxDx) maxDx = gap;
  }
  let maxDy = 0;
  for (let i = 1; i < ys.length; i++) {
    const gap = ys[i] - ys[i - 1] - 1;
    if (gap > maxDy) maxDy = gap;
  }
  return maxDx * maxDy;
}`,

  'diehard-spoj': `function diehardMaxSurvival(health, armor) {
  if (health <= 0 || armor <= 0) return 0;
  let h = health + 3;
  let a = armor + 2;
  let steps = 1;
  while (true) {
    if (h > 5 && a > 10) {
      h -= 2;
      a -= 8;
      steps += 2;
    } else if (h > 20) {
      h -= 17;
      a += 7;
      steps += 2;
    } else {
      break;
    }
  }
  return steps;
}`,

  'gergovia-wine-trading': `function gergoviaWork(demands) {
  let prefix = 0;
  let work = 0;
  for (const d of demands) {
    prefix += d;
    work += Math.abs(prefix);
  }
  return work;
}`,

  'picking-up-chicks': `function minSwapsChicks(positions, speeds, needed, barn, time) {
  if (needed <= 0) return 0;
  const chicks = positions.map((pos, i) => [pos, speeds[i]]);
  chicks.sort((a, b) => a[0] - b[0]);

  let slow = 0;
  let reached = 0;
  let swaps = 0;
  for (let i = chicks.length - 1; i >= 0 && reached < needed; i--) {
    const [pos, spd] = chicks[i];
    if (pos + spd * time >= barn) {
      reached++;
      swaps += slow;
    } else {
      slow++;
    }
  }
  return reached >= needed ? swaps : -1;
}`,

  'arranging-amplifiers': `function arrangeAmplifiers(amps) {
  const ones = [];
  const rest = [];
  for (const a of amps) {
    if (a === 1) ones.push(1);
    else rest.push(a);
  }
  rest.sort((a, b) => b - a);
  if (rest.length >= 2 && rest[0] === 3 && rest[1] === 2) {
    rest[0] = 2;
    rest[1] = 3;
  }
  return ones.concat(rest);
}`,

  'k-centers-min-max-radius': `function minMaxCityDistance(dist, k) {
  const n = dist.length;
  if (n === 0 || k >= n) return 0;
  const chosen = [];
  let best = Infinity;

  function dfs(start) {
    if (chosen.length === k) {
      let radius = 0;
      for (let city = 0; city < n; city++) {
        let nearest = Infinity;
        for (let c = 0; c < k; c++) {
          const d = dist[city][chosen[c]];
          if (d < nearest) nearest = d;
        }
        if (nearest > radius) {
          radius = nearest;
          if (radius >= best) return;
        }
      }
      best = radius;
      return;
    }
    const need = k - chosen.length;
    for (let i = start; i <= n - need; i++) {
      chosen.push(i);
      dfs(i + 1);
      chosen.pop();
    }
  }

  dfs(0);
  return best;
}`,

  'smallest-number-with-sum-digits': `function smallestNumberWithSum(sum, digits) {
  if (digits <= 0 || sum < 0 || sum > 9 * digits) return '-1';
  if (sum === 0) return digits === 1 ? '0' : '-1';

  const res = new Array(digits).fill(0);
  let rem = sum - 1;
  for (let i = digits - 1; i >= 1; i--) {
    const d = Math.min(9, rem);
    res[i] = d;
    rem -= d;
  }
  res[0] = 1 + rem;
  return res.join('');
}`,

  'max-equal-sum-three-stacks': `function maxEqualThreeStacks(s1, s2, s3) {
  let sum1 = 0;
  let sum2 = 0;
  let sum3 = 0;
  for (const x of s1) sum1 += x;
  for (const x of s2) sum2 += x;
  for (const x of s3) sum3 += x;

  let i = 0;
  let j = 0;
  let k = 0;
  while (i < s1.length && j < s2.length && k < s3.length) {
    if (sum1 === sum2 && sum2 === sum3) return sum1;
    if (sum1 >= sum2 && sum1 >= sum3) {
      sum1 -= s1[i++];
    } else if (sum2 >= sum1 && sum2 >= sum3) {
      sum2 -= s2[j++];
    } else {
      sum3 -= s3[k++];
    }
  }
  return 0;
}`,
};
