# Chapter 207 — Databricks Interview Questions and Answers

Cover the answer, say yours out loud, then compare.

## 🟢 Platform and basics

| # | Question | Answer |
|---|----------|--------|
| 1 | What is Databricks? | A cloud platform for data engineering, analytics, ML, and AI, built on Spark and a lakehouse |
| 2 | What is a lakehouse? | Cheap cloud storage plus reliable tables (Delta), governance (Unity Catalog), and fast SQL |
| 3 | Control plane vs compute plane? | Control plane (UI, scheduler, metadata) is run by Databricks. Compute plane (the machines) runs in your cloud, or in Databricks' for serverless. Data stays in your storage |
| 4 | Serverless vs classic compute? | Serverless is managed and starts in seconds; classic gives you cluster control and runs in your account |
| 5 | What is a SQL warehouse? | Compute optimised for SQL and BI concurrency |
| 6 | What is a DBU? | Databricks Unit: the billing unit of processing per hour |
| 7 | What is Photon? | A faster native query engine for SQL and DataFrame work |
| 8 | What is DBR LTS? | A Databricks Runtime version with long-term support: use for production |
| 9 | All-purpose vs job compute? | All-purpose is interactive and shared; job compute starts for a run, ends after, and is cheaper |
| 10 | What is Free Edition? | Free learning workspace with serverless only, limited quotas, not for commercial use |

## 🟡 Spark and PySpark

| # | Question | Answer |
|---|----------|--------|
| 11 | Transformation vs action? | Transformations build a plan lazily; actions run it |
| 12 | What is a shuffle? | Data movement between machines for joins or groupBy; the costliest step |
| 13 | `repartition` vs `coalesce`? | `repartition` does a full shuffle to any count; `coalesce` only reduces partitions without a full shuffle |
| 14 | Broadcast join? | Copy the small table to all workers; avoids shuffling the big one |
| 15 | `union` vs `unionByName`? | By position vs by column name |
| 16 | How do you de-duplicate and keep the latest row? | Window with `row_number()` ordered by timestamp descending, keep row 1 |
| 17 | What is data skew? | One key has far more data than others, so a few tasks run very long |
| 18 | What is AQE? | Adaptive Query Execution: re-plans during execution (coalesce partitions, switch joins, split skew) |
| 19 | Why avoid Python UDFs? | They run row by row outside the JVM and are slow; use built-ins or pandas UDFs |
| 20 | `cache()` or `persist()`? | Keep a DataFrame in memory for reuse; unpersist afterwards |
| 21 | `countDistinct` vs `approx_count_distinct`? | Exact and costly vs approximate and cheap |
| 22 | How do you read nested JSON? | `explode` arrays, select nested fields with dot notation, or use the variant type |

## 🔷 Delta Lake

| # | Question | Answer |
|---|----------|--------|
| 23 | What is Delta Lake? | Parquet files plus a transaction log, which adds ACID, time travel, and schema enforcement |
| 24 | What does the `_delta_log` hold? | JSON commits and checkpoints that record each change |
| 25 | Time travel? | Query older versions with `versionAsOf` or `timestampAsOf` |
| 26 | `RESTORE`? | Roll the table back to an earlier version |
| 27 | `VACUUM`? | Delete files no longer used and older than retention (default 7 days). Ends time travel for them |
| 28 | `OPTIMIZE`? | Compacts small files and applies clustering |
| 29 | `MERGE` use case? | Upsert, CDC, SCD. Source must have one row per key |
| 30 | Schema enforcement vs evolution? | Reject mismatched writes by default; allow new columns with `mergeSchema` |
| 31 | What is Change Data Feed? | Row-level change log (`_change_type`) to process only changes |
| 32 | What is liquid clustering? | Flexible data layout replacing partitioning and ZORDER; keys can change |
| 33 | Why not partition by a high-cardinality column? | Too many tiny files and partitions |
| 34 | What are deletion vectors? | Mark rows deleted without rewriting files; faster deletes and merges |
| 35 | Deep vs shallow clone? | Full copy vs metadata-only copy that references the source files |
| 36 | What is predictive optimization? | Automatic `OPTIMIZE` and `VACUUM` for managed tables |

## 🟣 Ingestion and pipelines

| # | Question | Answer |
|---|----------|--------|
| 37 | What is Auto Loader? | `cloudFiles` streaming source that incrementally ingests new files once |
| 38 | Auto Loader vs `COPY INTO`? | Auto Loader scales to huge folders and evolves schemas; `COPY INTO` is simple and idempotent for smaller loads |
| 39 | Directory listing vs file notification? | Lists folders each run vs uses cloud events; notification/file events suit very large directories |
| 40 | What is `_rescued_data`? | Column holding data that did not fit the schema |
| 41 | What is the medallion architecture? | Bronze raw, silver cleaned, gold business-ready |
| 42 | What is a Lakeflow declarative pipeline? | You declare tables; Databricks handles order, incremental processing, and quality |
| 43 | Streaming table vs materialized view? | Incremental append-style from a stream vs stored result of a batch query |
| 44 | Expectation types? | warn (`expect`), drop, fail |
| 45 | How do you handle late and out-of-order CDC? | `create_auto_cdc_flow` with `sequence_by` |
| 46 | `availableNow` trigger? | Process all available data then stop; incremental batch with streaming guarantees |
| 47 | What is a checkpoint? | Stored stream progress; required for fault tolerance |
| 48 | What is a watermark? | How long to wait for late data; bounds state |
| 49 | Lakeflow Connect? | Managed (SaaS and database) and standard connectors for ingestion into Unity Catalog |

