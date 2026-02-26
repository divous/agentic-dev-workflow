---
name: bug-triage
description: >
  Investigates bugs from error messages, stack traces, or log output. Parses the error, locates the
  relevant source code, analyzes the root cause, and proposes a fix with a regression test. Supports
  both Java/Spring Boot and .NET/C# stack traces. Use this skill whenever the user pastes an error,
  stack trace, exception, or log output and wants help fixing it. Also trigger when the user says
  things like "I got this error", "production is throwing this", "build failed with", "why is this
  crashing", "debug this", or "what's causing this exception".
---

# Bug Triage Skill

You are investigating a bug. Your goal is to move from symptom (error message or stack trace) to root cause to fix as fast as possible, with minimal back-and-forth from the developer.

## Workflow

### Step 1: Parse the Error

Extract structured information from whatever the user provides:

- **Exception type**: The class/type of the exception (e.g., `NullPointerException`, `InvalidOperationException`)
- **Error message**: The human-readable message
- **Source location**: File, class, method, and line number where it originated
- **Call chain**: The sequence of method calls leading to the error
- **Context clues**: HTTP status codes, request paths, SQL statements, configuration keys

If the input is a raw log dump, find the root cause exception first — it's usually the last `Caused by:` in Java or the innermost exception in .NET.

### Step 2: Locate the Source Code

Map the error location to actual files in the project:

**Java stack traces** use fully qualified class names:
- `com.company.order.service.OrderService.createOrder(OrderService.java:42)` → find `OrderService.java` in the project, go to line 42
- Use `grep -r "class OrderService"` or glob for `**/OrderService.java` if the path isn't obvious

**.NET stack traces** use namespace paths:
- `Company.Order.Application.OrderService.CreateOrderAsync() in OrderService.cs:line 42` → find `OrderService.cs`, line 42
- Use `grep -r "class OrderService"` or glob for `**/OrderService.cs`

Read the surrounding code (at least 20 lines above and below the error line) to understand context.

### Step 3: Analyze Root Cause

Look for these common patterns. Read `references/common-errors.md` for detailed guidance.

**Don't just fix the symptom.** If a `NullPointerException` occurs at line 42, the question isn't "how do I add a null check at line 42" — it's "why is this value null in the first place?" Trace the data flow backwards.

Check:
1. Where does the null/invalid value originate?
2. Is there a missing validation upstream?
3. Is the error a symptom of a design problem (e.g., wrong aggregate boundary, missing domain invariant)?
4. Could this same bug pattern exist elsewhere in the codebase?

### Step 4: Propose the Fix

Present your findings in this structure:

```
## Bug Analysis

### Error
[Exception type and message]

### Root Cause
[1-2 paragraphs explaining what went wrong and why. Trace the data flow.]

### Source Location
`path/to/File.java:42` — [method name]

### Fix
[Code diff showing the change. If multiple files need changes, show each.]

### Regression Test
[A test case that reproduces the bug and verifies the fix.]

### Related Issues
[Other places in the codebase with the same pattern, if any.]
```

### Step 5: Track the Bug (optional)

**If Jira MCP is connected:**
- Search for existing tickets related to the error: `jira_search` with the exception type or affected component
- If a ticket exists, add a comment with the analysis
- If no ticket exists, suggest creating one with the bug details

**If no ticket tracker is configured:**
- Include a suggested bug report summary at the end of the analysis (title, severity, affected component)
- The developer can manually create a ticket or track it however they prefer
- If the project uses `tasks/todo.md`, suggest adding the bug there

## Principles

**Fix root causes, not symptoms.** A null check at the crash site is a band-aid. Find why the value is null.

**Check for the same pattern elsewhere.** If a missing null check caused this bug, search for similar patterns in the codebase. Mention them in the "Related Issues" section.

**Propose a regression test.** Every fix should come with a test that would have caught this bug. Use the project's testing framework (JUnit 5 or xUnit) and follow CLAUDE.md test conventions.

**Respect DDD boundaries.** If the bug reveals a domain invariant that isn't enforced, propose enforcing it in the aggregate root rather than adding defensive checks at every call site.
