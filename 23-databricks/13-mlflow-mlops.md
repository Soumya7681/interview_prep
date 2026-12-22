# Chapter 203 — MLflow, Model Registry and Model Serving

## 📖 The ML lifecycle on Databricks

```text
data (Delta) ─▶ features ─▶ train + track (MLflow) ─▶ register (Unity Catalog) ─▶ serve / batch score ─▶ monitor
```

**MLflow** is an open-source tool, managed inside Databricks. It tracks experiments, stores models, and records traces for GenAI apps.

| MLflow part | Purpose |
|-------------|---------|
| **Tracking** | Log parameters, metrics, artifacts, and code version for each run |
| **Models** | A standard package for a trained model (flavors: sklearn, pytorch, pyfunc, and more) |
| **Registry** (Models in Unity Catalog) | Versions, aliases, permissions, and lineage for models |
| **Evaluation** | Compare models and GenAI outputs |
| **Tracing** | See each step of an LLM or agent app |

## 🧪 Train and track

```python
import mlflow
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from mlflow.models import infer_signature

mlflow.set_registry_uri("databricks-uc")                       # register in Unity Catalog (default on new workspaces)

pdf = spark.table("workspace.shop.churn_features").toPandas()   # small data only
X, y = pdf.drop(columns=["churned"]), pdf["churned"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

with mlflow.start_run(run_name="rf_baseline") as run:
    model = RandomForestClassifier(n_estimators=200, max_depth=8).fit(X_tr, y_tr)
    acc = accuracy_score(y_te, model.predict(X_te))

    mlflow.log_params({"n_estimators": 200, "max_depth": 8})
    mlflow.log_metric("accuracy", acc)
    mlflow.sklearn.log_model(
        model,
        name="model",
        signature=infer_signature(X_tr, model.predict(X_tr)),   # input/output schema
        input_example=X_tr.head(3),
    )
    print(run.info.run_id, acc)
```

Shortcut: `mlflow.autolog()` (or `mlflow.sklearn.autolog()`) logs parameters, metrics, and the model for you.

> MLflow's API evolves (`artifact_path` became `name` in newer versions). Check your runtime's version of MLflow if a call fails.

## 🗂️ Register and promote with aliases

Models in Unity Catalog have a three-level name: `catalog.schema.model`. Use **aliases** (not the old *stages*) to point to versions.

```python
from mlflow import MlflowClient

model_uri = f"runs:/{run.info.run_id}/model"
mv = mlflow.register_model(model_uri, "workspace.shop.churn_model")        # creates a new version

client = MlflowClient()
client.set_registered_model_alias("workspace.shop.churn_model", "Champion", mv.version)

champion = mlflow.pyfunc.load_model("models:/workspace.shop.churn_model@Champion")
print(champion.predict(X_te.head(5)))
```

Grant access like any other UC object (`GRANT EXECUTE ON MODEL ...`). Code refers to `@Champion`, so promoting a new version means moving the alias, with no code change.

## 📦 Batch scoring (most common in production)

```python
predict = mlflow.pyfunc.spark_udf(spark, "models:/workspace.shop.churn_model@Champion", result_type="double")

scored = (spark.table("workspace.shop.churn_features_new")
          .withColumn("churn_score", predict(*[F.col(c) for c in feature_columns])))
scored.write.mode("overwrite").saveAsTable("workspace.shop.churn_scores")
```

Run it as a scheduled job. Batch is cheaper and simpler than real time.

## 🌐 Real-time: Model Serving

**Model Serving** hosts a registered model as a **REST endpoint** on serverless CPU or GPU, with autoscaling, including scale to zero.

```python
from databricks.sdk import WorkspaceClient

w = WorkspaceClient()
resp = w.serving_endpoints.query(
    name="churn-endpoint",
    dataframe_records=[{"tenure": 12, "monthly_charges": 70.5, "support_calls": 3}],
)
print(resp.predictions)
```

Create the endpoint in the Serving UI or with the SDK/API. Endpoints also serve **LLMs** (see the next chapter).

## 🧰 MLOps practices

| Practice | Tool |
|----------|------|
| Reproducibility | Log code version, data version (Delta `versionAsOf`), parameters |
| Same code dev → prod | Bundles and Git |
| Promote safely | Aliases (`Challenger`, `Champion`) and tests before moving the alias |
| Feature reuse | **Feature Engineering in Unity Catalog** (feature tables, point-in-time lookups) |
| Monitor | Log inputs and predictions, compare to training data (drift), track accuracy when labels arrive |
| Governance | Model permissions and lineage in Unity Catalog |

**Hyperparameter tuning at scale:** Optuna or Hyperopt with Spark, logging each trial to MLflow.

## ❓ Quick check

**Q1. How do you refer to the current production model so code never changes when you promote a new version?**
- A. By version number in every notebook
- B. By alias: `models:/catalog.schema.model@Champion`
- C. By run ID
- D. By file path

<details><summary>Show answer</summary>

**B.** Move the alias to promote or roll back.

</details>

**Q2. A nightly job scores 20 million rows. Which approach?**
- A. Call a serving endpoint 20 million times
- B. `mlflow.pyfunc.spark_udf` in a scheduled job
- C. `toPandas()` and loop
- D. Manual notebook

<details><summary>Show answer</summary>

**B.** Distributed batch scoring is cheaper and faster for large volumes.

</details>
