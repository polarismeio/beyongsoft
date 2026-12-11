-- Q6: each employee's first (earliest) promotion.
-- If an employee could get two promotions in the same year, ROW_NUMBER keeps
-- just one of them; switch to RANK() to return both.
WITH ranked AS (
  SELECT
    employee_id,
    year,
    new_title,
    ROW_NUMBER() OVER (PARTITION BY employee_id ORDER BY year) AS rn
  FROM Promotions
)
SELECT employee_id, year, new_title
FROM ranked
WHERE rn = 1
ORDER BY employee_id;
