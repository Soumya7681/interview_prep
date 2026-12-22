# Chapter 194 — Delta Lake: Reliable Tables

## 📖 What is Delta Lake?

**Delta Lake** is the table format on Databricks. A Delta table is **Parquet files plus a transaction log** (`_delta_log` folder). The log records every change, which gives you:

| Feature | Meaning |
|---------|---------|
| **ACID transactions** | A write fully succeeds or fully fails; readers never see half a write |
| **Schema enforcement** | Bad data that does not match the schema is rejected |
| **Time travel** | Query or restore an older version |
| **Updates, deletes, merges** | Change rows in place (plain Parquet cannot) |
| **Streaming and batch** | The same table works for both |

Tables on Databricks are Delta by default.

## 🆕 Create tables

```python
from delta.tables import DeltaTable

# 1. From a DataFrame
orders.write.mode("overwrite").saveAsTable("workspace.shop.orders")

# 2. Empty table with a defined schema
(DeltaTable.createIfNotExists(spark)
    .tableName("workspace.shop.payments")
    .addColumn("payment_id", "BIGINT", nullable=False)
    .addColumn("order_id",   "BIGINT")
    .addColumn("amount",     "DECIMAL(12,2)")
    .addColumn("paid_at",    "TIMESTAMP")
    .execute())
```

SQL equivalents the exam likes:

```python
spark.sql("""CREATE OR REPLACE TABLE workspace.shop.t (id STRING, startDate DATE, avgRating FLOAT)""")  # replaces any existing table
spark.sql("""CREATE TABLE IF NOT EXISTS workspace.shop.t2 (id STRING)""")                              # skips if it exists
spark.sql("INSERT INTO workspace.shop.t VALUES ('a1', DATE'2026-01-01', 9.4)")                         # append a row
```

## ✏️ Update, delete, merge

```python
t = DeltaTable.forName(spark, "workspace.shop.orders")

t.update("status = 'pending'", {"status": "'cancelled'"})   # condition, set values (as SQL strings)
t.delete("order_date < '2020-01-01'")
```

**MERGE (upsert)**: update matching rows, insert new ones. This is the core of incremental loading.

```python
updates = spark.createDataFrame(
    [(2, "Ravi", 95.0, "2026-01-03", "paid"),
     (9, "Meena", 10.0, "2026-01-05", "paid")],
    ["order_id", "customer", "amount", "order_date", "status"])

(t.alias("t")
  .merge(updates.alias("s"), "t.order_id = s.order_id")
  .whenMatchedUpdateAll()
  .whenNotMatchedInsertAll()
  .execute())
```

Other clauses: `whenMatchedDelete(condition=...)`, `whenMatchedUpdate(set={...})`, `whenNotMatchedBySourceDelete()` (delete target rows missing from the source). Make sure the source has **one row per key**, or the merge fails with a "multiple source rows matched" error.

## ⏪ Time travel and restore

```python
t.history().select("version", "timestamp", "operation").show()    # DESCRIBE HISTORY

old  = spark.read.option("versionAsOf", 0).table("workspace.shop.orders")
old2 = spark.read.option("timestampAsOf", "2026-01-04").table("workspace.shop.orders")

spark.sql("SELECT * FROM workspace.shop.orders VERSION AS OF 0")
t.restoreToVersion(0)                                              # or RESTORE TABLE ... TO VERSION AS OF 0
```

Old versions are kept as long as their files exist. `VACUUM` deletes old files and ends time travel for them.

## 🧹 Maintenance: OPTIMIZE and VACUUM

| Command | What it does |
|---------|--------------|
| `OPTIMIZE table` | Combines many small files into bigger ones (faster reads) and applies clustering |
| `VACUUM table` | Deletes files no longer in the table and older than the retention period (default **7 days**) |

```python
spark.sql("OPTIMIZE workspace.shop.orders")
spark.sql("VACUUM workspace.shop.orders")          # default retention: 7 days
t.vacuum(168)                                       # same, in hours
```

Never set a very short retention on a table that streams or has long queries; readers can fail. The log itself is kept 30 days by default (`delta.logRetentionDuration`).

**Predictive optimization:** for Unity Catalog **managed** tables, Databricks can run `OPTIMIZE` and `VACUUM` for you automatically. Turn it on at account, catalog, or schema level.

## 🧲 Liquid clustering (modern data layout)

**Liquid clustering** replaces **partitioning** and **ZORDER**. You choose clustering columns; Databricks organises files so filters on those columns skip data. You can change the columns later without rewriting the table design.

