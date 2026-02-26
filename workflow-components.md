# Workflow Components Catalog

Detailed specification of each component in the agentic development workflow. For architecture overview, see [agentic-dev-workflow.md](agentic-dev-workflow.md).

---

## EXISTING Components

### Claude Code — Core Coding Agent

**Purpose**: The primary agent that reads codebases, writes code, runs commands, manages git, and orchestrates other tools.

**Why it matters**: This is the foundation. Every other component extends Claude Code's capabilities. Without customization, it already handles 70% of development tasks.

**Capabilities**:
- Read and write files across entire projects
- Execute shell commands (build, test, lint, deploy)
- Git operations (commit, branch, push, PR creation via `gh`)
- Multi-file refactoring with codebase-wide understanding
- Plan mode for complex tasks with verification loops
- Subagent delegation for parallel work

**Configuration**: Controlled via `CLAUDE.md` in the project root. This file defines coding standards, architecture patterns, and workflow rules that Claude Code follows.

**No build required** — already available.

---

### GitHub CLI (`gh`) — PR and Issue Management

**Purpose**: Command-line interface for GitHub operations. Claude Code uses this directly for PR creation, issue management, and workflow dispatch.

**Why it matters**: Eliminates context-switching between terminal and browser. Claude Code can create PRs, read review comments, and trigger workflows without leaving the development session.

**Key commands used in the workflow**:
- `gh pr create` — create pull requests with structured descriptions
- `gh pr view` / `gh pr list` — read PR status and comments
- `gh issue create` / `gh issue list` — manage issues
- `gh workflow run` — trigger CI/CD pipelines
- `gh run view` — check build status and logs
- `gh api` — raw API access for advanced operations

**No build required** — pre-installed, authenticate with `gh auth login`.

---

### Skill-Creator and MCP-Builder — Meta-Skills

**Purpose**: Built-in skills for creating new skills and MCP servers. These are the tools we use to build everything else.

**Why it matters**: Provides a structured framework with eval testing, benchmarking, and iterative improvement. Prevents ad-hoc, untested skill creation.

**Skill-Creator workflow**:
1. Capture intent (what the skill should do)
2. Interview and research (understand requirements)
3. Write SKILL.md (instructions, examples, references)
4. Test with eval framework (assertions, benchmarks)
5. Iterate until quality targets are met

**MCP-Builder workflow**:
1. Research the external API (endpoints, auth, rate limits)
2. Design tool interface (inputs, outputs, error handling)
3. Implement in TypeScript or Python
4. Test with evaluation cases
5. Package for deployment (stdio or HTTP transport)

**No build required** — available as skills in the current environment.

---

## CONFIGURE Components

### CLAUDE.md Enhancement

**Status**: Configure
**Purpose**: Extend the existing CLAUDE.md with Java/.NET-specific coding standards, architecture patterns, and project rules.
**Why it matters**: Makes Claude Code's output match your specific conventions from the first generation. Reduces review friction.
**Complexity**: Low
**Priority**: P0

**What to add**:

Java / Spring Boot section:
- Package naming conventions (e.g., `com.company.module.layer`)
- Spring Boot patterns (constructor injection, `@Service`/`@Repository` stereotypes)
- Exception handling strategy (custom exceptions, `@ControllerAdvice`)
- Testing patterns (sliced tests: `@WebMvcTest`, `@DataJpaTest`)
- Logging standards (SLF4J, structured logging format)
- Maven/Gradle conventions (module structure, dependency management)

.NET / C# section:
- Namespace conventions (e.g., `Company.Module.Layer`)
- Dependency injection patterns (built-in DI, interface registration)
- Exception handling (middleware, `ProblemDetails`)
- Testing patterns (xUnit conventions, `IClassFixture`, `Theory`)
- Logging standards (ILogger, structured logging)
- Project structure (solution/project organization)

Common section:
- Git workflow (branch naming: `feature/JIRA-123-description`, commit format)
- PR description template
- Code review checklist
- Definition of done

---

### GitHub Actions Integration

**Status**: Configure
**Purpose**: Create reusable workflow templates for both Java and .NET CI/CD pipelines.
**Why it matters**: Standardized CI/CD reduces build failures and makes Claude Code's GitHub Actions MCP more effective.
**Complexity**: Low
**Priority**: P0

**Templates to create**:

Java workflow (`.github/workflows/java-ci.yml`):
- Build with Maven/Gradle
- Run JUnit tests with coverage report
- Static analysis (Checkstyle, SpotBugs)
- Dependency vulnerability scan
- Artifact publish (optional)

.NET workflow (`.github/workflows/dotnet-ci.yml`):
- Build with dotnet CLI
- Run xUnit tests with coverage report
- Static analysis (StyleCop, Roslyn)
- NuGet vulnerability scan
- Artifact publish (optional)

---

## BUILD Components

### Code Review Skill

**Status**: Build
**Purpose**: Automated code review that checks PRs against language-specific best practices and project conventions defined in CLAUDE.md.
**Why it matters**: Solo dev lacks a second pair of eyes. This skill catches common issues before CI and enforces consistency.
**Complexity**: Medium
**Priority**: P0

