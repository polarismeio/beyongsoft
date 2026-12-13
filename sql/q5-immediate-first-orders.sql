-- Join each customer to their earliest order.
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
