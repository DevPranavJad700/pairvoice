export const solutions = {
  'check-kth-bit-set': `function isKthBitSet(n, k) {
  return ((n >> k) & 1) === 1;
}`,

  'check-odd-or-even-bit': `function isOdd(n) {
  return (n & 1) === 1;
}`,

  'power-of-two': `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}`,

  'set-rightmost-unset-bit': `function setRightmostUnsetBit(n) {
  return n | (n + 1);
}`,

  'swap-two-numbers-xor': `function swapNumbers(a, b) {
  a ^= b;
  b ^= a;
  a ^= b;
  return [a, b];
}`,

  'divide-two-integers': `function divide(dividend, divisor) {
  const INT_MIN = -2147483648;
  const INT_MAX = 2147483647;
  if (dividend === INT_MIN && divisor === -1) return INT_MAX;
  const negative = (dividend < 0) !== (divisor < 0);
  let a = Math.abs(dividend);
  const b = Math.abs(divisor);
  let quotient = 0;
  while (a >= b) {
    let temp = b;
    let mult = 1;
    while (a >= temp + temp) {
      temp += temp;
      mult += mult;
    }
    a -= temp;
    quotient += mult;
  }
  const res = negative ? -quotient : quotient;
  if (res > INT_MAX) return INT_MAX;
  if (res < INT_MIN) return INT_MIN;
  return res;
}`,

  'minimum-bit-flips-to-convert-number': `function minBitFlips(start, goal) {
  let diff = start ^ goal;
  let count = 0;
  while (diff !== 0) {
    diff &= diff - 1;
    count++;
  }
  return count;
}`,

  'xor-of-numbers-from-l-to-r': `function rangeXor(l, r) {
  const prefix = (n) => {
    if (n < 0) return 0;
    const mod = n % 4;
    if (mod === 0) return n;
    if (mod === 1) return 1;
    if (mod === 2) return n + 1;
    return 0;
  };
  return prefix(r) ^ prefix(l - 1);
}`,

  'single-number-iii': `function singleNumberIII(nums) {
  let diff = 0;
  for (const num of nums) diff ^= num;
  const rightmost = diff & -diff;
  let a = 0;
  let b = 0;
  for (const num of nums) {
    if ((num & rightmost) !== 0) a ^= num;
    else b ^= num;
  }
  return [a, b];
}`,

  'single-number-ii': `function singleNumberII(nums) {
  let ones = 0;
  let twos = 0;
  for (const num of nums) {
    ones = (ones ^ num) & ~twos;
    twos = (twos ^ num) & ~ones;
  }
  return ones;
}`,

  'prime-factors-of-number': `function primeFactors(n) {
  const factors = [];
  if (n % 2 === 0) {
    factors.push(2);
    while (n % 2 === 0) n = Math.floor(n / 2);
  }
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) {
      factors.push(d);
      while (n % d === 0) n = Math.floor(n / d);
    }
  }
  if (n > 1) factors.push(n);
  return factors;
}`,

  'count-primes-sieve': `function countPrimes(n) {
  if (n <= 2) return 0;
  const isPrime = new Uint8Array(n);
  isPrime.fill(1, 2);
  for (let p = 2; p * p < n; p++) {
    if (isPrime[p]) {
      for (let j = p * p; j < n; j += p) {
        isPrime[j] = 0;
      }
    }
  }
  let count = 0;
  for (let i = 2; i < n; i++) count += isPrime[i];
  return count;
}`,

  'prime-factorisation-queries': `function primeFactorizeQueries(queries) {
  if (queries.length === 0) return [];
  let maxVal = 1;
  for (const q of queries) {
    if (q > maxVal) maxVal = q;
  }
  const spf = new Int32Array(maxVal + 1);
  for (let i = 0; i <= maxVal; i++) spf[i] = i;
  for (let p = 2; p * p <= maxVal; p++) {
    if (spf[p] === p) {
      for (let j = p * p; j <= maxVal; j += p) {
        if (spf[j] === j) spf[j] = p;
      }
    }
  }
  return queries.map((q) => {
    const out = [];
    let x = q;
    while (x > 1) {
      out.push(spf[x]);
      x = Math.floor(x / spf[x]);
    }
    return out;
  });
}`,

  'bitwise-and-of-numbers-range': `function rangeBitwiseAnd(left, right) {
  while (right > left) {
    right &= right - 1;
  }
  return right;
}`,
};
