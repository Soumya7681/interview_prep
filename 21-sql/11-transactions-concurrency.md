# Chapter 173 — Transactions & Concurrency

> **Level:** 🔴 Advanced

## 📖 Definition

A **transaction** is a group of statements that succeed or fail as one unit.

| ACID | Meaning |
|------|---------|
| **Atomicity** | All statements apply, or none |
| **Consistency** | Constraints hold before and after |
| **Isolation** | Concurrent transactions do not corrupt each other |
| **Durability** | Committed data survives a crash (write-ahead log) |

## 💻 BEGIN, COMMIT, ROLLBACK, SAVEPOINT

```sql
BEGIN;
UPDATE products SET stock = stock - 1 WHERE id = 4;
SAVEPOINT before_extra;
UPDATE products SET stock = stock - 1 WHERE id = 7;
ROLLBACK TO SAVEPOINT before_extra;   -- undo only the second update
COMMIT;
```

## 👻 Concurrency Anomalies

| Anomaly | What happens |
|---------|--------------|
| **Dirty read** | You read another transaction's uncommitted change |
| **Non-repeatable read** | A row you read again has changed |
| **Phantom read** | Re-running a query returns new or missing rows |
| **Lost update** | Two read-modify-write cycles; one overwrites the other |
| **Write skew** | Two transactions check the same rule, update different rows, and together break it |

## 🎚️ Isolation Levels (SQL Standard)

| Level | Dirty read | Non-repeatable | Phantom |
|-------|-----------|----------------|---------|
| Read Uncommitted | Possible | Possible | Possible |
| Read Committed | No | Possible | Possible |
| Repeatable Read | No | No | Possible |
| Serializable | No | No | No |

Vendors differ, and interviewers like this:

- **PostgreSQL:** default Read Committed. Read Uncommitted behaves as Read Committed. Repeatable Read is snapshot isolation and prevents phantoms. Serializable also prevents write skew, and may abort a transaction that you must **retry**.
- **MySQL InnoDB:** default Repeatable Read.
- **SQL Server, Oracle:** default Read Committed.

```sql
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT SUM(stock) FROM products WHERE category = 'furniture';
COMMIT;
```

## 🧬 MVCC

**Multi-Version Concurrency Control** keeps several versions of a row, so readers do not block writers and writers do not block readers. PostgreSQL removes dead versions with `VACUUM`. Long-running transactions stop that clean-up and cause table bloat.

## 🔐 Preventing Lost Updates

```sql
-- 1. Atomic update (best when possible): check row count, 0 means sold out
UPDATE products SET stock = stock - 1 WHERE id = 4 AND stock > 0;

-- 2. Pessimistic lock: others wait until COMMIT
BEGIN;
SELECT stock FROM products WHERE id = 4 FOR UPDATE;
UPDATE products SET stock = stock - 1 WHERE id = 4;
COMMIT;
```

**Optimistic locking** adds a `version` column and updates with `WHERE id = ? AND version = ?`. If 0 rows change, someone else got there first; reload and retry.

### Job queue pattern

```sql
BEGIN;
SELECT id FROM orders
WHERE status = 'pending'
ORDER BY order_date
LIMIT 1
FOR UPDATE SKIP LOCKED;   -- each worker picks a different row
COMMIT;
```

## ☠️ Deadlocks

Two transactions each hold a lock that the other needs.

```text
T1: UPDATE accounts ... id = 1;     T2: UPDATE accounts ... id = 2;
T1: UPDATE accounts ... id = 2;     T2: UPDATE accounts ... id = 1;   -- deadlock
```

The database detects it and aborts one. Prevent it by locking rows **in the same order**, keeping transactions short, and never waiting for user input or a remote API inside one. Retry the aborted transaction.

## 🌍 Real-World Use

Money transfers, inventory and seat booking. For work spanning several services there is no single transaction: use the **saga** or **transactional outbox** pattern.

## 🏋️ Practice

**1. Write a safe transfer of 500 from account 1 to account 2.**

<details>
<summary>Show solution</summary>

```sql
CREATE TABLE accounts (
  id      INTEGER PRIMARY KEY,
  balance NUMERIC(12,2) NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts VALUES (1, 1000), (2, 200);

BEGIN;
SELECT id FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;  -- fixed lock order
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;
```

The `CHECK` constraint makes an overdraft fail and rolls back both updates.

</details>

**2. Two users book the last seat at the same moment. How do you stop double booking?**

<details>
<summary>Show answer</summary>

Put a `UNIQUE (show_id, seat_no)` constraint on bookings and insert directly; the second insert fails. Alternatives: `SELECT ... FOR UPDATE` on the seat row, or a conditional `UPDATE ... WHERE status = 'free'`.

</details>

**3. Each doctor's request checks "at least 2 on call" and then removes that doctor. Both succeed and nobody is on call. What is this and how do you fix it?**

<details>
<summary>Show answer</summary>

Write skew. Use `SERIALIZABLE` isolation with retry, or lock all on-call rows with `SELECT ... FOR UPDATE` before checking.

</details>

## ❓ Likely Interview Questions

- Explain ACID with a bank transfer.
- What are the isolation levels and which anomalies do they allow?
- Optimistic vs pessimistic locking?
- What causes a deadlock and how do you handle it?
- What is MVCC?
