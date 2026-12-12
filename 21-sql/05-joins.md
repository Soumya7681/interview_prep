# Chapter 167 — Joins

> **Level:** 🟡 Intermediate

## 📖 Definition

A **join** combines rows from two or more tables using a condition, usually a foreign key matching a primary key.

| Join | Returns |
|------|---------|
| `INNER JOIN` | Only rows that match on both sides |
| `LEFT JOIN` | All left rows; `NULL`s where the right has no match |
| `RIGHT JOIN` | All right rows (a mirrored left join) |
| `FULL JOIN` | All rows from both sides (not in MySQL) |
| `CROSS JOIN` | Every combination (cartesian product) |
| Self join | A table joined to itself |

## 💻 INNER and LEFT JOIN

```sql
-- 11 rows: Lokesh (no department) is dropped
SELECT e.name, d.name AS department
FROM employees e
INNER JOIN departments d ON d.id = e.dept_id;

-- 12 rows: Lokesh appears with NULL
SELECT e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON d.id = e.dept_id;
```

## 🔁 FULL, CROSS and Self Join

```sql
-- Both unmatched sides: Lokesh and Research
SELECT e.name, d.name AS department
FROM employees e
FULL JOIN departments d ON d.id = e.dept_id;

-- 5 departments x 7 products = 35 rows
SELECT d.name, p.name FROM departments d CROSS JOIN products p;

-- Self join: employee with manager
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id;
```

## 🔗 Joining Many Tables

```sql
SELECT o.id, c.name AS customer, p.name AS product, i.quantity, i.unit_price
FROM orders o
JOIN customers   c ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
JOIN products    p ON p.id = i.product_id
ORDER BY o.id, p.name;
```

## ⚠️ ON vs WHERE in Outer Joins

This is the most common join interview question.

```sql
-- ON: keeps all customers, matches only delivered orders (6 customers present)
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'delivered';

-- WHERE: removes the NULL rows, so it silently behaves like an INNER JOIN
SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'delivered';
```

## 🚫 Anti-Join and Semi-Join

```sql
-- Anti-join: customers who never ordered (Sana, Ravi K)
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;

-- Semi-join: customers with at least one order, each listed once
SELECT c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

## 💥 Fan-Out: Double Counting

Joining one-to-many multiplies rows, which inflates sums and counts.

```sql
-- ❌ COUNT(o.id) counts order LINES, not orders
SELECT c.name, COUNT(o.id) AS orders
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
GROUP BY c.name;

-- ✅ Count distinct orders
SELECT c.name,
       COUNT(DISTINCT o.id)          AS orders,
       SUM(i.quantity * i.unit_price) AS spent
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
GROUP BY c.name;
```

When joining **two different** one-to-many tables, aggregate each in a subquery first and then join.

## ⚙️ How Databases Execute Joins

| Algorithm | Good when |
|-----------|-----------|
| **Nested loop** | One side is small and the other has an index on the join key |
| **Hash join** | Large, unsorted inputs with equality conditions |
| **Merge join** | Both inputs are already sorted on the join key |

## 🌍 Real-World Use

Invoices (order + lines + products + customer), org charts (self join), and data clean-up reports (anti-join to find orphans).

## 🏋️ Practice

**1. Every department with its headcount, including empty ones.**

<details>
<summary>Show solution</summary>

```sql
SELECT d.name, COUNT(e.id) AS headcount   -- not COUNT(*), which gives 1 for Research
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY headcount DESC;
-- Engineering 5, Sales 3, Marketing 2, HR 1, Research 0
```

</details>

**2. Employees who earn more than their manager.**

<details>
<summary>Show solution</summary>

```sql
SELECT e.name, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;
-- Harish 160000 > Farhan 150000
```

</details>

**3. Products that have never been ordered.**

<details>
<summary>Show solution</summary>

```sql
SELECT p.name
FROM products p
LEFT JOIN order_items i ON i.product_id = p.id
WHERE i.product_id IS NULL;
-- Chair
```

</details>

**4. Total amount each customer spent on delivered orders, showing 0 for none.**

<details>
<summary>Show solution</summary>

```sql
SELECT c.name, COALESCE(SUM(i.quantity * i.unit_price), 0) AS spent
FROM customers c
LEFT JOIN orders o      ON o.customer_id = c.id AND o.status = 'delivered'
LEFT JOIN order_items i ON i.order_id = o.id
GROUP BY c.id, c.name
ORDER BY spent DESC;
```

</details>

**5. Pairs of customers living in the same city, each pair once.**

<details>
<summary>Show solution</summary>

```sql
SELECT a.name, b.name, a.city
FROM customers a
JOIN customers b ON a.city = b.city AND a.id < b.id;
-- (Asha, Meera, Pune), (Ravi, Ravi K, Mumbai)
```

</details>

## ❓ Likely Interview Questions

- Explain the join types with an example.
- What changes when a filter moves from `ON` to `WHERE` in a `LEFT JOIN`?
- Why did my `SUM` double after adding a join?
- How do nested loop, hash and merge joins differ?
