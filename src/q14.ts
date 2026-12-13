// Only close a bracket when one is open, so every result is valid.

export function generateBrackets(n: number): string[] {
  const result: string[] = [];
  const current: string[] = [];

  function build(open: number, close: number): void {
    if (current.length === 2 * n) {
      result.push(current.join(''));
      return;
    }
    if (open < n) {
      current.push('[');
      build(open + 1, close);
      current.pop();
    }
    if (close < open) {
      current.push(']');
      build(open, close + 1);
      current.pop();
    }
  }

  build(0, 0);
  return result;
}
