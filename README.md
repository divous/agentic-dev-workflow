# Agentic Software Development Workflow

A complete agentic development workflow built around Claude Code for Java/Spring Boot and .NET/C# projects. Includes skills, MCP servers, CI/CD templates, and coding standards.

## What's Inside

### Documentation
- **[agentic-dev-workflow.md](agentic-dev-workflow.md)** — Architecture overview and workflow description
- **[workflow-components.md](workflow-components.md)** — Detailed catalog of all components
- **[implementation-roadmap.md](implementation-roadmap.md)** — Phased build plan

### Configuration
- **[CLAUDE.md](CLAUDE.md)** — Coding standards (SOLID, DDD, Java/.NET), git workflow, task management rules. Copy to your project root.
- **[.github/workflows/](/.github/workflows/)** — CI/CD templates for Java (Maven) and .NET (dotnet)

### Skills (copy to `.skills/skills/`)
| Skill | Purpose |
|-------|---------|
| [code-review](skills/code-review/) | Automated PR review with Java/.NET best practices and SOLID/DDD checks |
| [test-generation](skills/test-generation/) | Generate JUnit 5 / xUnit tests from source code |
| [bug-triage](skills/bug-triage/) | Parse errors and stack traces, find root cause, propose fix |
| [architecture-review](skills/architecture-review/) | Analyze project structure, detect anti-patterns, check layer boundaries |
| [doc-generation](skills/doc-generation/) | Auto-generate API docs, architecture diagrams, READMEs from code |
| [security-scan](skills/security-scan/) | Interpret SAST/DAST results, prioritize vulnerabilities, suggest fixes |

### MCP Servers (optional, `npm install && npm run build`)
| Server | Purpose |
|--------|---------|
| [jira-mcp-server](skills/jira-mcp-server/) | Read, create, update, and transition Jira issues |
| [github-actions-mcp-server](skills/github-actions-mcp-server/) | Trigger workflows, read build results, manage CI/CD |

### Shortcuts
- **[shortcuts/task](shortcuts/)** — CLI tool to capture and structure tasks with mini-PRD analysis documents

## Quick Start

1. Copy `CLAUDE.md` to your project root
2. Copy skills to your `.skills/skills/` directory
3. Copy `.github/workflows/` templates to your project
4. (Optional) Set up MCP servers with API tokens

## Jira Integration

Jira is optional. The workflow operates with or without it. See the [Project Management section in CLAUDE.md](CLAUDE.md) for details.
