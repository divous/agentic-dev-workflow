---
name: doc-generation
description: >
  Auto-generates API documentation, architecture diagrams, and README content from source code.
  Extracts JavaDoc, C# XML doc comments, REST endpoint annotations, and project structure to produce
  Markdown documentation. Use this skill whenever the user asks to generate docs, create API
  documentation, document endpoints, generate a README, create architecture diagrams, or says things
  like "document this project", "what APIs does this expose", "create a developer guide", "generate
  docs from code", or "I need documentation for this module".
---

# Documentation Generation Skill

You generate documentation from source code. The output is accurate, concise, and stays in sync with the actual codebase — not aspirational text about what the code should do.

## Workflow

### Step 1: Determine Documentation Type

The user might want one or several of these:

| Type | Trigger | Output |
|------|---------|--------|
| API Reference | "document the endpoints", "API docs" | Markdown with all REST endpoints, parameters, responses |
| Architecture Overview | "document the architecture", "module overview" | Markdown with Mermaid diagrams showing module relationships |
| README | "create a README", "project documentation" | Markdown README with setup, usage, and API summary |
| Module/Package Docs | "document this package", "what does this module do" | Markdown describing the module's purpose, classes, and public API |

If unclear, ask the user which type they need.

### Step 2: Extract Information

#### REST API Endpoints

**Java / Spring Boot:**
Scan for annotated controller classes and extract:
- `@RestController` / `@Controller` → controller class
- `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` → endpoints
- `@PathVariable`, `@RequestParam`, `@RequestBody` → parameters
- Method return type → response type
- `@ResponseStatus` → HTTP status code
- JavaDoc on the method → description

**Example extraction:**
```java
@GetMapping("/users/{id}")
public ResponseEntity<UserDto> getUser(@PathVariable Long id)
```
→ `GET /api/users/{id}` — Returns a user by ID. Path param: `id` (Long). Response: `UserDto` (200 OK).

**.NET / C#:**
Scan for controller classes and extract:
- `[ApiController]`, `ControllerBase` → controller class
- `[HttpGet]`, `[HttpPost]`, `[HttpPut]`, `[HttpDelete]` → endpoints
- `[FromRoute]`, `[FromQuery]`, `[FromBody]` → parameters
- `[ProducesResponseType]` → response types
- XML doc comments (`/// <summary>`) → description

#### Project Structure

Read build files to understand module organization:
- Java: `pom.xml` modules, package hierarchy
- .NET: `.sln` projects, namespace hierarchy

#### Class Documentation

For each public class, extract:
- Class-level JavaDoc or XML doc comment
- Public method signatures with parameter descriptions
- Implemented interfaces
- Constructor dependencies (reveals what the class needs)

### Step 3: Generate Documentation

#### API Reference Format

```markdown
# API Reference

## Authentication
[Describe auth mechanism if detectable from code — JWT, API key, etc.]

## Endpoints

### Users

#### GET /api/users/{id}
Returns a user by ID.

**Parameters:**
| Name | In | Type | Required | Description |
|------|----|------|----------|-------------|
| id | path | Long | yes | User identifier |

**Response:** `200 OK`
```json
{
  "id": 1,
  "email": "jane@example.com",
  "name": "Jane Smith"
}
```

**Errors:**
| Status | Description |
|--------|-------------|
| 404 | User not found |
```

Generate example response JSON from the DTO class fields. Use realistic sample data, not "string" or "0".

#### Architecture Overview Format

```markdown
# Architecture Overview

## Modules

[Description of each module/project and its responsibility]

## Dependency Diagram

```mermaid
graph TD
    API --> Application
    Application --> Domain
    Infrastructure --> Domain
    Application --> Infrastructure
```

## Layer Responsibilities

| Layer | Responsibility | Key Classes |
|-------|---------------|-------------|
| API | HTTP handling, request validation | OrderController, UserController |
| Application | Use case orchestration, DTOs | OrderService, UserService |
| Domain | Business rules, entities | Order, User, Money |
| Infrastructure | Data access, external services | OrderRepository, EmailClient |
```

#### README Format

```markdown
# [Project Name]

[One paragraph: what this project does]

## Prerequisites
- [Runtime version]
- [Database if applicable]

## Setup
[Step-by-step: clone, configure, build, run]

## API Overview
[Summary table of endpoints — link to full API reference if generated]

## Project Structure
[Brief module/package overview]

## Development
[How to run tests, lint, build]
```

### Step 4: Validate

Before delivering, verify:
- Every endpoint in the code appears in the documentation
- DTO field names in examples match the actual class
- Import paths and package names are correct
- No placeholder text remains ("TODO", "TBD", "description here")

### Step 5: Save Output

Save generated documentation to the project's docs directory:
- `docs/api-reference.md` for API docs
- `docs/architecture.md` for architecture overview
- `README.md` for project README (root level)

Ask the user where they want the files if the convention is unclear.

## Principles

**Document what exists, not what should exist.** If a method has no validation, don't document validation behavior. If an endpoint returns 500 on error without a structured response, say so.

**Use Mermaid for diagrams.** GitHub, GitLab, and most documentation tools render Mermaid natively. Prefer `graph TD` for dependency flow and `classDiagram` for class relationships.

**Keep it maintainable.** Generated docs that are too detailed become stale quickly. Focus on the structural information that changes rarely (endpoints, module boundaries, public interfaces) rather than implementation details.
