# Frontend Engineer – Take-home Assessment

All 14 questions from the question set: two API design write-ups, the React
quiz, five SQL queries and six coding problems in TypeScript, with tests.

## Layout

```
01-ride-sharing-api/README.md   Q1  REST API design (endpoints, payloads, errors)
02-banking-auth/README.md       Q2  API keys vs OAuth2 vs JWT for a banking app
03-react-quiz/README.md         Q3  W3Schools React quiz (taken online, notes + result)
sql/                            Q4–Q8  one .sql file per question + sample-data.sql
src/                            Q9–Q14 TypeScript solutions
test/                           tests for everything above (SQL included)
scripts/examples.ts             prints the output of every example from the question set
docs/screenshots/               screenshots of the test and example runs
```

## Running it

Needs Node 23.6+ (I used Node 24.21). Node runs `.ts` files directly and has
SQLite built in (`node:sqlite`), so there's no build step and no database to
install. The only dev dependencies are `typescript` and `@types/node` for the
type check.

```bash
npm install
npm test               # 53 tests: TS solutions + SQL queries against in-memory SQLite
npm run typecheck      # tsc --noEmit, strict mode
npm run examples       # run every example from the question set and print the output
npm run examples sql   # only Q4–Q8
npm run examples ts    # only Q9–Q14
```

## Testing

The screenshots below are real captures of an xterm terminal on Ubuntu 24.04,
with each command typed in and run.

### Unit tests – `npm test`

Tests are grouped by question. For each one there are the examples from the
question set, edge cases (empty input, zeros, ties, limits), and for Q9, Q10,
Q11 and Q13 a comparison against a brute-force version on a few hundred
seeded random inputs. The SQL tests load the sample tables into an in-memory
SQLite database and check the rows each query returns.

![npm test: 53 tests, 7 suites, all passing](docs/screenshots/01-npm-test.png)

### Type check – `npm run typecheck`

![tsc --noEmit finishing with exit code 0](docs/screenshots/02-typecheck.png)

### SQL output on the sample data – `npm run examples sql`

The sample tables from the question set are in
[sql/sample-data.sql](sql/sample-data.sql).

![Output of the Q4–Q8 queries](docs/screenshots/03-sql-examples.png)

### Coding examples – `npm run examples ts`

![Q9–Q14 examples, all matching the expected output](docs/screenshots/04-ts-examples.png)

### React quiz (Q3)

Taken on the W3Schools site: **25 / 25**. Screenshot and notes are in [03-react-quiz/README.md](03-react-quiz/README.md).

### What isn't covered

- Q1 and Q2 are design documents. There is no running server for the ride-sharing API, so nothing to test end to end.
- The SQL runs on SQLite in the tests. I kept to standard SQL that MySQL 8 also supports (CTEs, window functions, date ranges instead of `YEAR()`), but I didn't run it on a MySQL server.

## Approach and complexity

| # | Solution | Time | Space |
|---|---|---|---|
| Q4 | `DISTINCT … ORDER BY … LIMIT 1 OFFSET 1` wrapped in a scalar subquery so the result is `NULL`, not an empty set | O(n log n) | O(n) |
| Q5 | Join each customer to their `MIN(order_date)` row, `SUM(CASE …) / COUNT(*)` | O(n) with grouping | O(c) |
| Q6 | `ROW_NUMBER() OVER (PARTITION BY employee_id ORDER BY year)`, keep row 1 | O(n log n) | O(n) |
| Q7 | `DENSE_RANK()` per department, keep rank 2 (ties included, single-level depts drop out) | O(n log n) | O(n) |
| Q8 | `LEFT JOIN`s with the type filter in the `ON` clause, 2024 as a date range | O(n) | O(n) |
| Q9 | Sort with comparator `a+b` vs `b+a` | O(n log n · L) | O(n) |
| Q10 | Sort the digits (asc + swap first non-zero to front, or desc for negatives) | O(d log d) | O(d) |
| Q11 | DP for max digit count per exact cost, then greedy rebuild from digit 9 down | O(9 · target) | O(target) |
| Q12 | Split letter/digit logs, sort only letter-logs by (content, id) | O(n log n · L) | O(n) |
| Q13 | Counting sort, since values are bounded to 0..1000 | O(n + m + 1001) | O(1001) |
| Q14 | Backtracking that only adds `]` when it closes an open bracket | O(4ⁿ/√n) (Catalan) | O(n) recursion |

## Notes / assumptions

- **Q5**: SQLite prints `50` where MySQL prints `50.00` (MySQL keeps the
  decimal type from `ROUND(…, 2)`). Same value.
- **Q8**: the "expected results" table in the question (15 / 21 / 9 / 17) doesn't
  match the sample rows: there are only 5 extraction rules in total. With the
  given data the query returns csv = 1, json = 2, txt = 0, docx = 0. I kept
  extensions with zero string attributes in the output because the expected
  table lists all four extensions. If they should be hidden, change the
  `LEFT JOIN`s to inner joins.
- **Q9**: a plain comparator sort puts `0` first (`[0, 1]` → `"01"`). The
  constraint says no leading zeros, so I move the first non-zero number to
  the front (`[0, 1]` → `"10"`). Simply stripping the zeros would drop
  numbers from the input. A brute-force test over all permutations confirms
  this gives the smallest valid result.
- **Q7**: the explanation for HR says "fewer than 2 employees", but the rule
  is "fewer than 2 distinct salary levels". `DENSE_RANK` handles the stricter
  case too (several employees, all on the same salary → excluded). There's a test for that.
- **Q14**: the example output is in no particular order, so the test compares
  the results as sets, checks the Catalan count for n = 1..8, and checks
  that every string is balanced.
