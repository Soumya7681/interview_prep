# Chapter 159 — SRE, Platform Engineering & AIOps

## 📖 Definition

Three newer ideas that sit next to DevOps and show up often in 2026 interviews:

- **SRE (Site Reliability Engineering):** apply software engineering to operations. Use numbers (SLOs, error budgets) to decide how reliable a service must be and how fast you can change it.
- **Platform engineering:** build an **Internal Developer Platform (IDP)**, a self-service "paved road" so developers can create environments and deploy without waiting for a ticket.
- **AIOps:** use machine learning and AI to reduce noise, spot anomalies, and speed up diagnosis in operations.

## 🧠 Explanation

### SRE essentials

| Concept | Plain meaning |
|---|---|
| **SLO** | Reliability target, such as 99.9% of requests succeed |
| **Error budget** | The room for failure the SLO allows (0.1%). Spend it on releases |
| **Toil** | Repetitive manual work that scales with the service. Automate it. SRE aims to keep toil under about 50% of time |
| **Postmortem** | Written review of an incident, **blameless** (we fix systems, not blame people) |
| **On-call** | Rotation of people who respond to pages |
| **Runbook** | Step-by-step guide for a known problem |
| **Capacity planning** | Forecast load and add resources before you hit limits |

### Availability maths

| SLO | Downtime allowed per 30 days |
|---|---|
| 99% | ~7 hours 12 minutes |
| 99.9% | ~43 minutes |
| 99.99% | ~4.3 minutes |
| 99.999% | ~26 seconds |

Each extra nine costs much more. Do not promise more than the business needs.

### Incident management lifecycle

```
Detect → Triage (severity) → Mitigate (stop the bleeding) → Resolve (fix cause)
      → Communicate (status page) → Postmortem → Follow-up actions
```

Key roles: **Incident Commander** (coordinates), **Communications lead**, **Operations lead** (hands on keyboard). **Mitigate first** (rollback, failover, scale up) and find the root cause later.

Severity example: **SEV1** = full outage or data loss; **SEV2** = major feature broken; **SEV3** = minor.

Metrics: **MTTD** (time to detect), **MTTA** (to acknowledge), **MTTR** (to restore/recover).

### Reliability patterns

| Pattern | What it does |
|---|---|
| **Retry with exponential backoff + jitter** | Retry failures with growing, randomised waits so you do not stampede a struggling service |
| **Timeout** | Never wait forever |
| **Circuit breaker** | After repeated failures, stop calling the broken service for a while and fail fast |
| **Bulkhead** | Isolate resources so one failure cannot sink everything |
| **Rate limiting / load shedding** | Reject some traffic to protect the system |
| **Graceful degradation** | Show a simpler page instead of an error |
| **Idempotency** | Safe to retry because repeating gives the same result |

### Chaos engineering and testing for failure

Deliberately break things in a controlled way (kill a pod, add latency) to prove the system recovers. Tools: Chaos Mesh, Litmus, AWS Fault Injection Service. Run **game days** to practise incident response.

### Backups and disaster recovery

- Follow the **3-2-1 rule**: 3 copies, on 2 types of storage, 1 off-site.
- **A backup you have never restored is not a backup.** Test restores regularly.
- Define **RTO** (time to recover) and **RPO** (data you can lose).

### Platform engineering

**Problem:** every team solves deployment, monitoring and security differently, and developers wait on the ops team.

**Idea:** treat the platform as a **product** whose customers are developers.

```
Developer → portal / template ("create new service") → platform gives:
    repo + CI/CD pipeline + Kubernetes namespace + dashboards + alerts + secrets + security checks
```

- **Golden path:** the easy, supported, secure way to do the common thing.
- **Self-service:** developers do not file tickets.
- **Tools:** Backstage (developer portal), Crossplane, Terraform modules, Argo CD, Helm templates.
- Measure success by developer experience: time to first deploy, lead time, adoption.

### DevOps vs SRE vs Platform: how to answer

> "DevOps is the culture and practices. SRE applies engineering and SLOs to reliability. Platform engineering productises the tooling so developer teams can self-serve. In many companies one team does a mix of all three."

### AIOps and AI in DevOps

Where AI genuinely helps:
- **Alert noise reduction:** group related alerts, suppress duplicates.
- **Anomaly detection:** spot unusual metric patterns without fixed thresholds.
- **Root-cause hints:** correlate a deploy, a metric change and an error log.
- **Assistants:** summarise incidents, draft postmortems, explain logs, write pipeline or Terraform code.
- **Predictive scaling:** scale before the traffic spike.

Cautions to mention in an interview: AI suggestions must be **reviewed** (never auto-apply to production without guardrails), do not paste secrets or customer data into external tools, and keep a human in the loop for risky actions.

