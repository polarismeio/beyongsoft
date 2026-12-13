import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generateBrackets } from '../src/q14-generate-brackets.ts';

describe('Q14 - generate brackets', () => {
  function isBalanced(s: string): boolean {
    let depth = 0;
    for (const ch of s) {
      depth += ch === '[' ? 1 : -1;
      if (depth < 0) return false;
    }
    return depth === 0;
  }

  const CATALAN = [1, 1, 2, 5, 14, 42, 132, 429, 1430];

  test('example n = 3 (order does not matter)', () => {
    const expected = ['[[]][]', '[[][]]', '[][][]', '[[[]]]', '[][[]]'];
    assert.deepEqual(generateBrackets(3).sort(), expected.sort());
  });

  test('n = 1', () => {
    assert.deepEqual(generateBrackets(1), ['[]']);
  });

  for (let n = 1; n <= 8; n++) {
    test(`n = ${n}: Catalan count, all balanced, no duplicates`, () => {
      const result = generateBrackets(n);
      assert.equal(result.length, CATALAN[n]);
      assert.equal(new Set(result).size, result.length);
      for (const s of result) {
        assert.equal(s.length, 2 * n);
        assert.ok(isBalanced(s), s);
      }
    });
  }
});
