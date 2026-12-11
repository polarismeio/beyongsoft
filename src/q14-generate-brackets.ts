// Q14 - all well-formed combinations of n pairs of square brackets.
//
// Backtracking: add "[" while we still have some left, add "]" only when it
// closes an open one. Every path that reaches length 2n is valid, so we
// never build an invalid string. The result count is the nth Catalan number
// (1430 for n = 8).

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
