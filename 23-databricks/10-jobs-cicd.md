# Chapter 200 — Lakeflow Jobs, Git and CI/CD

## 📖 Lakeflow Jobs (formerly Workflows)

A **job** runs one or more **tasks** in a graph (DAG). Each task starts when the tasks it depends on succeed.

```text
ingest ──▶ clean ──▶ aggregate ──▶ refresh_dashboard
              └───▶ quality_check
```

### Task types

| Task | Runs |
|------|------|
| Notebook | A notebook (with parameters) |
| Python script / wheel | Python files or a packaged library |
| SQL | A saved query, alert, or file |
| Pipeline | A Lakeflow Spark Declarative Pipeline update |
| Dashboard | A dashboard refresh |
| Run job | Another job |
| **If/else condition** | Branch on a value or an earlier result |
| **For each** | Loop a task over a list of inputs |
| dbt, JAR, and others | As needed |

### Triggers

| Trigger | Starts the job when |
|---------|--------------------|
| **Scheduled** | A cron time arrives |
| **File arrival** | New files land in a UC location |
| **Table update** | A source table changes |
| **Continuous** | Always, restarting after each run |
| Manual / API | You call it |

Choose **data-driven triggers** (file arrival, table update) when the data lands at unpredictable times; use **time-based** when the schedule is fixed.

### Reliability settings

- **Retries** per task (count and interval); **timeouts**; **notifications** (email, Slack, webhook).
- **Max concurrent runs**; **queueing**.
- **Repair run:** if one task fails, fix the cause and **rerun only the failed task and those after it**. Finished tasks are not repeated.
- **Run history** view shows durations over time, so you can see when a job gets slower.
- Use **serverless** compute for jobs for hands-off, auto-optimised runs.

### Pass values between tasks

```python
# Task "extract" (notebook)
dbutils.jobs.taskValues.set(key="row_count", value=1250)

# Task "validate" (notebook)
n = dbutils.jobs.taskValues.get(taskKey="extract", key="row_count", default=0)
if n == 0:
    raise ValueError("No rows extracted")        # failing the task stops downstream tasks

# Job parameter
dbutils.widgets.text("run_date", "")
run_date = dbutils.widgets.get("run_date")
```

### Create and run a job from Python

```python
from databricks.sdk import WorkspaceClient
from databricks.sdk.service import jobs

w = WorkspaceClient()
created = w.jobs.create(
    name="shop-daily",
    tasks=[
        jobs.Task(task_key="ingest",
                  notebook_task=jobs.NotebookTask(notebook_path="/Workspace/Users/me/shop/ingest")),
        jobs.Task(task_key="aggregate",
                  depends_on=[jobs.TaskDependency(task_key="ingest")],
                  notebook_task=jobs.NotebookTask(notebook_path="/Workspace/Users/me/shop/aggregate")),
    ],
    # With no cluster settings, tasks use serverless compute where it is available in your workspace.
)
w.jobs.run_now(job_id=created.job_id)
```

## 🌿 Git workflow

1. Create a **Git folder** from your repository.
2. Create a **feature branch** in the UI, edit, **commit** and **push**.
3. Open a **pull request** on GitHub or similar; review and merge.
4. A CI system runs tests and deploys.

Keep notebooks as **source files** (`.py`) where you can, so diffs and reviews are readable.

## 📦 Declarative Automation Bundles (formerly Databricks Asset Bundles)

A **bundle** is your jobs, pipelines, and settings written as **code** (YAML) in Git. You deploy the **same code** to dev, test, and prod with different settings. This is better than clicking in the UI because it is repeatable, reviewable, and promotable.

```yaml
# databricks.yml
bundle:
  name: shop_etl

variables:
  catalog:
    default: workspace

resources:
  jobs:
    shop_daily:
      name: shop-daily-${bundle.target}
      tasks:
        - task_key: build_silver
          notebook_task:
            notebook_path: ./src/build_silver.py
            base_parameters:
              catalog: ${var.catalog}
      schedule:
        quartz_cron_expression: "0 0 6 * * ?"
        timezone_id: Asia/Kolkata

targets:
  dev:
    mode: development          # prefixes names, pauses schedules, per-user copies
    default: true
    workspace:
      host: https://dbc-dev.cloud.databricks.com
  prod:
    mode: production
    variables:
      catalog: prod
    workspace:
      host: https://dbc-prod.cloud.databricks.com
    run_as:
      service_principal_name: shop-etl-sp     # run as a service principal, not a person
```

```bash
databricks bundle init              # create a project from a template
databricks bundle validate          # check the configuration
databricks bundle deploy -t dev     # create or update resources in the dev workspace
databricks bundle run shop_daily -t dev
databricks bundle deploy -t prod    # same code, prod settings
databricks bundle destroy -t dev    # remove what the bundle deployed
```

**Structure:** `databricks.yml` (bundle name, variables, targets) plus resource files (jobs, pipelines) and your source code. **Variables and target overrides** change catalog names, clusters, and schedules per environment.

### A CI/CD flow

```text
PR opened ──▶ CI: lint, pytest (Databricks Connect), bundle validate
merge to main ──▶ CD: bundle deploy -t test ──▶ integration tests ──▶ bundle deploy -t prod
```

```python
# tests/test_clean.py: unit test a transformation with Databricks Connect or local PySpark
from pyspark.sql import SparkSession
from src.transform import clean_orders

def test_clean_orders_drops_negative():
    spark = SparkSession.builder.getOrCreate()
    df = spark.createDataFrame([(1, 10.0), (2, -5.0)], ["order_id", "amount"])
    assert clean_orders(df).count() == 1
```

Put transformation logic in **functions** (not only notebook cells) so they can be tested.

## ❓ Quick check

**Q1. Task 3 of 6 fails because of a temporary network error. How do you finish without rerunning tasks 1–2?**
- A. Run the whole job again
- B. Use **Repair run** to rerun the failed task and its downstream tasks
- C. Delete the job
- D. Disable retries

<details><summary>Show answer</summary>

**B.** Completed tasks are not repeated.

</details>

**Q2. A job must start when a partner drops files at unpredictable times. What trigger?**
- A. Scheduled every minute
- B. File arrival trigger
- C. Continuous
- D. Manual

<details><summary>Show answer</summary>

**B.** It reacts to the data instead of polling by time.

</details>

**Q3. Why use bundles instead of clicking in each workspace?**
- A. It is the only way to run jobs
- B. The same version-controlled code is deployed to dev, test, and prod with per-environment overrides
- C. It makes Spark faster
- D. It removes Unity Catalog

<details><summary>Show answer</summary>

**B.** Repeatability and review.

</details>
