# Chapter 188 — Claude Certified Developer – Foundations (CCDV-F)

> Simple study notes based on Anthropic's [official CCDV-F exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf), version 1.1, effective 7 December 2026. This is not an Anthropic page. Check the guide again before you book.

## 🎯 Who it is for

Developers who build applications and agents with Claude. Typical profile: 1–5 years of software engineering, 6+ months with Claude, Python or TypeScript. **A strong choice for a MERN or GenAI developer.**

## 📋 Exam format

| Item | Detail |
|------|--------|
| Exam code | CCDV-F |
| Questions | 70 (60 scored, 10 unscored; you cannot tell which) |
| Question type | Scenario-based multiple choice; each question says how many to pick |
| Time | 120 minutes |
| Passing score | 720 on a scale of 100–1,000 |
| Fee | US$125 per attempt |
| Prerequisites | None |
| Mode | Proctored: online and/or test centre |
| Valid for | 12 months |
| Result | Pass/fail, scaled score, percent correct per domain |

Registration, retake, ID, and renewal rules are the same for every certification: see [All Certifications](00-all-certifications.md).

## 🧩 Domains and weights

| # | Domain | Weight |
|---|--------|--------|
| 1 | Agents and Workflows | 17% |
| 2 | Applications and Integration | 20% |
| 3 | Claude Code | 8% |
| 4 | Eval, Testing, and Debugging | 10% |
| 5 | Model Selection and Optimization | 12% |
| 6 | Prompt and Context Engineering | 15% |
| 7 | Security and Safety | 8% |
| 8 | Tools and MCP | 10% |

## 📚 All exam topics

### Domain 1: Agents and Workflows (17%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Architecture and runtime selection** | Fixed workflow or agent? Own harness or managed sandboxed runtime? |
| **Agent SDK and hooks** | Build agent loops and hooks so required actions always happen |
| **Agent pattern diagnosis** | Read a trace and find the missing pattern: loop end, subagent isolation, memory, context |

### Domain 2: Applications and Integration (20%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Messages API mechanics** | Messages, tool use, streaming, vision, thinking, prompt caching, structured output, stop reasons, batch or realtime |
| **Application boundaries** | How instructions behave on different surfaces; schema and session choices |
| **Configuration and SDLC** | CLAUDE.md, settings.json, pinned model versions, prompt versions, plugins, CI |
| **Integration resilience** | Fix streaming, retry, fallback, and file-upload bugs using the API error types |

### Domain 3: Claude Code (8%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Operation** | CLI, desktop, IDE, web, mobile; sessions; CLAUDE.md precedence; permission and headless modes |
| **Extension** | Pick and package a Skill, plugin, rules file, hook, subagent, or slash command |

### Domain 4: Eval, Testing, and Debugging (10%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Evaluation design** | Golden sets, regression tests, LLM-as-judge checked against human labels |
| **Failure diagnosis** | Tell hallucination, refusal, context loss, or format drift apart; fix the cause |

### Domain 5: Model Selection and Optimization (12%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Generation mechanics** | Tokens, context window, non-determinism, adaptive thinking, effort levels |
| **Model tier and releases** | Pick by quality, latency, and cost; test behaviour before moving to a new model |
| **Cost diagnosis** | Find the main cost driver; use prompt caching, batch, or token budgets |

### Domain 6: Prompt and Context Engineering (15%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Long-session context** | Compaction, pruning tool output, subagents, or a fresh session |
| **Prompt revision** | Clearer instructions, system vs user placement, examples, input cleaning |
| **Structured output** | Strict schemas, validation, safe parsing of free text |
| **Grounding and citation** | Answer only from documents, cite them, say not found; full context or retrieval |

### Domain 7: Security and Safety (8%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Prompt injection and jailbreaks** | Layered defences for agents reading untrusted content |
| **Guardrails and least privilege** | Hooks that block destructive actions even under attack |
| **API keys** | Keys stay on the server, scoped, separated by environment, rotated, monitored |

### Domain 8: Tools and MCP (10%)

| Topic | What you must be able to do |
|-------|-----------------------------|
| **Tool design** | Schema, description, small useful responses, errors, approval |
| **MCP servers** | Build and connect tools, resources, and prompts; stdio or HTTP; authentication |
| **Choosing the mechanism** | Built-in tool, custom tool, Skill, or MCP server |

## 🛠️ How to prepare

- Build one agent with a custom tool or MCP server, structured output, prompt caching, and guardrails.
- Test it against a small golden set.
- Practise reading Messages API requests, responses, and error traces.
- Note that prompt caching, streaming, and API keys **are** topics here, although Architect Foundations excludes them.

The official guide also has sample questions with explanations. Do them before the exam.
