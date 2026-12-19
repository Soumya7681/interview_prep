# Chapter 181 — Domain 2: Tool Design & MCP Integration (18%)

## ✍️ Tool descriptions decide which tool gets called

Claude chooses a tool mainly by reading its **name and description**.

```json
{
  "name": "lookup_order",
  "description": "Get status, items and shipping for ONE order. Use when the user asks about a purchase or delivery. Input: order ID such as 'ORD-4521'. Do not use for profile or account questions; use get_customer for those. Returns 'not found' if the ID does not exist.",
  "input_schema": {
    "type": "object",
    "properties": { "order_id": { "type": "string" } },
    "required": ["order_id"]
  }
}
```

A good description says: **what it does, what input it takes, example requests, edge cases, and when to use another tool instead.**

| Problem | Fix |
|---------|-----|
| Two tools sound the same (`analyze_content`, `analyze_document`) | Rename and rewrite, for example `extract_web_results` |
| One tool does many jobs | Split it: `extract_data_points`, `summarize_content`, `verify_claim_against_source` |
| A tool is too powerful (`fetch_url`) | Replace with a narrow one (`load_document` that checks the URL) |
| Wrong tool chosen even with good descriptions | Look for keywords in the system prompt that push Claude to one tool |

## ⚠️ Structured errors

A tool that only says `"Operation failed"` leaves the agent guessing. MCP marks failures with `isError`; you add the detail.

```json
{
  "isError": true,
  "content": [{
    "type": "text",
    "text": "{\"errorCategory\": \"business\", \"isRetryable\": false, \"message\": \"Refunds after 30 days need manager approval.\"}"
  }]
}
```

| Category | Example | Retry? | Agent should |
|----------|---------|--------|--------------|
| **Transient** | Timeout, service down | Yes | Retry, then report |
| **Validation** | Bad order ID format | After fixing input | Correct it or ask the user |
| **Business** | Refund window closed | No | Explain politely, offer another path |
| **Permission** | Not allowed to access | No | Escalate |

> **An empty result is not an error.** "Search worked, 0 orders found" is a valid answer. "Search timed out" is a failure. Never mix them.

In a multi-agent system, a subagent should **retry temporary errors itself** and send up only what it cannot fix, with partial results and what it tried.

## 🧰 How many tools, and for whom

- An agent with **18 tools** chooses worse than one with **4–5**.
- An agent with tools outside its job tends to misuse them.
- Give one limited cross-role tool when it is needed often, such as `verify_fact` for a synthesis agent. Send hard cases through the coordinator.

### `tool_choice`

| Value | Meaning | Use for |
|-------|---------|---------|
| `{"type": "auto"}` | Claude may call a tool or just reply (default) | Normal chat |
| `{"type": "any"}` | Must call **some** tool | You always want structured output |
| `{"type": "tool", "name": "extract_metadata"}` | Must call **this** tool | A required first step |

## 🔌 MCP: tools, resources, and configuration

| MCP concept | Purpose | Example |
|-------------|---------|---------|
| **Tool** | Do an action | Create a ticket |
| **Resource** | Show what data exists | List of open issues, database schema |

Resources reduce blind "exploring" tool calls.

| Scope | File | Shared with team? |
|-------|------|-------------------|
| Project | `.mcp.json` in the repository | Yes |
| User | `~/.claude.json` | No (personal or experimental) |

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer ${GITHUB_TOKEN}" }
    }
  }
}
```

- `${GITHUB_TOKEN}` is read from the environment, so **no secret is committed**.
- Tools from all configured servers are available **at the same time**.
- For common systems (GitHub, Jira), use an existing server. Build your own only for team-specific workflows.
- If Claude uses `Grep` when your MCP tool is better, **improve the MCP tool's description**.

## 🛠️ Built-in tools

| Tool | Use it to | Example |
|------|-----------|---------|
| **Grep** | Search **inside** files | Find every caller of `getUser` |
| **Glob** | Find files by **name pattern** | `**/*.test.tsx` |
| **Read** | Open a file | Follow an import |
| **Edit** | Change a small unique piece of text | Fix one condition |
| **Write** | Create or replace a whole file | New component |
| **Bash** | Run commands | Tests, git |

If `Edit` fails because the text appears more than once, use **Read + Write** (in real work you can also add more surrounding text to make it unique).

Explore step by step: **Grep** to find the entry point, then **Read** to follow the flow. Do not read every file first.

## ❓ Quick check

**Q1. Claude often calls `search_docs` when it should call `search_tickets`. Both descriptions say "Searches the system". What do you do first?**

- A. Write detailed descriptions that say what each searches and when to use it.
- B. Merge them into one tool.
- C. Add a keyword router before Claude.
- D. Force `tool_choice` to `search_tickets`.

<details><summary>Show answer</summary>

**A.** It fixes the cause with little effort. D breaks every document question.

</details>

**Q2. A payment tool returns "card expired". Which response is best?**

- A. `"Error"`
- B. An empty result marked as success
- C. `isError: true`, category, `isRetryable: false`, and a clear customer message
- D. Retry five times, then fail

<details><summary>Show answer</summary>

**C.** The agent then knows not to retry and what to tell the customer.

</details>

**Q3. Your team needs a shared Jira connection, and each developer has their own token. What is correct?**

- A. Commit the tokens in `CLAUDE.md`.
- B. Put the server in `.mcp.json` and use `${JIRA_TOKEN}`.
- C. Ask each developer to write their own server.
- D. Put the server only in your `~/.claude.json`.

<details><summary>Show answer</summary>

**B.** Shared configuration, private secrets.

</details>

**Q4. You need all files ending in `.config.ts`. Which tool?**

- A. Grep
- B. Glob
- C. Edit
- D. Read

<details><summary>Show answer</summary>

**B.** Glob matches file names; Grep searches file contents.

</details>

**Q5. You must run `classify_document` before any other tool. How?**

- A. `tool_choice: {"type": "auto"}`
- B. `tool_choice: {"type": "any"}`
- C. `tool_choice: {"type": "tool", "name": "classify_document"}` on the first turn
- D. List it last in the tool array

<details><summary>Show answer</summary>

**C.** `any` guarantees a tool call but not which one.

</details>
