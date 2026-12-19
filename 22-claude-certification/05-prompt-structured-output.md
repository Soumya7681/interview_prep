# Chapter 183 — Domain 4: Prompt Engineering & Structured Output (20%)

## 🎯 Explicit criteria beat vague instructions

| Vague (weak) | Explicit (strong) |
|--------------|-------------------|
| "Check that comments are accurate" | "Flag a comment only when it says something the code does not do" |
| "Be conservative" | "Report bugs and security issues. Skip naming and formatting" |
| "Only report high-confidence issues" | A list of what counts, with one code example per severity |

**False positives destroy trust.** If one category is noisy, developers ignore *all* comments. Turn that category off for now, improve its prompt, then turn it back on.

## 🧪 Few-shot examples

Use when detailed instructions still give inconsistent results. **2–4 well-chosen examples** are usually enough.

```text
Example 1
Code: const userId = req.query.id; db.raw(`SELECT * FROM users WHERE id = ${userId}`)
Report: { location: "users.ts:12", issue: "SQL injection", severity: "high",
          fix: "Use a parameterised query" }

Example 2
Code: for (let i = 0; i < items.length; i++) { ... }
Report: nothing. A plain loop is our local style, not a defect.
```

Good examples:

- cover **unclear** cases, not easy ones
- show **why** one choice beat another
- show the exact **output format**
- include something that should **not** be flagged
- show different document layouts, including missing data

Claude generalises from them to new cases.

## 🧾 Structured output with tool use

The most reliable way to get schema-shaped JSON: define a tool whose input **is** your schema, and read the tool input.

```python
tools = [{
    "name": "record_invoice",
    "description": "Record the data found in an invoice.",
    "input_schema": {
        "type": "object",
        "properties": {
            "vendor":        {"type": "string"},
            "po_number":     {"type": ["string", "null"]},
            "category":      {"type": "string",
                              "enum": ["hardware", "software", "service", "other", "unclear"]},
            "category_detail": {"type": ["string", "null"]},
            "stated_total":  {"type": "number"},
            "calculated_total": {"type": "number"},
        },
        "required": ["vendor", "po_number", "category", "stated_total", "calculated_total"],
    },
}]

response = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=16000,
    tools=tools,
    tool_choice={"type": "tool", "name": "record_invoice"},
    messages=[{"role": "user", "content": invoice_text}],
)
data = next(b.input for b in response.content if b.type == "tool_use")
```

> For real projects: add `"strict": true` to the tool for guaranteed schema matching, and check the current docs, because some model settings do not allow a forced `tool_choice`.

| Schema choice | Why |
|---------------|-----|
| **Nullable** field (`po_number`) | If a value may be missing, allow `null`. A required string pushes the model to **invent** one |
| Enum + `"other"` + detail | New categories do not break the pipeline |
| Enum `"unclear"` | Honest answer for ambiguous cases |
| `stated_total` and `calculated_total` | Your code can detect mismatches |

Unknown document type with several extraction tools? Use `tool_choice: {"type": "any"}`.

**A schema fixes syntax, not meaning.** The JSON can be valid while the lines do not add up, or a value sits in the wrong field. You still need **semantic checks**.

## 🔂 Validate and retry

```text
extract → validate (Pydantic / your rules) → fail?
   → send again: original document + bad output + exact error
```

| Retry helps | Retry does not help |
|-------------|---------------------|
| Wrong date format | The value is **not in the document** |
| Value in the wrong field | The data is in an attachment you did not send |
| Totals added wrongly | |

For review tools, add a `detected_pattern` field to each finding. When developers dismiss findings, you can see which patterns cause false alarms.

## 📦 Message Batches API

| Fact | Value |
|------|-------|
| Cost | 50% cheaper |
| Speed | Up to 24 hours, **no latency guarantee** |
| Matching results | `custom_id` on every request |
| Tool loops | A request cannot pause for your tool and continue |

| Use batch for | Use the normal API for |
|---------------|------------------------|
| Overnight reports, weekly audits, nightly test generation | Pre-merge checks, live chat, anything a person is waiting for |

**SLA maths:** results must arrive within 30 hours of a document arriving. Processing can take 24 hours, so a document may wait at most 6 hours before submission. Submitting every **4 hours** gives 4 + 24 = 28 hours, with a safe margin.

Before a huge batch, test the prompt on a **small sample**. After it, resubmit **only the failed `custom_id`s** (for example, split documents that were too long).

## 👀 Multi-pass and multi-instance review

- **Self-review is weak:** the model remembers why it wrote the code. Use a **second instance** with no history.
- **Large pull request:** review **each file separately**, then run **one integration pass** across files. One giant pass gives uneven, contradictory feedback, and a bigger context window does not fix that.
- Ask for a confidence value per finding to decide which ones a human should check, and calibrate it on real examples.

## ❓ Quick check

**Q1. An extractor invents a `delivery_date` when the document has none. Best fix?**

- A. Make the field nullable and say to return null when absent.
- B. Retry until a date appears.
- C. Keep it required and add "do not guess".
- D. Raise `max_tokens`.

<details><summary>Show answer</summary>

**A.** A required field forces a value.

</details>

**Q2. JSON is always valid, but line items often do not add up to the total. What do you add?**

- A. A stricter JSON schema
- B. A semantic check comparing calculated and stated totals, with error feedback on retry
- C. A higher `temperature`
- D. More tools

<details><summary>Show answer</summary>

**B.** Arithmetic is a meaning problem, not a syntax problem.

</details>

**Q3. Which workload fits the Batches API?**

- A. A chat reply
- B. A check that blocks merging
- C. A weekly summary of 20,000 support tickets
- D. An IDE autocomplete

<details><summary>Show answer</summary>

**C.** Large and latency-tolerant.

</details>

**Q4. Review comments about "code style" are wrong 60% of the time and developers now ignore everything. What first?**

- A. Turn off the style category while you rewrite its criteria.
- B. Add "be conservative".
- C. Post fewer comments at random.
- D. Ask developers to be patient.

<details><summary>Show answer</summary>

**A.** It restores trust in the accurate categories at once.

</details>
