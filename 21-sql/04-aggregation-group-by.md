# Chapter 166 — Aggregation & GROUP BY

> **Level:** 🟢 Beginner → 🟡 Intermediate

## 📖 Definition

An **aggregate function** combines many rows into one value. `GROUP BY` produces one result row per group.

| Function | Returns | NULL handling |
|----------|---------|---------------|
| `COUNT(*)` | Number of rows | Counts every row |
| `COUNT(col)` | Non-null values | Skips `NULL` |
| `COUNT(DISTINCT col)` | Unique non-null values | Skips `NULL` |
| `SUM`, `AVG` | Total, mean | Skips `NULL` |
| `MIN`, `MAX` | Smallest, largest | Skips `NULL` |
| `STRING_AGG(col, ', ')` | Joined text | MySQL: `GROUP_CONCAT` |

```sql
SELECT COUNT(*)        AS all_customers,   -- 6
       COUNT(email)    AS with_email,      -- 5
       COUNT(DISTINCT email) AS unique_emails  -- 4
FROM customers;
```

## 📊 GROUP BY

```sql
SELECT dept_id,
       COUNT(*)              AS headcount,
       ROUND(AVG(salary), 2) AS avg_salary,
       MAX(salary)           AS top_salary,
       STRING_AGG(name, ', ' ORDER BY name) AS members
FROM employees
GROUP BY dept_id
ORDER BY headcount DESC;
```

**Rule:** every column in `SELECT` must be in `GROUP BY` or inside an aggregate. (Columns that depend on a grouped primary key are also allowed in PostgreSQL.)

## 🚦 WHERE vs HAVING

| | `WHERE` | `HAVING` |
|---|---------|----------|
| Filters | Rows, before grouping | Groups, after grouping |
| Aggregates allowed | No | Yes |

```sql
SELECT dept_id, AVG(salary) AS avg_salary
FROM employees
WHERE hire_date < DATE '2024-01-01'   -- filter rows
GROUP BY dept_id
HAVING COUNT(*) >= 2                  -- filter groups
ORDER BY avg_salary DESC;
```

## 🎯 Conditional Aggregation (Pivoting)

One of the most useful interview techniques: count or sum different things in one pass.

```sql
SELECT customer_id,
  COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
  COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending  -- portable form
FROM orders
GROUP BY customer_id
ORDER BY customer_id;
```

## 🧮 ROLLUP and Grouping Sets

```sql
-- Per-category totals plus a grand total row (category = NULL)
SELECT category, SUM(stock) AS units
FROM products
GROUP BY ROLLUP (category)
ORDER BY category NULLS LAST;
```

`GROUPING SETS` and `CUBE` produce several groupings in one query.

## 🌍 Real-World Use

Dashboards: revenue per month, orders per status, average order value, top categories.

## 🏋️ Practice

**1. Number of orders per status.**

<details>
<summary>Show solution</summary>

```sql
SELECT status, COUNT(*) AS total FROM orders GROUP BY status;
-- delivered 6, cancelled 1, pending 1
```

</details>

**2. Find emails used by more than one customer.**

<details>
<summary>Show solution</summary>

```sql
SELECT email, COUNT(*) AS uses
FROM customers
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1;
-- ravi@example.com, 2
```

</details>

**3. Total value of each order, only those above 20,000.**

<details>
<summary>Show solution</summary>

```sql
SELECT order_id, SUM(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
HAVING SUM(quantity * unit_price) > 20000
ORDER BY total DESC;
-- 102 = 60000, 107 = 60500, 104 = 60000
```

</details>

**4. Monthly number of orders in 2026.**

<details>
<summary>Show solution</summary>

```sql
SELECT TO_CHAR(order_date, 'YYYY-MM') AS month, COUNT(*) AS orders
FROM orders
WHERE order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
GROUP BY month
ORDER BY month;
```

</details>

**5. Salaries that are shared by two or more employees.**

<details>
<summary>Show solution</summary>

```sql
SELECT salary, STRING_AGG(name, ', ' ORDER BY name) AS names
FROM employees
GROUP BY salary
HAVING COUNT(*) > 1;
-- 120000: Chitra, Deepak
```

</details>

## ❓ Likely Interview Questions

- `COUNT(*)` vs `COUNT(1)` vs `COUNT(col)`? *(The first two are equivalent; the third skips `NULL`.)*
- `WHERE` vs `HAVING`?
- What does `AVG` do with `NULL` values?
- How do you pivot rows into columns?
