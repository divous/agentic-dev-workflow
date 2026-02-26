# Implementation Roadmap

Phased build plan for the agentic development workflow. For component details, see [workflow-components.md](workflow-components.md).

## Completion Status

| Phase | Status | Components |
|-------|--------|------------|
| Phase 0 | COMPLETE | CLAUDE.md (with SOLID/DDD), GitHub Actions templates |
| Phase 1 | COMPLETE | Code Review Skill, Test Generation Skill, Jira MCP Server |
| Phase 2 | COMPLETE | Bug Triage Skill, GitHub Actions MCP Server, Architecture Review Skill |
| Phase 3 | COMPLETE | Documentation Generation Skill, Security Scan Integration |

All components are built and located in `skills/` directory. MCP servers require `npm install && npm run build` before use.

---

## Phase 0 — Foundation Setup

**Goal**: Configure existing tools so all subsequent phases have a solid base.
**Status**: COMPLETE
**Estimated effort**: 1–2 sessions
**Dependencies**: None

### Tasks

1. **Enhance CLAUDE.md** with Java/Spring Boot and .NET/C# coding standards
   - Add package/namespace naming conventions
   - Add testing patterns and requirements
   - Add git workflow rules (branch naming, commit format)
   - Add code review checklist
   - Define definition of done

2. **Create GitHub Actions workflow templates**
   - Java CI workflow (Maven/Gradle build, JUnit, static analysis)
   - .NET CI workflow (dotnet build, xUnit, StyleCop)
   - Store as reusable templates in `.github/workflows/`

### Success Criteria
- Claude Code generates Java/C# code that follows your conventions without corrections
- CI pipelines run on push for both stacks
- CLAUDE.md contains reviewable, concrete rules (not vague principles)

---

## Phase 1 — Core Skills and Integration

**Goal**: Build the three highest-impact components that form the daily workflow backbone.
**Estimated effort**: 3–5 sessions
**Dependencies**: Phase 0 complete (CLAUDE.md with standards)

### Components

#### 1.1 Code Review Skill (P0)

Build using the `skill-creator` workflow:
1. Define review criteria from CLAUDE.md rules
2. Create SKILL.md with Java and .NET variant instructions
3. Include reference examples of good/bad code for each language
4. Write eval test cases (at least 5 per language: 2 clean code, 3 with issues)
5. Run evals and iterate until accuracy ≥ 90%

**Key risk**: False positives on valid patterns. Mitigate with extensive reference examples.

#### 1.2 Test Generation Skill (P0)

Build using the `skill-creator` workflow:
1. Collect test examples from your existing projects (patterns to follow)
2. Create SKILL.md with JUnit 5 and xUnit patterns
3. Include mock setup templates for both Mockito and Moq
4. Write eval cases: provide source files, assert generated tests compile and cover key paths
5. Iterate on edge case handling (generics, async code, database access)

**Key risk**: Generated tests that compile but don't test meaningful behavior. Mitigate with assertion quality checks in evals.

#### 1.3 Jira MCP Server (P0)

Build using the `mcp-builder` workflow:
1. Research Jira REST API v3 (authentication, rate limits, pagination)
2. Design 7 tools (search, get, create, update, transition, comment, link)
3. Implement in TypeScript using MCP SDK
4. Test with your Jira instance (read-only first, then write operations)
5. Create eval cases for each tool

**Key risk**: Jira API permissions and authentication setup. Test auth early.

### Success Criteria
- Code Review Skill produces useful findings on a real PR (at least 3 valid observations)
- Test Generation Skill creates tests that compile and run for both Java and C# projects
- Jira MCP can search, read, and update issues from Claude Code

---

## Phase 2 — Workflow Acceleration

**Goal**: Close the feedback loop between coding, CI/CD, and project management.
**Estimated effort**: 3–4 sessions
**Dependencies**: Phase 1 complete (especially Jira MCP)

### Components

#### 2.1 Bug Triage Skill (P1)

