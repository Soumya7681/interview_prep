# Chapter 199 — Structured Streaming

## 📖 The idea

**Structured Streaming** treats a stream as a table that keeps growing. You write the same DataFrame code as for batch, and Spark runs it **incrementally** on new data.

```python
stream = spark.readStream.table("workspace.shop.bronze_orders")     # a streaming DataFrame
print(stream.isStreaming)                                             # True
```

## 🧪 Read, transform, write

```python
from pyspark.sql import functions as F

query = (spark.readStream.table("workspace.shop.bronze_orders")
    .filter("amount >= 0")
    .withColumn("order_date", F.to_date("order_date"))
    .writeStream
    .option("checkpointLocation", "/Volumes/workspace/shop/meta/silver_chk")
    .outputMode("append")
    .trigger(availableNow=True)
    .toTable("workspace.shop.silver_orders_stream"))

query.awaitTermination()
```

| Part | Meaning |
|------|---------|
| **Source** | Delta table, Auto Loader, Kafka, Event Hubs, Kinesis, and others |
| **Checkpoint** | A folder where Spark stores progress. **Required.** One checkpoint per query; never share or delete it casually |
| **Output mode** | `append` (new rows only), `update` (changed rows), `complete` (whole result; for aggregations) |
| **Sink** | Delta table, Kafka, `foreachBatch` custom code |

### Triggers

| Trigger | Behaviour | Use |
|---------|-----------|-----|
| default | Micro-batches as fast as possible | Low latency |
| `processingTime="1 minute"` | A micro-batch each minute | Control cost |
| **`availableNow=True`** | Process all available data in batches, then stop | **Scheduled incremental ETL (cheap, common)** |
| `realTime` (newer, where available) | Very low latency | Special cases; check docs |

`availableNow` gives streaming guarantees (exactly-once, checkpoints) with batch-like cost.

## ⏱️ Windows and watermarks

Count events per 5-minute window and handle late data:

```python
events = spark.readStream.table("workspace.shop.events")

counts = (events
    .withWatermark("event_time", "10 minutes")          # accept data up to 10 minutes late
    .groupBy(F.window("event_time", "5 minutes"), "kind")
    .count())

(counts.writeStream
    .outputMode("append")                                # window emitted after the watermark passes
    .option("checkpointLocation", "/Volumes/workspace/shop/meta/events_chk")
    .toTable("workspace.shop.event_counts"))
```

A **watermark** tells Spark how long to wait for late events. It also lets Spark drop old state, so memory does not grow forever.

## 🧰 `foreachBatch`: custom logic (such as MERGE)

```python
from delta.tables import DeltaTable

def upsert(batch_df, batch_id):
    (DeltaTable.forName(spark, "workspace.shop.silver_orders").alias("t")
        .merge(batch_df.dropDuplicates(["order_id"]).alias("s"), "t.order_id = s.order_id")
        .whenMatchedUpdateAll().whenNotMatchedInsertAll().execute())

(spark.readStream.table("workspace.shop.bronze_orders")
    .writeStream.foreachBatch(upsert)
    .option("checkpointLocation", "/Volumes/workspace/shop/meta/upsert_chk")
    .trigger(availableNow=True).start())
```

## 🔗 Stream joins

| Join | Notes |
|------|-------|
| Stream–static (stream with a Delta lookup table) | Easy; the static side is read per batch |
| Stream–stream | Needs watermarks on both sides and a time condition, or state grows forever |

## 🧯 Reliability

- **Exactly-once** results come from checkpoints plus Delta's atomic writes.
- If a stream fails, restart it with the **same checkpoint** and it continues.
- Changing the query logic in some ways (for example the grouping keys) needs a **new checkpoint**.
- Use **Lakeflow Jobs** retries to restart failed runs. Monitor with the Spark UI **Structured Streaming** tab: input rate, processing rate, batch duration.
- On a Delta source, use `option("skipChangeCommits", "true")` or the Change Data Feed when upstream rows are updated or deleted (a plain stream expects append-only).

## ❓ Quick check

**Q1. A scheduled hourly job should process only new data, then stop and save cost. Which trigger?**
- A. Default
- B. `availableNow=True`
- C. `processingTime="1 second"`
- D. `complete` mode

<details><summary>Show answer</summary>

**B.** It processes the backlog and ends, while keeping checkpoint progress.

</details>

**Q2. What happens if you delete a stream's checkpoint folder?**
- A. Nothing
- B. The stream restarts from the beginning (or loses its position) and may reprocess or duplicate data
- C. Spark rebuilds it exactly
- D. The table is deleted

<details><summary>Show answer</summary>

**B.** The checkpoint is the stream's memory.

</details>

**Q3. Why add a watermark to a windowed aggregation?**
- A. To sort results
- B. To bound how long Spark keeps state and how late data may arrive
- C. To speed up reads
- D. To enable Photon

<details><summary>Show answer</summary>

**B.** Without it, state grows without limit.

</details>
