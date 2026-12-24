export const solutions = {
  'count-digits': `function countDigits(n) {
  if (n === 0) return 1;
  let count = 0;
  while (n > 0) {
    count++;
    n = Math.floor(n / 10);
  }
  return count;
}`,

  'palindrome-number': `function isPalindrome(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let rev = 0;
  while (x > rev) {
    rev = rev * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return x === rev || x === Math.floor(rev / 10);
}`,

  'gcd-of-two-numbers': `function gcd(a, b) {
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}`,

  'armstrong-number': `function isArmstrong(n) {
  if (n < 0) return false;
  const digits = n === 0 ? 1 : Math.floor(Math.log10(n)) + 1;
  let x = n;
  let sum = 0;
  while (x > 0) {
    sum += Math.pow(x % 10, digits);
    x = Math.floor(x / 10);
  }
  return sum === n;
}`,

  'print-all-divisors': `function getDivisors(n) {
  const small = [];
  const large = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      small.push(d);
      if (d !== n / d) large.push(n / d);
    }
  }
  large.reverse();
  return small.concat(large);
}`,

  'check-for-prime': `function isPrime(n) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let d = 5; d * d <= n; d += 6) {
    if (n % d === 0 || n % (d + 2) === 0) return false;
  }
  return true;
}`,

  'print-1-to-n-numbers': `function printOneToN(n) {
  const out = [];
  const fill = (k) => {
    if (k <= 0) return;
    fill(k - 1);
    out.push(k);
  };
  fill(n);
  return out;
}`,

  'print-n-to-1-numbers': `function printNToOne(n) {
  const out = [];
  const fill = (k) => {
    if (k <= 0) return;
    out.push(k);
    fill(k - 1);
  };
  fill(n);
  return out;
}`,

  'sum-of-first-n-numbers': `function sumFirstN(n) {
  return (n * (n + 1)) / 2;
}`,

  'factorial-of-n': `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,

  'reverse-an-array': `function reverseArray(nums) {
  let l = 0;
  let r = nums.length - 1;
  while (l < r) {
    const tmp = nums[l];
    nums[l] = nums[r];
    nums[r] = tmp;
    l++;
    r--;
  }
}`,

  'fibonacci-number': `function fib(n) {
  if (n <= 1) return n;
  let prev = 0;
  let curr = 1;
  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}`,

  'frequency-of-most-frequent-element': `function maxFrequency(nums, k) {
  nums.sort((a, b) => a - b);
  let l = 0;
  let sum = 0;
  let best = 0;
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];
    while (nums[r] * (r - l + 1) - sum > k) {
      sum -= nums[l];
      l++;
    }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`,

  'highest-and-lowest-frequency': `function highestLowestFrequency(nums) {
  const freq = new Map();
  for (const x of nums) {
    freq.set(x, (freq.get(x) ?? 0) + 1);
  }
  let maxFreq = -1;
  let maxVal = Infinity;
  let minFreq = Infinity;
  let minVal = Infinity;
  for (const [val, count] of freq.entries()) {
    if (count > maxFreq || (count === maxFreq && val < maxVal)) {
      maxFreq = count;
      maxVal = val;
    }
    if (count < minFreq || (count === minFreq && val < minVal)) {
      minFreq = count;
      minVal = val;
    }
  }
  return [maxVal, minVal];
}`,
};
