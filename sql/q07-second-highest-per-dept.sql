-- DENSE_RANK keeps ties together; a dept with one salary level has no rank 2.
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
