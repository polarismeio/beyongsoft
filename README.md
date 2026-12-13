# Full Stack Engineer take-home

My answers to the question set.

- `answers/` - Q1 (ride-sharing API design), Q2 (API auth for a banking app), Q3 (React quiz, 25/25)
- `sql/` - Q4 to Q8, plus `sample-data.sql` with the tables from the question set
- `src/` - Q9 to Q14 in TypeScript
- `tests/` - tests for the SQL and TypeScript answers

## Running

Needs Node 23.6 or newer (I used 24). Node runs the `.ts` files directly and the
SQL tests use the built-in `node:sqlite`, so there's no build step or database to set up.

```bash
npm install
npm test             # all tests
npm run typecheck    # tsc --noEmit
npm run examples     # prints the result of every example (add sql or ts to run just one part)
```

## Screenshots

`npm test`

![npm test](screenshots/npm-test.png)

`npm run typecheck`

![typecheck](screenshots/typecheck.png)

`npm run examples sql` (Q4-Q8 on the sample data)

![SQL output](screenshots/sql-output.png)

`npm run examples ts` (Q9-Q14)

![TS output](screenshots/ts-output.png)

## Notes

- Q5: SQLite prints `50`, MySQL would print `50.00`. Same value.
- Q7: I used `DENSE_RANK` so a department where everyone has the same salary
  gets no row, even if it has more than one employee.
- Q8: the expected table in the question (15 / 21 / 9 / 17) doesn't match the
  sample rows, there are only 5 extraction rules in total. On the given data the
  query returns csv 1, json 2, txt 0, docx 0. I kept the zero rows since the
  expected output lists all four extensions.
- Q9: a plain comparator sort gives `"01"` for `[0, 1]`. Leading zeros aren't
  allowed, so I move the first non-zero number to the front (`"10"`). Checked
  against brute force in the tests.
- Q14: the output order doesn't matter, so the test compares sets.
- I only ran the SQL on SQLite. I stuck to syntax MySQL 8 supports (CTEs,
  window functions), but didn't test it on a MySQL server.

## Complexity

- Q9: O(n log n) comparisons, each O(L)
- Q10: O(d log d) for d digits
- Q11: O(9 * target) time, O(target) space
- Q12: O(n log n) on the letter-logs only
- Q13: O(n + m) with a counting array (values are 0..1000)
- Q14: O(4^n / sqrt(n)), the number of valid strings
