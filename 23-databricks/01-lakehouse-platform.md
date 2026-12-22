# Chapter 191 — Databricks: The Platform and the Lakehouse

> Databricks renames products often. These chapters use the names in the official docs in December 2026 and mention older names so old tutorials still make sense. All code is **Python (PySpark)** unless it says SQL.

## 📖 What is Databricks?

**Databricks** is a cloud platform for data engineering, analytics, machine learning, and AI. It runs on AWS, Azure, or Google Cloud. You write code in notebooks, and Databricks runs it on a cluster of machines that it manages for you.

It is built around **Apache Spark** (the engine that splits big data work across many machines) and a **lakehouse**.

| Old idea | Good | Bad |
|----------|------|-----|
| **Data warehouse** | Fast SQL, reliable tables | Expensive, hard for files, images, and ML |
| **Data lake** (files in cloud storage) | Cheap, holds anything | No transactions, easy to make a mess |
| **Lakehouse** | Cheap file storage **plus** reliable tables, governance, and fast SQL | You must learn the platform |

The lakehouse works because of two layers:

```text
          Your code: Python, SQL, Scala, R
                       │
   ┌───────────────────┴───────────────────┐
   │ Unity Catalog  → who can see what     │  governance
   │ Delta Lake     → reliable tables      │  table format
   │ Cloud storage  → S3 / ADLS / GCS      │  your data (Parquet files)
   └───────────────────────────────────────┘
```

## 🧱 The main parts

| Part | In simple words | Chapter |
|------|-----------------|---------|
| **Workspace** | Your web screen: notebooks, files, jobs, dashboards | here |
| **Compute** | The machines that run your code (clusters, serverless, SQL warehouses) | [2](02-compute-notebooks.md) |
| **Spark / PySpark** | The engine and its Python API | [3](03-pyspark-dataframes.md) |
| **Delta Lake** | Table format with transactions and history | [4](04-delta-lake.md) |
| **Unity Catalog** | One place for permissions, lineage, and audit | [5](05-unity-catalog-security.md) |
| **Auto Loader / Lakeflow Connect** | Bring data in | [6](06-ingestion.md) |
| **Lakeflow Spark Declarative Pipelines** | Define tables, Databricks runs the pipeline (was *Delta Live Tables*) | [8](08-lakeflow-pipelines.md) |
| **Lakeflow Jobs** | Schedule and orchestrate work (was *Workflows*) | [10](10-jobs-cicd.md) |
| **Databricks SQL** | SQL warehouses, dashboards, Genie | [12](12-sql-bi.md) |
| **MLflow and Model Serving** | Track, register, and serve models | [13](13-mlflow-mlops.md) |
| **Mosaic AI** and AI functions | LLM and agent features | [14](14-genai-databricks.md) |
| **Lakebase** | A managed Postgres database for apps (transactional) | below |

> **Data Intelligence Platform** is Databricks' name for the whole thing: the lakehouse plus AI features that understand your data.

## 🏗️ Control plane and compute plane

| Plane | Lives in | Holds |
|-------|----------|-------|
| **Control plane** | Databricks' account | Web UI, notebooks, job scheduler, metadata |
| **Compute plane** | **Your** cloud account (classic) or Databricks' (serverless) | The machines that process data |
| **Your storage** | Your cloud account | The data files |

Your data stays in your cloud storage. This is a common interview question.

## 🆓 Learn for free: Databricks Free Edition

Free Edition replaced Community Edition (retired in 2025). Sign up at databricks.com with an email. It gives you:

- a workspace with **serverless compute** and default storage
- notebooks, SQL editor, Lakeflow pipelines, Genie, AI playground, and Lakebase Postgres

Limits to remember: serverless only (no custom clusters), Python and SQL only (no Scala or R), 1 small SQL warehouse, 5 concurrent job tasks, 1 active pipeline per type, not for commercial use, and compute stops for the day if you pass the quota.

## 🧪 First notebook

```python
# The default catalog name differs: Free Edition uses "workspace"; paid workspaces often have "main".
CATALOG = "workspace"
spark.sql(f"CREATE SCHEMA IF NOT EXISTS {CATALOG}.shop")

from pyspark.sql import Row
orders = spark.createDataFrame([
    Row(order_id=1, customer="Asha",  amount=250.0, order_date="2026-01-03", status="paid"),
    Row(order_id=2, customer="Ravi",  amount=90.5,  order_date="2026-01-03", status="paid"),
    Row(order_id=3, customer="Asha",  amount=40.0,  order_date="2026-01-04", status="refunded"),
])
orders.write.mode("overwrite").saveAsTable(f"{CATALOG}.shop.orders")

display(spark.table(f"{CATALOG}.shop.orders"))
```

- `spark` is already created for you in a notebook.
- `display()` shows a table with charts. It is Databricks-only; `df.show()` works everywhere.
- Tables are **Delta** by default.

The next chapters reuse `workspace.shop.orders`.

## 🐘 Lakebase in one minute

**Lakebase** is a managed Postgres database inside Databricks. Use the lakehouse for analytics and Lakebase for application data that needs fast single-row reads and writes. Data can be synced between the two.

## ❓ Quick check

**Q1. Where does your data live in a classic Databricks setup?**
- A. In the Databricks control plane
- B. In your own cloud storage account
- C. Only in the cluster's memory
- D. In the notebook file

<details><summary>Show answer</summary>

**B.** The control plane holds metadata and the UI; data stays in your storage.

</details>

**Q2. What does the lakehouse add to a plain data lake?**
- A. Transactions, schema checks, and governance on top of cheap storage
- B. A faster internet connection
- C. Removal of cloud storage
- D. A new file format that replaces Parquet

<details><summary>Show answer</summary>

**A.** Delta Lake adds reliable tables over Parquet files; Unity Catalog adds governance.

</details>
