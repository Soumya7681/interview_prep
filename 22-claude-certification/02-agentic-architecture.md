# Chapter 180 — Domain 1: Agentic Architecture & Orchestration (27%)

This is the **biggest domain**. Study it first.

## 🔁 The agentic loop

An **agent** is Claude working in a loop: think, call a tool, read the result, decide the next step.

```text
Your code sends the conversation + tool list
        │
        ▼
Claude replies ── stop_reason = "end_turn" ──▶ done, show the answer
        │
        └── stop_reason = "tool_use" ──▶ run the tool ──▶ add the result ──▶ send again
```

```python
import anthropic

client = anthropic.Anthropic()
messages = [{"role": "user", "content": "Where is order 4521?"}]

while True:
    response = client.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=16000,
        tools=tools,
        messages=messages,
    )
    messages.append({"role": "assistant", "content": response.content})

    if response.stop_reason != "tool_use":
        break  # "end_turn" is the normal finish; also handle "max_tokens" etc.

    results = []
    for block in response.content:
        if block.type == "tool_use":
            output = run_tool(block.name, block.input)  # your own function
            results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": output,
            })
    messages.append({"role": "user", "content": results})
```

**Three wrong ways to stop the loop** (common wrong options):

- Searching Claude's text for words like "done" or "finished".
- Using a fixed number of iterations as the *main* stop rule (a safety limit is fine).
- Stopping because the reply contains text. A reply can have text **and** a tool call.

**Model-driven vs fixed flow:** in an agent, Claude picks the next tool from what it has seen. In a decision tree, your code fixes the order in advance.

## 🕸️ Coordinator and subagents

```text
                 ┌──────────────┐
                 │ Coordinator  │  splits work, collects results, handles errors
                 └──────┬───────┘
        ┌───────────────┼────────────────┐
   Web search     Document analysis    Synthesis
```

This is called **hub-and-spoke**. Subagents do not talk to each other; everything goes through the coordinator.

**The most important fact:** a subagent starts with a **fresh context**. It does not see the coordinator's conversation and does not remember earlier calls. Whatever it needs must be in its prompt.

| The coordinator should | It should not |
|------------------------|---------------|
| Pick only the subagents the question needs | Always run the full pipeline |
| Cover the **whole** topic when splitting it | Split "creative industries" into only visual art tasks |
| Give each subagent a different area | Send the same search to everyone |
| Check the result for gaps and send follow-up tasks | Accept the first draft |
| State the **goal and quality bar** | Dictate every step |

### Spawning subagents

```python
from claude_agent_sdk import ClaudeAgentOptions, AgentDefinition

options = ClaudeAgentOptions(
    allowed_tools=["Task", "Read"],   # "Task" lets the coordinator spawn subagents
    agents={
        "doc-analyst": AgentDefinition(
            description="Analyses documents and returns claims with sources.",
            prompt="Return each claim with its source, page and date.",
            tools=["Read", "Grep"],   # only what this role needs
        ),
    },
)
```

> The exam guide calls this the **Task** tool. Newer Claude Code and SDK versions name it **Agent**. In the exam, "Task" is the expected word.

**Parallel work:** the coordinator sends **several Task calls in one response**. One call per turn runs them one after another.

**Passing context:** send the full findings, with content and metadata kept separate:

```json
{
  "claim": "Streaming revenue grew 12% in 2025",
  "source_url": "https://example.com/report",
  "page": 14,
  "published": "2026-01-10"
}
```

## 🔒 Enforcement: prompt vs code

| | Prompt instruction | Hook or code gate |
|---|--------------------|-------------------|
| Guarantee | Usually followed, **can fail** | **Always** enforced |
| Use for | Style, preferences, guidance | Identity checks, money limits, compliance |

```python
from claude_agent_sdk import ClaudeAgentOptions, HookMatcher

async def limit_refund(input_data, tool_use_id, context):
    if input_data["tool_input"]["amount"] > 500:
        return {"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "Over $500. Use escalate_to_human.",
        }}
    return {}

options = ClaudeAgentOptions(hooks={"PreToolUse": [
    HookMatcher(matcher="mcp__support__process_refund", hooks=[limit_refund])
]})
```

| Hook | Runs | Typical use |
|------|------|-------------|
| `PreToolUse` | Before the tool | Block or redirect a risky call |
| `PostToolUse` | After the tool | Clean the result: turn Unix times, ISO dates, and status codes into one format |

A **prerequisite gate** is the same idea: `process_refund` stays blocked until `get_customer` has returned a verified customer ID.

**Handoff to a human:** the human usually cannot read the chat. Send a structured summary: customer ID, root cause, amount, what was already tried, recommended action.

**Several problems in one message** ("refund this and change my address"): split them, investigate each (in parallel if possible), then give one combined answer.

## 🧱 Breaking down big tasks

| Pattern | Use when | Example |
|---------|----------|---------|
| **Prompt chaining** (fixed steps) | You know the steps in advance | Review each file, then one pass across files |
| **Dynamic decomposition** | The next step depends on what you find | "Add tests to this legacy codebase" |

For open-ended work: map the structure, find the high-risk areas, make a priority list, and update it as you learn.

## 💾 Sessions: resume, fork, or start fresh

| Action | How | When |
|--------|-----|------|
| Resume | `claude --resume <session-name>` | Earlier context is still mostly correct |
| Fork | `fork_session` | Try two approaches from the same analysis |
| Start fresh with a summary | New session | Old tool results are out of date |

If you resume after editing code, **tell Claude which files changed** so it re-reads only those.

## ❓ Quick check

**Q1. Your loop stops whenever the reply contains a text block. Sometimes work is left half done. Why?**

- A. The tool list is too long.
- B. A reply can contain text and a tool request; the loop should check `stop_reason`.
- C. `max_tokens` is too high.
- D. The system prompt does not ask Claude to finish.

<details><summary>Show answer</summary>

**B.** "Let me check that order" plus a `tool_use` block is normal. Continue while `stop_reason` is `tool_use`.

</details>

**Q2. A synthesis subagent writes a report that ignores everything the search subagent found. What is the likely cause?**

- A. The search results were never put into the synthesis subagent's prompt.
- B. The synthesis subagent has too few tools.
- C. The two subagents ran in parallel.
- D. The coordinator used a larger model.

<details><summary>Show answer</summary>

**A.** Subagents do not inherit context. Pass the findings explicitly.

</details>

**Q3. Company rule: no discount above 20% without a manager. The prompt says so, yet 2% of chats break it. What now?**

- A. Write the rule in capital letters.
- B. Add five examples of refusing.
- C. Add a hook that blocks discount calls above 20% and routes them to approval.
- D. Ask the agent to double-check itself.

<details><summary>Show answer</summary>

**C.** A business rule that must always hold needs code. A, B, and D are still probabilistic.

</details>

**Q4. You analysed a codebase yesterday. Today a teammate rewrote two modules. What is the best way to continue?**

- A. Resume and say nothing.
- B. Resume and tell the agent which files changed so it re-analyses them.
- C. Delete the repository clone and start over.
- D. Increase the context window.

<details><summary>Show answer</summary>

**B.** Most of the context is still valid. If nearly everything had changed, a fresh session with a summary would be better.

</details>

**Q5. Three independent research subtopics take too long because subagents run one by one. What do you change?**

- A. Have the coordinator emit all three Task calls in a single response.
- B. Give one subagent all three subtopics.
- C. Lower `max_tokens`.
- D. Remove the coordinator.

<details><summary>Show answer</summary>

**A.** Several Task calls in one response run in parallel.

</details>
