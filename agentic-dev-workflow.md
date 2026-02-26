# Agentic Software Development Workflow

## Overview

This document describes an agentic development workflow built around Claude Code as the core coding agent. The system augments a solo developer working across Spring Boot/Java and .NET/C# stacks with specialized skills and MCP integrations for GitHub and Jira.

The central idea: Claude Code handles coding tasks directly. Skills extend its judgment for specialized workflows (code review, test generation, bug triage). MCP servers connect it to external systems (Jira, GitHub Actions). The developer stays in control through human-in-the-loop verification.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    DEVELOPER                            │
│                                                         │
│   Request → Claude Code ← Approval/Feedback            │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────────┐
        │            │                │
   ┌────▼────┐  ┌────▼─────┐  ┌──────▼──────┐
   │  SKILLS  │  │   MCPs   │  │  CLI TOOLS  │
   │          │  │          │  │             │
   │ Code Rev │  │ Jira     │  │ gh (GitHub) │
   │ Test Gen │  │ GH Acts  │  │ mvn/gradle  │
   │ Bug Tri  │  │          │  │ dotnet      │
   │ Arch Rev │  │          │  │ git         │
   │ Doc Gen  │  │          │  │             │
   │ Sec Scan │  │          │  │             │
   └────┬─────┘  └────┬─────┘  └──────┬──────┘
        │              │               │
        └──────────────┼───────────────┘
                       │
        ┌──────────────▼──────────────┐
        │     EXTERNAL SYSTEMS        │
        │                             │
        │  GitHub (code, PRs, CI/CD)  │
        │  Jira (tickets, sprints)    │
        │  Build artifacts            │
        └─────────────────────────────┘
```

## Component Categories

### Existing — Use As-Is

| Component | Role |
|-----------|------|
| Claude Code | Core coding agent: reads code, writes code, runs commands, manages git |
| GitHub CLI (`gh`) | PR creation, issue management, workflow dispatch, release management |
| Skill-creator | Meta-skill for building new skills with eval framework |
| MCP-builder | Meta-skill for building MCP servers with best practices |

### Configure — Customize for Your Stack

| Component | What to Do |
|-----------|------------|
| CLAUDE.md | Add Java/.NET coding standards, architecture patterns, project-specific rules |
| GitHub Actions | Create reusable workflow templates for Maven/Gradle and MSBuild pipelines |

### Build — New Skills and MCP Servers

| Component | Type | Priority |
|-----------|------|----------|
| Code Review Skill | Skill | P0 |
| Test Generation Skill | Skill | P0 |
| Jira MCP Server | MCP | P0 |
| Bug Triage Skill | Skill | P1 |
| GitHub Actions MCP Server | MCP | P1 |
| Architecture Review Skill | Skill | P1 |
| Documentation Generation Skill | Skill | P2 |
| Security Scan Integration | Skill | P2 |

## Workflow: End-to-End Example

A typical development cycle using this workflow:

1. **Pick a task** — Developer selects a task from Jira (via MCP), GitHub Issues, or `tasks/todo.md`
2. **Plan and analyze** — Claude Code enters plan mode, reads the codebase, designs an approach, and produces an analysis document (mini-PRD). This document captures context, requirements, technical approach, and acceptance criteria. For complex tasks, it decomposes the work into sequential and parallel implementation steps — each step is independently implementable. The document can be attached to a Jira ticket, GitHub Issue, or kept in `tasks/` as project documentation.
3. **Implement** — Claude Code executes the implementation steps from the analysis. Sequential steps run in order; parallel steps can be delegated to subagents or separate sessions simultaneously. Each step results in a working, testable state.
4. **Generate tests** — Test Generation Skill creates JUnit/xUnit tests for new code
5. **Review** — Code Review Skill checks the changes against best practices
6. **Commit and push** — Claude Code commits with conventional message, pushes to branch
7. **CI/CD** — GitHub Actions runs the build (triggered automatically or via MCP)
8. **Track progress** — Jira MCP transitions the ticket (if configured), or developer updates their tracker manually
9. **Verify** — Developer reviews the PR, approves or requests changes

## Project Management

Jira integration is optional. The workflow operates in two modes:

| Capability | With Jira MCP | Manual (no Jira) |
|------------|---------------|------------------|
| Task selection | `jira_search` for current sprint | GitHub Issues, `tasks/todo.md`, or any tracker |
| Branch naming | `feature/JIRA-123-description` | `feature/description` |
| Commit references | `Refs: JIRA-123` | Omitted |
| Status updates | Automatic via `jira_transition` | Developer updates manually |
| Bug linking | Bug Triage creates/links tickets | Bug Triage reports inline |
| PR descriptions | Links to Jira ticket | Self-contained description |

Both modes produce identical code quality. The Jira MCP adds traceability and automation; the manual mode works with any tracker or no tracker at all.

## Autonomy Spectrum

| Action | Autonomy Level |
|--------|---------------|
| Code generation | Autonomous (developer reviews output) |
| Test generation | Autonomous (developer reviews output) |
| PR comments / code review findings | Autonomous |
| Git commit and push | Human approval required |
| Ticket status transitions (if Jira configured) | Human approval required |
| CI/CD pipeline triggers | Autonomous (read-only); Human approval for deployment |
| Security finding remediation | Human approval required |
| Architecture change proposals | Human approval required |

## Multi-Stack Strategy

Both Java/Spring Boot and .NET/C# share the same workflow structure. The divergence happens at the tool level:

| Concern | Java / Spring Boot | .NET / C# |
|---------|-------------------|-----------|
| Build system | Maven or Gradle | MSBuild / dotnet CLI |
| Test framework | JUnit 5 + Mockito | xUnit + Moq |
| Code standards | Checkstyle, SpotBugs | StyleCop, Roslyn analyzers |
| Package management | Maven Central | NuGet |
| CI/CD | GitHub Actions (Java setup) | GitHub Actions (.NET setup) |
| Documentation | JavaDoc | XML doc comments |

Skills handle this through parameterized variants — a single Code Review Skill knows both Java and C# patterns and selects the right ruleset based on the project context.

## Configuration: CLAUDE.md

The `CLAUDE.md` file in your project root is the central configuration for Claude Code behavior. It should contain:

- Coding standards for your specific projects
- Architecture patterns to follow (e.g., hexagonal, CQRS, layered)
- Naming conventions per language
- Testing requirements (coverage targets, test patterns)
- Git workflow rules (branch naming, commit message format)
- Review criteria (what the Code Review Skill checks)

See [workflow-components.md](workflow-components.md) for component details.
See [implementation-roadmap.md](implementation-roadmap.md) for the build plan.
