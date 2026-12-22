# Chapter 198 — Lakeflow Spark Declarative Pipelines (formerly Delta Live Tables)

## 📖 What is it?

You normally tell Spark **how** to run each step. In a **declarative pipeline** you only say **what each table should contain**. Databricks works out the order, creates the tables, handles retries, checkpoints, and scaling.

| Old name | Current name |
|----------|--------------|
| Delta Live Tables (DLT) | **Lakeflow Spark Declarative Pipelines** (open standard: Apache Spark Declarative Pipelines) |
| `import dlt` | `from pyspark import pipelines as dp` (the old `dlt` module still appears in many tutorials) |

> The Python API is still changing. Check the **Python reference** in the Databricks docs for exact decorator names before relying on this chapter in production.

**Advantages (exam favourite):** less code, automatic dependency order, built-in data quality rules, automatic incremental processing, retries and recovery, a visual pipeline graph, and an event log. Serverless pipelines also tune themselves.

## 🧱 Dataset types

| Type | Made from | Behaviour |
|------|-----------|-----------|
| **Streaming table** | A streaming source (Auto Loader, Kafka, another streaming table) | Processes **only new data**; append-oriented |
| **Materialized view** | A batch query | Stores the result; refreshed **incrementally** when possible |
| **Temporary view** | Any query | Exists inside the pipeline only; not published |
| **Sink** | Writes to an external target (for example Kafka) | |

## 🧪 A full medallion pipeline in Python

Put this in a pipeline source file or notebook (it is not run cell by cell).

```python
from pyspark import pipelines as dp
from pyspark.sql import functions as F

RAW = "/Volumes/workspace/shop/raw/orders/"

# BRONZE: streaming table fed by Auto Loader
@dp.table(comment="Raw orders as received")
def bronze_orders():
    return (spark.readStream.format("cloudFiles")
            .option("cloudFiles.format", "json")
            .load(RAW)
            .withColumn("_ingested_at", F.current_timestamp()))

# SILVER: cleaned and validated
@dp.table(comment="Clean orders")
@dp.expect_or_drop("valid_id", "order_id IS NOT NULL")
@dp.expect_or_drop("valid_amount", "amount >= 0")
@dp.expect("recent_date", "order_date >= '2020-01-01'")        # keep the row, but count violations
def silver_orders():
    return (spark.readStream.table("bronze_orders")
            .withColumn("amount", F.col("amount").cast("decimal(12,2)"))
            .withColumn("order_date", F.to_date("order_date")))

# GOLD: business aggregate as a materialized view
@dp.materialized_view(comment="Daily revenue")
def gold_daily_revenue():
    return (spark.read.table("silver_orders")
            .filter("status = 'paid'")
            .groupBy("order_date")
            .agg(F.sum("amount").alias("revenue"),
                 F.countDistinct("order_id").alias("orders")))
```

How the dependencies work: `silver_orders` reads `bronze_orders`, so Databricks runs bronze first. You never write the order.

## ✅ Expectations (data quality rules)

| Decorator | When a row fails the rule |
|-----------|---------------------------|
| `@dp.expect(name, rule)` | **Warn:** keep the row, record the violation |
| `@dp.expect_or_drop(name, rule)` | **Drop** the row |
| `@dp.expect_or_fail(name, rule)` | **Fail** the update |
| `@dp.expect_all({...})`, `expect_all_or_drop`, `expect_all_or_fail` | Several rules at once |

Results appear in the pipeline UI and in the **event log**, so you can chart quality over time.

## 🔄 CDC: change data to a current table (SCD1 / SCD2)

```python
dp.create_streaming_table("customers_current")

dp.create_auto_cdc_flow(
    target="customers_current",
    source="customers_changes",               # a streaming table of change events
    keys=["customer_id"],
    sequence_by=F.col("updated_at"),           # orders late and out-of-order events
    apply_as_deletes=F.expr("op = 'DELETE'"),
    except_column_list=["op", "updated_at"],
    stored_as_scd_type=1,                      # 2 keeps history with __START_AT / __END_AT
)
```

This replaces the older `dlt.apply_changes`. It handles out-of-order data using `sequence_by`, which is hard to write correctly with a hand-made `MERGE`.

## ⚙️ Running a pipeline

| Setting | Options |
|---------|---------|
| **Compute** | Serverless (recommended) or classic |
| **Mode** | **Triggered** (run, then stop; scheduled by a job) or **Continuous** (always on, low latency) |
| **Development / Production** | Development keeps compute alive and does not retry, for faster debugging |
| **Target** | A catalog and schema in Unity Catalog |
| **Refresh** | Normal update, or **full refresh** (rebuild everything; use with care on streaming tables) |

Pipelines are written in Python or SQL files, and you can mix both. The same pipeline in SQL:

```python
# Illustrative: SQL pipeline syntax is run from a pipeline file, not from spark.sql
"""
CREATE OR REFRESH STREAMING TABLE silver_orders (
  CONSTRAINT valid_id EXPECT (order_id IS NOT NULL) ON VIOLATION DROP ROW
) AS SELECT * FROM STREAM(bronze_orders);
"""
```

**Event log:** a table with every update, quality result, and lineage detail. Query it to build monitoring.

## 🆚 Pipeline or plain notebook job?

| Use a pipeline | Use a notebook job |
|----------------|--------------------|
| ETL with many dependent tables | One-off scripts, ML training, API calls |
| You want built-in quality rules and incremental logic | You need full control and custom code |
| Mostly SQL/DataFrame transforms | Mixed logic, custom libraries |

## ❓ Quick check

**Q1. Which expectation removes bad rows but lets the pipeline continue?**
- A. `expect`
- B. `expect_or_drop`
- C. `expect_or_fail`
- D. `constraint`

<details><summary>Show answer</summary>

**B.** `expect` only records the violation; `expect_or_fail` stops the update.

</details>

**Q2. A silver table must always show the latest customer record, with late events arriving out of order. What do you use?**
- A. `df.write.mode("overwrite")`
- B. A hand-written `MERGE` without ordering
- C. `create_auto_cdc_flow` with `sequence_by`
- D. `dropDuplicates`

<details><summary>Show answer</summary>

**C.** It applies changes in the right order.

</details>

**Q3. Which dataset type should hold a heavy aggregation that is recomputed incrementally?**
- A. Streaming table
- B. Temporary view
- C. Materialized view
- D. External table

<details><summary>Show answer</summary>

**C.** Materialized views are for batch-style queries with stored results.

</details>
