import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { relativeSortArray } from '../src/q13-relative-sort.ts';
import { seededRandom } from './helpers.ts';

describe('Q13 - relative sort array', () => {
  test('example 1', () => {
    assert.deepEqual(
      relativeSortArray([2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]),
      [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19],
    );
  });

  test('example 2', () => {
    assert.deepEqual(relativeSortArray([28, 6, 22, 8, 44, 17], [22, 28, 8, 6]), [22, 28, 8, 6, 17, 44]);
  });

  test('boundary values 0 and 1000', () => {
    assert.deepEqual(relativeSortArray([1000, 0, 5, 1000, 0], [5]), [5, 0, 0, 1000, 1000]);
  });

  test('arr2 covers everything', () => {
    assert.deepEqual(relativeSortArray([3, 1, 3, 2], [3, 2, 1]), [3, 3, 2, 1]);
  });

  test('matches a comparator-based reference on random input', () => {
    const rand = seededRandom(99);
    for (let round = 0; round < 200; round++) {
      const arr1 = Array.from({ length: 1 + rand(50) }, () => rand(1001));
      const arr2 = [...new Set(arr1.filter(() => rand(2) === 0))];

      const position = new Map(arr2.map((v, i) => [v, i]));
      const expected = [...arr1].sort((a, b) => {
        const pa = position.get(a) ?? Infinity;
        const pb = position.get(b) ?? Infinity;
        if (pa !== pb) return pa - pb;
        return a - b;
      });

      assert.deepEqual(relativeSortArray(arr1, arr2), expected);
    }
  });
});
