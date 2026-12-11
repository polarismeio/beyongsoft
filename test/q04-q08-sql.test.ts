// Runs every query in sql/ against an in-memory SQLite database
// (node:sqlite, built into Node 24) loaded with the sample data from the
// task, plus a few extra edge cases.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

describe('Q4-Q8 - SQL queries (in-memory SQLite)', () => {
  function query(file: string, setup: string): Record<string, unknown>[] {
    const db = new DatabaseSync(':memory:');
    db.exec(setup);
    const sql = readFileSync(new URL(`../sql/${file}`, import.meta.url), 'utf8');
    // spread into plain objects so deepEqual doesn't trip over the null prototype
    return db.prepare(sql).all().map((row) => ({ ...row }));
  }

  // ---------- Q4 ----------
  const Q4 = 'q04-second-highest-salary.sql';
  const employeeTable = (rows: [number, number][]) => `
    CREATE TABLE Employee (id INTEGER PRIMARY KEY, salary INTEGER);
    ${rows.map(([id, s]) => `INSERT INTO Employee VALUES (${id}, ${s});`).join('\n')}
  `;

  test('Q4 example 1', () => {
    assert.deepEqual(query(Q4, employeeTable([[1, 100], [2, 200], [3, 300]])), [
      { SecondHighestSalary: 200 },
    ]);
  });

  test('Q4 example 2 -> null', () => {
    assert.deepEqual(query(Q4, employeeTable([[1, 100]])), [{ SecondHighestSalary: null }]);
  });

  test('Q4 duplicates of the top salary are ignored (distinct)', () => {
    assert.deepEqual(query(Q4, employeeTable([[1, 100], [2, 100]])), [{ SecondHighestSalary: null }]);
    assert.deepEqual(query(Q4, employeeTable([[1, 300], [2, 300], [3, 200], [4, 200]])), [
      { SecondHighestSalary: 200 },
    ]);
  });

  test('Q4 empty table -> null', () => {
    assert.deepEqual(query(Q4, employeeTable([])), [{ SecondHighestSalary: null }]);
  });

  // ---------- Q5 ----------
  const Q5 = 'q05-immediate-first-orders.sql';
  const deliveryTable = (rows: [number, number, string, string][]) => `
    CREATE TABLE Delivery (
      delivery_id INTEGER PRIMARY KEY,
      customer_id INTEGER,
      order_date TEXT,
      customer_pref_delivery_date TEXT
    );
    ${rows.map((r) => `INSERT INTO Delivery VALUES (${r[0]}, ${r[1]}, '${r[2]}', '${r[3]}');`).join('\n')}
  `;

  test('Q5 example -> 50.00', () => {
    const rows = query(
      Q5,
      deliveryTable([
        [1, 1, '2019-08-01', '2019-08-02'],
        [2, 2, '2019-08-02', '2019-08-02'],
        [3, 1, '2019-08-11', '2019-08-12'],
        [4, 3, '2019-08-24', '2019-08-24'],
        [5, 3, '2019-08-21', '2019-08-22'],
        [6, 2, '2019-08-11', '2019-08-13'],
        [7, 4, '2019-08-09', '2019-08-09'],
      ]),
    );
    assert.deepEqual(rows, [{ immediate_percentage: 50 }]);
  });

  test('Q5 rounds to 2 decimals (1 of 3 -> 33.33)', () => {
    const rows = query(
      Q5,
      deliveryTable([
        [1, 1, '2019-08-01', '2019-08-01'],
        [2, 2, '2019-08-01', '2019-08-05'],
        [3, 3, '2019-08-01', '2019-08-02'],
        // later immediate order of customer 2 must not count
        [4, 2, '2019-08-09', '2019-08-09'],
      ]),
    );
    assert.deepEqual(rows, [{ immediate_percentage: 33.33 }]);
  });

  // ---------- Q6 ----------
  const Q6 = 'q06-first-promotion.sql';
  const promotionsSetup = `
    CREATE TABLE Promotions (employee_id INTEGER, department TEXT, year INTEGER, new_title TEXT);
    INSERT INTO Promotions VALUES
      (1, 'Sales', 2018, 'Sales Associate'),
      (1, 'Sales', 2020, 'Sales Manager'),
      (2, 'HR',    2019, 'HR Coordinator'),
      (2, 'HR',    2021, 'HR Manager'),
      (3, 'IT',    2022, 'IT Engineer');
  `;

  test('Q6 example', () => {
    assert.deepEqual(query(Q6, promotionsSetup), [
      { employee_id: 1, year: 2018, new_title: 'Sales Associate' },
      { employee_id: 2, year: 2019, new_title: 'HR Coordinator' },
      { employee_id: 3, year: 2022, new_title: 'IT Engineer' },
    ]);
  });

  test('Q6 rows inserted out of order', () => {
    const setup = `
      CREATE TABLE Promotions (employee_id INTEGER, department TEXT, year INTEGER, new_title TEXT);
      INSERT INTO Promotions VALUES
        (5, 'Ops', 2023, 'Ops Lead'),
        (5, 'Ops', 2015, 'Ops Intern'),
        (5, 'Ops', 2019, 'Ops Analyst');
    `;
    assert.deepEqual(query(Q6, setup), [{ employee_id: 5, year: 2015, new_title: 'Ops Intern' }]);
  });

  // ---------- Q7 ----------
  const Q7 = 'q07-second-highest-per-dept.sql';
  const employeesSetup = `
    CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, salary INTEGER, dept TEXT);
    INSERT INTO employees VALUES
      (1, 70000, 'Sales'), (2, 80000, 'Sales'), (3, 80000, 'Sales'), (4, 90000, 'Sales'),
      (5, 55000, 'IT'), (6, 65000, 'IT'), (7, 65000, 'IT'),
      (8, 50000, 'Marketing'), (9, 55000, 'Marketing'),
      (10, 55000, 'HR');
  `;

  test('Q7 example', () => {
    assert.deepEqual(query(Q7, employeesSetup), [
      { emp_id: 2, dept: 'Sales' },
      { emp_id: 3, dept: 'Sales' },
      { emp_id: 5, dept: 'IT' },
      { emp_id: 8, dept: 'Marketing' },
    ]);
  });

  test('Q7 dept with several people but one salary level is excluded', () => {
    const setup = `
      CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, salary INTEGER, dept TEXT);
      INSERT INTO employees VALUES (1, 100, 'Ops'), (2, 100, 'Ops'), (3, 100, 'Ops');
    `;
    assert.deepEqual(query(Q7, setup), []);
  });

  // ---------- Q8 ----------
  const Q8 = 'q08-string-attributes-by-extension.sql';
  const pipelineSetup = (extraFiles = '', extraRules = '') => `
    CREATE TABLE uploaded_file (
      file_id INTEGER PRIMARY KEY, category_id INTEGER, upload_date TEXT, file_title TEXT, extension TEXT
    );
    CREATE TABLE attribute_catalog (attribute_id INTEGER PRIMARY KEY, attribute_name TEXT, attribute_type TEXT);
    CREATE TABLE extraction_rules (rule_id INTEGER PRIMARY KEY, file_id INTEGER, attribute_id INTEGER);

    INSERT INTO uploaded_file VALUES
      (201, 7, '2024-01-15', 'annual_report.csv', 'csv'),
      (202, 6, '2024-01-15', 'users_dump.json', 'json'),
      (203, 5, '2024-03-02', 'meeting_notes.txt', 'txt'),
      (204, 4, '2024-05-20', 'agreement.docx', 'docx')${extraFiles};
    INSERT INTO attribute_catalog VALUES
      (11, 'customer_name', 'string'),
      (12, 'record_count', 'int'),
      (13, 'reviewer_name', 'string'),
      (14, 'total_amount', 'float');
    INSERT INTO extraction_rules VALUES
      (301, 201, 11), (302, 201, 12), (303, 202, 11), (304, 202, 13), (305, 204, 14)${extraRules};
  `;

  test('Q8 sample data', () => {
    // NOTE: the "expected results" table in the task (15 / 21 / 9 / 17) can't come
    // from the sample rows shown - they only have 5 rules in total. This is what
    // the sample data actually produces.
    assert.deepEqual(query(Q8, pipelineSetup()), [
      { Total_counts: 1, extension: 'csv' },
      { Total_counts: 0, extension: 'docx' },
      { Total_counts: 2, extension: 'json' },
      { Total_counts: 0, extension: 'txt' },
    ]);
  });

  test('Q8 ignores uploads outside 2024 and sums files with the same extension', () => {
    const setup = pipelineSetup(
      `,
      (205, 1, '2023-12-31', 'old.csv', 'csv'),
      (206, 1, '2024-12-31', 'late.csv', 'csv'),
      (207, 1, '2025-01-01', 'new.json', 'json')`,
      `,
      (306, 205, 11), (307, 205, 13),
      (308, 206, 13),
      (309, 207, 11)`,
    );
    assert.deepEqual(query(Q8, setup), [
      { Total_counts: 2, extension: 'csv' },
      { Total_counts: 0, extension: 'docx' },
      { Total_counts: 2, extension: 'json' },
      { Total_counts: 0, extension: 'txt' },
    ]);
  });
});
