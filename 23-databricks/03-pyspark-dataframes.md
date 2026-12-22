# Chapter 193 — PySpark DataFrames for Data Engineers

## 📖 How Spark thinks

A **DataFrame** is a table spread over many machines. Two kinds of operations:

| Kind | Examples | When it runs |
|------|----------|--------------|
| **Transformation** (lazy) | `select`, `filter`, `join`, `groupBy` | Only builds a plan |
| **Action** | `show`, `count`, `collect`, `write` | Runs the plan |

Spark optimises the whole plan before it runs (**lazy evaluation**). A **shuffle** is when data moves between machines (joins, `groupBy`); it is the most expensive step.

## 📥 Read and write

```python
from pyspark.sql import functions as F

orders = spark.table("workspace.shop.orders")                       # a table
raw    = spark.read.format("json").load("/Volumes/workspace/shop/raw/orders/")   # files
csv    = (spark.read.option("header", True).option("inferSchema", True)
          .csv("/Volumes/workspace/shop/raw/customers.csv"))

orders.write.mode("overwrite").saveAsTable("workspace.shop.orders_copy")
# modes: append, overwrite, ignore, errorifexists
```

Define a schema yourself for files in production; inferring is slow and can guess wrong.

```python
from pyspark.sql.types import StructType, StructField, LongType, StringType, DoubleType, DateType

schema = StructType([
    StructField("order_id",   LongType(),   False),
    StructField("customer",   StringType(), True),
    StructField("amount",     DoubleType(), True),
    StructField("order_date", DateType(),   True),
])
```

## ✂️ Columns, rows, and structure

```python
df = (orders
      .select("order_id", "customer", "amount", "order_date", "status")
      .filter((F.col("amount") > 0) & (F.col("status") == "paid"))
      .withColumn("amount_with_tax", F.round(F.col("amount") * 1.18, 2))
      .withColumnRenamed("customer", "customer_name")
      .drop("status"))

# split a column
people = spark.createDataFrame([("Asha Rao",)], ["full_name"])
people = (people
          .withColumn("first", F.split("full_name", " ").getItem(0))
          .withColumn("last",  F.split("full_name", " ").getItem(1)))

# explode an array into rows
carts = spark.createDataFrame([(1, ["pen", "book"])], ["cart_id", "items"])
carts.select("cart_id", F.explode("items").alias("item")).show()

# conditions
df = df.withColumn("size", F.when(F.col("amount") >= 200, "large")
                            .when(F.col("amount") >= 50, "medium")
                            .otherwise("small"))
```

## 🧹 Nulls, types, and duplicates

```python
clean = (orders
    .dropna(subset=["order_id"])                       # drop rows with no key
    .fillna({"customer": "unknown"})                   # default values
    .withColumn("amount", F.col("amount").cast("decimal(12,2)"))
    .withColumn("order_date", F.to_date("order_date")))

# exact duplicates
clean.dropDuplicates()
# duplicates by key (keeps an arbitrary row per key)
clean.dropDuplicates(["order_id"])
```

To keep the **latest** row per key, use a window:

```python
from pyspark.sql.window import Window

w = Window.partitionBy("order_id").orderBy(F.col("order_date").desc())
latest = (clean.withColumn("rn", F.row_number().over(w))
               .filter("rn = 1").drop("rn"))
```

## 🔗 Joins

```python
customers = spark.createDataFrame(
    [("Asha", "Pune"), ("Ravi", "Delhi")], ["customer", "city"])

orders.join(customers, "customer", "inner")                       # same column name
orders.join(customers, orders.customer == customers.customer, "left")
orders.join(customers, ["customer"], "left_anti")                 # orders with no customer
orders.crossJoin(customers)                                       # every pair: careful!
orders.join(customers, ["customer", "city"], "inner")             # multiple keys
```

| Join | Returns |
|------|---------|
| `inner` | Matches only |
| `left` / `right` / `full` | All rows from one or both sides, nulls where no match |
| `left_semi` | Left rows that have a match (no right columns) |
| `left_anti` | Left rows that have **no** match |
| `cross` | Every combination |

**Broadcast join:** when one side is small, send a copy to every worker. This avoids a shuffle of the big table.

```python
orders.join(F.broadcast(customers), "customer")
```

Spark also does this automatically below `spark.sql.autoBroadcastJoinThreshold` (default 10 MB).

**Union:**

```python
a.union(b)                          # by position, keeps duplicates (like UNION ALL)
a.unionByName(b, allowMissingColumns=True)   # by column name
a.union(b).distinct()               # like SQL UNION
```

## 📊 Aggregations

```python
daily = (orders.groupBy("order_date")
    .agg(F.sum("amount").alias("revenue"),
         F.countDistinct("order_id").alias("orders"),
         F.avg("amount").alias("avg_order"),
         F.approx_count_distinct("customer").alias("customers_approx")))

orders.describe("amount").show()      # count, mean, stddev, min, max
orders.summary().show()               # adds quartiles
```

`approx_count_distinct` is much cheaper than `countDistinct` on huge data and is usually close enough.

### Window functions

```python
w = Window.partitionBy("customer").orderBy("order_date")
orders = (orders
    .withColumn("order_no",     F.row_number().over(w))
    .withColumn("prev_amount",  F.lag("amount").over(w))
    .withColumn("running_total", F.sum("amount").over(w.rowsBetween(Window.unboundedPreceding, 0))))
```

## 🧮 User-defined functions (UDFs)

| Type | Speed | Use |
|------|-------|-----|
| Built-in `F.*` functions | **Fastest** | Always try first |
| **pandas UDF** (vectorised) | Good | Logic that needs pandas or numpy |
| Plain Python UDF | Slow (row by row) | Last resort |

```python
from pyspark.sql.functions import udf, pandas_udf
import pandas as pd

@udf("string")
def mask_email(e):                       # slow, per row
    return None if e is None else e.split("@")[0][:2] + "***@" + e.split("@")[1]

@pandas_udf("double")
def with_gst(s: pd.Series) -> pd.Series: # fast, per batch
    return s * 1.18
```

## ❓ Quick check

**Q1. You need unique invoices per day with the total amount. Which aggregation?**
- A. `agg(F.sum("amount"), F.sum("order_id"))`
- B. `agg(F.sum("amount"), F.countDistinct("order_id"))`
- C. `agg(F.col("amount"), F.count("order_id"))`
- D. `agg(F.sum("amount"), F.countDistinct("customer"))`

<details><summary>Show answer</summary>

**B.** Sum the amounts, count distinct invoice IDs. A sums the IDs, C is not an aggregate, D counts customers.

</details>

**Q2. A 50 GB table joins a 2 MB lookup table and the join is slow. What helps most?**
- A. `F.broadcast()` on the small table
- B. `repartition(1)`
- C. `collect()` the big table
- D. A cross join

<details><summary>Show answer</summary>

**A.** The small table is copied to each worker, so the big table is not shuffled.

</details>

**Q3. What is the difference between `union` and SQL `UNION`?**
- A. None
- B. `union` keeps duplicates (like `UNION ALL`); add `.distinct()` for `UNION`
- C. `union` removes duplicates
- D. `union` joins by name

<details><summary>Show answer</summary>

**B.** Also remember `union` matches columns **by position**; use `unionByName` for names.

</details>
