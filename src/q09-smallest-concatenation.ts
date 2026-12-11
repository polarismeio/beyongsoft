// Q9 - arrange numbers so their concatenation is the smallest possible number.
//
// Idea: a should go before b when a+b < b+a (as strings). This order is
// transitive, so a normal sort works. O(n log n) comparisons, each one is
// O(L) where L is the digit count (at most 10 here).

export function smallestConcatenation(nums: number[]): string {
  const parts = nums.map(String);

  parts.sort((a, b) => {
    const ab = a + b;
    const ba = b + a;
    if (ab === ba) return 0;
    return ab < ba ? -1 : 1;
  });

  if (parts.every((p) => p === '0')) return '0';

  // "0" always sorts first ("0x" < "x0"), which would give a leading zero.
  // The rules don't allow that, so the first number must be non-zero. Taking
  // the first non-zero in sorted order and moving it in front of the zeros
  // gives the smallest valid result (checked against brute force in the tests).
  const first = parts.findIndex((p) => p !== '0');
  if (first > 0) {
    const [lead] = parts.splice(first, 1);
    parts.unshift(lead);
  }

  return parts.join('');
}
