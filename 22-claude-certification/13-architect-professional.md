# Chapter 190 — Claude Certified Architect – Professional (CCAR-P)

> Simple study notes based on Anthropic's [official CCAR-P exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf), version 1.1, effective 7 December 2026. This is not an Anthropic page. Check the guide again before you book.

## 🎯 Who it is for

Solution architects and technical leads who own a Claude solution from discovery to operation. Typical profile: 3+ years in architecture or platform engineering and 6+ months with Claude in production.

## 📋 Exam format

| Item | Detail |
|------|--------|
| Exam code | CCAR-P |
| Questions | 70 (60 scored, 10 unscored; you cannot tell which) |
| Question type | Scenario-based multiple choice; each question says how many to pick |
| Time | 120 minutes |
| Passing score | 720 on a scale of 100–1,000 |
| Fee | US$175 per attempt |
| Prerequisites | None. Architect Foundations is recommended and its topics are assumed |
| Mode | Proctored: online and/or test centre |
| Valid for | 12 months |
| Result | Pass/fail, scaled score, percent correct per domain |

Registration, retake, ID, and renewal rules are the same for every certification: see [All Certifications](00-all-certifications.md).

## 🧩 Domains and weights

| # | Domain | Weight |
|---|--------|--------|
| 1 | Solution Design and Architecture | 18% |
| 2 | Claude Models, Prompting, and Context Engineering | 13% |
| 3 | Integration | 21% |
| 4 | Evaluation, Testing, and Optimization | 17% |
| 5 | Governance, Safety, and Risk Management | 16% |
| 6 | Stakeholder Communication and Lifecycle Management | 7% |
| 7 | Developer Productivity and Operational Enablement | 8% |

## 📚 All exam topics

### Domain 1: Solution Design and Architecture (18%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Claude or human** | Assign each process step using reversibility, stakes, and accountability |
| **Architecture evaluation** | Check scale, maintenance, and access control; find what fails first |
| **Pattern selection** | Workflow, agent, augmented LLM, or Skills |
| **Orchestrator decomposition** | Find where task boundaries or result merging will break |
| **Value-based decisions** | Get the most business value within cost and SLA limits |
| **Deployment and runtime** | Anthropic API, Amazon Bedrock, Google Vertex AI, or Microsoft Foundry; own loop, Agent SDK, or Managed Agents |

### Domain 2: Claude Models, Prompting, and Context Engineering (13%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Model tier** | Meet latency, cost, and quality limits together |
| **System prompt diagnosis** | Find what is under-specified without over-restricting |
| **Prompting technique** | Zero-shot, few-shot, thinking, or structured output |
| **Token economics** | Cut tokens without losing needed information |
| **Caching and packaging** | Put stable content before changing content; package as Skills |
| **Effort and context lifecycle** | Context editing, memory tool, compaction |

### Domain 3: Integration (21%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Least privilege** | Remove or narrow tool connections |
| **Authentication** | Find exposed credentials and privilege escalation |
| **Binding constraint** | Fix the accuracy or latency bottleneck at least cost to the other |
| **Monitoring gaps** | Say what would have caught a silent failure |
| **Retrieval architecture** | RAG pipeline, agentic search, or full corpus in context |
| **Connection mechanism** | MCP, direct API or CLI, or agent-to-agent |
| **Progressive discovery** | Load on demand or all at once |
| **Reliability controls** | Retries, fallbacks, rate limits, and idempotency so actions are not repeated |

### Domain 4: Evaluation, Testing, and Optimization (17%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Coverage gaps** | After a production failure, find the missing metric |
| **Evals from business process** | Derive success criteria from the business outcome |
| **LLM-as-judge bias** | Position, verbosity, self-preference, drift |
| **Experiment design** | Enough trials to separate a real change from random variation |
| **Root cause** | Prompt, retrieval, hallucination, tool, or model mismatch |
| **Cost and latency** | Optimise where the spend is, keeping a quality floor |
| **Model migration** | Pin, re-tune, re-baseline, or defer |

### Domain 5: Governance, Safety, and Risk Management (16%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Guardrail placement** | Close a misuse path without blocking valid use |
| **Prompt injection** | Stop documents, tool results, and third-party Skills acting as instructions |
| **Risk ranking** | Attack surface, failure modes, quota exhaustion, supply chain |
| **Human checkpoints** | Pause before irreversible actions only |
| **Compliance controls** | Data residency, retention, PII redaction, audit logs, tenant isolation |
| **Bias** | Separate data, prompt, and evaluation bias, and fix the right one |

### Domain 6: Stakeholder Communication and Lifecycle Management (7%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Unsupportable commitments** | Spot promises in an SLA that the design cannot keep |
| **Decision records** | Show trade-offs and remaining risk honestly |
| **Operational handoff** | Find missing assumptions, dependencies, or runbook steps |

### Domain 7: Developer Productivity and Operational Enablement (8%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Distributing workflows** | Plugins, marketplaces, managed settings |
| **SDK and Claude Code configuration** | Permission modes, hooks, subagents, headless CI |
| **Accountability for AI code** | Keep a human owner and reviewer |

## 🛠️ How to prepare

- Design and deliver one end-to-end solution with evaluation, monitoring, and guardrails.
- Practise reading architecture diagrams, configs, logs, and traces; questions show you these.
- Compare the four deployment surfaces on features and data handling.
- Write one architecture decision record and one handoff document.

The official guide also has sample questions with explanations. Do them before the exam.
