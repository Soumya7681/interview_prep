# Chapter 182 — Domain 3: Claude Code Configuration & Workflows (20%)

## 📄 `CLAUDE.md`: instructions Claude always reads

| Level | Location | Who gets it |
|-------|----------|-------------|
| User | `~/.claude/CLAUDE.md` | Only you |
| Project | `CLAUDE.md` or `.claude/CLAUDE.md` | Everyone who clones the repo |
| Directory | `packages/api/CLAUDE.md` | Used when working in that folder |

**Classic question:** "A new teammate does not get our rules." → The rules are in a **user-level** file. Move them to the **project** level.

Keep it small and modular:

```markdown
# CLAUDE.md
Use TypeScript strict mode. Run `npm test` before committing.

@docs/api-standards.md
@docs/testing-standards.md
```

Run `/memory` to see **which memory files are loaded** when behaviour differs between sessions.

## 📏 Path-specific rules: `.claude/rules/`

```markdown
---
paths:
  - "**/*.test.tsx"
  - "**/*.test.ts"
---

Use React Testing Library. Name tests "should ... when ...".
```

The rule loads **only when Claude works on matching files**, which saves context.

| Need | Use |
|------|-----|
| Rules for everyone, always | Project `CLAUDE.md` |
| Rules for one folder | `CLAUDE.md` in that folder |
| Rules for a **file type spread across folders** | `.claude/rules/` with `paths` |
| A workflow you run **only when needed** | Skill or command |

## ⚡ Custom slash commands and skills

| | Shared with team | Personal |
|---|------------------|----------|
| Command | `.claude/commands/review.md` | `~/.claude/commands/` |
| Skill | `.claude/skills/<name>/SKILL.md` | `~/.claude/skills/` |

```markdown
---
name: analyze-module
description: Explain how a module works and what depends on it.
context: fork
allowed-tools: Read, Grep, Glob
argument-hint: <folder path>
---

Analyze the module at $ARGUMENTS and return a short summary.
```

| Frontmatter | What it does |
|-------------|--------------|
| `context: fork` | Runs in a separate subagent, so long output does not fill your main conversation |
| `allowed-tools` | Controls the tools used by the skill |
| `argument-hint` | Shows the developer which argument to type |

> **Exam vs current product:** the exam guide describes `allowed-tools` as *restricting* tools. In current Claude Code documentation it *pre-approves* the listed tools without a permission prompt. Answer the exam by the guide, and check the docs when you build for real. Commands and skills have also been merged in newer versions, though `.claude/commands/` still works.

If you want your own version of a team skill, create it in `~/.claude/skills/` **with a different name**.

## 🗺️ Plan mode or direct execution?

| Use **plan mode** | Use **direct execution** |
|-------------------|--------------------------|
| Large change across many files | One clear, small change |
| Several possible approaches | The fix is obvious |
| Architecture decisions | Bug with a clear stack trace |
| Library migration, monolith split | Add one validation check |

Plan mode lets Claude **read and design before editing**. You can plan first, then execute the plan directly. The **Explore** subagent does noisy searching and returns only a summary.

## 🔧 Getting better results step by step

- **Unclear transformation?** Give **2–3 input/output examples**.
- **Test-driven:** write tests first, then paste failures back.
- **Unfamiliar area?** Ask Claude to **interview you** first: "Ask me questions about cache invalidation and failure cases before you write code."
- **Problems that affect each other:** send them all in **one message**.
- **Unrelated problems:** fix them **one at a time**.

## 🚀 Claude Code in CI/CD

```bash
claude -p "Review this diff for bugs and security issues" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"findings":{"type":"array","items":{"type":"object","properties":{"file":{"type":"string"},"line":{"type":"integer"},"issue":{"type":"string"},"severity":{"enum":["high","medium","low"]}},"required":["file","line","issue","severity"]}}},"required":["findings"]}'
```

| Flag | Purpose |
|------|---------|
| `-p` / `--print` | Non-interactive mode. Without it the job can **hang waiting for input** |
| `--output-format json` | Machine-readable output |
| `--json-schema` | Forces your structure, ready to post as PR comments |

Good CI practice:

- Put testing standards, fixtures, and review criteria in `CLAUDE.md`.
- Use a **separate session** to review code, not the one that wrote it.
- On a re-run, pass earlier findings and ask for **only new or still-open** issues.
- When generating tests, include the existing test files to avoid duplicates.

## ❓ Quick check

**Q1. API handlers across 12 folders must follow one error format. All are named `*.handler.ts`. Best option?**

- A. A `CLAUDE.md` in each of the 12 folders
- B. A rule file in `.claude/rules/` with `paths: ["**/*.handler.ts"]`
- C. A personal command each developer runs
- D. A note in your `~/.claude/CLAUDE.md`

<details><summary>Show answer</summary>

**B.** One file, automatic, shared, and independent of folder.

</details>

**Q2. A codebase analysis skill prints hundreds of lines and later answers get worse. Which setting helps?**

- A. `argument-hint`
- B. `context: fork`
- C. Moving it to `CLAUDE.md`
- D. `--output-format json`

<details><summary>Show answer</summary>

**B.** The skill runs in its own context and returns the result.

</details>

**Q3. Which task most needs plan mode?**

- A. Fix a typo in a README
- B. Add a null check to one function
- C. Move authentication from sessions to tokens across 40 files
- D. Rename a local variable

<details><summary>Show answer</summary>

**C.** Many files and several design decisions.

</details>

**Q4. Claude reads a date transformation description differently every time. What helps most?**

- A. A longer description
- B. Two or three input → output examples
- C. A bigger model
- D. Asking it to be careful

<details><summary>Show answer</summary>

**B.** Examples remove the ambiguity that words leave.

</details>

**Q5. The same session generates code and then reviews it, and misses obvious design problems. Why, and what is the fix?**

- A. The context is too small; use `/compact`.
- B. It keeps its own reasoning, so use an independent review instance.
- C. The review prompt is too short; add "think harder".
- D. JSON output is missing.

<details><summary>Show answer</summary>

**B.** A fresh instance has no attachment to earlier decisions.

</details>
