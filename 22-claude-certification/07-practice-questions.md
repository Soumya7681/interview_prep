# Chapter 185 — Claude Architect Practice Questions

36 original scenario questions, 6 for each of the 6 exam scenarios. They are **not** real exam questions. Anthropic's [official exam guide](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf) has 12 official sample questions; do those too.

## 📖 How to use

- Allow **2 minutes per question**.
- Choose your answer and say **why the others are wrong** before opening it.
- Questions marked **(Pick 2)** need both answers correct.
- Aim for at least 30 of 36 before booking. This is a study target, not the official pass mark.

## Scenario 1: Customer Support Resolution Agent

Tools: `get_customer`, `lookup_order`, `process_refund`, `escalate_to_human`. Target: 80%+ first-contact resolution.

**Q1. `lookup_order` returns 45 fields. After a few orders the agent starts mixing up details. What is the best fix?**

- A. Summarise the whole conversation after every message
- B. Keep only the fields relevant to the case before adding the result to history
- C. Move to a model with a bigger context window
- D. Ask the customer to discuss one order per chat

<details><summary>Show answer</summary>

**B.** The cause is noise in the tool results. Trimming removes it at the source. Frequent summarising (A) risks losing exact values.

</details>

**Q2. A customer writes: "I was charged twice, my parcel is late, and please update my email." How should the agent handle it?**

- A. Escalate, because there are several issues
- B. Split into separate concerns, investigate each with the shared customer context, and give one combined reply
- C. Call all four tools at once before reading the message carefully
- D. Handle the first issue and ask the customer to open new chats for the others

<details><summary>Show answer</summary>

**B.** Multi-concern requests are decomposed and then synthesised into one answer.

</details>

**Q3. The agent must never refund more than $200 without approval. Which design guarantees it?**

- A. Few-shot examples of large refunds being escalated
- B. A system prompt rule in bold
- C. A nightly report of large refunds
- D. A hook that intercepts `process_refund`, blocks amounts above $200, and redirects to escalation

<details><summary>Show answer</summary>

**D.** Only code gives a guarantee. D finds the problem after the money has gone.

</details>

**Q4. `get_customer` returns three accounts for the name given. What should the agent do?**

- A. Refund all three to be safe
- B. Choose the first result
- C. Choose the most recently active account
- D. Ask for another identifier such as email or order number

<details><summary>Show answer</summary>

**D.** Guessing identity causes wrong actions on the wrong account.

</details>

**Q5. A customer is upset, but the issue is a standard replacement that policy clearly allows. What is best?**

- A. Repeat the policy text
- B. Escalate at once because sentiment is negative
- C. Acknowledge the frustration and offer the replacement; escalate if they still ask for a human
- D. Close the chat

<details><summary>Show answer</summary>

**C.** Frustration alone is not an escalation trigger when the agent can solve the problem.

</details>

**Q6. When escalating, human agents complain that they must ask the customer everything again. Which TWO changes help most? (Pick 2)**

- A. Raise `max_tokens`
- B. Escalate less often
- C. Add more tools to the agent
- D. Pass a structured summary: customer ID, root cause, amount, and recommended action
- E. Record what was already checked and tried

<details><summary>Show answer</summary>

**D and E.** The human cannot see the transcript, so the handoff must carry the facts.

</details>

## Scenario 2: Code Generation with Claude Code

Your team uses Claude Code for new code, refactoring, debugging, and documentation.

**Q7. You keep a personal preference for verbose commit messages that teammates should not get. Where does it go?**

- A. `.claude/rules/commits.md` in the repository
- B. `.mcp.json`
- C. `~/.claude/CLAUDE.md`
- D. Project `CLAUDE.md`

<details><summary>Show answer</summary>

**C.** User-level memory applies only to you and is not in version control.

</details>

**Q8. The root `CLAUDE.md` is 900 lines, mixing testing, API, and deployment rules. What is the most maintainable change?**

- A. Turn it all into one slash command
- B. Delete half of it
- C. Copy it into each developer's home folder
- D. Split it into topic files in `.claude/rules/`, with `paths` where a rule applies only to some files

<details><summary>Show answer</summary>

**D.** Focused files are easier to own, and path scoping loads them only when relevant.

</details>

**Q9. A production bug has a clear stack trace pointing to one line in one file. Which approach fits?**

- A. Direct execution
- B. A multi-agent research system
- C. Plan mode with a full architecture review
- D. The Message Batches API

<details><summary>Show answer</summary>

**A.** The change is small and well understood.

</details>

**Q10. You ask for a caching layer in a system you do not know well. What is the best first step?**

- A. Ask Claude to interview you about invalidation, consistency, and failure cases before designing
- B. Turn off plan mode
- C. Give a one-line description
- D. Ask Claude to implement it at once

<details><summary>Show answer</summary>

