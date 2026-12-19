# Chapter 184 — Domain 5: Context Management & Reliability (15%)

## 🧠 What goes wrong in long conversations

The **context window** is everything Claude can see in one request. The API is stateless, so you send the **full history** each time.

| Problem | What happens | Fix |
|---------|--------------|-----|
| **Summaries lose detail** | "$247.50 on 3 March" becomes "a recent charge" | Keep a **case facts** block (amounts, dates, IDs, status) outside the summary and send it every turn |
| **Lost in the middle** | Start and end of long input are used well; the middle may be missed | Put a summary of key findings **first**, and use clear section headings |
| **Huge tool results** | 40 fields returned, 5 needed | **Trim** to the needed fields before adding to history |
| **Subagent output too verbose** | The next agent runs out of room | Return facts, citations, and relevance scores, not long reasoning |

```text
CASE FACTS (always include)
Customer: C-1042 (verified)
Issue 1: order ORD-77, damaged item, $247.50, refund requested
Issue 2: order ORD-81, late delivery, promised 3 March
```

## 🙋 Escalation: when to hand over to a human

| Escalate | Do not escalate only because |
|----------|------------------------------|
| The customer **asks for a human** (do it immediately) | The customer sounds angry |
| Policy is **silent or unclear** on the request | The case looks long |
| The agent **cannot make progress** | The model gave itself a low score |
| A rule requires approval | |

- Angry customer with an easy problem: **acknowledge, offer the fix**. If they ask again for a human, escalate.
- Competitor price match, but policy only covers your own prices: **escalate**. Do not invent policy.
- Two customers match "Rahul Sharma": **ask for another identifier**. Never guess.
- Put these rules in the system prompt **with examples**.

## 🚨 Errors across several agents

Return this to the coordinator:

```json
{
  "status": "failed",
  "failureType": "timeout",
  "attempted": "search: 'AI in film production 2025'",
  "partialResults": ["..."],
  "alternatives": ["narrow the query", "use the document store"]
}
```

**Two anti-patterns:** returning empty results as success (hides the failure), and stopping the whole workflow because one part failed.

The final report should **say what is missing**: "Music industry data was unavailable."

## 🗂️ Exploring large codebases

Signs of **context degradation**: inconsistent answers, or talk of "typical patterns" instead of the classes it actually found.

| Technique | Purpose |
|-----------|---------|
| **Scratchpad file** | Write key findings to disk and re-read them |
| **Subagents** | "Find all test files" runs elsewhere; only the answer returns |
| **Phase summaries** | Summarise one phase and give it to the next |
| `/compact` | Shrink the history when it is full of search output |
| **State manifest** | Each agent saves its state; after a crash, the coordinator reloads it |

## ✅ Human review and confidence

- **"97% accurate" can hide failure.** It may be 99% on invoices and 60% on handwritten forms. Measure **per document type and per field**.
- Ask for **confidence per field**, then set thresholds using a **labelled validation set**.
- Send low-confidence and contradictory cases to humans.
- Keep **random samples of high-confidence results** from each segment (stratified sampling) to catch new error types.

## 🔗 Keep the source of every claim

Each finding should carry: claim, evidence quote, source, and **date**.

- Summarising without this mapping **loses attribution**.
- Two good sources disagree: **report both** with their sources. Do not pick one silently.
- 40% in 2023 and 55% in 2025 may be **change over time**, not a conflict. Dates show it.
- Separate "well established" from "contested" in the report.
- Use the right format: tables for numbers, prose for news, lists for technical findings.

## ❓ Quick check

**Q1. After many turns, a support agent quotes the wrong refund amount. History is summarised to save space. Best fix?**

- A. Keep amounts and IDs in a structured facts block that is never summarised.
- B. Summarise more often.
- C. Remove the history.
- D. Ask the customer to repeat it each turn.

<details><summary>Show answer</summary>

**A.** Exact values must not pass through a summary.

</details>

**Q2. A customer's first message is "Connect me to a real person." What should the agent do?**

- A. Ask three questions to try solving it.
- B. Escalate now with a short summary.
- C. Offer a discount.
- D. Check sentiment first.

<details><summary>Show answer</summary>

**B.** An explicit request is honoured immediately.

</details>

**Q3. Two reports give market share as 18% and 27%. What should synthesis do?**

- A. Average them.
- B. Pick the higher one.
- C. Show both with source, date, and method, and mark the conflict.
- D. Drop the topic.

<details><summary>Show answer</summary>

**C.** The reader needs to know the evidence disagrees.

</details>

**Q4. You want to stop reviewing high-confidence extractions. What do you check first?**

- A. Overall accuracy only
- B. Accuracy for each document type and field
- C. The model's average confidence
- D. Processing speed

<details><summary>Show answer</summary>

**B.** An average can hide a weak segment.

</details>
