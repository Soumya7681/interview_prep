# Chapter 176 — SQL Rapid-Fire Interview Q&A

## 📖 How to Use This Chapter

Cover the answer, say yours out loud, then compare. Answers are deliberately short.

## 🟢 Basics

| # | Question | Answer |
|---|----------|--------|
| 1 | What is SQL? | A declarative language for relational databases. |
| 2 | SQL vs NoSQL? | Fixed schema, joins and strong transactions vs flexible models built for horizontal scale. |
| 3 | DDL vs DML? | DDL changes structure; DML changes data. |
| 4 | Primary vs foreign key? | Identifies a row vs references a row in a table. |
| 5 | Primary vs unique key? | One per table and not null vs many per table and nullable. |
| 6 | Composite key? | A key made of two or more columns. |
| 7 | Candidate key? | A minimal set of columns that could be the primary key. |
| 8 | `CHAR` vs `VARCHAR`? | Fixed length, padded vs variable length. |
| 9 | What is `NULL`? | Unknown or missing; not zero and not an empty string. |
| 10 | Does `NULL = NULL`? | No, it is `UNKNOWN`. Use `IS NULL`. |
| 11 | `WHERE` vs `HAVING`? | Filters rows vs filters groups. |
| 12 | `DISTINCT` vs `GROUP BY`? | Removes duplicates vs groups rows, usually to aggregate. |
| 13 | `COUNT(*)` vs `COUNT(col)`? | All rows vs non-null values. |
| 14 | `IN` vs `BETWEEN`? | A list of values vs an inclusive range. |
| 15 | `LIKE` wildcards? | `%` any length, `_` one character. |
| 16 | Order of execution? | FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT. |

## 🟡 Intermediate

| # | Question | Answer |
|---|----------|--------|
| 17 | Join types? | Inner, left, right, full, cross, and self joins. |
| 18 | Left join filter in `ON` vs `WHERE`? | `ON` keeps unmatched left rows; `WHERE` can remove them. |
| 19 | `UNION` vs `UNION ALL`? | Removes duplicates vs keeps them and is faster. |
| 20 | `UNION` vs `JOIN`? | Stacks rows vs adds columns. |
| 21 | Correlated subquery? | One that refers to the outer query's current row. |
| 22 | `EXISTS` vs `IN`? | Tests for any row vs compares to a list; `NOT EXISTS` is null-safe. |
| 23 | What is a CTE? | A named subquery in a `WITH` clause; it can be recursive. |
| 24 | CTE vs temp table? | Lives for one statement vs for the session, and can be indexed. |
| 25 | `DELETE` vs `TRUNCATE` vs `DROP`? | Chosen rows vs all rows vs the table itself. |
| 26 | What is an upsert? | Insert, or update if the key already exists. |
| 27 | 1NF, 2NF, 3NF? | Atomic values; no partial dependency; no transitive dependency. |
| 28 | Why denormalize? | To speed up reads, accepting duplicate data. |
| 29 | Many-to-many? | A junction table with two foreign keys. |
| 30 | `ON DELETE CASCADE`? | Deleting the parent deletes its children. |
| 31 | View? | A saved query that behaves like a table. |
| 32 | How to find duplicates? | `GROUP BY` the columns with `HAVING COUNT(*) > 1`. |
| 33 | How to find the Nth highest value? | `DENSE_RANK() ... = N`. |

## 🔴 Advanced

| # | Question | Answer |
|---|----------|--------|
| 34 | Window function? | Calculates over related rows without collapsing them. |
| 35 | `RANK` vs `DENSE_RANK`? | Leaves gaps after ties vs does not. |
| 36 | `LAG` / `LEAD`? | Value from a previous / following row. |
| 37 | What is an index? | A structure that speeds lookups at the cost of writes and space. |
| 38 | Clustered vs non-clustered? | Table stored in index order vs a separate structure pointing to rows. |
| 39 | Composite index rule? | Leftmost prefix; equality columns first, then range or sort. |
| 40 | Covering index? | Contains every column the query needs. |
| 41 | Partial index? | Indexes only rows matching a condition. |
| 42 | Why is my index ignored? | Function on the column, leading wildcard, low selectivity, small table or stale statistics. |
| 43 | `EXPLAIN` vs `EXPLAIN ANALYZE`? | Estimated plan vs actually runs it. |
| 44 | N+1 problem? | One query for a list plus one per item. |
| 45 | ACID? | Atomicity, consistency, isolation, durability. |
| 46 | Default isolation level? | Read Committed in PostgreSQL, SQL Server and Oracle; Repeatable Read in MySQL InnoDB. |
| 47 | Dirty vs phantom read? | Seeing uncommitted data vs new rows appearing on re-query. |
| 48 | Deadlock? | A cycle of lock waits; the database aborts one transaction. |
| 49 | Optimistic vs pessimistic locking? | Check a version at write time vs lock the row up front. |
| 50 | MVCC? | Row versions let readers and writers avoid blocking each other. |

## 🟣 Expert

| # | Question | Answer |
|---|----------|--------|
| 51 | Materialized view? | A stored query result that must be refreshed. |
| 52 | Function vs procedure? | Returns a value inside queries vs invoked with `CALL` and may control transactions. |
| 53 | Trigger? | Code that runs automatically on a data change. |
| 54 | Partitioning vs sharding? | Pieces on one server vs data spread across servers. |
| 55 | Replication lag? | Replicas are behind the primary; read your own writes from the primary. |
| 56 | Good shard key? | High cardinality, even load, present in most queries. |
| 57 | CAP theorem? | During a partition, choose consistency or availability. |
| 58 | Write-ahead log? | Changes are logged durably before data files are updated. |
| 59 | Connection pooling? | Reusing connections because opening them is expensive. |
| 60 | How to prevent SQL injection? | Parameterized queries, allow-listed identifiers, least privilege. |
| 61 | Write skew? | Concurrent transactions break a rule by updating different rows. |
| 62 | OLTP vs OLAP? | Many small transactions vs large analytical scans. |
| 63 | Star schema? | A fact table surrounded by dimension tables. |
| 64 | Row vs column store? | Fast whole-row access vs fast aggregation over few columns. |
| 65 | Zero-downtime migration? | Expand, backfill, switch, contract. |

## 🎯 Scenario Questions

**"The API got slow after the table reached 10 million rows."**
Find the slow query, run `EXPLAIN (ANALYZE, BUFFERS)`, look for sequential scans and bad row estimates, add or fix an index, remove `SELECT *` and deep `OFFSET`, then consider caching or partitioning.

**"Two requests created two accounts with the same email."**
A check-then-insert race. Add a unique index on `LOWER(email)` and handle the violation.

**"A report is hurting the production database."**
Run it on a read replica, precompute it in a materialized view, or move analytics to a warehouse.

**"The database runs out of connections."**
Use a pool (or PgBouncer), release connections in `finally` blocks, shorten transactions and check for leaks.