**A.** The interview pattern surfaces decisions you may not have thought about.

</details>

**Q11. A new developer sees Claude ignoring the team's API conventions, while others do not. What do you check first?**

- A. Add the rules to the chat every time
- B. Run `/memory` to see which instruction files are loaded
- C. Reinstall Claude Code
- D. Use a different model

<details><summary>Show answer</summary>

**B.** It shows whether the file is missing or is only in someone's user-level memory.

</details>

**Q12. A migration script fails only for null values. How do you fix it most reliably?**

- A. Increase the context window
- B. Give a test case with a null input and the expected output
- C. Ask for a full rewrite
- D. Say "handle edge cases"

<details><summary>Show answer</summary>

**B.** A concrete input and expected output is unambiguous.

</details>

## Scenario 3: Multi-Agent Research System

A coordinator manages search, document analysis, synthesis, and report subagents.

**Q13. Every question, even "When was this standard published?", runs all four subagents. What should change?**

- A. Give the report subagent every tool
- B. Remove the search subagent
- C. Let the coordinator choose subagents based on the question
- D. Run all four in parallel

<details><summary>Show answer</summary>

**C.** Dynamic selection avoids wasted work. Parallel running would still do unnecessary work.

</details>

**Q14. Two search subagents return almost the same articles. What is the best fix?**

- A. Give each subagent a distinct subtopic or source type
- B. Ask them to talk to each other
- C. Remove duplicates by hand afterwards
- D. Use only one subagent for everything

<details><summary>Show answer</summary>

**A.** Partitioning the scope prevents duplication before it happens.

</details>

**Q15. The final report has claims but no one can tell where they came from. What is the root fix?**

- A. Require subagents to return claim-source mappings and preserve them through synthesis
- B. Add a bibliography of popular websites
- C. Make the report shorter
- D. Ask the report agent to add sources from memory

<details><summary>Show answer</summary>

**A.** Attribution is lost when findings are compressed without it. Guessed sources are worse than none.

</details>

**Q16. A source search finds nothing on a niche topic. The tool ran correctly. What should the subagent report?**

- A. A timeout error
- B. A successful search with zero matches
- C. Made-up background information
- D. Nothing at all

<details><summary>Show answer</summary>

**B.** An empty result is valid information and differs from an access failure.

</details>

**Q17. After synthesis, one important area is thin. What should the coordinator do?**

- A. Publish as it is
- B. Delete the thin section silently
- C. Send targeted follow-up tasks to search and analysis, then synthesise again
- D. Restart everything from zero

<details><summary>Show answer</summary>

**C.** This is the iterative refinement loop.

</details>

**Q18. Which TWO are needed for the coordinator to run two subagents at the same time with the right information? (Pick 2)**

- A. Put the needed context in each subagent's prompt
- B. Call the second only after the first replies
- C. Emit both Task calls in one response
- D. Share one memory between subagents
- E. Rely on subagents inheriting the coordinator's history

<details><summary>Show answer</summary>

**A and C.** Parallel calls share a response; subagents inherit nothing automatically.

</details>

## Scenario 4: Developer Productivity with Claude

An agent with Read, Write, Edit, Bash, Grep, Glob, and MCP servers helps engineers work in a large old codebase.

**Q19. An engineer asks, "Where is this error message produced?" Which tool first?**

- A. Write
- B. Read every file
- C. Glob
- D. Grep

<details><summary>Show answer</summary>

**D.** Grep searches file contents.

</details>

**Q20. A function is re-exported under other names by wrapper modules. How do you find all its users?**

- A. Search only the original name
- B. Read the README
- C. Identify all exported names first, then search for each
- D. Ask the user to list them

<details><summary>Show answer</summary>

**C.** Searching one name misses callers that use an alias.

</details>

**Q21. Late in a long session the agent talks about "a typical service class" instead of the classes it found earlier. What helps?**

- A. Add more tools
- B. Keep findings in a scratchpad file and use subagents for noisy searches
- C. Force `tool_choice`
- D. Ask it to be more confident

<details><summary>Show answer</summary>

**B.** This is context degradation; store findings outside the conversation.

</details>

**Q22. Your MCP code search understands symbols, but the agent keeps using Grep. What is the first fix?**

- A. Add a second copy of the MCP tool
- B. Improve the MCP tool description to explain what it can do and returns
- C. Rename the MCP server
- D. Remove Grep permanently

<details><summary>Show answer</summary>

**B.** Thin descriptions make Claude prefer the familiar built-in tool.

</details>

**Q23. You are testing an experimental MCP server that teammates should not get yet. Where do you configure it?**

- A. Project `CLAUDE.md`
- B. `.mcp.json`
- C. `.claude/commands/`
- D. `~/.claude.json`

<details><summary>Show answer</summary>

**D.** User scope is personal.

