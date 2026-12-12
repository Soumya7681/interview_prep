# Chapter 174 — Expert SQL: Views, Functions, Triggers, JSON, Scaling & Security

> **Level:** 🟣 Expert

## 👓 Views and Materialized Views

```sql
CREATE VIEW order_summary AS
SELECT o.id, o.customer_id, o.status, o.order_date,
       SUM(i.quantity * i.unit_price) AS total
FROM orders o
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id;

CREATE MATERIALIZED VIEW monthly_revenue AS
SELECT DATE_TRUNC('month', order_date)::date AS month, SUM(total) AS revenue
FROM order_summary
WHERE status = 'delivered'
GROUP BY 1;

CREATE UNIQUE INDEX ON monthly_revenue (month);
REFRESH MATERIALIZED VIEW CONCURRENTLY monthly_revenue;
```

| | View | Materialized view |
|---|------|-------------------|
| Stores data | No, runs the query each time | Yes |
| Freshness | Always current | As of the last refresh |
| Use | Simplify and restrict access | Cache expensive reports |

## 🧩 Functions and Stored Procedures

```sql
CREATE FUNCTION customer_spend(p_customer INTEGER)
RETURNS NUMERIC
LANGUAGE sql STABLE AS $$
  SELECT COALESCE(SUM(total), 0)
  FROM order_summary
  WHERE customer_id = p_customer AND status = 'delivered';
$$;

SELECT name, customer_spend(id) FROM customers;

CREATE PROCEDURE cancel_order(p_order INTEGER)
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE orders SET status = 'cancelled' WHERE id = p_order AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order % is not pending', p_order;
  END IF;
END;
$$;

CALL cancel_order(106);
```

A **function** returns a value and is used inside queries. A **procedure** is run with `CALL` and can manage transactions.

## ⚡ Triggers

```sql
CREATE TABLE salary_audit (
  employee_id INTEGER,
  old_salary  NUMERIC(10,2),
  new_salary  NUMERIC(10,2),
  changed_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE FUNCTION log_salary_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO salary_audit (employee_id, old_salary, new_salary)
  VALUES (OLD.id, OLD.salary, NEW.salary);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_salary_audit
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (OLD.salary IS DISTINCT FROM NEW.salary)
EXECUTE FUNCTION log_salary_change();
```

Triggers suit auditing and derived values. Overusing them hides business logic and slows bulk writes.

## 🧾 JSON

```sql
CREATE TABLE events (id INTEGER PRIMARY KEY, payload JSONB NOT NULL);

INSERT INTO events VALUES
  (1, '{"type":"click","user":{"id":7},"tags":["web","promo"]}');

SELECT payload->>'type'            AS type,      -- text
       payload#>>'{user,id}'       AS user_id,
       payload->'tags'->>0         AS first_tag
FROM events
WHERE payload @> '{"type":"click"}';             -- containment

CREATE INDEX ON events USING GIN (payload);
```

Keep fields you filter, join or constrain often as real columns.

## 🍰 Partitioning and Sharding

```sql
CREATE TABLE measurements (
  taken_at DATE NOT NULL,
  value    NUMERIC
) PARTITION BY RANGE (taken_at);

CREATE TABLE measurements_2026 PARTITION OF measurements
  FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
```

| Technique | What it does | Cost |
|-----------|--------------|------|
| **Partitioning** | Splits one table into pieces on one server | Unique keys must include the partition key |
| **Read replicas** | Copies that serve reads | Replication lag |
| **Sharding** | Splits data across servers by a shard key | Cross-shard joins and transactions are hard |

Partitioning helps through **partition pruning** and cheap removal of old data (`DROP` a partition). Scale in this order: fix queries and indexes, cache, bigger server, replicas, partitioning, and sharding last.

**CAP:** during a network partition a distributed system must choose between consistency and availability.

## 🛡️ Security

### SQL injection

Concatenating user input into SQL lets the input become code.

```js
// ❌ input: ' OR '1'='1
db.query("SELECT * FROM users WHERE email = '" + email + "'");

// ✅ parameterized query (node-postgres)
db.query("SELECT * FROM users WHERE email = $1", [email]);
```

Parameters cannot stand for table or column names: validate those against an allow-list.

### Least privilege and row-level security

```sql
CREATE ROLE reporting NOLOGIN;
GRANT SELECT ON order_summary TO reporting;

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_orders ON orders
  USING (customer_id = current_setting('app.customer_id', true)::int);
```

The table owner and superusers bypass row-level security unless `FORCE ROW LEVEL SECURITY` is set.

## 🚚 Zero-Downtime Schema Changes

Use **expand and contract**:

1. Add the new column as nullable.
2. Deploy code that writes both old and new.
3. Backfill in small batches.
4. Switch reads to the new column.
5. Add constraints, then drop the old column in a later release.

## 🏋️ Practice

**1. Create a view of employees that hides salaries.**

<details>
<summary>Show solution</summary>

```sql
CREATE VIEW employee_directory AS
SELECT e.id, e.name, d.name AS department
FROM employees e
LEFT JOIN departments d ON d.id = e.dept_id;
```

</details>

**2. A dashboard query takes 30 seconds and may be an hour stale. What do you do?**

<details>
<summary>Show answer</summary>

Use a materialized view (or summary table) refreshed on a schedule, after checking that indexing cannot fix the query itself.

</details>

**3. How would you choose a shard key for a multi-tenant SaaS?**

<details>
<summary>Show answer</summary>

Usually `tenant_id`: most queries filter on it, so they stay on one shard. Watch for one very large tenant creating a hot shard.

</details>

## ❓ Likely Interview Questions

- View vs materialized view?
- Function vs stored procedure? Pros and cons of logic in the database?
- How do you prevent SQL injection?
- Partitioning vs sharding?
- How do you rename a column with no downtime?
