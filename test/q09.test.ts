import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { smallestConcatenation } from '../src/q09-smallest-concatenation.ts';
import { permutations, seededRandom } from './helpers.ts';

describe('Q9 - smallest concatenation', () => {
  test('example 1', () => {
    assert.equal(smallestConcatenation([3, 30, 34, 5, 9]), '3033459');
  });

  test('example 2', () => {
    assert.equal(smallestConcatenation([10, 2]), '102');
  });

  test('single number', () => {
    assert.equal(smallestConcatenation([7]), '7');
    assert.equal(smallestConcatenation([1000000000]), '1000000000');
  });

  test('all zeros collapse to "0"', () => {
    assert.equal(smallestConcatenation([0]), '0');
    assert.equal(smallestConcatenation([0, 0, 0]), '0');
  });

  test('zeros never lead the result', () => {
    assert.equal(smallestConcatenation([0, 1]), '10');
    assert.equal(smallestConcatenation([0, 0, 5, 3]), '3005');
    assert.equal(smallestConcatenation([0, 10, 1]), '1001');
  });

  test('result is big, stays a string', () => {
    const nums = Array.from({ length: 100 }, () => 999999999);
    assert.equal(smallestConcatenation(nums), '9'.repeat(900));
  });

  test('matches brute force on random small inputs', () => {
    const rand = seededRandom(42);
    for (let round = 0; round < 400; round++) {
      const len = 1 + rand(6);
      // lots of zeros and shared prefixes (1, 10, 12, 121...) on purpose
      const pool = [0, 0, 1, 2, 3, 10, 12, 21, 30, 34, 100, 101, 121, 9, 90, 909];
      const nums = Array.from({ length: len }, () => pool[rand(pool.length)]);

      let best: string | null = null;
      for (const p of permutations(nums.map(String))) {
        const s = p.join('');
        const allZero = /^0+$/.test(s);
        if (s.startsWith('0') && !allZero) continue;
        const candidate = allZero ? '0' : s;
        if (best === null || candidate < best) best = candidate;
      }

      assert.equal(smallestConcatenation(nums), best, `nums = [${nums}]`);
    }
  });
});
