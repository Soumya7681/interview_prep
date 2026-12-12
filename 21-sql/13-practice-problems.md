# Chapter 175 — SQL Practice Problems: Beginner to Expert

## 📖 How to Use This Chapter

Load the [sample database](01-sql-fundamentals.md), write your answer **before** opening the solution, then compare results. Reload the script if you change data.

| Level | Problems | Target time each |
|-------|----------|------------------|
| 🟢 Beginner | 1–12 | 2 minutes |
| 🟡 Intermediate | 13–26 | 5 minutes |
| 🔴 Advanced | 27–38 | 10 minutes |
| 🟣 Expert | 39–48 | 15 minutes |

---

## 🟢 Beginner

### 1. Names and salaries of Sales employees (`dept_id` 2), highest first

<details>
<summary>Show solution</summary>

```sql
SELECT name, salary FROM employees WHERE dept_id = 2 ORDER BY salary DESC;
-- Harish, Farhan, Gauri
```

</details>

### 2. All distinct product categories

<details>
<summary>Show solution</summary>

```sql
SELECT DISTINCT category FROM products;
```

</details>

### 3. Customers who joined in the first half of 2025

<details>
<summary>Show solution</summary>

```sql
SELECT name, created_at FROM customers
WHERE created_at >= DATE '2025-01-01' AND created_at < DATE '2025-07-01';
-- Asha, Ravi, Meera, John, Sana
```

</details>

### 4. Employees whose name ends with `a`

<details>
<summary>Show solution</summary>

```sql
SELECT name FROM employees WHERE name LIKE '%a';
-- Anita, Chitra, Esha, Isha, Kavya
```

</details>

### 5. Total stock value (price × stock) of all products

<details>
<summary>Show solution</summary>

```sql
SELECT SUM(price * stock) AS stock_value FROM products;
-- 1716500
```

</details>

### 6. Count of employees hired in each year

<details>
<summary>Show solution</summary>

```sql
SELECT EXTRACT(YEAR FROM hire_date) AS year, COUNT(*) AS hires
FROM employees
GROUP BY year
ORDER BY year;
```

</details>

### 7. The fourth and fifth most expensive products

<details>
<summary>Show solution</summary>

```sql
SELECT name, price FROM products ORDER BY price DESC LIMIT 2 OFFSET 3;
-- Chair, Headphones
```

</details>

### 8. Each employee's yearly salary, labelled `annual`

<details>
<summary>Show solution</summary>

```sql
SELECT name, salary * 12 AS annual FROM employees ORDER BY annual DESC;
```

</details>

### 9. Customers with no email

<details>
<summary>Show solution</summary>

```sql
SELECT name FROM customers WHERE email IS NULL;  -- John
```

</details>

### 10. Average product price per category, rounded to 2 decimals

<details>
<summary>Show solution</summary>

```sql
SELECT category, ROUND(AVG(price), 2) AS avg_price
FROM products
GROUP BY category;
```

</details>

### 11. Categories with more than two products

<details>
<summary>Show solution</summary>

```sql
SELECT category, COUNT(*) AS products
FROM products
GROUP BY category
HAVING COUNT(*) > 2;
-- electronics, 3
```

</details>

### 12. Highest, lowest and average salary in one row

<details>
<summary>Show solution</summary>

```sql
SELECT MAX(salary), MIN(salary), ROUND(AVG(salary), 2) FROM employees;
```

</details>

---

## 🟡 Intermediate

### 13. Every order with customer name and order total

<details>
<summary>Show solution</summary>

```sql
SELECT o.id, c.name, SUM(i.quantity * i.unit_price) AS total
FROM orders o
JOIN customers c   ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id, c.name
ORDER BY o.id;
```

</details>

### 14. Departments with no employees

<details>
<summary>Show solution</summary>

```sql
SELECT d.name FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.id);
-- Research
```

</details>

### 15. Number of direct reports for each manager

<details>
<summary>Show solution</summary>

