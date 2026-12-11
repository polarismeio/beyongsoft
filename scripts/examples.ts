// Prints the output of every example from the question set.
//
//   npm run examples        # everything
//   npm run examples sql    # only Q4-Q8
//   npm run examples ts     # only Q9-Q14

import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { isDeepStrictEqual } from 'node:util';

import { smallestConcatenation } from '../src/q09-smallest-concatenation.ts';
import { rearrangeDigits } from '../src/q10-rearrange-digits.ts';
import { largestNumber } from '../src/q11-paint-largest-number.ts';
import { reorderLogs } from '../src/q12-reorder-logs.ts';
import { relativeSortArray } from '../src/q13-relative-sort.ts';
import { generateBrackets } from '../src/q14-generate-brackets.ts';

const only = process.argv[2];

function runSqlExamples(): void {
  const read = (file: string) => readFileSync(new URL(`../sql/${file}`, import.meta.url), 'utf8');
  const db = new DatabaseSync(':memory:');
  db.exec(read('sample-data.sql'));

  const queries = [
    ['Q4  Second highest salary', 'q04-second-highest-salary.sql'],
    ['Q5  Immediate first orders', 'q05-immediate-first-orders.sql'],
    ['Q6  First promotion per employee', 'q06-first-promotion.sql'],
    ['Q7  Second highest salary per department', 'q07-second-highest-per-dept.sql'],
    ['Q8  String attributes by extension (2024)', 'q08-string-attributes-by-extension.sql'],
  ];

  for (const [title, file] of queries) {
    console.log(`\n${title}  (sql/${file})`);
    const rows = db.prepare(read(file)).all().map((row) => ({ ...row }));
    console.table(rows);
  }
}

function check(label: string, actual: unknown, expected: unknown): void {
  const ok = isDeepStrictEqual(actual, expected);
  console.log(`  ${ok ? '✔' : '✖'} ${label}`);
  console.log(`      got:      ${JSON.stringify(actual)}`);
  if (!ok) console.log(`      expected: ${JSON.stringify(expected)}`);
}

function runTsExamples(): void {
  console.log('\nQ9  Smallest concatenation');
  check('[3, 30, 34, 5, 9]', smallestConcatenation([3, 30, 34, 5, 9]), '3033459');
  check('[10, 2]', smallestConcatenation([10, 2]), '102');

  console.log('\nQ10 Rearrange digits to the minimum');
  check('310', rearrangeDigits(310), 103);
  check('-7605', rearrangeDigits(-7605), -7650);

  console.log('\nQ11 Paint the largest number');
  check('cost=[4,3,2,5,6,7,2,5,5], target=9', largestNumber([4, 3, 2, 5, 6, 7, 2, 5, 5], 9), '7772');
  check('cost=[7,6,5,5,5,6,8,7,8], target=12', largestNumber([7, 6, 5, 5, 5, 6, 8, 7, 8], 12), '85');
  check('cost=[2,4,6,2,4,6,4,4,4], target=5', largestNumber([2, 4, 6, 2, 4, 6, 4, 4, 4], 5), '0');

  console.log('\nQ12 Reorder log files');
  check(
    'example 1',
    reorderLogs(['dig1 8 1 5 1', 'let1 art can', 'dig2 3 6', 'let2 own kit dig', 'let3 art zero']),
    ['let1 art can', 'let3 art zero', 'let2 own kit dig', 'dig1 8 1 5 1', 'dig2 3 6'],
  );
  check(
    'example 2',
    reorderLogs(['a1 9 2 3 1', 'g1 act car', 'zo4 4 7', 'ab1 off key dog', 'a8 act zoo']),
    ['g1 act car', 'a8 act zoo', 'ab1 off key dog', 'a1 9 2 3 1', 'zo4 4 7'],
  );

  console.log('\nQ13 Relative sort array');
  check(
    'arr1=[2,3,1,3,2,4,6,7,9,2,19], arr2=[2,1,4,3,9,6]',
    relativeSortArray([2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]),
    [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19],
  );
  check(
    'arr1=[28,6,22,8,44,17], arr2=[22,28,8,6]',
    relativeSortArray([28, 6, 22, 8, 44, 17], [22, 28, 8, 6]),
    [22, 28, 8, 6, 17, 44],
  );

  console.log('\nQ14 Generate brackets (order does not matter, so sorted here)');
  check('n = 3', generateBrackets(3).sort(), ['[[]][]', '[[][]]', '[][][]', '[[[]]]', '[][[]]'].sort());
}

if (only !== 'ts') runSqlExamples();
if (only !== 'sql') runTsExamples();
