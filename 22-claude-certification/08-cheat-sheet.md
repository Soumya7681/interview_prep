# Chapter 186 — Claude Architect Cheat Sheet

Read this the night before the exam.

## ⚡ If you see this, think this

| The question says | Likely answer |
|-------------------|---------------|
| Must **always** happen (money, identity, compliance) | Hook or programmatic gate |
| Wrong tool gets chosen | Better tool descriptions |
| Too many tools | Scope tools to each agent's role |
| Subagent missing information | Pass it in the subagent prompt |
| Report misses whole areas | Coordinator split the task too narrowly |
| Subagent failed | Structured error: type, attempted, partial results, alternatives |
| New teammate missing rules | Rules are in user-level memory |
| Conventions by file type across folders | `.claude/rules/` with `paths` |
| Team command | `.claude/commands/` |
| Noisy skill output | `context: fork` |
| Large or architectural change | Plan mode |
| Small, clear fix | Direct execution |
| CI job hangs | `claude -p` |
| Inconsistent output format | Few-shot examples |
| Too many false positives | Explicit criteria |
| Model invents values | Nullable fields |
| Valid JSON, wrong numbers | Semantic validation and retry with the error |
| Information not in the source | Retrying will not help |
| Blocking workflow | Synchronous API |
| Overnight workflow | Message Batches API |
| Big PR, uneven review | Per-file passes, then an integration pass |
| Self-review misses bugs | Independent instance |
| Exact values lost over long chats | Persistent case facts block |
| Customer asks for a human | Escalate immediately |
| Several matching customers | Ask for another identifier |
| Sources disagree | Report both, with source and date |
| "97% accurate, stop reviewing?" | Check by document type and field first |

## 🔑 Must-know names

| Name | Meaning |
|------|---------|
| `stop_reason` | `tool_use`: continue the loop. `end_turn`: finished |
| `tool_choice` | `auto` may call, `any` must call one, `tool` must call the named one |
| `Task` / `allowedTools` | Needed to spawn subagents (now called `Agent` in newer versions) |
| `PreToolUse` / `PostToolUse` | Before / after a tool runs |
| `fork_session` | Branch from a shared starting point |
| `--resume` | Continue a named session |
| `isError` | MCP flag for a failed tool call |
| `.mcp.json` / `~/.claude.json` | Team / personal MCP servers |
| `/memory` | See loaded instruction files |
| `/compact` | Shrink conversation history |
| `-p`, `--output-format json`, `--json-schema` | Claude Code in CI |
| `custom_id` | Match batch requests and results |

## ❌ Usually wrong in options

- "Add a stronger instruction" for a rule that must never break
- Sentiment analysis or self-rated confidence to decide escalation
- "Use a bigger model or context window" for a design problem
- Building a classifier or routing layer before trying a clearer prompt
- Giving every agent every tool
- Returning empty results when something failed
- Stopping the whole workflow for one failed step
- Flags or settings you have never heard of

## ✅ Exam day

- About **2 minutes per question**. Mark hard ones and return.
- For "Pick 2", pick **exactly two**.
- Read the last sentence first: is it asking for the *first step*, the *most effective*, or the *most maintainable*?
- Carry your **government photo ID**; its name must match your registration.