```sql
SELECT m.name, COUNT(*) AS reports
FROM employees e
JOIN employees m ON m.id = e.manager_id
GROUP BY m.id, m.name
ORDER BY reports DESC, m.name;
-- Anita 5, Bharat 3, Farhan 2, Isha 1
```

</details>

### 16. Best-selling product by quantity, delivered orders only

<details>
<summary>Show solution</summary>

```sql
SELECT p.name, SUM(i.quantity) AS units
FROM order_items i
JOIN orders o   ON o.id = i.order_id AND o.status = 'delivered'
JOIN products p ON p.id = i.product_id
GROUP BY p.id, p.name
ORDER BY units DESC
LIMIT 1;
-- Pen, 30
```

</details>

### 17. Revenue per category, delivered orders only

<details>
<summary>Show solution</summary>

```sql
SELECT p.category, SUM(i.quantity * i.unit_price) AS revenue
FROM order_items i
JOIN orders o   ON o.id = i.order_id
JOIN products p ON p.id = i.product_id
WHERE o.status = 'delivered'
GROUP BY p.category
ORDER BY revenue DESC;
```

</details>

### 18. Employees earning more than their department average

<details>
<summary>Show solution</summary>

```sql
WITH avgs AS (
  SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id
)
SELECT e.name, e.salary, ROUND(a.avg_salary, 2) AS dept_avg
FROM employees e
JOIN avgs a ON a.dept_id = e.dept_id
WHERE e.salary > a.avg_salary;
-- Anita, Bharat, Farhan, Harish, Isha
```

</details>

### 19. Customers who have never had a delivered order

<details>
<summary>Show solution</summary>

```sql
SELECT c.name FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'delivered'
);
-- John, Sana, Ravi K
```

</details>

### 20. Customers who bought both a Laptop and Headphones (any orders)

<details>
<summary>Show solution</summary>

```sql
SELECT c.name
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
JOIN products p    ON p.id = i.product_id
WHERE p.name IN ('Laptop', 'Headphones') AND o.status <> 'cancelled'
GROUP BY c.id, c.name
HAVING COUNT(DISTINCT p.name) = 2;
-- Asha
```

</details>

### 21. One row per department with a count of employees above and below 100,000

<details>
<summary>Show solution</summary>

```sql
SELECT d.name,
  COUNT(*) FILTER (WHERE e.salary >= 100000) AS high,
  COUNT(*) FILTER (WHERE e.salary <  100000) AS low
FROM departments d
JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name;
```

</details>

### 22. Nth highest salary (N = 3) using only a subquery

<details>
<summary>Show solution</summary>

```sql
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 2;
-- 160000
```

</details>

### 23. Customers who ordered in January 2026 but not in February 2026

<details>
<summary>Show solution</summary>

```sql
SELECT customer_id FROM orders
WHERE order_date >= DATE '2026-01-01' AND order_date < DATE '2026-02-01'
EXCEPT
SELECT customer_id FROM orders
WHERE order_date >= DATE '2026-02-01' AND order_date < DATE '2026-03-01';
-- 2
```

</details>

### 24. Average order value per city

<details>
<summary>Show solution</summary>

```sql
WITH totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items GROUP BY order_id
)
SELECT c.city, ROUND(AVG(t.total), 2) AS avg_order
FROM totals t
JOIN orders o    ON o.id = t.order_id AND o.status = 'delivered'
JOIN customers c ON c.id = o.customer_id
GROUP BY c.city;
```

</details>

### 25. Order lines sold below the current list price

<details>
<summary>Show solution</summary>

```sql
SELECT i.order_id, p.name, i.unit_price, p.price
FROM order_items i
JOIN products p ON p.id = i.product_id
WHERE i.unit_price < p.price;
-- order 105 Phone, order 107 Laptop
```

</details>

### 26. Delete duplicate emails, keeping the earliest customer (roll back afterwards)

<details>
<summary>Show solution</summary>

```sql
BEGIN;
DELETE FROM customers
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at, id) AS rn
    FROM customers WHERE email IS NOT NULL
  ) t
  WHERE rn > 1
);
ROLLBACK;
```