**Inputs**:
- Changed files (from git diff or PR)
- Project language (auto-detected from file extensions)
- CLAUDE.md rules (loaded automatically)

**Outputs**:
- Markdown report with findings categorized by severity (error, warning, suggestion)
- Specific line references with proposed fixes
- Summary score (pass/warn/fail)

**Java-specific checks**:
- Spring Boot anti-patterns (field injection, missing `@Transactional` boundaries)
- Null safety (Optional usage, nullable annotations)
- Resource management (try-with-resources)
- Test quality (assertions per test, mocking best practices)

**.NET-specific checks**:
- Async/await patterns (missing `ConfigureAwait`, fire-and-forget)
- Null safety (nullable reference types, null checks)
- IDisposable handling (using statements)
- Test quality (Arrange-Act-Assert structure, theory data)

**Dependencies**: CLAUDE.md with coding standards configured.

---

### Test Generation Skill

**Status**: Build
**Purpose**: Generate unit and integration tests from source code, following project testing conventions.
**Why it matters**: Test writing is the most common task solo devs skip under time pressure. Auto-generation ensures coverage without the time cost.
**Complexity**: High
**Priority**: P0

**Inputs**:
- Source file(s) to test
- Test coverage target (optional, default: 80%)
- Test type (unit, integration, or both)

**Outputs**:
- Test class file(s) in the correct test directory
- Test follows project naming conventions (e.g., `ClassNameTest.java` or `ClassNameTests.cs`)
- Mocks for external dependencies
- Edge cases and error paths covered

**Java variant**:
- JUnit 5 with `@Test`, `@ParameterizedTest`, `@Nested`
- Mockito for mocking (`@Mock`, `@InjectMocks`, `when().thenReturn()`)
- AssertJ or Hamcrest assertions
- Spring Boot test slices where applicable

**.NET variant**:
- xUnit with `[Fact]`, `[Theory]`, `[InlineData]`
- Moq for mocking (`Mock<T>`, `Setup().Returns()`)
- FluentAssertions
- `WebApplicationFactory` for integration tests

**Dependencies**: None (works standalone).

---

### Jira MCP Server (Optional)

**Status**: Build
**Purpose**: Connect Claude Code to Jira for reading, creating, and updating tickets. Enables seamless project management integration within the development workflow.
**Why it matters**: Eliminates tab-switching to Jira. Claude Code can read ticket details for context, update status after completing work, and link PRs to issues — all from the terminal.
**Optional**: The entire workflow functions without Jira. Without it, use GitHub Issues, `tasks/todo.md`, or any preferred tracker. Branch names omit ticket IDs and commits omit `Refs:` lines. All skills (Bug Triage, Code Review, etc.) work independently of Jira.
**Complexity**: Medium
**Priority**: P0 (if using Jira) / Skip (if not)

**Tools to expose**:

| Tool | Description | Inputs | Outputs |
|------|-------------|--------|---------|
| `jira_search` | Search issues with JQL | JQL query string, max results | List of issues (key, summary, status, assignee) |
| `jira_get_issue` | Get full issue details | Issue key (e.g., PROJ-123) | Full issue with description, comments, attachments, linked issues |
| `jira_create_issue` | Create a new issue | Project, type, summary, description, priority | Created issue key and URL |
| `jira_update_issue` | Update issue fields | Issue key, fields to update | Confirmation |
| `jira_transition` | Change issue status | Issue key, target status | Confirmation |
| `jira_add_comment` | Add a comment to an issue | Issue key, comment body | Confirmation |
| `jira_link_issue` | Link issue to PR or other issue | Issue key, link type, target | Confirmation |

**Authentication**: Jira API token (stored as environment variable `JIRA_API_TOKEN`).
**Transport**: stdio (local) for development, HTTP for shared use.
**Dependencies**: Jira Cloud or Server instance with API access.

---

### Bug Triage Skill

**Status**: Build
**Purpose**: Takes an error message or stack trace, locates the relevant source code, analyzes the root cause, and proposes a fix.
**Why it matters**: Error investigation is time-consuming. This skill automates the detective work — parsing the stack trace, finding the file, understanding the context, and drafting a fix.
**Complexity**: Medium
**Priority**: P1

**Inputs**:
- Error message or stack trace (pasted text or log file)
- Optional: repository path if not current directory

**Outputs**:
- Identified source file(s) and line numbers
- Root cause analysis (1-2 paragraphs)
- Proposed fix (code diff)
- Related Jira ticket suggestion (if Jira MCP is available)
- Regression test suggestion

**Java stack trace parsing**:
- Fully qualified class names → file paths
- Spring framework exception chains (nested causes)
- Common Spring Boot errors (bean creation, dependency injection, database)

**.NET stack trace parsing**:
- Namespace.Class.Method → file paths
- ASP.NET Core middleware pipeline errors
- Entity Framework exceptions (migration, query, connection)

**Dependencies**: Jira MCP (optional, for linking); Code Review Skill (optional, for validating fix).

---

### GitHub Actions MCP Server

