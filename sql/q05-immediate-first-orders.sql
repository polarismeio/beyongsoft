-- Q5: % of customers whose first order was immediate, 2 decimals.
-- The task guarantees exactly one order per customer on the earliest date,
-- so joining on (customer_id, first order date) gives one row per customer.
SELECT ROUND(
  100.0 * SUM(CASE WHEN d.order_date = d.customer_pref_delivery_date THEN 1 ELSE 0 END)
  / COUNT(*),
  2
) AS immediate_percentage
FROM Delivery d
JOIN (
  SELECT customer_id, MIN(order_date) AS first_order_date
  FROM Delivery
  GROUP BY customer_id
) f
  ON f.customer_id = d.customer_id
 AND f.first_order_date = d.order_date;