</details>

---

## 🔴 Advanced

### 27. Top 2 earners in each department, ties included

<details>
<summary>Show solution</summary>

```sql
WITH r AS (
  SELECT d.name AS dept, e.name, e.salary,
         DENSE_RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS rnk
  FROM employees e JOIN departments d ON d.id = e.dept_id
)
SELECT dept, name, salary FROM r WHERE rnk <= 2 ORDER BY dept, rnk;
```

</details>

### 28. Running total of delivered revenue by order date

<details>
<summary>Show solution</summary>

```sql
SELECT o.order_date, SUM(i.quantity * i.unit_price) AS day_revenue,
       SUM(SUM(i.quantity * i.unit_price)) OVER (ORDER BY o.order_date) AS running
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY o.order_date
ORDER BY o.order_date;
```

The inner `SUM` aggregates the group; the outer one is a window over the grouped rows.

</details>

### 29. Month-over-month revenue change

<details>
<summary>Show solution</summary>

```sql
WITH m AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM m ORDER BY month;
```

</details>

### 30. Each customer's first order and what it was worth

<details>
<summary>Show solution</summary>

```sql
WITH t AS (
  SELECT o.id, o.customer_id, o.order_date,
         SUM(i.quantity * i.unit_price) AS total,
         ROW_NUMBER() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.id) AS rn
  FROM orders o JOIN order_items i ON i.order_id = o.id
  GROUP BY o.id
)
SELECT customer_id, id, order_date, total FROM t WHERE rn = 1;
```

</details>

### 31. Median salary

<details>
<summary>Show solution</summary>

```sql
SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS median
FROM employees;
-- 115000
```

Portable version:

```sql
WITH r AS (
  SELECT salary,
         ROW_NUMBER() OVER (ORDER BY salary) AS rn,
         COUNT(*) OVER () AS n
  FROM employees
)
SELECT AVG(salary) AS median FROM r WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
```

</details>

### 32. Longest login streak per user

<details>
<summary>Show solution</summary>

```sql
WITH g AS (
  SELECT user_id,
    login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp
  FROM logins
),
s AS (SELECT user_id, grp, COUNT(*) AS len FROM g GROUP BY user_id, grp)
SELECT user_id, MAX(len) AS longest FROM s GROUP BY user_id ORDER BY user_id;
-- 1: 3, 2: 4, 3: 1
```

</details>

### 33. Missing login dates for user 1 between 1 and 6 May

<details>
<summary>Show solution</summary>

```sql
SELECT d::date AS missing
FROM generate_series(DATE '2026-05-01', DATE '2026-05-06', INTERVAL '1 day') AS d
LEFT JOIN logins l ON l.user_id = 1 AND l.login_date = d::date
WHERE l.user_id IS NULL;
-- 2026-05-04
```

</details>

### 34. Pivot delivered revenue into one column per month (Jan–Apr)

<details>
<summary>Show solution</summary>

```sql
SELECT p.category,
  SUM(i.quantity * i.unit_price) FILTER (WHERE EXTRACT(MONTH FROM o.order_date) = 1) AS jan,
  SUM(i.quantity * i.unit_price) FILTER (WHERE EXTRACT(MONTH FROM o.order_date) = 2) AS feb,
  SUM(i.quantity * i.unit_price) FILTER (WHERE EXTRACT(MONTH FROM o.order_date) = 3) AS mar,
  SUM(i.quantity * i.unit_price) FILTER (WHERE EXTRACT(MONTH FROM o.order_date) = 4) AS apr
FROM orders o
JOIN order_items i ON i.order_id = o.id
JOIN products p    ON p.id = i.product_id
WHERE o.status = 'delivered'
GROUP BY p.category;
```

</details>

### 35. Pairs of products bought in the same order

<details>
<summary>Show solution</summary>

