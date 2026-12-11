-- Q7: employees on the second-highest salary level of their department.
-- DENSE_RANK puts ties on the same rank without gaps, so:
--   * everyone sharing the 2nd salary gets rank 2
--   * a department with only one salary level has no rank 2 and drops out
WITH ranked AS (
  SELECT
    emp_id,
    dept,
    DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS salary_rank
  FROM employees
)
SELECT emp_id, dept
FROM ranked
WHERE salary_rank = 2
ORDER BY emp_id;
