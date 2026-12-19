# Chapter 189 — Claude Certified Developer – Professional (CCDV-P)

> Simple study notes based on Anthropic's [official CCDV-P exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf), version 1.0, effective November 2026. This is not an Anthropic page. Check the guide again before you book.

## 🎯 Who it is for

Senior engineers, platform and SRE engineers who **run** Claude systems in production: uptime, quality targets, incidents, cost, and security.

## 📋 Exam format

| Item | Detail |
|------|--------|
| Exam code | CCDV-P |
| Questions | 70 (60 scored, 10 unscored; you cannot tell which) |
| Question type | Scenario-based multiple choice and multiple response; each question says how many to pick |
| Time | 120 minutes |
| Passing score | 720 on a scale of 100–1,000 |
| Fee | US$175 per attempt |
| Prerequisites | None. Developer Foundations is recommended and its topics are assumed |
| Mode | Proctored: online and/or test centre |
| Valid for | 12 months |
| Result | Pass/fail, scaled score, percent correct per domain |

Registration, retake, ID, and renewal rules are the same for every certification: see [All Certifications](00-all-certifications.md).

## 🧩 Domains and weights

| # | Domain | Weight |
|---|--------|--------|
| 1 | Advanced Agent Architecture and Orchestration | 17% |
| 2 | Production Integration, Reliability, and Knowledge Grounding | 20% |
| 3 | Observability and Production Monitoring | 12% |
| 4 | Advanced Debugging and Incident Response | 10% |
| 5 | Evaluation Engineering and Quality Assurance | 12% |
| 6 | Cost and Latency Optimization at Scale | 8% |
| 7 | Runtime Guardrails and Production Security | 11% |
| 8 | Agent Fleet Operations for Software Delivery | 10% |

## 📚 All exam topics

### Domain 1: Advanced Agent Architecture and Orchestration (17%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Multi-agent orchestration** | Supervisor and workers, parallel subagents, context isolation, human approval |
| **Durable execution** | Checkpoints, saved sessions, and memory that survive restarts and model changes |
| **Architecture at scale** | Use cost and quality data to move between workflow and agent; set team standards |
| **Context and memory** | Compaction, context editing, persistent memory, keeping large tool lists out of context |

### Domain 2: Production Integration, Reliability, and Knowledge Grounding (20%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Reliability** | Retry with backoff, circuit breakers, fallbacks; treat rate limits, refusals, and length stops differently |
| **Scale and throughput** | Rate limits, queues, backpressure, batch pipelines, per-tenant quotas |
| **MCP and change management** | Run remote MCP servers, version tools and prompts, migrate models, roll out and roll back |
| **Retrieval at scale** | Agentic search or RAG, chunking, hybrid search, reranking, citations |

### Domain 3: Observability and Production Monitoring (12%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Telemetry** | Traces, token and cost metrics, logs, within privacy rules |
| **Monitoring and alerts** | Service level indicators and objectives, drift and unusual usage |
| **Trace analysis** | Sample and group many traces to find system-wide problems |

### Domain 4: Advanced Debugging and Incident Response (10%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Failure diagnosis** | Locate the fault: model, harness, tool, or data |
| **Incident response** | Triage, mitigate, roll back, communicate, then add tests and a postmortem |

### Domain 5: Evaluation Engineering and Quality Assurance (12%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Evaluation systems** | Golden sets, regression suites, CI gates, groundedness metrics, release criteria |
| **LLM-as-judge** | Calibrate against humans; handle position bias and judge drift |
| **Online quality** | Sample live traffic, A/B test, use feedback |

### Domain 6: Cost and Latency Optimization at Scale (8%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Cost** | Forecasting, model routing, caching, batch economics, budgets per tenant |
| **Latency** | Time to first token vs total time, streaming, parallel tools, effort levels |

### Domain 7: Runtime Guardrails and Production Security (11%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Guardrails** | Input and output filters, PII redaction, hooks, sandboxes, approval gates |
| **Threat defence** | Prompt injection, poisoned tools or memory, data leaks, red-teaming, OWASP and NIST guidance |
| **Identity and secrets** | Agent identity, short-lived credentials instead of static keys, audit logs |

### Domain 8: Agent Fleet Operations for Software Delivery (10%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Parallel agents** | Isolated git worktrees, task splitting, merge conflicts |
| **Verification and AI review** | Trial AI review in shadow mode before it can block merges |
| **Unattended agents** | Scheduled or event-driven runs with checkpoints and escalation |
| **Organisation configuration** | Managed settings, MCP allowlists, telemetry, sharing rules |

## 🛠️ How to prepare

- Operate at least one tool-using agent in production with tracing, cost tracking, and alerts.
- Gate releases with an evaluation suite.
- Red-team your own agent.
- Write one incident postmortem and turn it into a regression test.

The official guide also has sample questions with explanations. Do them before the exam.
