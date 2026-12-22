# Chapter 196 — Data Ingestion: Auto Loader, COPY INTO, Lakeflow Connect

## 🧭 Choose the method

| Method | Use when | Handles |
|--------|----------|---------|
| **Auto Loader** | New files keep arriving in cloud storage or a volume | Millions of files, schema inference and evolution, exactly-once |
| **`COPY INTO`** | Simple, incremental SQL load of files; thousands of files | Idempotent: skips files already loaded |
| **Lakeflow Connect managed connectors** | Data in SaaS apps and databases (fully managed, change-based) | Little or no code; governed by UC |
| **Lakeflow Connect standard connectors** | Streaming and file sources such as Kafka and cloud storage | Code in notebooks or pipelines |
| **JDBC / ODBC / REST** in a notebook | A custom or small source | Land to a volume or table, schedule with a job |
| **Partner tools** (Fivetran and others) | You already use them | |
| **Batch `spark.read`** | One-off or full reload | |

**Decision shortcut:** files arriving continuously → **Auto Loader**. SaaS or database with change tracking → **managed connector**. Quick SQL load → **COPY INTO**.

## 🚚 Auto Loader

Auto Loader is a Structured Streaming source named **`cloudFiles`**. It remembers which files it has seen (in the checkpoint), so each file loads once.

```python
raw_path    = "/Volumes/workspace/shop/raw/orders/"
schema_path = "/Volumes/workspace/shop/meta/orders_schema"
chk_path    = "/Volumes/workspace/shop/meta/orders_chk"

bronze = (spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")                      # json, csv, parquet, avro, orc, text, binaryFile, xml
    .option("cloudFiles.schemaLocation", schema_path)         # stores inferred schema and its changes
    .option("cloudFiles.inferColumnTypes", "true")
    .option("cloudFiles.schemaEvolutionMode", "addNewColumns")
    .load(raw_path))

(bronze.writeStream
    .option("checkpointLocation", chk_path)
    .option("mergeSchema", "true")
    .trigger(availableNow=True)                               # process everything new, then stop
    .toTable("workspace.shop.bronze_orders"))
```

| Option | Meaning |
|--------|---------|
| `cloudFiles.format` | File type of the source |
| `cloudFiles.schemaLocation` | Where the schema is stored; **required** for inference and evolution |
| `cloudFiles.schemaEvolutionMode` | `addNewColumns` (default when inferring: fails once, then adds the column), `rescue` (new data goes to `_rescued_data`), `failOnNewColumns`, `none` |
| `cloudFiles.schemaHints` | Force types for some columns, for example `"amount DOUBLE"` |
| `_rescued_data` | A column that keeps values that did not fit the schema |

**File discovery modes**

| Mode | How it finds new files | Pick when |
|------|-----------------------|-----------|
| **Directory listing** (default) | Lists the folder each run | Small to medium folders; easy setup |
| **File notification / file events** | Uses cloud events (queues) | Very large directories; Databricks recommends file events for most workloads |

**Triggers:** `availableNow=True` for scheduled batch-style runs (cheap), default (continuous) for low latency. In pipelines, Lakeflow handles checkpoints and schema locations for you.

## 📋 COPY INTO

```python
spark.sql("""
COPY INTO workspace.shop.bronze_customers
FROM '/Volumes/workspace/shop/raw/customers/'
FILEFORMAT = CSV
FORMAT_OPTIONS ('header' = 'true', 'inferSchema' = 'true')
COPY_OPTIONS ('mergeSchema' = 'true')
""")
```

Running it twice does not load the same files twice. For very large or fast-growing folders, move to Auto Loader.

## 🔌 Lakeflow Connect

- **Managed connectors:** you pick a source (for example a SaaS app or database), a destination schema, and a schedule. Databricks handles change tracking, retries, and schema changes, and writes **Unity Catalog** tables. Configure in the UI, as a pipeline, or with the API.
- **Standard connectors:** the Spark readers you already know (Auto Loader, Kafka, JDBC).

## 🔗 JDBC and REST

```python
# JDBC: read in parallel by giving a numeric range
df = (spark.read.format("jdbc")
      .option("url", "jdbc:postgresql://host:5432/shop")
      .option("dbtable", "public.customers")
      .option("user", dbutils.secrets.get("shop", "pg_user"))
      .option("password", dbutils.secrets.get("shop", "pg_pass"))
      .option("partitionColumn", "id").option("lowerBound", 1).option("upperBound", 1_000_000)
      .option("numPartitions", 8)
      .load())

# REST: call the API, land raw JSON in a volume, then ingest with Auto Loader
import requests, json
rows = requests.get("https://api.example.com/orders", timeout=30).json()
dbutils.fs.put("/Volumes/workspace/shop/raw/api/orders_2026-01-05.json",
               "\n".join(json.dumps(r) for r in rows), overwrite=True)
```

Always keep raw data (land first, then transform): you can rebuild later.

## 🌳 Semi-structured and unstructured data

```python
from pyspark.sql import functions as F

events = spark.read.json("/Volumes/workspace/shop/raw/events/")       # nested JSON
flat = (events
        .select("event_id", "user.id", "user.country", F.explode("items").alias("item"))
        .select("event_id", "id", "country", "item.sku", "item.qty"))

# Variant type: store JSON as-is and query paths later
spark.sql("SELECT parse_json(payload):user.id::int AS uid FROM workspace.shop.raw_events")

# Unstructured files (PDFs, images)
docs = spark.read.format("binaryFile").load("/Volumes/workspace/shop/raw/docs/")
```

## ❓ Quick check

**Q1. New CSV files land in a volume every few minutes. Columns are added from time to time. What do you use?**
- A. A manual `spark.read` each day
- B. Auto Loader with `cloudFiles.schemaLocation` and a schema evolution mode
- C. `INSERT INTO` by hand
- D. Delta Sharing

<details><summary>Show answer</summary>

**B.** It tracks files and manages schema changes.

</details>

**Q2. What does `cloudFiles.schemaEvolutionMode = rescue` do with new columns?**
- A. Fails the stream
- B. Adds the column to the schema
- C. Keeps the schema and puts unexpected data into `_rescued_data`
- D. Drops the rows

<details><summary>Show answer</summary>

**C.** Nothing is lost and the stream does not stop.

</details>

**Q3. You run `COPY INTO` twice on the same folder. What happens the second time?**
- A. Duplicate rows
- B. Already-loaded files are skipped
- C. Error
- D. The table is replaced

<details><summary>Show answer</summary>

**B.** `COPY INTO` is idempotent.

</details>
