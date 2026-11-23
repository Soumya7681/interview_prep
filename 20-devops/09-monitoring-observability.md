# Chapter 157 — Monitoring & Observability

## 📖 Definition

- **Monitoring** = watching known signals and alerting when they go wrong ("CPU above 90%").
- **Observability** = being able to ask *new* questions about a running system from the data it emits, so you can find out **why** something broke, even a failure you never predicted.

Simple way: monitoring tells you **that** something is wrong. Observability helps you find out **why**.

## 🧠 Explanation

### The three pillars

| Pillar | What it is | Answers | Tools |
|---|---|---|---|
| **Metrics** | Numbers over time | "How bad? Is it trending?" | Prometheus, CloudWatch, Datadog |
| **Logs** | Event records | "What exactly happened?" | ELK/EFK, Loki, CloudWatch Logs, Splunk |
| **Traces** | One request's journey across services | "Where was the time spent?" | Jaeger, Tempo, OpenTelemetry, X-Ray |

**OpenTelemetry (OTel)** is the vendor-neutral standard for generating all three. Instrument once, send to any backend.

### What to measure

**Four Golden Signals (Google SRE):**
1. **Latency** — how long requests take (look at p95/p99, not the average).
2. **Traffic** — how many requests.
3. **Errors** — how many fail.
4. **Saturation** — how full the system is (CPU, memory, queue length, disk).

**RED method** (for services): **R**ate, **E**rrors, **D**uration.
**USE method** (for resources): **U**tilisation, **S**aturation, **E**rrors.

Why percentiles? If 99 requests take 1 s and 1 takes 60 s, the average looks fine (1.6 s) but one in a hundred users is suffering. p99 shows it.

### Prometheus + Grafana

- **Prometheus** *pulls* (scrapes) metrics from `/metrics` endpoints every few seconds and stores them as time series.
- **PromQL** is its query language.
- **Alertmanager** groups, silences and routes alerts (Slack, PagerDuty, email).
- **Grafana** draws dashboards.
- Metric types: **Counter** (only goes up, e.g. requests_total), **Gauge** (up and down, e.g. memory), **Histogram** (distribution, e.g. latency buckets).
- Short-lived jobs cannot be scraped, so they push to a **Pushgateway**.
- **Cardinality:** each unique label combination is a new series. Labels such as `user_id` explode memory and cost. Keep labels low-cardinality.

### Useful PromQL

```promql
# Requests per second, per route (rate over 5 minutes)
sum by (route) (rate(http_requests_total[5m]))

# Error percentage
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m])) * 100

# p95 latency from a histogram
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))

# Memory used per pod
sum by (pod) (container_memory_working_set_bytes{namespace="prod"})
```

### Good alerting

- **Alert on symptoms users feel** (error rate, latency), not on every cause (CPU 80%).
- Every alert must be **actionable**. If nobody needs to do anything, it is noise.
- Include a **runbook link** in the alert.
- Use a **`for:` duration** to avoid flapping.
- **Alert fatigue** kills on-call: too many alerts → people ignore real ones.
- Page a human only for urgent problems. Others go to a ticket or a chat channel.

### Logging best practices

- Use **structured logs** (JSON) with fields: timestamp, level, service, request ID, user ID (careful with PII).
- Pass a **correlation / trace ID** through every service so you can follow one request.
- Never log passwords, tokens or card numbers.
- Centralise logs, set retention, and control cost (do not keep debug logs forever).

### SLI, SLO, SLA

| Term | Meaning | Example |
|---|---|---|
| **SLI** | A measurement | % of requests that succeed |
| **SLO** | Target for the SLI | 99.9% succeed over 30 days |
| **SLA** | Contract with penalties | Refund if below 99.5% |
| **Error budget** | Allowed failure = 100% − SLO | 0.1% ≈ 43 minutes per 30 days |

If you have budget left, ship faster. If you have burned it, slow down and fix reliability.

### Health checks and uptime

- **Synthetic monitoring:** a robot hits your site every minute from outside (Pingdom, CloudWatch Synthetics).
- Expose `/health` (is the process alive) and `/ready` (are dependencies reachable).

## 💻 Code Example — Metrics From a Node App

