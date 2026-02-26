# Task Capture Prompt

Use this with Claude Code CLI to capture and structure a development task.

## Usage

```bash
# Interactive — Claude asks you questions to define the task
claude -p "$(cat shortcuts/capture-task.md)" --allowedTools "Read,Write,Edit,Bash,Glob,Grep"

# With initial description — faster, Claude fills in the structure
claude -p "$(cat shortcuts/capture-task.md) TASK: Add retry logic to payment service API calls" --allowedTools "Read,Write,Edit,Bash,Glob,Grep"
```

## Prompt

You are capturing a development task. Your job is to turn a rough idea into a well-structured task entry and analysis document.

### What to do

1. **Understand the task.** If the user provided a TASK description after this prompt, use it. Otherwise, the task description is missing — ask for it.

2. **Explore the codebase.** Read relevant files to understand the current state. Identify affected components, existing patterns, and dependencies. This grounds the analysis in reality, not assumptions.

3. **Decompose into steps.** If the task is complex (touches 3+ files, involves multiple concerns, or takes more than one session), break it into implementation steps:
   - **Sequential steps**: things that depend on each other and must happen in order.
   - **Parallel steps**: independent pieces that can be worked on simultaneously (via subagents or separate sessions).
   If the task is simple (1-2 steps), skip the decomposition.

4. **Write the todo entry.** Append to `tasks/todo.md` (create if it doesn't exist):

```markdown
## [Short task title]
- **Status**: TODO
- **Priority**: [P0/P1/P2]
- **Branch**: `feature/[slug]` or `fix/[slug]`
- **Analysis**: [tasks/analysis-[slug].md](tasks/analysis-[slug].md)

### Checklist
- [ ] [Concrete step 1]
- [ ] [Concrete step 2]
- [ ] Tests written and passing
- [ ] Code review done
```

5. **Write the analysis document.** Save to `tasks/analysis-[slug].md`:

```markdown
# [Task Title]

## Context
[Why this task exists. Business context, user need, or bug description. 1-2 paragraphs.]

## Scope
[What is included and what is explicitly excluded.]

## Requirements
- [Concrete, verifiable requirement]
- [Each requirement should be testable]

## Technical Approach
[How the implementation will work. Key design decisions, patterns used.]

### Affected Components
- [List of modules, services, or files that will change]

### Dependencies
- [External services, libraries, or other tasks this depends on]

## Implementation Steps

### Sequential Steps
[Steps that must happen in order due to dependencies.]
1. [Step with clear deliverable]
2. [Step that depends on step 1]

### Parallel Steps
[Steps that are independent and can be worked on simultaneously.]
- [ ] [Independent step A] — can run in parallel with B
- [ ] [Independent step B] — can run in parallel with A

(Omit this section for simple 1-2 step tasks.)

## Acceptance Criteria
- [ ] [Checkable criterion that proves the task is done]
- [ ] [Another criterion]
- [ ] Tests pass with required coverage
- [ ] Code review approved

## Risks and Open Questions
- [Known risks, uncertainties, or decisions that need input]
```

6. **Print a summary.** After writing both files, print:
   - The task title
   - File paths created/updated
   - Number of implementation steps (sequential + parallel)
   - A one-line summary of the technical approach

### Rules
- Read the project's `CLAUDE.md` if it exists — follow its standards for naming, structure, and conventions.
- Explore the actual codebase before writing the technical approach. Don't guess at file names or patterns.
- Requirements must be concrete and testable. "Improve performance" is bad. "Response time under 200ms for GET /api/orders" is good.
- Acceptance criteria must be checkable. Each item should have a clear pass/fail.
- If the task is ambiguous, ask clarifying questions before writing. Don't assume.
- Apply SOLID and DDD thinking when relevant — note which principles apply in the technical approach.
