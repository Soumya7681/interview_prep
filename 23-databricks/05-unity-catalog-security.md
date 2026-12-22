# Chapter 195 — Unity Catalog, Governance and Security

## 📖 What is Unity Catalog?

**Unity Catalog (UC)** is the single place that controls **who can access which data and AI assets**, across all workspaces in an account. It also records **lineage** (where data came from and goes) and **audit logs**.

### The three-level name

```text
metastore
 └── catalog           e.g. workspace, prod, dev
      └── schema       e.g. shop
           ├── tables, views, materialized views
           ├── volumes     (files)
           ├── functions
           └── models      (ML models)
```

```python
spark.sql("USE CATALOG workspace")
spark.sql("USE SCHEMA shop")
spark.table("workspace.shop.orders")         # catalog.schema.table
```

Outside the catalogs, the metastore also holds **storage credentials**, **external locations**, **connections**, and **shares**.

## 🗄️ Managed vs external tables

| | **Managed** | **External** |
|---|-------------|--------------|
| Who manages files | Unity Catalog | You (a path you choose) |
| `DROP TABLE` | Deletes metadata **and** data (kept for a recovery period) | Deletes metadata only; files stay |
| Best for | Most tables; supports predictive optimization | Data shared with other tools, or files that must stay in place |
| Create | `CREATE TABLE t (...)` | `CREATE TABLE t (...) LOCATION 's3://bucket/path'` |

```python
spark.sql("""
CREATE TABLE workspace.shop.ext_orders
LOCATION 's3://my-bucket/shop/orders'
AS SELECT * FROM workspace.shop.orders
""")      # needs an external location + permission on it
```

Volumes do the same for **files**:

```python
spark.sql("CREATE VOLUME IF NOT EXISTS workspace.shop.raw")      # managed volume
dbutils.fs.ls("/Volumes/workspace/shop/raw")
df = spark.read.json("/Volumes/workspace/shop/raw/orders/")
```

## 🔑 Permissions

Permissions are granted on an object and **inherited downward**. A user needs `USE CATALOG` and `USE SCHEMA` before any table privilege matters.

| Privilege | Allows |
|-----------|--------|
| `USE CATALOG`, `USE SCHEMA` | See and enter the container |
| `SELECT` | Read |
| `MODIFY` | Insert, update, delete |
| `CREATE TABLE`, `CREATE SCHEMA` | Create objects |
| `READ VOLUME`, `WRITE VOLUME` | Files in a volume |
| `EXECUTE` | Use a function or model |
| `ALL PRIVILEGES` | Everything (use rarely) |

```python
spark.sql("GRANT USE CATALOG ON CATALOG workspace TO `analysts`")
spark.sql("GRANT USE SCHEMA  ON SCHEMA workspace.shop TO `analysts`")
spark.sql("GRANT SELECT ON SCHEMA workspace.shop TO `analysts`")   # read all current and future tables
spark.sql("REVOKE SELECT ON SCHEMA workspace.shop FROM `analysts`")
spark.sql("SHOW GRANTS ON SCHEMA workspace.shop").show(truncate=False)
```

Principals are **users**, **groups**, and **service principals** (identities for automation; use them for jobs, not personal accounts). Give access to **groups**, not individuals.

| Role | What it is |
|------|------------|
| Account admin | Manages the account, workspaces, users |
| Metastore admin | Manages the metastore and top-level grants |
| **Owner** of an object | Full control of that object; can grant on it |
| Workspace admin | Manages one workspace |

## 🎭 Row filters, column masks, and ABAC

Hide data per user without copying it.

```python
spark.sql("""
CREATE OR REPLACE FUNCTION workspace.shop.mask_email(email STRING)
RETURNS STRING
RETURN CASE WHEN is_account_group_member('pii_readers') THEN email ELSE '***' END
""")
spark.sql("ALTER TABLE workspace.shop.customers ALTER COLUMN email SET MASK workspace.shop.mask_email")

spark.sql("""
CREATE OR REPLACE FUNCTION workspace.shop.region_filter(region STRING)
RETURN is_account_group_member('admins') OR region = 'IN'
""")
spark.sql("ALTER TABLE workspace.shop.sales SET ROW FILTER workspace.shop.region_filter ON (region)")
```

