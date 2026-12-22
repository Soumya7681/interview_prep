# Chapter 197 — Medallion Architecture, Data Modelling and Quality

## 🏅 The three layers

| Layer | Contents | Quality | Who uses it |
|-------|----------|---------|-------------|
| **Bronze** | Raw data exactly as received, plus load time and source file | Low (kept for replay) | Data engineers |
| **Silver** | Cleaned, typed, de-duplicated, joined | Medium–high | Engineers, data scientists |
| **Gold** | Business-ready tables: aggregates, dimensions, facts | High | BI, analysts, ML |

```text
files / apps / DBs ──▶ BRONZE (raw) ──▶ SILVER (clean) ──▶ GOLD (business) ──▶ dashboards, ML
```

Why layers? You can fix a bug in silver and **replay from bronze** without asking the source again.

## 🥉 Bronze: land it raw

```python
from pyspark.sql import functions as F

bronze = (spark.readStream.format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/workspace/shop/meta/bz_schema")
    .load("/Volumes/workspace/shop/raw/orders/")
    .withColumn("_ingested_at", F.current_timestamp())
    .withColumn("_source_file", F.col("_metadata.file_path")))

(bronze.writeStream.option("checkpointLocation", "/Volumes/workspace/shop/meta/bz_chk")
    .trigger(availableNow=True).toTable("workspace.shop.bronze_orders"))
```

## 🥈 Silver: clean it

```python
bronze = spark.table("workspace.shop.bronze_orders")

silver = (bronze
    .dropna(subset=["order_id"])
    .withColumn("amount",     F.col("amount").cast("decimal(12,2)"))
    .withColumn("order_date", F.to_date("order_date"))
    .withColumn("customer",   F.initcap(F.trim("customer")))
    .filter("amount >= 0")
    .dropDuplicates(["order_id"]))

silver.write.mode("overwrite").saveAsTable("workspace.shop.silver_orders")
```

For incremental data, **merge** instead of overwrite (see [Delta Lake](04-delta-lake.md)):

```python
from delta.tables import DeltaTable
(DeltaTable.forName(spark, "workspace.shop.silver_orders").alias("t")
    .merge(silver.alias("s"), "t.order_id = s.order_id")
    .whenMatchedUpdateAll().whenNotMatchedInsertAll().execute())
```

## 🥇 Gold: serve the business

```python
gold = (spark.table("workspace.shop.silver_orders")
    .filter("status = 'paid'")
    .groupBy("order_date")
    .agg(F.sum("amount").alias("revenue"), F.countDistinct("order_id").alias("orders")))

gold.write.mode("overwrite").saveAsTable("workspace.shop.gold_daily_revenue")
```

| Gold object | Use when | Refresh |
|-------------|----------|---------|
| **Table** | You control writes exactly | Your job |
| **View** | Always-fresh logic, light queries; no stored data | On every query |
| **Materialized view** | Heavy aggregation read often; stores results | Incrementally refreshed by Databricks |
| **Streaming table** | Append-only, continuously arriving data | Incrementally as data arrives |

```python
spark.sql("""
CREATE OR REPLACE VIEW workspace.shop.v_paid_orders AS
SELECT * FROM workspace.shop.silver_orders WHERE status = 'paid'
""")
```

(Materialized views and streaming tables are best defined in a [Lakeflow pipeline](08-lakeflow-pipelines.md) or Databricks SQL.)

## 🧩 Modelling for analytics

| Pattern | Idea |
|---------|------|
| **Star schema** | One **fact** table (events with numbers) joined to **dimension** tables (customer, product, date) |
| **Wide denormalised table** | Pre-joined, fast for BI, more storage |
| **SCD Type 1** | Overwrite old value |
| **SCD Type 2** | Keep history: new row with `valid_from`, `valid_to`, `is_current` |

```python
# Simple SCD2 close-and-insert with MERGE (conceptual)
t = DeltaTable.forName(spark, "workspace.shop.dim_customer")
(t.alias("t").merge(changes.alias("s"), "t.customer_id = s.customer_id AND t.is_current = true")
  .whenMatchedUpdate(condition="t.city <> s.city",
                     set={"is_current": "false", "valid_to": "current_timestamp()"})
  .execute())
# then insert new current rows for changed customers
```

In pipelines, `create_auto_cdc_flow` does SCD1 and SCD2 for you.

## ✅ Data quality checks

**In plain PySpark:**

```python
checks = {
    "no_null_keys": silver.filter("order_id IS NULL").count() == 0,
    "no_negative":  silver.filter("amount < 0").count() == 0,
    "unique_keys":  silver.count() == silver.select("order_id").distinct().count(),
}
failed = [k for k, ok in checks.items() if not ok]
if failed:
    raise ValueError(f"Data quality failed: {failed}")        # fails the job task
```

**Delta constraints:** `ALTER TABLE ... ADD CONSTRAINT ... CHECK (...)` rejects bad rows on write.

**Pipeline expectations:** see the next chapter; they can warn, drop, or fail.

**Tip:** send bad rows to a **quarantine table** instead of dropping silently.

```python
good = silver.filter("amount >= 0")
bad  = silver.filter("amount < 0").withColumn("_reason", F.lit("negative amount"))
bad.write.mode("append").saveAsTable("workspace.shop.quarantine_orders")
```

## ❓ Quick check

**Q1. Which layer keeps data exactly as received so you can reprocess it later?**
- A. Gold
- B. Silver
- C. Bronze
- D. None

<details><summary>Show answer</summary>

**C.** Bronze is the replayable raw copy.

</details>

**Q2. A heavy daily aggregation feeds a dashboard queried hundreds of times. Which gold object fits?**
- A. A plain view
- B. A materialized view
- C. A temp view
- D. A CSV export

<details><summary>Show answer</summary>

**B.** Results are stored and refreshed incrementally; a view recomputes every time.

</details>

**Q3. Where should rows with negative amounts go?**
- A. Silently dropped
- B. Kept in gold
- C. A quarantine table with a reason
- D. Converted to zero

<details><summary>Show answer</summary>

**C.** Keep evidence and let someone fix the source.

</details>
