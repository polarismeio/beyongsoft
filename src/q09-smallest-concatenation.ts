// a goes before b when a+b < b+a.

export function smallestConcatenation(nums: number[]): string {
  const parts = nums.map(String);

  parts.sort((a, b) => {
    const ab = a + b;
    const ba = b + a;
    if (ab === ba) return 0;
    return ab < ba ? -1 : 1;
  });

  if (parts.every((p) => p === '0')) return '0';

  // "0" sorts first, so move the first non-zero number to the front.
  const first = parts.findIndex((p) => p !== '0');
  if (first > 0) {
    const [lead] = parts.splice(first, 1);
    parts.unshift(lead);
  }

  return parts.join('');
}
