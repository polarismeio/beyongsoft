import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { largestNumber } from '../src/q11-paint-largest-number.ts';
import { seededRandom } from './helpers.ts';

describe('Q11 - paint the largest number', () => {
  test('example 1', () => {
    assert.equal(largestNumber([4, 3, 2, 5, 6, 7, 2, 5, 5], 9), '7772');
  });

  test('example 2', () => {
    assert.equal(largestNumber([7, 6, 5, 5, 5, 6, 8, 7, 8], 12), '85');
  });

  test('example 3 - impossible', () => {
    assert.equal(largestNumber([2, 4, 6, 2, 4, 6, 4, 4, 4], 5), '0');
  });

  test('every digit costs 1 -> all nines', () => {
    assert.equal(largestNumber([1, 1, 1, 1, 1, 1, 1, 1, 1], 5), '99999');
  });

  test('target smaller than every cost', () => {
    assert.equal(largestNumber([5, 5, 5, 5, 5, 5, 5, 5, 5], 4), '0');
  });

  test('handles the max constraints quickly', () => {
    const start = performance.now();
    const result = largestNumber([1, 1, 1, 1, 1, 1, 1, 1, 1], 5000);
    assert.equal(result, '9'.repeat(5000));
    assert.ok(performance.now() - start < 500);
  });

  // plain DFS over every multiset of digits, only usable for small targets
  function bruteForce(cost: number[], target: number): string {
    let best = '0';
    const isBigger = (a: string, b: string) =>
      a.length !== b.length ? a.length > b.length : a > b;

    function dfs(remaining: number, maxDigit: number, digits: string) {
      if (remaining === 0) {
        if (digits && isBigger(digits, best)) best = digits;
        return;
      }
      // digits in non-increasing order, which is the biggest order for a multiset
      for (let d = maxDigit; d >= 1; d--) {
        if (cost[d - 1] <= remaining) dfs(remaining - cost[d - 1], d, digits + d);
      }
    }

    dfs(target, 9, '');
    return best;
  }

  test('matches brute force on random small cases', () => {
    const rand = seededRandom(2024);
    for (let round = 0; round < 300; round++) {
      const cost = Array.from({ length: 9 }, () => 1 + rand(8));
      const target = 1 + rand(16);
      assert.equal(
        largestNumber(cost, target),
        bruteForce(cost, target),
        `cost = [${cost}], target = ${target}`,
      );
    }
  });
});
