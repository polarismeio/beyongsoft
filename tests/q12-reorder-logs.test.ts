import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { reorderLogs } from '../src/q12-reorder-logs.ts';

describe('Q12 - reorder log files', () => {
  test('example 1', () => {
    const logs = ['dig1 8 1 5 1', 'let1 art can', 'dig2 3 6', 'let2 own kit dig', 'let3 art zero'];
    assert.deepEqual(reorderLogs(logs), [
      'let1 art can',
      'let3 art zero',
      'let2 own kit dig',
      'dig1 8 1 5 1',
      'dig2 3 6',
    ]);
  });

  test('example 2', () => {
    const logs = ['a1 9 2 3 1', 'g1 act car', 'zo4 4 7', 'ab1 off key dog', 'a8 act zoo'];
    assert.deepEqual(reorderLogs(logs), [
      'g1 act car',
      'a8 act zoo',
      'ab1 off key dog',
      'a1 9 2 3 1',
      'zo4 4 7',
    ]);
  });

  test('same content falls back to identifier', () => {
    const logs = ['let3 art can', 'let1 art can', 'let2 art can'];
    assert.deepEqual(reorderLogs(logs), ['let1 art can', 'let2 art can', 'let3 art can']);
  });

  test('content is compared as a whole string, not word by word length', () => {
    // "art" < "art can" because it is a prefix
    const logs = ['b art can', 'a art'];
    assert.deepEqual(reorderLogs(logs), ['a art', 'b art can']);
  });

  test('only digit-logs keep the input order', () => {
    const logs = ['z 9 9', 'a 1 1', 'm 5'];
    assert.deepEqual(reorderLogs(logs), logs);
  });

  test('does not mutate the input', () => {
    const logs = ['d 1', 'l abc'];
    const copy = [...logs];
    reorderLogs(logs);
    assert.deepEqual(logs, copy);
  });
});