**Status**: Build
**Purpose**: Programmatic access to GitHub Actions for triggering workflows, reading build results, and managing workflow runs.
**Why it matters**: Claude Code can trigger builds after pushing, read failure logs, and report results — closing the feedback loop without leaving the terminal.
**Complexity**: Medium
**Priority**: P1

**Tools to expose**:

| Tool | Description | Inputs | Outputs |
|------|-------------|--------|---------|
| `gha_list_workflows` | List available workflows | Repo (owner/name) | Workflow list (id, name, state) |
| `gha_trigger_workflow` | Dispatch a workflow run | Repo, workflow ID, branch, inputs | Run ID |
| `gha_get_run` | Get run status and details | Run ID | Status, conclusion, duration, URL |
| `gha_get_run_logs` | Download run logs | Run ID | Log text (filtered for errors) |
| `gha_list_runs` | List recent runs | Repo, optional branch/status filter | Run list with status |
| `gha_cancel_run` | Cancel a running workflow | Run ID | Confirmation |
| `gha_get_artifacts` | List build artifacts | Run ID | Artifact list (name, size, URL) |

**Authentication**: GitHub token (same as `gh` CLI, `GITHUB_TOKEN`).
**Note**: Some of these operations overlap with `gh` CLI. The MCP server adds structured output and filtering that raw CLI commands don't provide.
**Dependencies**: GitHub repository with Actions configured.

---

### Architecture Review Skill

**Status**: Build
**Purpose**: Analyzes project structure, dependency graphs, and code patterns to detect architectural anti-patterns and suggest improvements.
**Why it matters**: Solo devs lack the team code review that catches architectural drift. This skill provides periodic health checks on project structure.
**Complexity**: High
**Priority**: P1

**Inputs**:
- Project root directory
- Optional: focus area (specific module, package, or namespace)
- Optional: architecture style (hexagonal, layered, CQRS)

**Outputs**:
- Dependency graph summary (which modules depend on which)
- Anti-pattern findings (circular dependencies, God classes, deep nesting)
- Layer violation detection (e.g., controller calling repository directly)
- Coupling metrics (afferent/efferent coupling per module)
- Recommendations with specific refactoring suggestions

**Java analysis**:
- Maven/Gradle module dependency graph
- Package structure analysis (layer boundaries)
- Spring component scanning scope
- Bean dependency chains

**.NET analysis**:
- Solution/project dependency graph
- Namespace structure analysis
- DI registration completeness
- Assembly reference analysis

**Dependencies**: None (works standalone, reads project files directly).

---

### Documentation Generation Skill

**Status**: Build
**Purpose**: Auto-generates API documentation, architecture diagrams, and README content from source code.
**Why it matters**: Documentation is the first thing solo devs neglect. Auto-generation keeps docs in sync with code without manual effort.
**Complexity**: Medium
**Priority**: P2

**Inputs**:
- Source directory or specific files
- Documentation type (API reference, architecture overview, README)
- Output format (Markdown, HTML)

**Outputs**:
- API reference with method signatures, parameters, return types, and descriptions
- Architecture diagram (Mermaid or ASCII)
- README sections (setup, usage, API overview)

**Java**: Extracts from JavaDoc comments, Spring REST annotations (`@GetMapping`, `@PostMapping`), and OpenAPI annotations.
**.NET**: Extracts from XML doc comments, ASP.NET Core attribute routing, and Swagger annotations.

**Dependencies**: None.

---

### Security Scan Integration

**Status**: Build
**Purpose**: Wraps SAST/DAST tool output and translates findings into actionable, prioritized recommendations within Claude Code.
**Why it matters**: Security scanning tools produce noisy reports. This skill filters, prioritizes, and explains findings so a solo dev can act on them without security expertise.
**Complexity**: Medium
**Priority**: P2

**Inputs**:
- Scan results file (SARIF format preferred, or tool-specific format)
- OR: trigger a scan using installed tools (SpotBugs, Checkstyle, Roslyn, dotnet security audit)

**Outputs**:
- Prioritized finding list (critical → low)
- Each finding: location, explanation, remediation code snippet
- False positive indicators (common false positives flagged)
- Summary statistics (total findings by category)

**Java tools**: SpotBugs, Checkstyle, OWASP Dependency-Check, PMD
**.NET tools**: StyleCop, Roslyn Security Analyzers, dotnet audit, SonarQube (if available)

**Dependencies**: Respective scan tools installed in the CI/CD pipeline or locally.

---

## Component Interaction Map

```
Code Review ──────► CLAUDE.md (reads rules)
Test Generation ──► Code Review (validates generated tests)
Bug Triage ──────?► Jira MCP (creates/links tickets — optional)
Bug Triage ───────► Code Review (validates proposed fix)
GH Actions MCP ──► Bug Triage (feeds build failure logs)
Arch Review ──────► Documentation Gen (feeds structure info)
Security Scan ────► Bug Triage (feeds vulnerability details)

Legend: ──► required dependency, ──?► optional dependency
```

See [implementation-roadmap.md](implementation-roadmap.md) for the build sequence.
