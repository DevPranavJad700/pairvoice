export const solutions = {
  'assign-cookies': `function findContentChildren(g, s) {
  const children = [...g].sort((a, b) => a - b);
  const cookies = [...s].sort((a, b) => a - b);
  let i = 0;
  let j = 0;
  while (i < children.length && j < cookies.length) {
    if (cookies[j] >= children[i]) {
      i++;
    }
    j++;
  }
  return i;
}`,

  'fractional-knapsack': `function fractionalKnapsack(values, weights, capacity) {
  if (capacity <= 0 || values.length === 0) return 0;
  const items = values.map((v, i) => ({
    value: v,
    weight: weights[i],
    ratio: v / weights[i],
  }));
  items.sort((a, b) => b.ratio - a.ratio);

  let remaining = capacity;
  let total = 0;
  for (const item of items) {
    if (remaining === 0) break;
    if (item.weight <= remaining) {
      total += item.value;
      remaining -= item.weight;
    } else {
      total += item.value * (remaining / item.weight);
      remaining = 0;
    }
  }
  return total;
}`,

  'minimum-coins-greedy': `function minCoins(amount) {
  const denominations = [2000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  let remaining = amount;
  let count = 0;
  for (const d of denominations) {
    if (remaining === 0) break;
    count += Math.floor(remaining / d);
    remaining %= d;
  }
  return count;
}`,

  'lemonade-change': `function lemonadeChange(bills) {
  let fives = 0;
  let tens = 0;
  for (const bill of bills) {
    if (bill === 5) {
      fives++;
    } else if (bill === 10) {
      if (fives === 0) return false;
      fives--;
      tens++;
    } else {
      if (tens > 0 && fives > 0) {
        tens--;
        fives--;
      } else if (fives >= 3) {
        fives -= 3;
      } else {
        return false;
      }
    }
  }
  return true;
}`,

  'n-meetings-in-one-room': `function maxMeetings(start, end) {
  const n = start.length;
  if (n === 0) return 0;
  const meetings = [];
  for (let i = 0; i < n; i++) {
    meetings.push([start[i], end[i]]);
  }
  meetings.sort((a, b) => a[1] - b[1] || a[0] - b[0]);

  let count = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of meetings) {
    if (s > lastEnd) {
      count++;
      lastEnd = e;
    }
  }
  return count;
}`,

  'minimum-platforms': `function findPlatform(arr, dep) {
  const n = arr.length;
  if (n === 0) return 0;
  const arrivals = [...arr].sort((a, b) => a - b);
  const departures = [...dep].sort((a, b) => a - b);

  let i = 0;
  let j = 0;
  let needed = 0;
  let best = 0;
  while (i < n) {
    if (arrivals[i] <= departures[j]) {
      needed++;
      if (needed > best) best = needed;
      i++;
    } else {
      needed--;
      j++;
    }
  }
  return best;
}`,

  'job-sequencing-problem': `function jobScheduling(jobs) {
  const n = jobs.length;
  if (n === 0) return [0, 0];
  const sorted = [...jobs].sort((a, b) => b[2] - a[2]);
  const parent = new Int32Array(n + 1);
  for (let i = 0; i <= n; i++) parent[i] = i;

  function find(x) {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    let cur = x;
    while (parent[cur] !== root) {
      const next = parent[cur];
      parent[cur] = root;
      cur = next;
    }
    return root;
  }

  let count = 0;
  let maxProfit = 0;
  for (const [, deadline, profit] of sorted) {
    const slot = find(Math.min(deadline, n));
    if (slot > 0) {
      parent[slot] = find(slot - 1);
      count++;
      maxProfit += profit;
    }
  }
  return [count, maxProfit];
}`,

  'candy': `function candy(ratings) {
  const n = ratings.length;
  if (n === 0) return 0;
  const candies = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) {
      candies[i] = candies[i - 1] + 1;
    }
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) {
      candies[i] = Math.max(candies[i], candies[i + 1] + 1);
    }
  }
  let total = 0;
  for (const c of candies) total += c;
  return total;
}`,

  'shortest-job-first-avg-wait': `function averageWaitingTime(durations) {
  const n = durations.length;
  if (n === 0) return 0;
  const sorted = [...durations].sort((a, b) => a - b);
  let elapsed = 0;
  let totalWait = 0;
  for (const d of sorted) {
    totalWait += elapsed;
    elapsed += d;
  }
  return Math.floor(totalWait / n);
}`,

  'lru-page-faults': `function pageFaults(pages, capacity) {
  if (capacity <= 0 || pages.length === 0) return 0;
  const cache = new Set();
  let faults = 0;
  for (const page of pages) {
    if (cache.has(page)) {
      cache.delete(page);
      cache.add(page);
    } else {
      faults++;
      if (cache.size === capacity) {
        const lru = cache.values().next().value;
        cache.delete(lru);
      }
      cache.add(page);
    }
  }
  return faults;
}`,
};