1. Create stack trace parsing logic for both Java and .NET formats
2. Integrate with Jira MCP for automatic ticket lookup/creation
3. Build eval cases with real stack traces from your projects
4. Add regression test suggestion capability

**Key dependency**: Jira MCP (for linking findings to tickets).

#### 2.2 GitHub Actions MCP Server (P1)

1. Research GitHub Actions REST API (workflow dispatch, runs, logs, artifacts)
2. Design 7 tools (list workflows, trigger, get status, get logs, list runs, cancel, artifacts)
3. Implement in TypeScript
4. Test with your GitHub repositories

**Note**: Some overlap with `gh` CLI. The MCP adds structured JSON responses and log filtering that CLI doesn't provide natively.

#### 2.3 Architecture Review Skill (P1)

1. Build dependency graph reader for Maven/Gradle and .NET solution files
2. Define anti-pattern detection rules (circular deps, layer violations, God classes)
3. Create eval cases with intentionally flawed project structures
4. Iterate on false positive rate

**Key risk**: High complexity. Start with dependency graph analysis only, add pattern detection incrementally.

### Success Criteria
- Bug Triage Skill correctly identifies source file from a stack trace in ≥ 80% of cases
- GitHub Actions MCP can trigger a build and report its result within Claude Code
- Architecture Review Skill identifies at least one real issue in an existing project

---

## Phase 3 — Polish and Completeness

**Goal**: Fill remaining gaps in the workflow for documentation and security.
**Estimated effort**: 2–3 sessions
**Dependencies**: Phase 1 complete (Code Review Skill for integration)

### Components

#### 3.1 Documentation Generation Skill (P2)

1. Build extractors for JavaDoc and C# XML doc comments
2. Add REST API documentation from Spring/ASP.NET annotations
3. Generate Mermaid diagrams for class/module relationships
4. Output Markdown files suitable for GitHub wiki or repo docs

#### 3.2 Security Scan Integration (P2)

1. Define supported tool output formats (SARIF, SpotBugs XML, StyleCop JSON)
2. Build parser and priority ranking logic
3. Add false positive database (common noise patterns to suppress)
4. Integrate with Code Review Skill for remediation suggestions

### Success Criteria
- Doc Generation produces an API reference from a real project that needs ≤ 20% manual editing
- Security Scan surfaces real findings from your projects, ranked by actual severity

---

## Dependency Graph

```
Phase 0: CLAUDE.md + GitHub Actions
    │
    ▼
Phase 1: Code Review ─── Test Generation ─── Jira MCP
    │                         │                  │
    ▼                         ▼                  ▼
Phase 2: Arch Review    Bug Triage ◄──── GH Actions MCP
    │                         │
    ▼                         ▼
Phase 3: Doc Generation    Security Scan
```

Vertical arrows = hard dependency (must complete before starting).
Horizontal arrows within a phase = can be built in parallel.

---

## How to Build Each Component

For **Skills** (Code Review, Test Gen, Bug Triage, Arch Review, Doc Gen, Security Scan):
1. Start a session with Claude Code
2. Invoke the `skill-creator` skill
3. Follow its structured workflow: intent → research → SKILL.md → evals → iterate
4. Test against real code from your projects
5. Deploy to your skills directory

For **MCP Servers** (Jira, GitHub Actions):
1. Start a session with Claude Code
2. Invoke the `mcp-builder` skill
3. Follow its workflow: API research → tool design → implementation → testing
4. Configure authentication (API tokens as environment variables)
5. Register in Claude Code's MCP configuration

---

## Maintenance

After initial build, each component needs periodic updates:

- **CLAUDE.md**: Update when coding standards evolve or new patterns emerge
- **Skills**: Re-run evals after Claude model updates; iterate on false positives
- **MCP servers**: Update when external APIs change (Jira, GitHub)
- **GitHub Actions**: Update when build tools or dependencies change

Use the `tasks/lessons.md` file (from CLAUDE.md workflow) to capture patterns that lead to skill improvements.