```sql
SELECT a.name AS first, b.name AS second, COUNT(*) AS times
FROM order_items x
JOIN order_items y ON x.order_id = y.order_id AND x.product_id < y.product_id
JOIN products a ON a.id = x.product_id
JOIN products b ON b.id = y.product_id
GROUP BY a.name, b.name
ORDER BY times DESC, first;
```

</details>

### 36. Customers who make up the first 80% of delivered revenue

<details>
<summary>Show solution</summary>

```sql
WITH s AS (
  SELECT o.customer_id, SUM(i.quantity * i.unit_price) AS spent
  FROM orders o JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.customer_id
),
c AS (
  SELECT customer_id, spent,
         SUM(spent) OVER (ORDER BY spent DESC, customer_id) - spent AS before_me,
         SUM(spent) OVER () AS total
  FROM s
)
SELECT customer_id, spent FROM c WHERE before_me < 0.8 * total ORDER BY spent DESC;
-- customers 1 and 2
```

</details>

### 37. Full management chain of Esha, up to the top

<details>
<summary>Show solution</summary>

```sql
WITH RECURSIVE chain AS (
  SELECT id, name, manager_id, 0 AS hops FROM employees WHERE name = 'Esha'
  UNION ALL
  SELECT m.id, m.name, m.manager_id, c.hops + 1
  FROM employees m JOIN chain c ON m.id = c.manager_id
)
SELECT name FROM chain ORDER BY hops;
-- Esha, Bharat, Anita
```

</details>

### 38. Total salary of each manager's whole organisation, including the manager

<details>
<summary>Show solution</summary>

```sql
WITH RECURSIVE t AS (
  SELECT id AS root, id, salary FROM employees
  UNION ALL
  SELECT t.root, e.id, e.salary
  FROM employees e JOIN t ON e.manager_id = t.id
)
SELECT m.name, SUM(t.salary) AS org_salary
FROM t JOIN employees m ON m.id = t.root
GROUP BY m.id, m.name
HAVING COUNT(*) > 1
ORDER BY org_salary DESC;
```

</details>

---

## 🟣 Expert

### 39. Month-1 retention: of customers who ordered in January 2026, what % ordered again in February?

<details>
<summary>Show solution</summary>

```sql
WITH jan AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE order_date >= DATE '2026-01-01' AND order_date < DATE '2026-02-01'
),
feb AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE order_date >= DATE '2026-02-01' AND order_date < DATE '2026-03-01'
)
SELECT ROUND(100.0 * COUNT(f.customer_id) / NULLIF(COUNT(*), 0), 1) AS retention_pct
FROM jan j LEFT JOIN feb f ON f.customer_id = j.customer_id;
-- 50.0
```

</details>

### 40. Split each user's logins into sessions: a new session starts after a gap of more than 1 day

<details>
<summary>Show solution</summary>

```sql
WITH flagged AS (
  SELECT user_id, login_date,
    CASE WHEN login_date - LAG(login_date) OVER w <= 1 THEN 0 ELSE 1 END AS new_session
  FROM logins
  WINDOW w AS (PARTITION BY user_id ORDER BY login_date)
)
SELECT user_id, login_date,
  SUM(new_session) OVER (PARTITION BY user_id ORDER BY login_date) AS session_no
FROM flagged;
```

</details>

### 41. Maximum number of bookings active at the same time

<details>
<summary>Show solution</summary>

```sql
CREATE TABLE stays (check_in DATE, check_out DATE);
INSERT INTO stays VALUES
  ('2026-06-01','2026-06-05'), ('2026-06-03','2026-06-08'),
  ('2026-06-04','2026-06-06'), ('2026-06-06','2026-06-09');

WITH changes AS (
  SELECT check_in AS d, 1 AS delta FROM stays
  UNION ALL
  SELECT check_out, -1 FROM stays
),
running AS (
  SELECT SUM(delta) OVER (ORDER BY d, delta) AS active FROM changes
)
SELECT MAX(active) AS peak FROM running;
-- 3
```

Ordering by `delta` processes check-outs before check-ins on the same day.

</details>

