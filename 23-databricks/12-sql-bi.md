# Chapter 202 — Databricks SQL, Dashboards and Genie

## 📖 What is Databricks SQL?

The part of Databricks built for **analysts**: write SQL, build dashboards, connect BI tools. It runs on **SQL warehouses** (compute that scales for many concurrent queries).

| Warehouse type | Notes |
|----------------|-------|
| **Serverless** | Starts in seconds, scales fast, managed by Databricks. Best default |
| **Pro** and **Classic** (older types) | Run in your cloud account; check the current docs for which are offered |

Size is a T-shirt size (2X-Small to 4X-Large). Bigger runs **one query faster**; **more clusters** (scaling) handle **more users** at once.

## 🧪 Query from Python

```python
# pip install databricks-sql-connector
import os
from databricks import sql

with sql.connect(server_hostname=os.environ["DBX_HOST"],
                 http_path=os.environ["DBX_HTTP_PATH"],
                 access_token=os.environ["DBX_TOKEN"]) as conn:        # prefer OAuth for production
    with conn.cursor() as cur:
        cur.execute("SELECT order_date, SUM(amount) AS revenue "
                    "FROM workspace.shop.silver_orders GROUP BY order_date ORDER BY 1")
        for row in cur.fetchall():
            print(row.order_date, row.revenue)
```

## 🧰 Useful SQL features

```python
spark.sql("""
SELECT customer,
       SUM(amount) AS total,
       RANK() OVER (ORDER BY SUM(amount) DESC) AS rnk,
       try_divide(SUM(amount), COUNT(*))        AS avg_amount
FROM workspace.shop.silver_orders
GROUP BY customer
QUALIFY rnk <= 3                      -- filter on window results (Databricks SQL)
""").show()
```

| Feature | Use |
|---------|-----|
| `QUALIFY` | Filter window function results without a subquery |
| `try_*` functions | Return `NULL` instead of failing (`try_divide`, `try_cast`) |
| **Query parameters** | `:name` markers for reusable queries and dashboard filters |
| **Query history** | Find slow queries |
| **Alerts** | Notify when a query result crosses a threshold |
| **Materialized views / streaming tables** | Created from the SQL editor for BI |

## 📊 AI/BI: dashboards and Genie

- **AI/BI dashboards:** build charts from datasets (SQL queries), add filters, schedule refresh, share with permissions.
- **Genie:** ask questions in plain English about a set of tables. Quality depends on your **table and column descriptions**, sample questions, and trusted example SQL. Add comments in Unity Catalog:

```python
spark.sql("COMMENT ON TABLE workspace.shop.gold_daily_revenue IS 'Paid revenue per day, in INR'")
spark.sql("ALTER TABLE workspace.shop.gold_daily_revenue ALTER COLUMN revenue COMMENT 'Sum of paid order amounts'")
```

- **BI tools:** Power BI, Tableau, and others connect with JDBC/ODBC to a SQL warehouse.

## ❓ Quick check

**Q1. Fifty analysts run dashboards together and queries queue up. What helps?**
- A. A larger warehouse size only
- B. A warehouse that scales out (more clusters), preferably serverless
- C. A bigger driver
- D. Fewer comments on tables

<details><summary>Show answer</summary>

**B.** Scaling out serves concurrency; size mainly speeds a single query.

</details>

**Q2. How do you improve Genie's answers?**
- A. Rename the workspace
- B. Add clear table and column descriptions and example queries
- C. Use more clusters
- D. Delete the gold layer

<details><summary>Show answer</summary>

**B.** Genie relies on metadata to understand your data.

</details>
