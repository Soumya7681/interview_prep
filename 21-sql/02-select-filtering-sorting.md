# Chapter 164 — SELECT, Filtering & Sorting

> **Level:** 🟢 Beginner

## 📖 Definition

`SELECT` reads rows. `WHERE` filters them, `ORDER BY` sorts them, and `LIMIT` cuts the result down.

```sql
SELECT name, salary, salary * 12 AS annual_salary
FROM employees
WHERE dept_id = 1 AND salary >= 100000
ORDER BY salary DESC, name ASC
LIMIT 3;
```

## 🧠 Logical Order of Execution

You write clauses in one order; the database **evaluates** them in another.

| Step | Clause | What happens |
|------|--------|--------------|
| 1 | `FROM` / `JOIN` | Pick and combine tables |
| 2 | `WHERE` | Filter rows |
| 3 | `GROUP BY` | Build groups |
| 4 | `HAVING` | Filter groups |
| 5 | `SELECT` | Compute columns, window functions |
| 6 | `DISTINCT` | Remove duplicates |
| 7 | `ORDER BY` | Sort |
| 8 | `LIMIT` / `OFFSET` | Cut |

This explains why a column alias from `SELECT` **cannot** be used in `WHERE` (it does not exist yet) but **can** be used in `ORDER BY`.

## 🔍 Filtering Operators

| Operator | Example |
|----------|---------|
| `=`, `<>`, `<`, `>=` | `salary <> 120000` |
| `AND`, `OR`, `NOT` | `AND` binds tighter than `OR`; use parentheses |
| `IN` | `city IN ('Pune','Delhi')` |
| `BETWEEN` | `salary BETWEEN 90000 AND 120000` (both ends included) |
| `LIKE` | `name LIKE 'A%'` (`%` = any length, `_` = one character) |
| `ILIKE` | Case-insensitive `LIKE` (PostgreSQL only) |
| `IS NULL` / `IS NOT NULL` | `manager_id IS NULL` |

## ⚠️ NULL and Three-Valued Logic

`NULL` means **unknown**. Any comparison with it gives `UNKNOWN`, and `WHERE` keeps only rows that are `TRUE`.

```sql
SELECT * FROM customers WHERE email = NULL;    -- returns nothing, always
SELECT * FROM customers WHERE email IS NULL;   -- John
SELECT * FROM customers WHERE email <> 'asha@example.com';  -- John is missing!
SELECT * FROM customers
WHERE email IS DISTINCT FROM 'asha@example.com';            -- John is included
```

The classic trap is `NOT IN` with a `NULL` in the list:

```sql
SELECT name FROM departments
WHERE id NOT IN (SELECT dept_id FROM employees);   -- 0 rows, because Lokesh has NULL

SELECT d.name FROM departments d
WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.dept_id = d.id);  -- Research
```

## 📄 DISTINCT and Pagination

```sql
SELECT DISTINCT city FROM customers ORDER BY city;

-- Page 2, 5 rows per page
SELECT id, name FROM employees ORDER BY id LIMIT 5 OFFSET 5;
```

SQL Server writes this as `ORDER BY id OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY`.

`OFFSET` still reads the skipped rows, so deep pages get slow. **Keyset pagination** continues from the last key seen:

```sql
SELECT id, name FROM employees
WHERE id > 5          -- last id of the previous page
ORDER BY id
LIMIT 5;
```

## 🌍 Real-World Use

A list screen with search, filters, sorting and paging is one `SELECT` with all of the clauses above. Always add `ORDER BY` when paginating: without it, row order is not guaranteed.

## 🏋️ Practice

**1. Employees hired in 2021 or later, newest first.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, hire_date
FROM employees
WHERE hire_date >= DATE '2021-01-01'
ORDER BY hire_date DESC;
```

</details>

**2. Products that cost between 1,000 and 20,000 and are in stock.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, price, stock
FROM products
WHERE price BETWEEN 1000 AND 20000 AND stock > 0;
-- Phone, Desk, Chair
```

</details>

**3. Customers whose name starts with `R` or who live in Pune.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, city
FROM customers
WHERE name LIKE 'R%' OR city = 'Pune';
-- Asha, Ravi, Meera, Ravi K
```

</details>

**4. The three most expensive products.**

<details>
<summary>Show solution</summary>

```sql
SELECT name, price FROM products ORDER BY price DESC LIMIT 3;
-- Laptop, Phone, Desk
```

SQL Server: `SELECT TOP 3 name, price FROM products ORDER BY price DESC;`

</details>

**5. Employees who have no manager.**

<details>
<summary>Show solution</summary>

```sql
SELECT name FROM employees WHERE manager_id IS NULL;  -- Anita
```

</details>

## ❓ Likely Interview Questions

- What is the logical order of execution of a `SELECT`?
- How does `NULL` behave in comparisons and in `NOT IN`?
- `WHERE` vs `HAVING`?
- Why is `SELECT *` discouraged in application code?
- Offset vs keyset pagination?