### 42. Merge overlapping date ranges (uses `stays` from problem 41)

<details>
<summary>Show solution</summary>

```sql
WITH o AS (
  SELECT check_in, check_out,
    MAX(check_out) OVER (
      ORDER BY check_in, check_out
      ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
    ) AS prev_end
  FROM stays
),
g AS (
  SELECT check_in, check_out,
    SUM(CASE WHEN check_in <= prev_end THEN 0 ELSE 1 END)
      OVER (ORDER BY check_in, check_out) AS grp
  FROM o
)
SELECT MIN(check_in) AS start_date, MAX(check_out) AS end_date
FROM g GROUP BY grp ORDER BY start_date;
```

</details>

### 43. Prevent overlapping bookings for a room in the schema itself

<details>
<summary>Show solution</summary>

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE room_bookings (
  room_no INTEGER NOT NULL,
  during  DATERANGE NOT NULL,
  EXCLUDE USING GIST (room_no WITH =, during WITH &&)
);
```

A `CHECK` cannot compare rows, and checking in application code races. An exclusion constraint is enforced under concurrency.

</details>

### 44. Relational division: customers who bought **every** stationery product

<details>
<summary>Show solution</summary>

```sql
SELECT c.name
FROM customers c
JOIN orders o      ON o.customer_id = c.id AND o.status = 'delivered'
JOIN order_items i ON i.order_id = o.id
JOIN products p    ON p.id = i.product_id AND p.category = 'stationery'
GROUP BY c.id, c.name
HAVING COUNT(DISTINCT p.id) =
       (SELECT COUNT(*) FROM products WHERE category = 'stationery');
-- Asha
```

</details>

### 45. Keep only the latest status per entity from a history table

<details>
<summary>Show solution</summary>

```sql
CREATE TABLE status_history (entity_id INTEGER, status TEXT, changed_at TIMESTAMPTZ);
CREATE INDEX ON status_history (entity_id, changed_at DESC);

SELECT DISTINCT ON (entity_id) entity_id, status, changed_at
FROM status_history
ORDER BY entity_id, changed_at DESC;
```

With few entities and a very long history, a `LATERAL ... LIMIT 1` per entity is faster.

</details>

### 46. Backfill a new column on a huge table without locking it for long

<details>
<summary>Show solution</summary>

```sql
ALTER TABLE orders ADD COLUMN total NUMERIC(12,2);

-- Run repeatedly, committing each batch, until it updates 0 rows
UPDATE orders o
SET total = (SELECT COALESCE(SUM(quantity * unit_price), 0)
             FROM order_items i WHERE i.order_id = o.id)
WHERE o.id IN (
  SELECT id FROM orders WHERE total IS NULL ORDER BY id LIMIT 1000
);
```

</details>

### 47. This query is slow on 50M rows. Fix it.

`SELECT * FROM orders WHERE DATE_TRUNC('day', order_date) = '2026-04-09' ORDER BY id;`

<details>
<summary>Show solution</summary>

```sql
CREATE INDEX ON orders (order_date);

SELECT id, customer_id, status
FROM orders
WHERE order_date >= DATE '2026-04-09' AND order_date < DATE '2026-04-10'
ORDER BY id;
```

The predicate is now sargable and only the needed columns are read. Confirm with `EXPLAIN (ANALYZE, BUFFERS)`.

</details>

### 48. Sell stock safely: create an order only if enough stock exists, in one statement

<details>
<summary>Show solution</summary>

```sql
WITH taken AS (
  UPDATE products SET stock = stock - 2
  WHERE id = 4 AND stock >= 2
  RETURNING id, price
),
new_order AS (
  INSERT INTO orders (id, customer_id, status, order_date)
  SELECT 109, 5, 'pending', CURRENT_DATE FROM taken
  RETURNING id
)
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT new_order.id, taken.id, 2, taken.price
FROM new_order, taken;
```

If stock is short, `taken` is empty and nothing is inserted. The row lock from the `UPDATE` stops overselling.

</details>
