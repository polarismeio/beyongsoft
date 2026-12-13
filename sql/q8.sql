-- Type filter is in ON, not WHERE, so extensions with 0 string attributes stay.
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