## 🔐 Governance

| # | Question | Answer |
|---|----------|--------|
| 50 | What is Unity Catalog? | Central governance: permissions, lineage, audit, across workspaces |
| 51 | Object hierarchy? | Metastore → catalog → schema → table, view, volume, function, model |
| 52 | Managed vs external table? | UC manages data files vs you manage the location; dropping external keeps files |
| 53 | How are permissions inherited? | Grants on a catalog or schema apply to the objects inside |
| 54 | Row filter vs column mask? | Hide rows vs hide or transform values per user or group |
| 55 | What is ABAC? | Policies driven by tags that apply masks or filters across many columns or tables |
| 56 | What is lineage? | Automatic record of how data flows between tables and columns |
| 57 | Where are audit logs? | System tables such as `system.access.audit` |
| 58 | What is Delta Sharing? | Open protocol to share live data without copying |
| 59 | What is Lakehouse Federation? | Query external databases through Unity Catalog without moving data |
| 60 | Why use service principals? | Non-human identity for jobs; not tied to a person |

## 🔧 Operations

| # | Question | Answer |
|---|----------|--------|
| 61 | What is a repair run? | Rerun only failed tasks and their dependents |
| 62 | Job triggers? | Scheduled, file arrival, table update, continuous |
| 63 | How do you pass values between tasks? | `dbutils.jobs.taskValues`, job parameters |
| 64 | What is a bundle? | YAML-defined jobs and pipelines deployed with the CLI across targets |
| 65 | Bundle commands? | `init`, `validate`, `deploy`, `run`, `destroy` |
| 66 | How do you test notebooks? | Put logic in functions, test with pytest and Databricks Connect, keep notebooks thin |
| 67 | Common cause of slow jobs? | Skew, shuffles, small files, missing data skipping, Python UDFs |
| 68 | How to reduce cost? | Serverless/job compute, auto-termination, autoscaling, incremental processing, policies, tags |

## 🧠 Scenario questions

**S1. A daily job that used to take 20 minutes now takes 2 hours. How do you investigate?**

1. Compare **run history**: when did it change? Did input volume change?
2. Open the **Spark UI**: look for skew, shuffle growth, spill, and a stage that dominates.
3. Check the table: small files (`DESCRIBE DETAIL`), missing `OPTIMIZE`, clustering columns not matching filters.
4. Check compute: cluster size, library changes, noisy neighbours (shared clusters).
5. Fix the biggest cause first, then re-measure.

**S2. Marketing wants customer data, but emails are PII. What do you do?**

Use Unity Catalog: give the marketing group `SELECT`, apply a **column mask** on `email`, or use an ABAC policy on columns tagged `pii`, and let only a privileged group see raw values. Audit access with system tables.

**S3. Source data arrives with new columns every few weeks and the stream keeps failing. Fix?**

Use Auto Loader with `cloudFiles.schemaLocation` and an evolution mode: `addNewColumns` (restart picks up new columns, so rely on job retries) or `rescue` (never fails; handle `_rescued_data` later). Allow `mergeSchema` on the target.

**S4. A table of 5 TB is filtered by `customer_id` and `event_date`, and queries are slow. Options?**

Check the layout: if it is partitioned by a high-cardinality column, migrate to **liquid clustering** on `(customer_id, event_date)`, run `OPTIMIZE`, and enable predictive optimization. Select fewer columns and filter early.

**S5. You must deliver the same pipeline to dev, test, and prod with different catalogs and schedules.**

Use a **bundle** with `dev`, `test`, and `prod` targets, a `catalog` variable overridden per target, `mode: development` for dev, and a service principal as `run_as` in prod. Deploy from CI after tests pass.

**S6. You accidentally deleted rows from a Delta table 3 hours ago.**

`DESCRIBE HISTORY` to find the version before the delete, then `RESTORE TABLE ... TO VERSION AS OF n`. Do not run `VACUUM` before restoring. Then add a recovery note and tighter permissions (`MODIFY`).

**S7. Design a pipeline for clickstream events, 50 GB per day, dashboards updated every 15 minutes.**

Kafka or files → **Auto Loader / streaming** into bronze (Delta, liquid clustering by `event_date, user_id`) → silver streaming table with expectations and dedup by event ID → gold **materialized view** with aggregates → **SQL warehouse** dashboard. Run as a triggered pipeline every 15 minutes or a continuous one if latency matters more than cost.

**S8. How would you explain your project in an interview?**

Say what the business needed, the data volume and sources, the layers, how you ensured quality, how you ran it (jobs, bundles), one performance or reliability problem and how you found it, and the result in numbers if you have them.

## 🎤 Questions to ask the interviewer

- Which cloud and which compute types do you use? Serverless or classic?
- Is Unity Catalog enabled everywhere? How are catalogs split between environments?
- How do you deploy: bundles, Terraform, or manual?
- How do you monitor data quality and cost?
