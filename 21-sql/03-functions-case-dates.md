# Chapter 165 — Functions, CASE & Dates

> **Level:** 🟢 Beginner

## 📖 Definition

**Scalar functions** take values from one row and return one value. `CASE` is SQL's if/else expression.

## 🔤 String Functions

```sql
SELECT
  UPPER(name)                        AS upper_name,
  LENGTH(name)                       AS len,
  SUBSTRING(name FROM 1 FOR 3)       AS first_three,
  name || ' <' || email || '>'       AS label,      -- NULL if email is NULL
  CONCAT(name, ' <', email, '>')     AS label_safe, -- CONCAT skips NULLs
  SPLIT_PART(email, '@', 2)          AS domain,     -- PostgreSQL
  TRIM('  hi  ')                     AS trimmed,
  REPLACE(city, 'Bengaluru', 'BLR')  AS short_city
FROM customers;
```

## 🔢 Numeric Functions

```sql
SELECT
  ROUND(1234.5678, 2) AS r,    -- 1234.57
  CEIL(4.1)           AS c,    -- 5
  FLOOR(4.9)          AS f,    -- 4
  ABS(-7)             AS a,    -- 7
  MOD(17, 5)          AS m,    -- 2
  7 / 2               AS int_division,     -- 3, not 3.5
  7 / 2.0             AS decimal_division, -- 3.5
  CAST('42' AS INTEGER) AS casted;
```

## 🕳️ NULL Helpers

| Function | Result |
|----------|--------|
| `COALESCE(a, b, c)` | First argument that is not `NULL` |
| `NULLIF(a, b)` | `NULL` if `a = b`, else `a` |

```sql
SELECT name, COALESCE(email, 'no email') AS email FROM customers;

-- Avoid division by zero: stock 0 gives NULL instead of an error
SELECT name, price / NULLIF(stock, 0) AS price_per_unit_in_stock FROM products;
```

`IFNULL` (MySQL) and `ISNULL` (SQL Server) are vendor versions of two-argument `COALESCE`.

## 🔀 CASE

```sql
SELECT name, salary,
  CASE
    WHEN salary >= 150000 THEN 'A'
    WHEN salary >= 100000 THEN 'B'
    ELSE 'C'
  END AS band
FROM employees
ORDER BY band, name;
```

Branches are checked top to bottom and the first match wins. With no `ELSE`, unmatched rows get `NULL`.

## 📅 Dates and Times

```sql
SELECT
  CURRENT_DATE                              AS today,
  NOW()                                     AS now_with_tz,
  EXTRACT(YEAR FROM hire_date)              AS hire_year,
  DATE_TRUNC('month', hire_date)::date      AS hire_month,
  hire_date + INTERVAL '90 days'            AS probation_end,
  CURRENT_DATE - hire_date                  AS days_employed,
  AGE(CURRENT_DATE, hire_date)              AS tenure,
  TO_CHAR(hire_date, 'DD Mon YYYY')         AS pretty
FROM employees;
```

| Task | PostgreSQL | MySQL | SQL Server |
|------|-----------|-------|------------|
| Current time | `NOW()` | `NOW()` | `SYSDATETIME()` |
| Add 7 days | `d + INTERVAL '7 days'` | `DATE_ADD(d, INTERVAL 7 DAY)` | `DATEADD(day, 7, d)` |
| Difference in days | `d2 - d1` | `DATEDIFF(d2, d1)` | `DATEDIFF(day, d1, d2)` |

### Filter date ranges with half-open intervals

```sql
-- ✅ Can use an index on order_date, and stays correct for timestamps
SELECT * FROM orders
WHERE order_date >= DATE '2026-02-01' AND order_date < DATE '2026-03-01';

-- ❌ Wrapping the column in a function prevents a normal index from being used
SELECT * FROM orders WHERE EXTRACT(MONTH FROM order_date) = 2;
```

## 🌍 Real-World Use

Formatting labels, age-banding, monthly reports and safe handling of missing values. Keep heavy presentation formatting in the application; let SQL do filtering and calculation.

## 🏋️ Practice

**1. Show each product with `'Out of stock'`, `'Low'` (under 20) or `'OK'`.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, stock,
  CASE
    WHEN stock = 0  THEN 'Out of stock'
    WHEN stock < 20 THEN 'Low'
    ELSE 'OK'
  END AS availability
FROM products;
```

</details>

**2. Get each customer's email domain, or `'unknown'`.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, COALESCE(SPLIT_PART(email, '@', 2), 'unknown') AS domain
FROM customers;
```

</details>

**3. Orders placed in the first quarter of 2026.**

<details>
<summary>Show solution</summary>

```sql
SELECT id, order_date FROM orders
WHERE order_date >= DATE '2026-01-01' AND order_date < DATE '2026-04-01';
-- 101 to 106
```

</details>

**4. Sort employees so Engineering comes first, then everyone else by name.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, dept_id FROM employees
ORDER BY CASE WHEN dept_id = 1 THEN 0 ELSE 1 END, name;
```

</details>

## ❓ Likely Interview Questions

- `COALESCE` vs `NULLIF`?
- Why does `7 / 2` return `3`?
- How do you prevent division by zero?
- Why is `WHERE YEAR(created_at) = 2026` slow, and how do you rewrite it?
