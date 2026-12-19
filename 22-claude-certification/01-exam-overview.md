# Chapter 178 — Claude Certified Architect: Exam Overview & Study Plan

## 🎯 What is this certification?

**Claude Certified Architect – Foundations** (exam code **CCAR-F**) is Anthropic's certification for people who design and build production applications with Claude. It does not ask you to memorise definitions. It gives you a real situation and asks **which design decision is best**.

It covers four technologies:

| Technology | In simple words |
|------------|-----------------|
| **Claude API** | Send messages to the model and get replies from your own code. |
| **Claude Agent SDK** | A library to build agents that use tools and subagents. |
| **Claude Code** | Claude as a coding assistant in your terminal, IDE, or CI pipeline. |
| **MCP** (Model Context Protocol) | A standard way to connect Claude to your tools and data. |

> These chapters are independent study notes, not an Anthropic product. They follow exam guide **version 1.1 (effective November 2026)**. The exam can change, so read the [official exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf) before you book.

## 📋 Exam at a glance

| Item | Detail |
|------|--------|
| Questions | 60 |
| Question type | Multiple choice and multiple response (the question says how many to pick) |
| Scenarios | 4, picked at random from a set of 6 |
| Time | 120 minutes (about 2 minutes per question) |
| Passing score | **720** on a scale of 100–1,000 (this is not the same as 72%) |
| Fee | US$125 per attempt (partner discounts may apply) |
| Mode | Proctored by Pearson VUE: online or at a test centre |
| Valid for | 12 months |
| Result | Pass/fail, scaled score, and percent correct per domain |

**Who it is meant for:** someone with about 6 months or more of hands-on work with the Claude API, Agent SDK, Claude Code, and MCP.

## 🧩 The 5 domains

| # | Domain | Weight | About how many questions | Chapter |
|---|--------|--------|--------------------------|---------|
| 1 | Agentic Architecture & Orchestration | **27%** | 16 | [Agents](02-agentic-architecture.md) |
| 2 | Tool Design & MCP Integration | **18%** | 11 | [Tools & MCP](03-tool-design-mcp.md) |
| 3 | Claude Code Configuration & Workflows | **20%** | 12 | [Claude Code](04-claude-code.md) |
| 4 | Prompt Engineering & Structured Output | **20%** | 12 | [Prompts](05-prompt-structured-output.md) |
| 5 | Context Management & Reliability | **15%** | 9 | [Context](06-context-reliability.md) |

The question counts are only the weight applied to 60.

## 🎬 The 6 scenarios

You will see 4 of these. Prepare all 6.

| Scenario | What you are building | Main domains |
|----------|----------------------|--------------|
| 1. Customer Support Resolution Agent | An agent with tools such as `get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`. Goal: solve 80%+ on first contact and know when to hand over to a human. | 1, 2, 5 |
| 2. Code Generation with Claude Code | A team using Claude Code to write, refactor, debug, and document code. | 3, 5 |
| 3. Multi-Agent Research System | A coordinator that gives work to search, document analysis, synthesis, and report subagents. | 1, 2, 5 |
| 4. Developer Productivity with Claude | An agent that helps engineers explore old codebases and automate repeated work. | 2, 3, 1 |
| 5. Claude Code for CI/CD | Automated code review, test generation, and pull request feedback. | 3, 4 |
| 6. Structured Data Extraction | Pulling clean JSON out of messy documents. | 4, 5 |

## 🧠 How to think in the exam

Most wrong options sound reasonable. These rules remove them.

1. **Fix the root cause.** If tool descriptions are weak, improve the descriptions. Do not build a routing layer.
2. **Must never fail? Use code.** Money, identity, and security rules need a hook or a gate, not a line in the prompt.
3. **Try the simple fix first.** Clear criteria and examples come before training a classifier.
4. **Give each agent only what it needs.** Fewer, relevant tools mean better choices.
5. **Never hide an error.** Return what failed, what was tried, and what you already have.
6. **Subagents know nothing you did not tell them.** Put the context in their prompt.
7. **Do not trust the model's own confidence** unless you have checked it against labelled data.
8. **Answer what was asked.** "Most effective *first step*" is usually a smaller change than "best long-term design".

## 🗓️ 4-week study plan

| Week | Read | Build |
|------|------|-------|
| 1 | Domain 1 | An agent loop with 3 tools. Add one hook that blocks a large refund. |
| 2 | Domains 2 and 3 | An MCP server, a `.mcp.json`, `CLAUDE.md`, a rules file, and one skill. |
| 3 | Domains 4 and 5 | A document extraction script with a JSON schema and a retry loop. |
| 4 | [Practice Questions](07-practice-questions.md) and [Cheat Sheet](08-cheat-sheet.md) | Redo every question you got wrong. Take Anthropic's practice test if your account offers it. |

Already using Claude Code daily? You can likely do this in 2 weeks: go straight to the domain quizzes and study the ones you miss.

## 📝 Registration and exam day

1. Open the certification page on the **Anthropic Partner Academy**. If you work for a company, ask whether it is an Anthropic partner and whether there is a discount.
2. Check your profile name. It must **match your government photo ID exactly**, and you can only change it yourself once.
3. Click **Register**, then **Continue to Pearson**, and pick online or test centre.
4. Cancel or reschedule at least **1 hour** before an online exam, or **48 hours** before a test centre exam, or you lose the fee.
5. No phone, smart watch, notes, headphones, or second monitor during the exam.

**If you do not pass:** wait 14 days after the 1st attempt, 30 after the 2nd, 90 after the 3rd. Maximum 4 attempts in 12 months, each at full fee.

**Renewal:** on time, it is a free online assessment. If the certificate expires, you must take the full exam again.

## 🚫 Not on the exam

Do not spend time on: fine-tuning, model internals or training methods, API authentication and billing, rate limits and pricing calculations, hosting MCP servers, cloud provider setup, OAuth, embeddings and vector databases, computer use, vision, streaming, tokenisation, benchmarking, or prompt caching details.
