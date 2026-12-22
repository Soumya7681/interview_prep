# Chapter 204 — GenAI on Databricks: LLMs, Vector Search and Agents

> This area changes fastest. Product names, endpoint names, and SDK calls below were correct in the docs when this was written, but always check the current docs and your workspace's endpoint list.

## 🧠 Pieces of a GenAI system

| Need | Databricks feature |
|------|--------------------|
| Call an LLM | **Foundation Model APIs** (Databricks-hosted models, pay per token) and **external models** (via a governed gateway) |
| Use an LLM in SQL | **AI Functions** such as `ai_query`, `ai_summarize`, `ai_classify`, `ai_extract` |
| Find relevant documents | **Vector Search** (managed vector index; may appear as *AI Search* in some current docs) |
| Build an agent | **Mosaic AI Agent Framework** with tools, MLflow tracing, and Unity Catalog functions as tools |
| Serve it | **Model Serving** |
| Measure quality | **MLflow evaluation** and **Agent Evaluation** |
| Control and monitor | AI Gateway: rate limits, guardrails, logging, permissions |

## ⚡ AI Functions: LLMs inside a query

```python
spark.sql("""
SELECT review_id,
       ai_summarize(review_text)                                   AS summary,
       ai_classify(review_text, ARRAY('praise', 'complaint', 'question')) AS kind
FROM workspace.shop.reviews
""").show(truncate=False)

# Any model endpoint, with your own prompt
spark.sql("""
SELECT ai_query('<your-llm-endpoint-name>',
                CONCAT('Extract the product name as JSON: ', review_text)) AS result
FROM workspace.shop.reviews LIMIT 10
""")
```

Great for batch work over millions of rows (classify, extract, summarise). Test on a **sample** first, because each row is an LLM call that costs money.

## 💬 Call an LLM from Python

```python
from databricks.sdk import WorkspaceClient

w = WorkspaceClient()
client = w.serving_endpoints.get_open_ai_client()          # OpenAI-compatible client pointed at your workspace

resp = client.chat.completions.create(
    model="<your-llm-endpoint-name>",                      # list endpoints in the Serving page
    messages=[{"role": "system", "content": "Answer in one sentence."},
              {"role": "user",   "content": "What is a lakehouse?"}],
    max_tokens=100,
)
print(resp.choices[0].message.content)
```

## 🔎 RAG with Vector Search

RAG = **retrieve** relevant text, then give it to the LLM to **answer**.

```text
documents ─▶ clean + chunk ─▶ Delta table ─▶ Vector Search index (embeddings)
question  ─▶ search index ─▶ top chunks ─▶ prompt + chunks ─▶ LLM ─▶ answer with sources
```

```python
# 1. Chunk documents into a Delta table (Change Data Feed on, so the index can sync)
from pyspark.sql import functions as F

docs = spark.table("workspace.shop.help_articles")
chunks = (docs.withColumn("chunk", F.explode(F.expr("transform(sequence(0, int(length(body)/800)), i -> substring(body, i*800+1, 800))")))
              .withColumn("chunk_id", F.monotonically_increasing_id())
              .select("chunk_id", "title", "chunk"))
chunks.write.mode("overwrite").option("delta.enableChangeDataFeed", "true").saveAsTable("workspace.shop.help_chunks")

# 2. Create the index (names and endpoints are examples)
from databricks.vector_search.client import VectorSearchClient

vsc = VectorSearchClient()
vsc.create_delta_sync_index(
    endpoint_name="shop_vs_endpoint",
    index_name="workspace.shop.help_chunks_index",
    source_table_name="workspace.shop.help_chunks",
    pipeline_type="TRIGGERED",
    primary_key="chunk_id",
    embedding_source_column="chunk",
    embedding_model_endpoint_name="<your-embedding-endpoint-name>",
)

# 3. Retrieve and answer
index = vsc.get_index("shop_vs_endpoint", "workspace.shop.help_chunks_index")
hits = index.similarity_search(query_text="How do I return an item?", columns=["title", "chunk"], num_results=3)
context = "\n\n".join(row[1] for row in hits["result"]["data_array"])

answer = client.chat.completions.create(
    model="<your-llm-endpoint-name>",
    messages=[{"role": "system", "content": "Answer only from the context. If missing, say you do not know."},
              {"role": "user", "content": f"Context:\n{context}\n\nQuestion: How do I return an item?"}],
).choices[0].message.content
```

| Index type | Use |
|------------|-----|
| **Delta Sync** | Index follows a Delta table automatically (most common). Databricks can compute embeddings for you |
| **Direct Access** | You write vectors and metadata through the API yourself |

RAG quality tips: chunk by meaning (headings, 300–800 tokens), keep metadata for filters, retrieve then rerank, always cite sources, and **evaluate** with a test set of questions.

## 🤖 Agents

An **agent** is an LLM that can call tools: SQL queries, Unity Catalog functions, Vector Search, or APIs.

```python
import mlflow

mlflow.openai.autolog()                  # trace LLM calls (also for other libraries)

@mlflow.trace(span_type="TOOL")
def lookup_order(order_id: int) -> dict:
    row = spark.table("workspace.shop.silver_orders").filter(f"order_id = {int(order_id)}").first()
    return row.asDict() if row else {"error": "not found"}
```

- **Unity Catalog functions** can be tools, so permissions and lineage still apply.
- **MLflow Tracing** shows every prompt, tool call, and latency, which is the main way to debug an agent.
- Log the agent as an MLflow model, register it, deploy it to Model Serving, and collect feedback.
- Guard against **prompt injection**: treat retrieved text and tool results as data, limit tool permissions, and require approval for risky actions.

## ✅ Evaluate and govern

| Topic | Practice |
|-------|----------|
| Evaluation set | 50–200 real questions with expected answers or facts |
| Metrics | Correctness, groundedness (is it supported by the context?), relevance, safety, latency, cost |
| LLM-as-judge | Use a judge model; check it against human labels |
| Governance | AI Gateway for limits, logging, and guardrails; PII masking; Unity Catalog permissions |
| Cost | Cache common answers, use smaller models for easy steps, limit tokens |

## ❓ Quick check

**Q1. You must classify 5 million product reviews overnight. What is the simplest option on Databricks?**
- A. A loop calling a REST endpoint from the driver
- B. An AI Function such as `ai_classify` or `ai_query` in a scheduled SQL or notebook job
- C. Manual review
- D. Train a new LLM

<details><summary>Show answer</summary>

**B.** It runs distributed, in the lakehouse, next to the data. Try a sample first.

</details>

**Q2. A RAG bot invents policies. What is the most direct fix?**
- A. Increase `max_tokens`
- B. Prompt it to answer only from retrieved context and say "I don't know" otherwise, retrieve better chunks, and evaluate groundedness
- C. Remove Vector Search
- D. Use a bigger cluster

<details><summary>Show answer</summary>

**B.** Grounding, retrieval quality, and evaluation address hallucination.

</details>
