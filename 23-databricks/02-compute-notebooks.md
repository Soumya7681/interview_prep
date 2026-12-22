# Chapter 192 — Compute, Notebooks and Development Tools

## 🖥️ Types of compute

| Compute | Use for | Notes |
|---------|---------|-------|
| **Serverless compute** (notebooks, jobs, pipelines) | Most new work | Starts in seconds; no sizing; Databricks manages it. Best for hands-off work |
| **Standard (classic) compute** | Several users sharing one cluster | You choose machines and runtime |
| **Dedicated (classic) compute** | One user or group; special libraries, ML | Was called *single user* access mode |
| **Job compute** | Scheduled production jobs on classic | Starts for the run, stops after; cheaper than all-purpose |
| **SQL warehouse** | SQL, dashboards, BI tools | Serverless or classic; see [Databricks SQL](12-sql-bi.md) |
| **Instance pools** | Faster cluster start | Idle machines kept ready |

**Rule of thumb for the exam:** scheduled production work → **jobs on serverless** (or job compute). Exploring in a notebook → serverless or all-purpose. Dashboards → SQL warehouse.

### Cluster basics (classic)

- A cluster has one **driver** (plans the work) and many **workers** (do the work).
- **Autoscaling** adds or removes workers with the load.
- **Auto-termination** stops an idle cluster to save money.
- **Databricks Runtime (DBR)** is the software image: Spark, Delta, Python, and libraries. Choose an **LTS** (long-term support) version for production, for example `15.4 LTS`.
- **Photon** is a faster engine for SQL and DataFrame work. It costs more per hour but often finishes sooner.
- Cost is measured in **DBUs** (Databricks Units) per hour, plus the cloud VM cost on classic compute.

## 📓 Notebooks

A notebook is a set of cells in Python, SQL, Scala, or R. Switch language per cell with magic commands.

```python
# Cell 1 (Python)
df = spark.table("workspace.shop.orders")
```

```text
%sql
SELECT status, COUNT(*) FROM workspace.shop.orders GROUP BY status
```

| Magic | Does |
|-------|------|
| `%sql`, `%python`, `%scala`, `%r` | Language for the cell |
| `%md` | Markdown text |
| `%sh` | Shell commands on the driver |
| `%pip install pkg` | Install a library for this notebook |
| `%run ./other_notebook` | Run another notebook |

### `dbutils`: the Databricks helper

```python
dbutils.fs.ls("/Volumes/workspace/shop/raw")          # list files
dbutils.widgets.text("run_date", "2026-01-01")         # parameter
run_date = dbutils.widgets.get("run_date")
secret = dbutils.secrets.get(scope="shop", key="db_password")   # never hard-code passwords
dbutils.notebook.exit("done")                          # return a value to a job
dbutils.help()                                         # list everything
```

Secret values are hidden in notebook output as `[REDACTED]`.

## 🔌 Develop locally: Databricks Connect

Write code in your own IDE (VS Code, PyCharm) and run Spark on Databricks compute.

```python
# pip install databricks-connect
from databricks.connect import DatabricksSession

spark = DatabricksSession.builder.getOrCreate()   # uses your Databricks CLI profile
spark.table("workspace.shop.orders").show()
```

The DataFrame code runs on Databricks; only results come back. This makes unit tests and debugging in an IDE possible.

## 🌿 Git folders and the CLI

- **Git folders** (formerly *Repos*) connect a workspace to GitHub, GitLab, Azure DevOps, and so on. You can create a branch, commit, push, and open a pull request from the UI.
- **Databricks CLI** controls the workspace from a terminal: `databricks auth login`, `databricks workspace list /`, `databricks bundle deploy` (see [Jobs and CI/CD](10-jobs-cicd.md)).
- **Databricks SDK for Python** controls it from code:

```python
# pip install databricks-sdk
from databricks.sdk import WorkspaceClient

w = WorkspaceClient()                      # reads credentials from env/profile
for job in w.jobs.list():
    print(job.job_id, job.settings.name)
```

## 🐞 Debugging tools

| Problem | Tool |
|---------|------|
| Error in a cell | Read the stack trace; the last lines name the real cause |
| Slow or stuck | **Spark UI** (jobs, stages, tasks, storage), see [Performance](11-performance-cost.md) |
| Cluster will not start | Cluster **event log** and driver logs |
| Library conflict | Check installed version with `%pip list`; pin versions; restart Python with `dbutils.library.restartPython()` |
| Out of memory | Fewer columns, filter early, bigger workers, avoid `collect()` and `toPandas()` on big data |
| Step-by-step inspection | The notebook **interactive debugger** and variable explorer |

## ❓ Quick check

**Q1. A nightly pipeline must start fast, need no sizing, and be low maintenance. Which compute?**
- A. A large all-purpose cluster left running
- B. Serverless compute for jobs
- C. An instance pool with no cluster
- D. A SQL warehouse

<details><summary>Show answer</summary>

**B.** Serverless is managed and auto-optimised.

</details>

**Q2. Which function reads a password without showing it in the notebook?**
- A. `dbutils.fs.head`
- B. `print(os.environ["PWD"])`
- C. `dbutils.secrets.get`
- D. `dbutils.widgets.get`

<details><summary>Show answer</summary>

**C.** Secrets are stored in a secret scope and redacted in output.

</details>

**Q3. Why use `df.toPandas()` carefully?**
- A. It deletes the table
- B. It pulls all rows into the driver's memory, which can crash on big data
- C. It only works in SQL
- D. It is slower on workers

<details><summary>Show answer</summary>

**B.** Filter or aggregate first.

</details>
