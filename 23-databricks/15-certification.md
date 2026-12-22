# Chapter 205 — Databricks Certification: Data Engineer Associate

## 🎯 About the exam

The **Databricks Certified Data Engineer Associate** exam tests whether you can do introductory data engineering work on the Databricks Data Intelligence Platform. The facts below come from Databricks' official exam guide for the version live **from 4 May 2026**.

| Item | Detail |
|------|--------|
| Questions | 45 scored multiple choice (some unscored items may also appear and are not identified) |
| Time | 90 minutes |
| Fee | US$200 plus local taxes |
| Delivery | Online or test centre; no study aids |
| Prerequisites | None. Course and about 6 months of hands-on work are recommended |
| Valid for | **2 years**; recertify by taking the current exam |
| Languages in code | PySpark and SQL |

> Databricks also publishes other exams (for example data analyst, machine learning, generative AI, and professional-level data engineer exams). I did not read their official guides, so check the [Databricks certification page](https://www.databricks.com/learn/certification) for current formats. The exam guide can change; read the latest one before booking.

**Recommended official training:** Data Engineering with Databricks (instructor-led), and Databricks Academy self-paced courses: *Data Ingestion with Lakeflow Connect*, *Deploy Workloads with Lakeflow Jobs*, *Build Data Pipelines with Lakeflow Spark Declarative Pipelines*, *Data Management and Governance with Unity Catalog*, *DevOps Essentials for Data Engineering*, *Data Interoperability with Unity Catalog*.

## 🧩 Blueprint (new version) and where to study

The guide lists these sections. Weights are not printed in the guide I read; third-party sites quote percentages, which I have not verified, so use the section list as your checklist.

| Section | Main skills | Study |
|---------|-------------|-------|
| **Databricks Intelligence Platform** | Architecture, Delta Lake, Unity Catalog; choose compute by characteristics, limits, and cost | [1](01-lakehouse-platform.md), [2](02-compute-notebooks.md) |
| **Data Ingestion and Loading** | Batch, streaming, incremental; `COPY INTO`; Auto Loader with schema enforcement and evolution; Lakeflow Connect standard and managed connectors; JDBC/ODBC/REST; choose between methods; semi-structured data | [6](06-ingestion.md) |
| **Data Transformation and Modeling** | Bronze to silver cleaning; joins (inner, left, broadcast, multi-key, cross, union); columns, rows, explode; dedup and aggregation (count, approx distinct, mean, summary); tuning parameters; gold objects (materialized views, views, streaming tables, tables); data quality checks | [3](03-pyspark-dataframes.md), [7](07-medallion-modeling.md), [8](08-lakeflow-pipelines.md) |
| **Working with Lakeflow Jobs** | Retries, branching, looping; task types and dependencies; triggers (scheduled, file arrival, table update); time-based vs data-driven | [10](10-jobs-cicd.md) |
| **Implementing CI/CD** | Git folders workflow; bundle variables and target overrides; deploy bundles; Databricks CLI (validate, deploy) | [10](10-jobs-cicd.md) |
| **Troubleshooting, Monitoring, and Optimization** | Run history trends; task graphs and statuses; Spark UI (skew, shuffle, spill); liquid clustering and predictive optimization; cluster start failures, library conflicts, out-of-memory | [11](11-performance-cost.md), [4](04-delta-lake.md) |
| **Governance and Security** | Managed vs external tables (create, modify, delete, convert); GRANT, REVOKE, DENY on users, groups, service principals; column masks and row filters; ABAC policies | [5](05-unity-catalog-security.md) |

The previous version (live until 3 May 2026) also tested Databricks Connect, notebook features, Delta Sharing, Lakehouse Federation, lineage, and audit logs. Those are in the platform and governance chapters, and they remain useful.

## 🗓️ 3-week plan

| Week | Do |
|------|----|
| 1 | Chapters 1–4. Build the sample tables on Free Edition. Write every code example yourself |
| 2 | Chapters 5–8. Build a bronze → silver → gold pipeline with Auto Loader and a Lakeflow pipeline |
| 3 | Chapters 9–11, then the practice questions below and the [interview Q&A](17-interview-questions.md). Fix weak areas |

## ✍️ Practice questions (original)

These imitate the exam style. They are not from the real exam.

**Q1. A bronze table has duplicate `order_id` values and negative amounts. Which code writes a clean silver table?**
- A. `bronze.write.saveAsTable("silver")`
- B. `bronze.filter("amount >= 0").dropDuplicates(["order_id"]).write.mode("overwrite").saveAsTable("silver")`
- C. `bronze.groupBy("order_id").count().write.saveAsTable("silver")`
- D. `bronze.distinct().limit(10).write.saveAsTable("silver")`

<details><summary>Show answer</summary>

**B.** Filter bad values, de-duplicate by key, write the result. A copies everything, C loses columns, D is arbitrary.

</details>

**Q2. Files arrive in a volume at random times and the schema grows occasionally. Which ingestion method is best?**
- A. `COPY INTO` by hand every hour
- B. Auto Loader with a schema location and evolution mode
- C. A JDBC read
- D. `spark.read.csv` in a loop

<details><summary>Show answer</summary>

**B.** Auto Loader tracks files and handles schema changes.

</details>

**Q3. You need data from a SaaS application with low engineering effort and Unity Catalog governance. What do you choose?**
- A. A custom REST script
- B. A Lakeflow Connect managed connector
- C. Delta Sharing
- D. Deep clone

<details><summary>Show answer</summary>

**B.** Managed connectors handle extraction and change tracking.

</details>

**Q4. Which join sends a copy of a small table to every worker to avoid shuffling the big table?**
- A. Cross join
- B. Broadcast join
- C. Left anti join
- D. Union

<details><summary>Show answer</summary>

**B.**

</details>

**Q5. A job's task 4 fails after 1–3 succeeded. After fixing the cause, what is the best action?**
- A. Delete and recreate the job
- B. Repair run
- C. Run the whole job from the start every time
- D. Clone the job

<details><summary>Show answer</summary>

**B.** It reruns the failed task and its dependents only.

</details>

**Q6. A pipeline must start when a source table is updated. Which trigger?**
- A. Scheduled
- B. Table update trigger
- C. Continuous
- D. Manual

<details><summary>Show answer</summary>

**B.** Data-driven triggers: file arrival and table update.

</details>

**Q7. What is the advantage of bundles for CI/CD?**
- A. They make queries faster
- B. They package jobs and pipelines as code and promote the same code across dev, test, and prod using variables and target overrides
- C. They replace Git
- D. They remove the need for CLI

<details><summary>Show answer</summary>

**B.**

</details>

**Q8. In the Spark UI, shuffle spill to disk is large. What does it suggest?**
- A. Tasks do not have enough memory for their data
- B. The table is external
- C. The cluster is too fast
- D. Auto Loader is misconfigured

<details><summary>Show answer</summary>

**A.** Tune partitioning or skew, or increase memory.

</details>

**Q9. Which statement about liquid clustering is correct?**
- A. It must be combined with `ZORDER`
- B. It replaces partitioning and `ZORDER`, and you can change the clustering keys later
- C. It works only on external tables
- D. It requires a new table for every change

<details><summary>Show answer</summary>

**B.**

</details>

**Q10. You drop a managed table and an external table. Which data files remain?**
- A. Both
- B. Neither
- C. Only the external table's files
- D. Only the managed table's files

<details><summary>Show answer</summary>

**C.** Unity Catalog manages the managed table's files, but not the external table's files.

</details>

**Q11. Which privilege lets a group read all tables in a schema, assuming `USE CATALOG` and `USE SCHEMA` already exist?**
- A. `MODIFY`
- B. `SELECT` on the schema
- C. `CREATE TABLE`
- D. `EXECUTE`

<details><summary>Show answer</summary>

**B.**

</details>

**Q12. You want different groups to see masked or unmasked email values from the same table. What do you use?**
- A. Separate copies of the table
- B. A column mask function (or an ABAC policy)
- C. A larger warehouse
- D. Time travel

<details><summary>Show answer</summary>

**B.**

</details>

**Q13. A materialized view differs from a view because it…**
- A. Never stores data
- B. Stores results and refreshes them (incrementally when possible)
- C. Is only for streaming
- D. Cannot be queried by BI tools

<details><summary>Show answer</summary>

**B.**

</details>

**Q14. A dataframe `a.union(b)` returns unexpected values when the columns are in different order. What should you use?**
- A. `unionByName`
- B. `crossJoin`
- C. `intersect`
- D. `repartition`

<details><summary>Show answer</summary>

**A.** `union` matches by position.

</details>

**Q15. Which is the most cost-effective way to run a nightly production workload with no tuning effort?**
- A. A permanent large all-purpose cluster
- B. Serverless jobs compute
- C. A personal laptop
- D. A SQL warehouse of the largest size

<details><summary>Show answer</summary>

**B.**

</details>

## 🔗 Official resources

- [Databricks Data Engineer Associate exam guide (May 2026)](https://www.databricks.com/sites/default/files/2026-03/databricks-certified-data-engineer-associate-exam-guide-may-4-2026.pdf)
- [Databricks documentation](https://docs.databricks.com/)
- Databricks Academy courses (free self-paced content is available; check the site for what is current)
