import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { rearrangeDigits } from '../src/q10-rearrange-digits.ts';
import { permutations, seededRandom } from './helpers.ts';

describe('Q10 - rearrange digits', () => {
  test('example 1', () => {
    assert.equal(rearrangeDigits(310), 103);
  });

  test('example 2', () => {
    assert.equal(rearrangeDigits(-7605), -7650);
  });

  test('zero and single digits', () => {
    assert.equal(rearrangeDigits(0), 0);
    assert.equal(rearrangeDigits(5), 5);
    assert.equal(rearrangeDigits(-5), -5);
  });

  test('lots of zeros', () => {
    assert.equal(rearrangeDigits(1000), 1000);
    assert.equal(rearrangeDigits(9000001), 1000009);
    assert.equal(rearrangeDigits(-1000), -1000);
  });

  test('large values near the limit', () => {
    assert.equal(rearrangeDigits(1_000_000_000_000_000), 1_000_000_000_000_000);
    assert.equal(rearrangeDigits(-987_654_321_012_345), -987_655_443_322_110);
  });

  test('matches brute force on random numbers', () => {
    const rand = seededRandom(7);
    for (let round = 0; round < 300; round++) {
      const abs = rand(10_000_000);
      const num = rand(2) === 0 ? abs : -abs;
      const sign = num < 0 ? -1 : 1;

      let best = Infinity;
      for (const p of permutations(String(Math.abs(num)).split(''))) {
        if (p.length > 1 && p[0] === '0') continue;
        best = Math.min(best, sign * Number(p.join('')));
      }
      if (num === 0) best = 0;

      assert.equal(rearrangeDigits(num), best, `num = ${num}`);
    }
  });
});