</details>

**Q24. You want to compare two refactoring strategies from the same analysis. What do you use?**

- A. One session doing both mixed together
- B. Two unrelated new sessions with no context
- C. `fork_session` from the analysed session
- D. `/compact`

<details><summary>Show answer</summary>

**C.** Forking keeps the shared baseline and separates the branches.

</details>

## Scenario 5: Claude Code for Continuous Integration

Claude Code reviews pull requests and generates tests in your pipeline.

**Q25. Your script needs findings as data to post inline comments. What do you use?**

- A. A personal slash command
- B. `-p` with `--output-format json` and `--json-schema`
- C. Interactive mode with screen capture
- D. Parse free text with regular expressions

<details><summary>Show answer</summary>

**B.** The flags give non-interactive, schema-shaped output.

</details>

**Q26. After each new commit the bot posts the same comments again. What is the fix?**

- A. Delete all old comments
- B. Include earlier findings and ask for only new or still-unresolved issues
- C. Lower the severity of every finding
- D. Run the review only once per PR

<details><summary>Show answer</summary>

**B.** The new run needs to know what was already reported.

</details>

**Q27. Generated tests often repeat tests that already exist. What helps?**

- A. Generate more tests and filter by hand
- B. Give Claude the existing test files as context
- C. Use the Batches API
- D. Disable test generation

<details><summary>Show answer</summary>

**B.** It cannot avoid duplicates it cannot see.

</details>

**Q28. The same kind of issue is marked "high" in one PR and "low" in another. Best fix?**

- A. Remove severity
- B. Ask it to be consistent
- C. Use only "high"
- D. Define each severity level with a concrete code example

<details><summary>Show answer</summary>

**D.** Explicit criteria with examples give consistent classification.

</details>

**Q29. A nightly job generates tests for yesterday's merges; results are read next morning. Which API choice suits the underlying model calls?**

- A. Message Batches API, if each request needs no tool loop
- B. Synchronous calls only
- C. Streaming
- D. A forced `tool_choice` on each call

<details><summary>Show answer</summary>

**A.** It is latency-tolerant and cheaper. Agentic runs that need tool loops cannot use a single batch request.

</details>

**Q30. Which TWO reduce low-value test generation? (Pick 2)**

- A. Run the generator twice and keep everything
- B. List the available fixtures there
- C. Remove the review step
- D. Ask for as many tests as possible
- E. Document testing standards and what counts as a valuable test in `CLAUDE.md`

<details><summary>Show answer</summary>

**B and E.** Project context is how a CI run learns your standards.

</details>

## Scenario 6: Structured Data Extraction

Claude extracts JSON from contracts, invoices, and reports for downstream systems.

**Q31. Some documents list references inline and others in a bibliography. Extraction often returns empty for one style. Best fix?**

- A. Make the field required
- B. Add few-shot examples showing correct extraction from both layouts
- C. Retry three times with no change
- D. Reject one layout

<details><summary>Show answer</summary>

**B.** Examples teach the model to handle structural variety.

</details>

**Q32. Validation fails because a date is `03/04/26` instead of ISO format. What should the retry contain?**

- A. Nothing; drop the document
- B. The document, the failed output, and the exact validation error
- C. Only the words "try again"
- D. A new unrelated prompt

<details><summary>Show answer</summary>

**B.** Specific feedback lets the model correct itself. Also state the format rule in the prompt.

</details>

**Q33. Validation says `tax_id` is missing. The invoice refers to a separate registration file you did not send. What should happen?**

- A. Accept null and flag it, or fetch the other file
- B. Make the schema stricter
- C. Retry until a value appears
- D. Generate a plausible ID

<details><summary>Show answer</summary>

**A.** Retries cannot create information that is not there.

</details>

**Q34. The document type is unknown and there are three extraction tools. You must always get structured output. Which `tool_choice`?**

- A. `any`
- B. A forced single tool
- C. `auto`
- D. Do not pass tools

<details><summary>Show answer</summary>

**A.** `any` forces a tool call while letting Claude choose the right one.

</details>

**Q35. 100 of 10,000 batch requests failed because the documents were too long. What do you do?**

- A. Find the failures by `custom_id`, split those documents, and resubmit only them
- B. Switch every request to real time
- C. Resubmit all 10,000
- D. Ignore them

<details><summary>Show answer</summary>

**A.** `custom_id` identifies exactly what to redo.

</details>

**Q36. Which TWO belong in a sound human-review process? (Pick 2)**

- A. Trust one overall accuracy number
- B. Field-level confidence with thresholds calibrated on labelled data
- C. Ongoing stratified sampling of high-confidence results
- D. Remove review after one good week
- E. Review only documents users complain about

<details><summary>Show answer</summary>

**B and C.** Calibration routes attention; sampling catches new error patterns.

</details>
