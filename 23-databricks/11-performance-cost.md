# Chapter 201 — Performance Tuning, Spark UI and Cost

## 🔎 Find the problem first

Do not guess. Open the **Spark UI** (cluster or serverless query details) and look at **stages** and **tasks**.

| Symptom in the Spark UI | Likely cause | Fix |
|-------------------------|--------------|-----|
| A few tasks run far longer than the rest | **Data skew** (one key has most rows) | Adaptive Query Execution skew handling, salting, filter hot keys, better join strategy |
| Huge **Shuffle Read/Write** | Wide operations (join, groupBy) on big data | Broadcast the small side, filter early, fewer shuffles, better clustering |
| **Spill (memory/disk)** non-zero | Not enough memory per task | Fewer or smaller partitions in memory, larger workers, fix skew |
| Thousands of tiny tasks | Too many small files or partitions | `OPTIMIZE`, fewer shuffle partitions |
| One giant stage, few tasks | Too few partitions | `repartition`, raise parallelism |
| Slow scan reading everything | No data skipping | Liquid clustering, filter on clustered columns, select fewer columns |
| Driver out of memory | `collect()`, `toPandas()`, huge broadcast | Keep data distributed |

## ⚙️ Basic tuning settings

```python
spark.conf.get("spark.sql.shuffle.partitions")             # default 200
spark.conf.set("spark.sql.shuffle.partitions", "64")       # lower for small data, higher for huge data
spark.conf.set("spark.sql.autoBroadcastJoinThreshold", 50 * 1024 * 1024)   # default 10 MB
spark.conf.set("spark.sql.adaptive.enabled", "true")       # AQE: on by default in modern Databricks Runtime
```

| Setting | Controls |
|---------|----------|
| `spark.sql.shuffle.partitions` | Number of partitions after a shuffle |
| `spark.default.parallelism` | Default partitions for RDD operations |
| `spark.sql.autoBroadcastJoinThreshold` | Largest table Spark will broadcast automatically |
| `spark.executor.memory`, `spark.driver.memory` | Memory (classic compute; serverless manages it) |

Change **one** setting at a time and **measure again**.

**Adaptive Query Execution (AQE)** changes the plan while the query runs: it merges small shuffle partitions, switches to a broadcast join when one side turns out small, and splits skewed partitions. It is on by default; on serverless you mostly leave tuning to the platform.

## 🧪 Habits that make code fast

```python
# 1. Select and filter early
df = spark.table("workspace.shop.orders").select("order_id", "amount", "order_date").filter("order_date >= '2026-01-01'")

# 2. Prefer built-in functions over Python UDFs
# 3. Avoid collect(); use limit() or aggregates
# 4. Cache only data reused many times
df.cache(); df.count()          # materialise
df.unpersist()

# 5. Look at the plan
df.explain("formatted")

# 6. Control output files
df.repartition(8).write.mode("overwrite").saveAsTable("workspace.shop.t")   # shuffle: number of files
df.coalesce(8)                                                              # reduce partitions without a full shuffle
```

Caching on Databricks is less important than on other Spark systems because Delta caching of remote files is automatic on classic compute.

## 🧲 Data layout features

| Feature | Helps by |
|---------|----------|
| **Liquid clustering** | Skipping files for filters and joins on cluster columns |
| **Predictive optimization** | Running `OPTIMIZE` and `VACUUM` automatically on managed tables |
| **Photon** | Faster execution of SQL and DataFrame operations |
| **Deletion vectors** | Cheaper deletes and merges |
| **File compaction** (`OPTIMIZE`) | Fewer, larger files |

## 💰 Cost control

Cost = **DBUs × price per DBU** (by compute type) plus cloud VM and storage cost on classic compute.

| Habit | Why |
|-------|-----|
| Use **jobs compute / serverless jobs** for scheduled work, not all-purpose clusters | Jobs compute is cheaper per DBU |
| Set **auto-termination** on interactive clusters | Idle clusters cost money |
| Use **autoscaling** and right-size | Avoid paying for idle workers |
| Use **spot instances** for fault-tolerant work (classic) | Cheaper machines |
| Process **incrementally** (Auto Loader, streaming tables, MERGE) instead of rebuilding | Less compute |
| Use **cluster policies** and **budgets** | Stop runaway spending |
| Tag compute and jobs | Charge costs to teams |

```python
# Where did the spend go? (system tables, if enabled)
(spark.table("system.billing.usage")
    .filter("usage_date >= current_date() - 30")
    .groupBy("sku_name").agg({"usage_quantity": "sum"})
    .orderBy("sum(usage_quantity)", ascending=False).show())
```

## 🧩 Diagnosing common failures

| Problem | What to check |
|---------|---------------|
| **Cluster fails to start** | Cloud quota, instance type unavailable, bad init script, network, permissions. Read the cluster event log |
| **Library conflict** | Pin versions; use `%pip install` at notebook top; prefer wheels in the job's environment; restart Python |
| **Out of memory** | Driver (collect, big broadcast) or executor (skew, large partitions); see Spark UI |
| **Job slower than usual** | Compare with run history; check data volume, skew, small files, concurrent load |

## ❓ Quick check

**Q1. In the Spark UI, 199 tasks finish in 10 seconds and one takes 20 minutes. What is this?**
- A. Normal
- B. Data skew
- C. Too many files
- D. A bad checkpoint

<details><summary>Show answer</summary>

**B.** One partition has much more data. AQE skew handling or fixing the hot key helps.

</details>

**Q2. A big table joins a 20 MB dimension; the join shuffles both. What first?**
- A. Broadcast the dimension (or raise the broadcast threshold above 20 MB)
- B. `coalesce(1)`
- C. Turn off AQE
- D. Cross join

<details><summary>Show answer</summary>

**A.** The default automatic threshold is 10 MB, so a 20 MB table is not broadcast automatically.

</details>

**Q3. Which setting makes a scheduled pipeline cheaper without code changes?**
- A. A larger all-purpose cluster
- B. Running it on job compute or serverless jobs
- C. Disabling auto-termination
- D. More shuffle partitions

<details><summary>Show answer</summary>

**B.** Lower rate and no idle time.

</details>
