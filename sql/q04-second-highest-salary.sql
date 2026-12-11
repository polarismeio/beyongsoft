-- Q4: second highest distinct salary, NULL if there isn't one.
-- Wrapping the query in an outer SELECT makes it return one row with NULL
-- instead of an empty result when there is no second salary.
SELECT (
  SELECT DISTINCT salary
  FROM Employee
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS SecondHighestSalary;
