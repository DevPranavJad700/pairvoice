export const solutions = {
  'selection-sort': `function selectionSort(nums) {
  const n = nums.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (nums[j] < nums[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      const tmp = nums[i];
      nums[i] = nums[minIdx];
      nums[minIdx] = tmp;
    }
  }
}`,

  'bubble-sort': `function bubbleSort(nums) {
  const n = nums.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (nums[j] > nums[j + 1]) {
        const tmp = nums[j];
        nums[j] = nums[j + 1];
        nums[j + 1] = tmp;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
}`,

  'insertion-sort': `function insertionSort(nums) {
  for (let i = 1; i < nums.length; i++) {
    const key = nums[i];
    let j = i - 1;
    while (j >= 0 && nums[j] > key) {
      nums[j + 1] = nums[j];
      j--;
    }
    nums[j + 1] = key;
  }
}`,

  'merge-sort': `function mergeSort(nums) {
  const n = nums.length;
  if (n <= 1) return;
  const buf = new Array(n);

  function merge(low, mid, high) {
    let i = low;
    let j = mid + 1;
    let k = low;
    while (i <= mid && j <= high) {
      if (nums[i] <= nums[j]) {
        buf[k++] = nums[i++];
      } else {
        buf[k++] = nums[j++];
      }
    }
    while (i <= mid) buf[k++] = nums[i++];
    while (j <= high) buf[k++] = nums[j++];
    for (let idx = low; idx <= high; idx++) {
      nums[idx] = buf[idx];
    }
  }

  function sort(low, high) {
    if (low >= high) return;
    const mid = low + Math.floor((high - low) / 2);
    sort(low, mid);
    sort(mid + 1, high);
    merge(low, mid, high);
  }

  sort(0, n - 1);
}`,

  'recursive-bubble-sort': `function recursiveBubbleSort(nums) {
  function pass(len) {
    if (len <= 1) return;
    let swapped = false;
    for (let i = 0; i < len - 1; i++) {
      if (nums[i] > nums[i + 1]) {
        const tmp = nums[i];
        nums[i] = nums[i + 1];
        nums[i + 1] = tmp;
        swapped = true;
      }
    }
    if (!swapped) return;
    pass(len - 1);
  }

  pass(nums.length);
}`,

  'recursive-insertion-sort': `function recursiveInsertionSort(nums) {
  function sortPrefix(len) {
    if (len <= 1) return;
    sortPrefix(len - 1);
    const key = nums[len - 1];
    let j = len - 2;
    while (j >= 0 && nums[j] > key) {
      nums[j + 1] = nums[j];
      j--;
    }
    nums[j + 1] = key;
  }

  sortPrefix(nums.length);
}`,

  'quick-sort': `function quickSort(nums) {
  function partition(low, high) {
    const pivot = nums[low + Math.floor((high - low) / 2)];
    let i = low - 1;
    let j = high + 1;
    while (true) {
      do { i++; } while (nums[i] < pivot);
      do { j--; } while (nums[j] > pivot);
      if (i >= j) return j;
      const tmp = nums[i];
      nums[i] = nums[j];
      nums[j] = tmp;
    }
  }

  function sort(low, high) {
    if (low >= high) return;
    const p = partition(low, high);
    sort(low, p);
    sort(p + 1, high);
  }

  if (nums.length > 1) sort(0, nums.length - 1);
}`,
};