```python
spark.sql("""
CREATE TABLE workspace.shop.events (event_id BIGINT, user_id BIGINT, event_time TIMESTAMP, kind STRING)
CLUSTER BY (user_id, event_time)
""")

spark.sql("ALTER TABLE workspace.shop.events CLUSTER BY (kind)")      # change keys
spark.sql("ALTER TABLE workspace.shop.events CLUSTER BY NONE")        # remove
spark.sql("OPTIMIZE workspace.shop.events")                           # clusters new data
```

- Up to **4** clustering keys. Choose columns you filter or join on often.
- It cannot be combined with partitioning or ZORDER on the same table.
- **Automatic liquid clustering** lets Databricks choose and change the keys from your query history (needs predictive optimization).
- Old advice such as "partition by date" is now mostly replaced by this.

## 🔍 Change Data Feed (CDF)

Records row-level changes so downstream jobs read **only what changed**.

```python
spark.sql("ALTER TABLE workspace.shop.orders SET TBLPROPERTIES (delta.enableChangeDataFeed = true)")

changes = (spark.read
    .option("readChangeFeed", "true")
    .option("startingVersion", 5)
    .table("workspace.shop.orders"))
changes.select("order_id", "_change_type", "_commit_version").show()
# _change_type: insert, update_preimage, update_postimage, delete
```

## 🧬 Schema enforcement and evolution

```python
bad = spark.createDataFrame([(1, "x", 1.0, "2026-01-01", "paid", "extra")],
        ["order_id","customer","amount","order_date","status","coupon"])

bad.write.mode("append").saveAsTable("workspace.shop.orders")
# AnalysisException: schema mismatch (enforcement)

(bad.write.mode("append")
    .option("mergeSchema", "true")           # allow the new column
    .saveAsTable("workspace.shop.orders"))   # evolution
```

Other helpful features:

| Feature | Use |
|---------|-----|
| **Deletion vectors** | Faster deletes, updates, merges: rows are marked deleted instead of rewriting files |
| **Constraints** | `NOT NULL`, `CHECK (amount >= 0)` stop bad rows |
| **Generated columns** | Computed columns, for example a date from a timestamp |
| **Clone** | `CREATE TABLE x DEEP CLONE y` (full copy) or `SHALLOW CLONE` (metadata only, for testing) |
| **Column mapping** | Rename or drop columns without rewriting data |
| **UniForm** | Lets Iceberg readers read your Delta table |

```python
spark.sql("ALTER TABLE workspace.shop.orders ADD CONSTRAINT positive_amount CHECK (amount >= 0)")
```

## 🧾 Inspect a table

```python
spark.sql("DESCRIBE DETAIL workspace.shop.orders").show(truncate=False)   # size, files, location
spark.sql("DESCRIBE EXTENDED workspace.shop.orders").show(100, False)     # schema + properties
```

## ❓ Quick check

**Q1. Which command creates an empty Delta table and replaces any existing table with that name?**
- A. `CREATE TABLE IF NOT EXISTS ...`
- B. `CREATE OR REPLACE TABLE ... (cols)`
- C. `INSERT OVERWRITE`
- D. `DROP` then `RENAME`

<details><summary>Show answer</summary>

**B.** `IF NOT EXISTS` leaves an existing table unchanged.

</details>

**Q2. A bug deleted rows 2 hours ago. What is the fastest safe recovery?**
- A. Rebuild from source
- B. `RESTORE TABLE ... TO VERSION AS OF <version before the delete>`
- C. `VACUUM` with 0 hours
- D. Recreate the table

<details><summary>Show answer</summary>

**B.** Find the version with `DESCRIBE HISTORY`, then restore. Never `VACUUM` first.

</details>

**Q3. You need to load only the changed rows from a large table every hour. What is the best table feature?**
- A. Time travel on all versions
- B. Change Data Feed
- C. `OPTIMIZE`
- D. Deep clone

<details><summary>Show answer</summary>

**B.** CDF returns inserts, updates, and deletes since a version.

</details>

**Q4. A table is queried by `user_id` and `event_time` and also grows fast. What layout should you pick today?**
- A. Partition by `user_id`
- B. Partition by `event_time` and `ZORDER` by `user_id`
- C. Liquid clustering on `user_id, event_time`
- D. No layout

<details><summary>Show answer</summary>

**C.** A high-cardinality column like `user_id` makes a poor partition key; liquid clustering handles it.

</details>