```js
// metrics.js — prom-client exposes /metrics for Prometheus
const express = require("express");
const client = require("prom-client");

const app = express();
client.collectDefaultMetrics();                       // CPU, memory, event loop lag

const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Request duration",
  labelNames: ["method", "route", "status"],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 2, 5],
});

app.use((req, res, next) => {
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    // use route pattern, NOT the raw URL (avoids high cardinality)
    end({ method: req.method, route: req.route?.path || "unknown", status: res.statusCode });
  });
  next();
});

app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

app.get("/health", (_req, res) => res.send("ok"));
app.listen(3000);
```

### Prometheus scrape config and an alert rule

```yaml
# prometheus.yml
scrape_configs:
  - job_name: api
    scrape_interval: 15s
    static_configs:
      - targets: ["api:3000"]
```

```yaml
# alerts.yml
groups:
  - name: api
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_request_duration_seconds_count{status=~"5.."}[5m]))
          / sum(rate(http_request_duration_seconds_count[5m])) > 0.02
        for: 5m                                  # must hold 5 minutes
        labels: { severity: page }
        annotations:
          summary: "More than 2% of requests are failing"
          runbook: "https://wiki.example.com/runbooks/high-error-rate"
```

### Structured log line

```json
{"ts":"2026-11-23T10:15:02Z","level":"error","service":"checkout","trace_id":"9f1c2a","msg":"payment failed","order_id":"o_123","err":"timeout calling payments-api"}
```

## 🌍 Real-World Use

- **Incident:** an alert fires for 5xx errors. The dashboard shows the spike started at 10:12. Traces show the `payments` service is slow. Logs with that trace ID show a database timeout. A deploy at 10:10 is the cause → roll back.
- **Capacity planning:** a saturation graph shows disk fills in 9 days, so you add storage before it becomes an outage.
- **Release safety:** a canary is promoted only if its error rate and p95 stay inside the SLO.

## 🎯 Likely Interview Questions

1. **Monitoring vs observability?** — Monitoring checks known conditions. Observability lets you investigate unknown problems using rich metrics, logs and traces.
2. **What are the three pillars?** — Metrics (numbers over time), logs (event records), traces (a request's path across services).
3. **What are the four golden signals?** — Latency, traffic, errors, saturation.
4. **Why use p95/p99 instead of average latency?** — Averages hide slow outliers. Percentiles show what the slowest users experience.
5. **Explain SLI, SLO, SLA and error budget.** — SLI is the measurement, SLO the target, SLA the contract. Error budget is the allowed unreliability, which guides how fast to release.
6. **How does Prometheus work?** — It scrapes `/metrics` endpoints on a schedule, stores time series, evaluates alert rules, sends alerts through Alertmanager, and Grafana visualises it.
7. **Pull vs push metrics?** — Prometheus pulls, which makes health easy to detect (a failed scrape means the target is down). Push suits short-lived jobs (Pushgateway) or other systems such as StatsD.
8. **What makes a good alert?** — Based on user-visible symptoms, actionable, has a runbook, avoids flapping, and has the right severity.
9. **How do you reduce alert fatigue?** — Delete or demote noisy alerts, alert on symptoms, group related alerts, tune thresholds and durations, and review alerts after every incident.
10. **What is high cardinality and why does it matter?** — Too many unique label values create too many time series, so Prometheus slows down and cost rises. Avoid IDs and raw URLs as labels.
11. **How do you trace a request across microservices?** — Pass a trace ID through every call (OpenTelemetry context propagation), and view the spans in Jaeger/Tempo.
12. **Counter vs gauge vs histogram?** — Counter only increases, gauge goes up and down, histogram records a distribution in buckets.
13. **A dashboard shows high CPU but users are fine. Do you page someone?** — No. Page on user impact. High CPU is a cause or warning to look at during working hours unless it threatens saturation.
14. **ELK vs Loki?** — ELK indexes the full text of logs: powerful search, heavier and costlier. Loki indexes only labels: cheaper and simpler, works well alongside Prometheus and Grafana.

---

[← AWS & Cloud](08-aws-cloud.md) | [Index](../README.md) | [Next: DevSecOps & Secrets →](10-devsecops-secrets.md)
