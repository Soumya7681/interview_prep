# Chapter 169 — INSERT, UPDATE, DELETE & Constraints

> **Level:** 🟡 Intermediate

## 📖 Definition

**DML** changes data. **Constraints** are rules the database enforces so that bad data cannot be stored, no matter which application writes it.

## ➕ INSERT

```sql
INSERT INTO departments (id, name, location)
VALUES (6, 'Finance', 'Mumbai'), (7, 'Legal', 'Delhi')
RETURNING id, name;

-- Insert from a query
CREATE TABLE archived_orders (LIKE orders INCLUDING ALL);
INSERT INTO archived_orders
SELECT * FROM orders WHERE order_date < DATE '2026-02-01';
```

`RETURNING` gives back the written rows (SQL Server: `OUTPUT`).

## 🔄 UPSERT

```sql
INSERT INTO logins (user_id, login_date)
VALUES (1, '2026-05-06')
ON CONFLICT (user_id, login_date) DO NOTHING;

INSERT INTO products (id, name, category, price, stock)
VALUES (1, 'Pen', 'stationery', 25, 100)
ON CONFLICT (id) DO UPDATE
SET price = EXCLUDED.price,
    stock = products.stock + EXCLUDED.stock;
```

MySQL uses `ON DUPLICATE KEY UPDATE`; SQL Server and Oracle use `MERGE` (also in PostgreSQL 15+).

## ✏️ UPDATE

```sql
UPDATE employees SET salary = salary * 1.10 WHERE dept_id = 2;

-- Update using another table
UPDATE products p
SET stock = p.stock - i.quantity
FROM order_items i
WHERE i.product_id = p.id AND i.order_id = 106;
```

> ⚠️ An `UPDATE` or `DELETE` without `WHERE` changes **every row**. Run it inside a transaction and check the row count before `COMMIT`.

## 🗑️ DELETE vs TRUNCATE vs DROP

| | `DELETE` | `TRUNCATE` | `DROP` |
|---|----------|-----------|--------|
| Removes | Chosen rows | All rows | Rows and the table |
| `WHERE` | Yes | No | No |
| Speed | Row by row | Very fast | Fast |
| Row triggers | Fire | Do not fire | Do not fire |
| Rollback | Yes | Yes in PostgreSQL and SQL Server, no in MySQL | Same as `TRUNCATE` |
| Identity reset | No | Optional (`RESTART IDENTITY`) | n/a |

### Delete duplicates, keeping the lowest id

```sql
BEGIN;
DELETE FROM customers a
USING customers b
WHERE a.email = b.email AND a.id > b.id;   -- removes Ravi K
ROLLBACK;                                  -- keep the sample data unchanged
```

### Soft delete

Set a `deleted_at` timestamp instead of removing the row, when you need history or undo. Every query must then filter on it, so consider a view or a partial index.

## 🔒 Constraints

| Constraint | Guarantees |
|------------|-----------|
| `PRIMARY KEY` | Unique and not null |
| `FOREIGN KEY` | Referenced row exists |
| `UNIQUE` | No duplicate values |
| `NOT NULL` | A value is present |
| `CHECK` | A condition holds |
| `DEFAULT` | A value when none is given (not strictly a constraint) |

```sql
CREATE TABLE bookings (
  id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room_no   INTEGER NOT NULL,
  check_in  DATE NOT NULL,
  check_out DATE NOT NULL,
  status    TEXT NOT NULL DEFAULT 'booked',
  CONSTRAINT valid_range CHECK (check_out > check_in),
  CONSTRAINT one_per_day UNIQUE (room_no, check_in)
);

ALTER TABLE bookings ADD COLUMN guest TEXT;
ALTER TABLE bookings ADD CONSTRAINT known_status CHECK (status IN ('booked','cancelled'));
```

### Foreign key actions

| Option | When the parent row is deleted |
|--------|-------------------------------|
| `NO ACTION` (default) / `RESTRICT` | Delete is rejected |
| `CASCADE` | Child rows are deleted too |
| `SET NULL` | Child column becomes `NULL` |
| `SET DEFAULT` | Child column gets its default |

## 🌍 Real-World Use

Application validation improves error messages; **database constraints guarantee correctness** under concurrency. Two requests can both pass an "is this email taken?" check, but only a `UNIQUE` index stops the second insert.

## 🏋️ Practice

**1. Give a 15% raise to everyone hired before 2020.**

<details>
<summary>Show solution</summary>

```sql
UPDATE employees SET salary = salary * 1.15 WHERE hire_date < DATE '2020-01-01';
-- Anita, Bharat, Farhan
```

</details>

**2. Delete all cancelled orders. What happens to their items?**

<details>
<summary>Show solution</summary>

```sql
DELETE FROM orders WHERE status = 'cancelled';
```

The items of order 104 are deleted too, because the foreign key is `ON DELETE CASCADE`.

</details>

**3. Swap the values `'pending'` and `'cancelled'` in one statement.**

<details>
<summary>Show solution</summary>

```sql
UPDATE orders
SET status = CASE status
               WHEN 'pending' THEN 'cancelled'
               WHEN 'cancelled' THEN 'pending'
             END
WHERE status IN ('pending', 'cancelled');
```

</details>

**4. Add stock of 50 to product 5, or create it if missing.**

<details>
<summary>Show solution</summary>

```sql
INSERT INTO products (id, name, category, price, stock)
VALUES (5, 'Headphones', 'electronics', 2500, 50)
ON CONFLICT (id) DO UPDATE SET stock = products.stock + EXCLUDED.stock;
```

</details>

## ❓ Likely Interview Questions

- `DELETE` vs `TRUNCATE` vs `DROP`?
- What is an upsert?
- How do you remove duplicate rows?
- Should validation live in the application or the database? *(Both.)*
