# Chapter 171 — Window Functions

> **Level:** 🔴 Advanced

## 📖 Definition

A **window function** calculates across a set of rows related to the current row **without collapsing them**, unlike `GROUP BY`.

```text
function() OVER (
  PARTITION BY ...   -- split into groups
  ORDER BY ...       -- order inside each group
  ROWS BETWEEN ...   -- frame: which rows around the current one
)
```

```sql
SELECT name, dept_id, salary,
  AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg,
  salary - AVG(salary) OVER (PARTITION BY dept_id) AS diff,
  SUM(salary) OVER () AS company_total
FROM employees;
```

## 🏅 Ranking Functions

```sql
SELECT name, salary,
  ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
  RANK()       OVER (ORDER BY salary DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk,
  NTILE(4)     OVER (ORDER BY salary DESC) AS quartile
FROM employees;
```

For the tied salaries 120000:

| Function | Chitra, Deepak | Next person |
|----------|---------------|-------------|
| `ROW_NUMBER` | 5, 6 (arbitrary between ties) | 7 |
| `RANK` | 5, 5 | 7 (gap) |
| `DENSE_RANK` | 5, 5 | 6 (no gap) |

Add a tie-breaker (`ORDER BY salary DESC, id`) when you need stable results.

## 🥇 Top N per Group

Window functions cannot appear in `WHERE`, so wrap them in a CTE.

```sql
WITH ranked AS (
  SELECT name, dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r
  FROM employees
  WHERE dept_id IS NOT NULL
)
SELECT dept_id, name, salary FROM ranked WHERE r <= 2 ORDER BY dept_id, r;
```

## ⏪ LAG and LEAD

```sql
WITH monthly AS (
  SELECT DATE_TRUNC('month', o.order_date)::date AS month,
         SUM(i.quantity * i.unit_price) AS revenue
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY 1
)
SELECT month, revenue,
  LAG(revenue) OVER (ORDER BY month) AS previous,
  ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
        / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS growth_pct
FROM monthly
ORDER BY month;
```

## 📈 Running Totals and Moving Averages

```sql
SELECT order_id, product_id, quantity * unit_price AS line,
  SUM(quantity * unit_price) OVER (
    ORDER BY order_id, product_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  AVG(quantity * unit_price) OVER (
    ORDER BY order_id, product_id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ) AS moving_avg_3
FROM order_items;
```

### ⚠️ The default frame

With `ORDER BY` and no frame, the frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which includes **all peers** of the current row. Two consequences:

- Running totals jump together on tied values.
- `LAST_VALUE` returns the current row's value, not the last in the partition. Use `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

## 🏝️ Gaps and Islands

Find streaks of consecutive days. Subtracting a row number from a date gives the same value for every row in one streak.

```sql
WITH g AS (
  SELECT user_id, login_date,
    login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp
  FROM logins
)
SELECT user_id, MIN(login_date) AS start_date, MAX(login_date) AS end_date, COUNT(*) AS days
FROM g
GROUP BY user_id, grp
ORDER BY user_id, start_date;
```

## 🌍 Real-World Use

Leaderboards, month-over-month growth, running account balances, keeping the latest record per key, sessionizing event logs.

## 🏋️ Practice

**1. The second-highest earner in each department.**

<details>
<summary>Show solution</summary>

```sql
WITH r AS (
  SELECT name, dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT dept_id, name, salary FROM r WHERE rnk = 2 ORDER BY dept_id;
-- 1 Bharat, 2 Farhan, 3 Jatin
```

</details>

**2. Each customer's most recent order.**

<details>
<summary>Show solution</summary>

```sql
WITH r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, id DESC) AS rn
  FROM orders
)
SELECT customer_id, id, order_date FROM r WHERE rn = 1;
```

PostgreSQL shortcut:

```sql
SELECT DISTINCT ON (customer_id) customer_id, id, order_date
FROM orders
ORDER BY customer_id, order_date DESC, id DESC;
```

</details>

**3. Days between each customer's consecutive orders.**

<details>
<summary>Show solution</summary>

```sql
SELECT customer_id, order_date,
  order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS gap_days
FROM orders;
```

</details>

**4. Each product's share of its category's total stock.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, category, stock,
  ROUND(100.0 * stock / NULLIF(SUM(stock) OVER (PARTITION BY category), 0), 1) AS pct
FROM products;
```

</details>

**5. Users with a streak of at least 3 consecutive login days.**

<details>
<summary>Show solution</summary>

```sql
WITH g AS (
  SELECT user_id,
    login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp
  FROM logins
)
SELECT DISTINCT user_id FROM g GROUP BY user_id, grp HAVING COUNT(*) >= 3;
-- 1 and 2
```

</details>

## ❓ Likely Interview Questions

- Window function vs `GROUP BY`?
- `ROW_NUMBER` vs `RANK` vs `DENSE_RANK`?
- `ROWS` vs `RANGE` frames?
- Why can't a window function be used in `WHERE`?