### FinOps

Cloud cost is an engineering concern: tagging, budgets, right-sizing, scheduled shutdown, Savings Plans/Spot, and showing teams their own spend.

## 💻 Code Example — Retry with Backoff and Jitter

```js
// Retry a flaky call without hammering the dependency
async function withRetry(fn, { retries = 4, baseMs = 200, maxMs = 5000 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= retries) throw err;                       // give up
      const exp = Math.min(maxMs, baseMs * 2 ** attempt);      // 200, 400, 800, 1600...
      const wait = Math.random() * exp;                        // jitter: random up to exp
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

// usage (only retry idempotent calls!)
const data = await withRetry(() => fetch("https://payments.internal/status").then((r) => {
  if (!r.ok) throw new Error("bad status " + r.status);
  return r.json();
}));
```

### Error-budget alert (burn rate)

```yaml
# Page if we are burning the 30-day budget about 14x too fast (SLO 99.9%)
- alert: ErrorBudgetFastBurn
  expr: |
    (sum(rate(http_requests_total{status=~"5.."}[1h])) / sum(rate(http_requests_total[1h]))) > (14.4 * 0.001)
  for: 5m
  labels: { severity: page }
```

### Postmortem template

```markdown
# Postmortem: Checkout 5xx errors (2026-11-12)
**Impact:** 18% of checkouts failed for 27 min (10:12–10:39 UTC)
**Detection:** HighErrorRate alert at 10:14
**Timeline:** 10:10 deploy v2.3.1 → 10:12 errors rise → 10:20 rollback started → 10:39 recovered
**Root cause:** new query lacked an index; database CPU saturated
**What went well:** fast alert, rollback worked
**What went badly:** no load test in staging, rollback was manual
**Action items:** add index (owner, date) · load test in pipeline · automate rollback on SLO breach
**Blameless note:** the system allowed this to reach production; we are fixing the system.
```

## 🌍 Real-World Use

- **Error budget in practice:** the team has burned the month's budget, so feature releases pause and the next sprint goes to reliability fixes.
- **Platform team:** a new microservice goes from "idea" to "running in production with dashboards" in under an hour using a template, instead of two weeks of tickets.
- **Circuit breaker:** when the recommendations service fails, the shop page still loads and just hides the "recommended for you" row.

## 🎯 Likely Interview Questions

1. **What is SRE and how does it differ from DevOps?** — SRE is a specific engineering approach to reliability using SLOs, error budgets and automation of toil. DevOps is the broader culture and practice of unifying dev and ops. SRE is often described as one way to implement DevOps.
2. **What is an error budget?** — The amount of unreliability the SLO permits. If budget remains, ship faster. If exhausted, focus on reliability.
3. **What is toil?** — Manual, repetitive, automatable work with no lasting value that grows with the service.
4. **What is a blameless postmortem?** — A written review focused on how the system and process allowed the failure, not on who made the mistake, so people report honestly and fixes are systemic.
5. **Walk me through how you handle a major incident.** — Declare severity, assign roles, communicate status, mitigate first (rollback/failover), confirm recovery with metrics, then write a postmortem with owned follow-ups.
6. **MTTR vs MTBF?** — MTTR: mean time to recover. MTBF: mean time between failures. Teams improve reliability by cutting MTTR as much as by preventing failures.
7. **What is a circuit breaker?** — A guard that stops calling a failing dependency after repeated errors, fails fast, and periodically tests whether it has recovered.
8. **Why add jitter to retries?** — To stop many clients retrying at the same instant and overwhelming a recovering service (thundering herd).
9. **What is platform engineering and what problem does it solve?** — Building self-service internal tooling (a paved road) so developers can ship without depending on ops tickets, with security and standards built in.
10. **What is chaos engineering?** — Deliberately injecting failures in a controlled way to find weaknesses before real outages do.
11. **How do you know your backups work?** — Regular automated restore tests, measured against your RTO and RPO.
12. **Where would you use AI in DevOps, and what are the risks?** — Alert grouping, anomaly detection, incident summaries, code generation. Risks: wrong or hallucinated advice, leaking sensitive data, and over-trusting automation. Keep review and guardrails.
13. **How many minutes of downtime does 99.9% allow per month?** — About 43 minutes.
14. **What is a runbook and why does it matter?** — A documented procedure for handling a known failure. It speeds response and lets anyone on call act confidently, even at 3 AM.

---

[← DevSecOps & Secrets](10-devsecops-secrets.md) | [Index](../README.md) | [Next: Scenario & Troubleshooting →](12-scenario-troubleshooting.md)
