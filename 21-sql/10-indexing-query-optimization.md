# Chapter 172 — Indexing & Query Optimization

> **Level:** 🔴 Advanced

## 📖 Definition

An **index** is a separate, sorted structure that lets the database find rows without reading the whole table. Reads get faster; writes and storage get more expensive.

## 🌲 Index Types

| Type | Good for |
|------|----------|
| **B-tree** (default) | `=`, ranges, `ORDER BY`, prefix `LIKE` |
| **Hash** | Equality only |
| **GIN** | `JSONB`, arrays, full-text search |
| **GiST** | Geometry, range overlap |
| **BRIN** | Huge tables naturally ordered, such as time series |

**Clustered vs non-clustered:** in SQL Server and MySQL (InnoDB) the table itself is stored in primary-key order (a clustered index), and secondary indexes point to that key. PostgreSQL stores tables as an unordered heap, and every index points to a row location.

## 🧱 Creating Indexes

```sql
CREATE INDEX idx_orders_customer      ON orders (customer_id);
CREATE INDEX idx_orders_cust_date     ON orders (customer_id, order_date DESC);
CREATE UNIQUE INDEX idx_dept_name_ci  ON departments (LOWER(name));       -- expression
CREATE INDEX idx_orders_pending       ON orders (order_date) WHERE status = 'pending';  -- partial
CREATE INDEX idx_orders_covering      ON orders (customer_id) INCLUDE (status);        -- covering
```

On a busy PostgreSQL table use `CREATE INDEX CONCURRENTLY` to avoid blocking writes.

> PostgreSQL and SQL Server do **not** index foreign key columns automatically. MySQL InnoDB does.

## ⬅️ Composite Index: Leftmost Prefix

Think of an index on `(customer_id, status, order_date)` as a phone book sorted by those three, in that order.

| Query filters on | Uses the index well? |
|------------------|----------------------|
| `customer_id` | ✅ |
| `customer_id, status` | ✅ |
| `customer_id, status, order_date` | ✅ |
| `status` only | ❌ (at best a slower skip scan) |
| `customer_id, order_date` | ⚠️ seeks on `customer_id`, then checks dates |

Put **equality** columns first, then the **range** or **sort** column.

## 🚫 Why an Index Is Not Used

A predicate that the index can search is called **sargable**.

| ❌ Not sargable | ✅ Rewrite |
|----------------|-----------|
| `WHERE EXTRACT(YEAR FROM order_date) = 2026` | `WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'` |
| `WHERE LOWER(email) = 'a@x.com'` | Index on `LOWER(email)` |
| `WHERE salary * 12 > 1200000` | `WHERE salary > 100000` |
| `WHERE name LIKE '%an'` | Trigram index or full-text search |
| Comparing a text column to a number | Use the column's type |

The planner also skips an index when the query returns a large share of the table, or the table is tiny: a sequential scan is then cheaper.

## 🔬 Reading EXPLAIN

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE customer_id = 1;
```

| Look for | Meaning |
|----------|---------|
| `Seq Scan` | Whole table read; a problem only on big tables with selective filters |
| `Index Scan` / `Index Only Scan` | Index used; "only" means the table was not needed |
| `Bitmap Heap Scan` | Many matches collected from the index, then read in page order |
| Estimated vs actual rows | A large gap means stale statistics: run `ANALYZE` |
| `loops=` | Multiply per-loop time by this |
| `Sort Method: external merge` | Sort spilled to disk |

> `EXPLAIN ANALYZE` **executes** the statement. Wrap writes in `BEGIN ... ROLLBACK`.

## 🛠️ Optimization Checklist

1. **Measure**: find the slow queries (`pg_stat_statements`, slow query log).
2. Read the plan with `EXPLAIN ANALYZE`.
3. Select only the columns you need.
4. Index the `WHERE`, `JOIN` and `ORDER BY` columns of real queries.
5. Fix non-sargable predicates.
6. Replace deep `OFFSET` with keyset pagination.
7. Fix **N+1 queries**: one join or one `IN (...)` query instead of one query per row.
8. Drop unused and duplicate indexes.
9. Only then consider caching, materialized views, partitioning or replicas.

## 🏋️ Practice

**1. Which index suits `WHERE customer_id = ? AND status = ? ORDER BY order_date DESC LIMIT 10`?**

<details>
<summary>Show solution</summary>

```sql
CREATE INDEX ON orders (customer_id, status, order_date DESC);
```

Two equality columns, then the sort column, so the database can stop after 10 rows.

</details>

**2. Make `WHERE LOWER(email) = 'ravi@example.com'` indexable.**

<details>
<summary>Show solution</summary>

```sql
CREATE INDEX ON customers (LOWER(email));
```

</details>

**3. A table has 10 million rows and 0.1% are `'pending'`. A worker polls only those. What index?**

<details>
<summary>Show solution</summary>

```sql
CREATE INDEX ON orders (order_date) WHERE status = 'pending';
```

A partial index stays small and cheap to maintain.

</details>

**4. An API lists 50 orders and then queries the customer for each. What is wrong?**

<details>
<summary>Show solution</summary>

This is the N+1 problem: 51 queries. Join once:

```sql
SELECT o.id, o.order_date, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.order_date DESC
LIMIT 50;
```

</details>

## ❓ Likely Interview Questions

- How does a B-tree index work?
- Why not index every column?
- What is a covering index?
- A query became slow in production. How do you debug it?
