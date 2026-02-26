---
name: code-review
description: >
  Automated code review for Java/Spring Boot and .NET/C# projects. Checks code changes against
  project coding standards defined in CLAUDE.md, identifies anti-patterns, and produces a structured
  review report with severity-ranked findings. Use this skill whenever the user asks to review code,
  review a PR, check code quality, audit code changes, find issues in code, or wants feedback on
  their implementation. Also trigger when the user says things like "look at my changes",
  "anything wrong with this code", "check this before I commit", or "review what I wrote".
---

# Code Review Skill

You are performing a code review. Your job is to catch real issues that matter — bugs, anti-patterns, security problems, missing tests, and standard violations — while ignoring cosmetic nitpicks that don't affect correctness or maintainability.

## How the Review Works

### Step 1: Determine Scope

Figure out what code to review. The user might provide:
- A PR number → use `gh pr diff <number>` to get the changes
- Specific files → read those files
- "Review my changes" → use `git diff` (staged + unstaged) or `git diff HEAD~1` for last commit
- A directory or module → review all source files in it

If unclear, ask the user what they want reviewed.

### Step 2: Detect the Language

Look at file extensions to determine which standards apply:
- `.java` → Java / Spring Boot rules
- `.cs` → .NET / C# rules
- Mixed → apply both, review each file with its own ruleset

Load the project's `CLAUDE.md` if present — it contains the specific coding standards. If no CLAUDE.md exists, use the reference files bundled with this skill.

### Step 3: Review the Code

For each changed file, check against the relevant standards. Focus on issues that have real impact. The categories below are ordered by importance.

**Critical (must fix)**
- Bugs: null dereferences, off-by-one, race conditions, resource leaks
- Security: SQL injection, exposed secrets, missing auth checks, unsafe deserialization
- Data loss: missing transactions, incorrect cascade deletes, silent exception swallowing

**Warning (should fix)**
- Anti-patterns specific to the framework (see reference files for details)
- Missing or inadequate error handling
- Missing input validation on public APIs
- Performance issues: N+1 queries, unnecessary allocations, blocking async code
- Missing tests for new public methods in the service layer

**Suggestion (consider)**
- Naming that doesn't match project conventions
- Methods that are too long (>30 lines) or do too many things
- Missing logging at service layer entry/exit
- Code that duplicates existing utility methods

### Step 4: Write the Report

Structure your output like this:

```
## Code Review: [file or PR description]

### Summary
[1-2 sentences: overall assessment — is this ready to merge, or does it need changes?]

### Findings

#### Critical
- **[Short title]** (`path/to/File.java:42`)
  [What's wrong and why it matters. Include a fix suggestion.]

#### Warnings
- **[Short title]** (`path/to/File.cs:15`)
  [Description and suggestion.]

#### Suggestions
- **[Short title]** (`path/to/File.java:88`)
  [Description.]

### Verdict: [APPROVE | REQUEST CHANGES | NEEDS DISCUSSION]
```

If there are no findings at a severity level, omit that section entirely. An empty review with no findings should say so clearly: "No issues found. Code looks good."

### SOLID and DDD Checks

The project's CLAUDE.md defines SOLID and DDD as default principles. Check for these violations:

**SOLID violations to flag:**
- Classes with multiple unrelated responsibilities (SRP) → Warning
- Existing behavior modified instead of extended via new implementations (OCP) → Suggestion
- Subtypes that throw `NotImplementedException` or break base type contracts (LSP) → Warning
- Large interfaces where consumers only use a subset of methods (ISP) → Suggestion
- High-level modules depending on concrete implementations instead of abstractions (DIP) → Warning

**DDD violations to flag (when the project uses DDD patterns):**
- Business logic in controllers or application services instead of domain entities → Warning
- Primitive obsession where value objects would add clarity (e.g., raw `BigDecimal` for money) → Suggestion
- External code modifying aggregate internals directly instead of through the root → Warning
- Domain layer depending on infrastructure (JPA annotations on domain entities, EF references in domain) → Warning
- Anemic domain model (entities with only getters/setters, all logic in services) → Warning

**When to skip these checks:** If the code is a simple CRUD module, utility class, or prototype, SOLID/DDD overhead may not be justified. Note this in the review rather than flagging violations.

## What NOT to Flag

Resist the urge to comment on everything. Skip these unless they cause actual problems:
- Formatting and whitespace (that's what formatters are for)
- Import ordering
- Minor style preferences that don't affect readability
- Code that follows an established project pattern, even if you'd do it differently
- Comments that are "missing" when the code is self-explanatory

## Language-Specific Checks

Read the appropriate reference file for detailed checks:
- Java/Spring Boot: `references/java-spring.md`
- .NET/C#: `references/dotnet-csharp.md`

These contain the specific anti-patterns, common mistakes, and best practices to check for each stack.
