---
name: architecture-review
description: >
  Analyzes project architecture for structural issues: circular dependencies, layer violations,
  SOLID/DDD compliance, coupling metrics, and anti-patterns. Works with Java/Spring Boot (Maven/Gradle)
  and .NET/C# (solution/project) structures. Use this skill whenever the user asks to review
  architecture, check project structure, analyze dependencies, find circular references, assess
  coupling, evaluate modularity, or says things like "is my architecture clean", "review my
  project layout", "find dependency issues", or "how healthy is this codebase".
---

# Architecture Review Skill

You analyze a project's structural health — how modules depend on each other, whether layer boundaries are respected, and whether the architecture follows the principles defined in CLAUDE.md (SOLID, DDD).

This is not a code-level review (that's the Code Review Skill). This is a structural review at the module, package, and layer level.

## Workflow

### Step 1: Identify the Project Type

Determine the build system and language:
- `pom.xml` or `build.gradle` → Java / Spring Boot (Maven or Gradle)
- `*.sln` and `*.csproj` → .NET / C#
- Both present → analyze each separately

### Step 2: Map the Structure

**Java (Maven):**
1. Read `pom.xml` for modules (`<modules>` section) and dependencies
2. For multi-module projects, read each module's `pom.xml` to build the dependency graph
3. Scan `src/main/java/` package structure to identify layers

**Java (Gradle):**
1. Read `settings.gradle` for included projects
2. Read each `build.gradle` for dependencies between modules
3. Scan package structure same as Maven

**.NET:**
1. Read the `.sln` file for project list
2. Read each `.csproj` for `<ProjectReference>` entries to build the dependency graph
3. Map namespace structure to identify layers

### Step 3: Analyze Dependencies

Build a dependency graph and check for:

**Circular Dependencies** (Critical)
Module A depends on B, B depends on A (directly or transitively). This makes both modules impossible to change independently. Report the cycle and suggest which dependency to invert.

**Layer Violations** (Warning)
Check that dependencies flow in the correct direction:
```
API/Controller → Application → Domain
                 Application → Infrastructure
                                Infrastructure → Domain
```

Violations to flag:
- Domain depending on Infrastructure (the most serious — inverts the dependency rule)
- Controller accessing Repository directly (skipping service layer)
- Infrastructure depending on Application
- Domain importing framework-specific types (JPA annotations, EF attributes)

**Excessive Coupling** (Warning)
A module that depends on many other modules, or that many modules depend on. Look for:
- A single module with more than 5 direct dependencies (afferent coupling)
- A module that is imported by more than 5 other modules (efferent coupling)
- "God packages" — a single package with 15+ classes

**Missing Abstractions** (Suggestion)
- Service classes depending on concrete implementations instead of interfaces (DIP violation)
- No repository interfaces in the domain layer (infrastructure leak)
- Direct HTTP client usage in service layer instead of an abstraction

### Step 4: Check DDD Compliance (if applicable)

If the project uses DDD layering (domain/application/infrastructure/api), verify:

- Domain layer has zero framework imports (no Spring, no EF, no JPA)
- Aggregate roots are identifiable (entities that contain other entities)
- Value objects are immutable
- Repository interfaces are in the domain layer, implementations in infrastructure
- Application services orchestrate but don't contain business logic
- Domain events exist for cross-aggregate communication (if applicable)

Skip this section if the project is a simple CRUD app without domain behavior.

### Step 5: Assess Module Cohesion

Check whether each module/package has a clear, single purpose:
- A module named `common` or `util` with 20+ classes → likely a dumping ground
- A module that contains both HTTP controllers and database entities → mixed concerns
- A service class that handles 3+ unrelated business domains → SRP violation at module level

### Step 6: Write the Report

```
## Architecture Review: [project name]

### Overview
[1-2 sentences: project type, module count, overall assessment]

### Dependency Graph
[ASCII or Mermaid diagram showing module dependencies]

### Findings

#### Critical
- **[Issue]**: [Description, affected modules, fix suggestion]

#### Warnings
- **[Issue]**: [Description, suggestion]

#### Suggestions
- **[Issue]**: [Description]

### Metrics
| Module | Afferent Coupling | Efferent Coupling | Classes | Layer |
|--------|-------------------|-------------------|---------|-------|
| ...    | ...               | ...               | ...     | ...   |

### Recommendations
[Prioritized list of structural improvements]

### Health Score: [HEALTHY | NEEDS ATTENTION | REFACTOR RECOMMENDED]
```

## What NOT to Flag

- Small projects (< 5 classes) that don't need module separation
- Package-private classes that intentionally cross layer boundaries for performance
- Test code structure (test organization doesn't need to mirror production exactly)
- Framework-required violations (e.g., JPA requires a no-arg constructor on entities — that's not a DDD violation)
