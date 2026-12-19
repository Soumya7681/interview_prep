# Chapter 179 — Architect Foundations: Full Exam Topic List

All 30 topics (task statements) from the [official CCAR-F exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf), version 1.1. Topic names are shortened. Tick each one only when you can explain it with an example.

Format details and the 6 scenarios are in the [Exam Overview](01-exam-overview.md).

## Domain 1: Agentic Architecture & Orchestration (27%)

| No. | Topic | Key idea |
|-----|-------|----------|
| 1.1 | Design and implement agentic loops | Use `stop_reason`; add tool results to history |
| 1.2 | Orchestrate coordinator–subagent systems | Coordinator splits, delegates, checks for gaps |
| 1.3 | Configure subagent invocation, context passing, and spawning | `Task` tool, `AgentDefinition`, parallel calls, explicit context |
| 1.4 | Multi-step workflows with enforcement and handoff | Code gates for must-happen steps; structured handoff |
| 1.5 | Agent SDK hooks for interception and data normalization | Block risky calls; clean tool results |
| 1.6 | Task decomposition strategies | Prompt chaining or dynamic decomposition |
| 1.7 | Session state, resumption, and forking | `--resume`, `fork_session`, or fresh start with summary |

Study: [Domain 1 chapter](02-agentic-architecture.md)

## Domain 2: Tool Design & MCP Integration (18%)

| No. | Topic | Key idea |
|-----|-------|----------|
| 2.1 | Tool interfaces with clear descriptions and boundaries | Rename and split overlapping tools |
| 2.2 | Structured error responses for MCP tools | `isError`, category, retryable flag |
| 2.3 | Distribute tools across agents; configure `tool_choice` | Few tools per role; `auto`, `any`, forced |
| 2.4 | Integrate MCP servers | Project vs user scope, environment variables, resources |
| 2.5 | Use built-in tools well | Read, Write, Edit, Bash, Grep, Glob |

Study: [Domain 2 chapter](03-tool-design-mcp.md)

## Domain 3: Claude Code Configuration & Workflows (20%)

| No. | Topic | Key idea |
|-----|-------|----------|
| 3.1 | CLAUDE.md hierarchy, scoping, and modular files | User, project, directory; `@import`; `/memory` |
| 3.2 | Custom slash commands and skills | `context: fork`, `allowed-tools`, `argument-hint` |
| 3.3 | Path-specific rules | `.claude/rules/` with `paths` globs |
| 3.4 | Plan mode vs direct execution | Complex vs simple; Explore subagent |
| 3.5 | Iterative refinement | Examples, tests, interview pattern |
| 3.6 | Claude Code in CI/CD | `-p`, `--output-format json`, `--json-schema` |

Study: [Domain 3 chapter](04-claude-code.md)

## Domain 4: Prompt Engineering & Structured Output (20%)

| No. | Topic | Key idea |
|-----|-------|----------|
| 4.1 | Explicit criteria to reduce false positives | Say what to report and what to skip |
| 4.2 | Few-shot prompting | 2–4 targeted examples |
| 4.3 | Structured output with tool use and JSON schemas | Nullable fields, enums, forced tool |
| 4.4 | Validation, retry, and feedback loops | Retry with the exact error |
| 4.5 | Batch processing strategies | Message Batches API, `custom_id`, SLA |
| 4.6 | Multi-instance and multi-pass review | Independent reviewer; per-file then cross-file |

Study: [Domain 4 chapter](05-prompt-structured-output.md)

## Domain 5: Context Management & Reliability (15%)

| No. | Topic | Key idea |
|-----|-------|----------|
| 5.1 | Preserve critical information in long conversations | Case facts block; trim tool output |
| 5.2 | Escalation and ambiguity resolution | Explicit triggers; ask for more identifiers |
| 5.3 | Error propagation across agents | Structured context and partial results |
| 5.4 | Context in large codebase exploration | Scratchpads, subagents, `/compact`, manifests |
| 5.5 | Human review and confidence calibration | Check by document type and field |
| 5.6 | Provenance and uncertainty in synthesis | Claim–source mapping, dates, conflicts |

Study: [Domain 5 chapter](06-context-reliability.md)

## 🛠️ The 4 official preparation exercises

| Exercise | Build this | Domains |
|----------|------------|---------|
| 1 | A multi-tool agent with 3–4 MCP tools, structured errors, a blocking hook, and escalation | 1, 2, 5 |
| 2 | A team Claude Code setup: CLAUDE.md, path rules, a forked skill, project and personal MCP servers, plan mode tests | 3, 2 |
| 3 | A data extraction pipeline: JSON schema, validation and retry, few-shot, batch of 100 documents, human review routing | 4, 5 |
| 4 | A multi-agent research pipeline: parallel subagents, sources kept, simulated timeout, conflicting data | 1, 2, 5 |

## ✅ In scope / ❌ Out of scope

**In scope:** agentic loops, multi-agent orchestration, tool and MCP design and configuration, error handling, escalation, CLAUDE.md, commands and skills, plan mode, iterative refinement, structured output, few-shot prompting, batch processing, context optimisation, human review, provenance.

**Out of scope:** fine-tuning; API authentication and billing; language or framework details; hosting MCP servers; model internals and training; safety training methods; embeddings and vector databases; computer use; vision; streaming; rate limits and pricing; OAuth and key rotation; cloud provider setup; benchmarking; prompt caching details; tokenisation.
