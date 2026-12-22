# Chapter 206 — Hands-On Projects (Databricks + Python)

Do these on **Databricks Free Edition**. Each project lists what you build, the steps, and how to know you are done.

## 🛒 Project 1: Orders medallion pipeline

**Goal:** raw JSON orders → clean silver → gold daily revenue.

1. Create a schema and a volume: `CREATE SCHEMA workspace.shop; CREATE VOLUME workspace.shop.raw;`
2. Generate sample files:

```python
import json, random, datetime as dt

def make_file(day: int):
    rows = []
    for i in range(200):
        rows.append({
            "order_id": day * 1000 + i,
            "customer": random.choice(["Asha", "Ravi", "Meena", "Kiran", None]),
            "amount":   round(random.uniform(-20, 500), 2),          # some bad values on purpose
            "order_date": str(dt.date(2026, 1, 1) + dt.timedelta(days=day)),
            "status":   random.choice(["paid", "paid", "refunded", "pending"]),
        })
    dbutils.fs.put(f"/Volumes/workspace/shop/raw/orders/day_{day}.json",
                   "\n".join(json.dumps(r) for r in rows), overwrite=True)

for d in range(3):
    make_file(d)
```

3. Ingest with **Auto Loader** to `bronze_orders` ([Chapter 6](06-ingestion.md)).
4. Clean to `silver_orders`: remove null keys and negative amounts, cast types, de-duplicate.
5. Build `gold_daily_revenue`.
6. Add new files (`make_file(3)`) and rerun: only new files should load.

**Done when:** rerunning does not duplicate data, and a quarantine table holds the rejected rows.

**Stretch:** convert it to a **Lakeflow pipeline** with expectations ([Chapter 8](08-lakeflow-pipelines.md)).

## 🔁 Project 2: Incremental upserts, history, and a job

**Goal:** keep a customer table current with MERGE and track changes.

1. Create `dim_customer` with a few customers.
2. Write a function `upsert_customers(changes_df)` using `DeltaTable.merge`.
3. Enable **Change Data Feed**; run three change batches (new, updated, deleted).
4. Read the change feed and produce an audit table with `_change_type`.
5. Use **time travel** to compare today's table with version 0, then `RESTORE` after an intentional bad delete.
6. Package steps as a **Lakeflow Job** with two tasks (`upsert` → `audit`), a daily schedule, retries, and an email notification.

**Done when:** a failed task can be fixed and **repaired** without rerunning the first task.

## 📦 Project 3: Ship it with a bundle and tests

**Goal:** treat your pipeline like production software.

1. Put transformation logic in `src/transform.py` as pure functions: `clean_orders(df) -> df`.
2. Write `pytest` tests with small DataFrames ([Chapter 10](10-jobs-cicd.md)).
3. Create `databricks.yml` with `dev` and `prod` targets and a `catalog` variable.
4. Run `databricks bundle validate` then `databricks bundle deploy -t dev`.
5. Add a GitHub Actions workflow that runs tests and `bundle validate` on every pull request.

**Done when:** a pull request fails if a test fails, and `deploy` creates a job named for the target.

## 🤖 Project 4 (optional): Ask questions about your data

**Goal:** a small RAG bot over help articles.

1. Create a table `help_articles(title, body)` with 20–30 short texts (you can ask an LLM to write them).
2. Chunk, create a **Vector Search** index, and write `answer(question)` ([Chapter 14](14-genai-databricks.md)).
3. Build 20 test questions with expected answers. Score the bot manually, then improve chunking and the prompt.
4. Log each call with **MLflow tracing**.

**Done when:** the bot says "I do not know" for questions outside the articles, and cites the source title for questions inside them.

## 🗣️ How to talk about these in an interview

Use this shape: **problem → design → one hard problem you solved → result**.

> "I built a medallion pipeline on Databricks. Auto Loader landed JSON into bronze with schema evolution, silver cleaned and de-duplicated by key with a quarantine table for bad rows, and gold was a materialized view for dashboards. I scheduled it with Lakeflow Jobs and deployed it with bundles to dev and prod. A late-arriving record problem taught me to use a `sequence_by` column, so updates apply in order."
