# Chapter 168 — Subqueries, CTEs & Set Operators

> **Level:** 🟡 Intermediate

## 📖 Definition

A **subquery** is a query inside another query. A **CTE** (`WITH` clause) is a named subquery that makes complex SQL readable and can be recursive. **Set operators** combine the results of two queries.

## 🧱 Kinds of Subqueries

```sql
-- Scalar: returns one value
SELECT name, salary FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- Multi-row: used with IN, ANY, ALL
SELECT name FROM customers
WHERE id IN (SELECT customer_id FROM orders WHERE status = 'delivered');

-- Derived table: a subquery in FROM
SELECT ROUND(AVG(total), 2) AS avg_order_value
FROM (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
) AS t;

-- Correlated: refers to the outer row
SELECT e.name, e.dept_id, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(x.salary) FROM employees x WHERE x.dept_id = e.dept_id
);
```

A correlated subquery is *logically* run once per outer row. Planners often rewrite it into a join, but check the plan on large tables.

## ✅ EXISTS vs IN

| | `IN` | `EXISTS` |
|---|------|----------|
| Compares | A value against a list | Whether any row comes back |
| `NOT` form with `NULL`s | Dangerous: can return nothing | Safe |

## 📚 Common Table Expressions

```sql
WITH order_totals AS (
  SELECT o.id, o.customer_id, SUM(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'delivered'
  GROUP BY o.id, o.customer_id
),
customer_totals AS (
  SELECT customer_id, SUM(total) AS spent
  FROM order_totals
  GROUP BY customer_id
)
SELECT c.name, t.spent
FROM customer_totals t
JOIN customers c ON c.id = t.customer_id
WHERE t.spent > (SELECT AVG(spent) FROM customer_totals);
```

Since PostgreSQL 12 a CTE used once is usually inlined into the main query. Add `MATERIALIZED` or `NOT MATERIALIZED` to control this.

## 🌳 Recursive CTEs

A recursive CTE has an **anchor** query, `UNION ALL`, and a **recursive** query that refers to the CTE itself. It stops when the recursive part returns no rows.

```sql
-- Org chart with depth and path
WITH RECURSIVE org AS (
  SELECT id, name, manager_id, 1 AS level, name::text AS path
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT e.id, e.name, e.manager_id, o.level + 1, o.path || ' > ' || e.name
  FROM employees e
  JOIN org o ON e.manager_id = o.id
)
SELECT level, path FROM org ORDER BY path;
```

```sql
-- Generate a series of dates
WITH RECURSIVE days AS (
  SELECT DATE '2026-05-01' AS d
  UNION ALL
  SELECT d + 1 FROM days WHERE d < DATE '2026-05-07'
)
SELECT d FROM days;
```

PostgreSQL also has `generate_series()`. SQL Server omits the word `RECURSIVE`.

## ➕ Set Operators

| Operator | Result |
|----------|--------|
| `UNION` | Rows from either, duplicates removed |
| `UNION ALL` | Rows from either, duplicates kept (faster) |
| `INTERSECT` | Rows in both |
| `EXCEPT` | Rows in the first but not the second (`MINUS` in Oracle) |

Both queries need the same number of columns with compatible types.

```sql
SELECT customer_id FROM orders WHERE order_date < DATE '2026-03-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= DATE '2026-03-01';
-- customers active in both periods: 1, 2, 3
```

## ↔️ LATERAL Joins

`LATERAL` lets a subquery in `FROM` use columns from earlier tables. It is ideal for "top N per group".

```sql
SELECT c.name, o.id, o.order_date
FROM customers c
LEFT JOIN LATERAL (
  SELECT id, order_date
  FROM orders
  WHERE orders.customer_id = c.id
  ORDER BY order_date DESC
  LIMIT 2
) o ON true;
```

SQL Server calls this `CROSS APPLY` / `OUTER APPLY`.

## 🌍 Real-World Use

Category trees, comment threads, bill of materials and permission hierarchies are recursive CTEs. Reports are usually a chain of CTEs.

## 🏋️ Practice

**1. Second-highest distinct salary.**

<details>
<summary>Show solution</summary>

```sql
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
-- 180000
```

</details>

**2. Products more expensive than the average of their category.**

<details>
<summary>Show solution</summary>

```sql
SELECT p.name, p.category, p.price
FROM products p
WHERE p.price > (SELECT AVG(price) FROM products x WHERE x.category = p.category);
-- Notebook, Laptop, Desk
```

</details>

**3. All people who report to Bharat, directly or indirectly.**

<details>
<summary>Show solution</summary>

```sql
WITH RECURSIVE team AS (
  SELECT id, name FROM employees WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.name FROM employees e JOIN team t ON e.manager_id = t.id
)
SELECT name FROM team;
-- Chitra, Deepak, Esha
```

</details>

**4. Cities that have customers but no department office.**

<details>
<summary>Show solution</summary>

```sql
SELECT city FROM customers
EXCEPT
SELECT location FROM departments;
-- no rows: every customer city also has an office
```

</details>

## ❓ Likely Interview Questions

- Correlated vs non-correlated subquery?
- CTE vs subquery vs temporary table?
- `UNION` vs `UNION ALL`?
- How do you query a tree stored as `parent_id`?
