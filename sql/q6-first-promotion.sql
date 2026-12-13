-- Use RANK() instead if two promotions in the same year should both show.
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
