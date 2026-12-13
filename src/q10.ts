// Ascending with the first non-zero digit in front; descending for negatives.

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
