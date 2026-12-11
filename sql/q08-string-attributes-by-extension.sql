-- Q8: number of extracted attributes of type 'string' for files uploaded in 2024,
-- grouped by file extension.
-- LEFT JOINs so extensions with no string attributes still show up with 0
-- (the expected output lists all four extensions). The type filter sits in
-- the ON clause, not in WHERE, otherwise it would turn the LEFT JOIN into an
-- inner join. A date range instead of YEAR(upload_date) keeps it index friendly.
SELECT
  COUNT(ac.attribute_id) AS Total_counts,
  uf.extension
FROM uploaded_file uf
LEFT JOIN extraction_rules er
  ON er.file_id = uf.file_id
LEFT JOIN attribute_catalog ac
  ON ac.attribute_id = er.attribute_id
 AND ac.attribute_type = 'string'
WHERE uf.upload_date >= '2024-01-01'
  AND uf.upload_date <  '2025-01-01'
GROUP BY uf.extension
ORDER BY uf.extension;