**ABAC (attribute-based access control)** lets you tag data (for example `pii = true`) and write **one policy** that applies the mask or filter to every matching column. Databricks recommends it over table-by-table filters for new work.

**Dynamic views** are the older way: a view that uses `is_account_group_member()` in a `CASE`.

## 🔭 Lineage, audit, and system tables

- **Lineage:** Catalog Explorer shows table and column lineage, captured automatically from notebooks, jobs, and pipelines.
- **Audit logs:** every access and change is recorded and available in the **`system.access.audit`** system table.
- **System tables** (`system.billing.usage`, `system.compute.clusters`, `system.query.history`, and so on) are read-only tables owned by Databricks.

```python
(spark.table("system.access.audit")
    .filter("event_date >= current_date() - 7")
    .groupBy("action_name").count().orderBy("count", ascending=False).show())
```

(Availability depends on your account; system schemas must be enabled.)

## 🤝 Sharing and federation

| Feature | Purpose |
|---------|---------|
| **Delta Sharing** | Share live data with other Databricks accounts or with non-Databricks tools without copying. Create a share, add tables, create a **recipient**, grant access. Databricks-to-Databricks sharing is the easiest. Cross-cloud sharing can cost data egress fees |
| **Lakehouse Federation** | Query external databases (for example PostgreSQL, SQL Server, Snowflake) through Unity Catalog **without moving** data. Good for exploring or small lookups; not for heavy joins |
| **Clean rooms** | Joint analysis without exposing raw data |

```python
spark.sql("CREATE SHARE IF NOT EXISTS shop_share")
spark.sql("ALTER SHARE shop_share ADD TABLE workspace.shop.orders")
spark.sql("CREATE RECIPIENT IF NOT EXISTS partner_x")
spark.sql("GRANT SELECT ON SHARE shop_share TO RECIPIENT partner_x")
```

> Databricks has been renaming the sharing protocol in some docs. The exam guide still says Delta Sharing.

## 🔐 Other security basics

| Topic | Do this |
|-------|---------|
| Passwords and keys | Secret scopes: `dbutils.secrets.get`. Never put them in code |
| Automation identity | **Service principal** with OAuth, not a personal token |
| Network | Private connectivity (PrivateLink or Private Link), IP access lists |
| Encryption | Data encrypted at rest and in transit; customer-managed keys are optional |
| Least privilege | Grant to groups, at the lowest level that works |

## ❓ Quick check

**Q1. Analysts already have `USE CATALOG` and `USE SCHEMA`. How do you give them read-only access to every table in the `sales_data` schema?**
- A. `GRANT ALL PRIVILEGES ON SCHEMA sales_data TO analysts`
- B. `GRANT SELECT ON SCHEMA sales_data TO analysts`
- C. `GRANT INSERT ON SCHEMA sales_data TO analysts`
- D. `GRANT USE SCHEMA ON TABLE ...`

<details><summary>Show answer</summary>

**B.** `SELECT` is read only and is inherited by the tables in the schema.

</details>

**Q2. You drop an external table. What happens to the files?**
- A. Deleted
- B. They stay in storage; only the metadata is removed
- C. Moved to trash for 7 days
- D. Converted to managed

<details><summary>Show answer</summary>

**B.** UC does not own external files.

</details>

**Q3. Different groups must see different versions of one column, on hundreds of tables, with minimal upkeep. What is best?**
- A. Dynamic views on each table
- B. Copy each table per group
- C. ABAC policy on tagged columns
- D. Give everyone `ALL PRIVILEGES`

<details><summary>Show answer</summary>

**C.** One policy applies everywhere the tag appears.

</details>
