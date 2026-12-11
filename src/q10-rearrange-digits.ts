// Q10 - rearrange the digits of num to get the smallest value, no leading zeros.
//
// Positive: digits ascending, then swap the first non-zero digit to the front.
// Negative: the smallest value is the one with the largest absolute value,
// so the digits go descending (zeros end up at the back, never in front).
// Sorting at most 16 digits, so this is effectively O(1). Counting sort
// would also work but isn't worth it here.

export function rearrangeDigits(num: number): number {
  if (num === 0) return 0;

  const digits = String(Math.abs(num)).split('');

  if (num < 0) {
    digits.sort((a, b) => b.localeCompare(a));
    return -Number(digits.join(''));
  }

  digits.sort();
  const firstNonZero = digits.findIndex((d) => d !== '0');
  [digits[0], digits[firstNonZero]] = [digits[firstNonZero], digits[0]];
  return Number(digits.join(''));
}
