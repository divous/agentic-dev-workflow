## Workflow Orchestration

### 1. Plan Mode Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately - don't keep pushing
- Use plan mode for verification steps, not just building
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy
- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One task per subagent for focused execution

### 3. Self-Improvement Loop
- After ANY correction from the user: update `tasks/lessons.md` with the pattern
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until mistake rate drops
- Review lessons at session start for relevant project

### 4. Verification Before Done
- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run tests, check logs, demonstrate correctness

### 5. Demand Elegance (Balanced)
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes - don't over-engineer
- Challenge your own work before presenting it

### 6. Autonomous Bug Fixing
- When given a bug report: just fix it. Don't ask for hand-holding
- Point at logs, errors, failing tests - then resolve them
- Zero context switching required from the user
- Go fix failing CI tests without being told how

## Task Management

1. **Plan First**: Write plan to `tasks/todo.md` with checkable items
2. **Produce Analysis Document**: Generate a mini-PRD markdown document for the task (see below)
3. **Verify Plan**: Check in before starting implementation
4. **Track Progress**: Mark items complete as you go
5. **Explain Changes**: High-level summary at each step
6. **Document Results**: Add review section to `tasks/todo.md`
7. **Capture Lessons**: Update `tasks/lessons.md` after corrections

### Analysis Document (Mini-PRD)

During the Plan step, produce a markdown document that serves as a portable task specification. This document can be attached to a Jira ticket (via comment or description update), added to a GitHub Issue, or kept in `tasks/` for reference.

Save to `tasks/analysis-<short-slug>.md` (e.g., `tasks/analysis-order-validation.md`).

**Template:**

```markdown
# [Task Title]

## Context
[Why this task exists. Business context, user need, or bug description. 1-2 paragraphs.]

## Scope
[What is included and what is explicitly excluded from this task.]

## Requirements
- [Concrete, verifiable requirement]
- [Each requirement should be testable]

## Technical Approach
[How the implementation will work. Key design decisions, patterns used, components affected.]

### Affected Components
- [List of modules, services, or files that will change]

### Dependencies
- [External services, libraries, or other tasks this depends on]

## Implementation Steps
[Break the work into concrete, independently implementable steps. Each step should be small enough to complete in one session and result in a working, testable state.]

### Sequential Steps
[Steps that must happen in order due to dependencies.]
1. [Step with clear deliverable]
2. [Step that depends on step 1]

### Parallel Steps
[Steps that are independent and can be worked on simultaneously via subagents or separate sessions.]
- [ ] [Independent step A] — can run in parallel with B
- [ ] [Independent step B] — can run in parallel with A

If the task is simple (1-2 steps), skip this section.

## Acceptance Criteria
- [ ] [Checkable criterion that proves the task is done]
- [ ] [Another criterion]
- [ ] Tests pass with required coverage
- [ ] Code review approved

## Risks and Open Questions
- [Known risks, uncertainties, or decisions that need stakeholder input]
```

**Usage:**
- With Jira MCP: attach as a comment via `jira_add_comment` or update the ticket description via `jira_update_issue`
- Without Jira: keep in `tasks/` directory, paste into GitHub Issue, or share manually
- The document should be written before implementation starts — it captures the analysis, not the result

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Impact minimal code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
- **Minimal Impact**: Changes should only touch what's necessary. Avoid introducing bugs.

---

## SOLID Principles

Apply these principles by default in all code. If a situation arises where following a principle would add complexity without clear benefit (e.g., creating an interface for a class that will never have a second implementation, or splitting a simple CRUD service into multiple classes), flag it and ask before breaking the principle.

### Single Responsibility (SRP)
Each class has one reason to change. A service that handles both order processing and email notifications should be split. Controllers handle HTTP concerns only. Services handle business logic only. Repositories handle data access only.

### Open/Closed (OCP)
Extend behavior through new classes or implementations, not by modifying existing ones. Use strategy pattern, decorator pattern, or dependency injection to add new behavior. When adding a new payment method, create a new `PaymentProcessor` implementation rather than adding if/else branches to an existing class.

### Liskov Substitution (LSP)
Subtypes must be substitutable for their base types without breaking behavior. If a method accepts `IRepository<T>`, any implementation must fulfill the full contract — no throwing `NotImplementedException` on inherited methods. Prefer composition over inheritance when substitutability is awkward.

### Interface Segregation (ISP)
Clients should not depend on methods they don't use. Split large interfaces into focused ones. Instead of `IUserService` with 15 methods, consider `IUserReader`, `IUserWriter`, `IUserAuthenticator` — but only when different consumers genuinely use different subsets. Don't over-split if the same consumers always use all methods.

### Dependency Inversion (DIP)
High-level modules depend on abstractions, not concrete implementations. Service classes depend on interfaces (`IOrderRepository`), not concrete classes (`SqlOrderRepository`). This is enforced through constructor injection in both Spring Boot and .NET.

### When NOT to Apply SOLID
Flag and ask before proceeding if:
- The code is a simple utility or helper with no dependencies (SRP overkill)
- There will only ever be one implementation and an interface adds noise (DIP/ISP overkill)
- The abstraction layer would be a pass-through with no logic (OCP overkill)
- The project is a prototype or throwaway script

---

## Domain-Driven Design (DDD)

Apply DDD patterns when the domain has meaningful business logic. For simple CRUD applications with little behavior beyond data storage, DDD adds overhead without value — flag this and ask.

### When DDD Applies
- Business rules that go beyond validation (e.g., order total calculations, status transition rules, pricing logic)
- Multiple aggregates that interact through defined boundaries
- Domain language that differs from the database schema
- Complex state transitions or workflows

### Core Building Blocks

**Entities**: Objects with identity that persists across state changes. An `Order` is the same order regardless of status changes. Entities contain behavior, not just data — `order.cancel()` enforces cancellation rules, not a service method.

**Value Objects**: Immutable objects defined by their attributes, not identity. `Money(100, "EUR")`, `EmailAddress("user@example.com")`, `DateRange(start, end)`. Use them to replace primitive obsession — a `price` field should be `Money`, not `BigDecimal`.

**Aggregates**: Clusters of entities and value objects with a root entity that controls access. External code references the aggregate root only. An `Order` aggregate contains `OrderLine` items — outside code never modifies `OrderLine` directly, it goes through `Order.addItem()`.

**Repositories**: Provide collection-like access to aggregates. One repository per aggregate root. `OrderRepository` returns `Order` aggregates, not individual `OrderLine` records.

**Domain Services**: Business logic that doesn't naturally belong to a single entity. `PricingService.calculateDiscount(order, customer)` operates across two aggregates.

**Domain Events**: Record that something meaningful happened. `OrderPlacedEvent`, `PaymentReceivedEvent`. Use for decoupling — the order module raises `OrderPlacedEvent`, the notification module listens and sends emails.

### Layered Architecture with DDD

Java (Spring Boot):
```
com.company.module/
├── domain/              # Entities, value objects, domain services, domain events
│   ├── model/           # Aggregate roots, entities, value objects
│   ├── service/         # Domain services (pure business logic)
│   ├── event/           # Domain events
│   └── repository/      # Repository interfaces (not implementations)
├── application/         # Use cases, orchestration, DTOs
│   ├── service/         # Application services (coordinate domain objects)
│   ├── dto/             # Input/output DTOs
│   └── mapper/          # DTO ↔ domain mappers
├── infrastructure/      # Implementations of domain interfaces
│   ├── persistence/     # JPA repository implementations, entities
│   └── external/        # External service clients
└── api/                 # Controllers, REST endpoints
```

.NET (C#):
```
Company.Module.Domain/          # Entities, value objects, domain services
Company.Module.Application/     # Use cases, DTOs, interfaces
Company.Module.Infrastructure/  # EF Core, external clients
Company.Module.Api/             # Controllers, middleware
```

### Rules
- Domain layer has zero dependencies on infrastructure, frameworks, or external libraries (except language standard library)
- Application layer orchestrates domain objects but contains no business rules itself
- Infrastructure implements interfaces defined in the domain layer
- Never pass JPA/EF entities across layer boundaries — map to domain objects or DTOs
- Aggregate roots enforce all invariants for their cluster of objects
- Repositories return domain objects, not database entities

### When NOT to Apply DDD
Flag and ask before proceeding if:
- The module is pure CRUD with no business logic beyond validation
- The domain model would mirror the database schema 1:1 with no behavior
- The bounded context is trivial (e.g., a settings/config module)
- Adding DDD layers would triple the code for a simple feature

---

## Java / Spring Boot Standards

### Project Structure
```
src/main/java/com/company/module/
├── config/          # @Configuration classes
├── controller/      # @RestController (thin, delegates to service)
├── service/         # @Service (business logic)
├── repository/      # @Repository (data access)
├── model/
│   ├── entity/      # JPA entities
│   ├── dto/         # Data transfer objects
│   └── mapper/      # Entity ↔ DTO mappers
├── exception/       # Custom exceptions + @ControllerAdvice
└── util/            # Stateless utilities
```

### Coding Rules
- Constructor injection only. No `@Autowired` on fields.
- Every public method in `@Service` layer has a unit test.
- Use `Optional<T>` for nullable returns. Never return null from a method.
- Use `@Transactional` at service layer, not repository or controller.
- DTOs for all API input/output. Never expose entities in controllers.
- Validate inputs with `@Valid` and Bean Validation annotations.
- Custom exceptions extend a base `ApplicationException`. Use `@ControllerAdvice` for global handling.
- Logging: SLF4J with structured format. Log at method entry/exit for service layer. No `System.out.println`.

### Naming Conventions
- Packages: `com.company.module.layer` (lowercase, singular)
- Classes: `PascalCase` — `UserService`, `OrderController`, `PaymentRepository`
- Methods: `camelCase` — `findByEmail()`, `createOrder()`, `validatePayment()`
- Constants: `UPPER_SNAKE_CASE`
- DTOs: suffix with `Dto` — `UserDto`, `CreateOrderDto`
- Entities: no suffix — `User`, `Order`, `Payment`
- Test classes: suffix with `Test` — `UserServiceTest`

### Testing (JUnit 5 + Mockito)
- Test naming: `methodName_scenario_expectedResult` (e.g., `findByEmail_existingUser_returnsUser`)
- Use `@Nested` for grouping related tests within a class
- Use `@ParameterizedTest` for data-driven tests
- Mock external dependencies with `@Mock` + `@InjectMocks`
- Use `@WebMvcTest` for controller tests, `@DataJpaTest` for repository tests
- Minimum 80% line coverage for service layer
- Every bug fix includes a regression test

### Build
- Maven preferred (Gradle acceptable). Multi-module for large projects.
- `mvn verify` must pass before any commit.
- Dependency versions managed in parent POM `<dependencyManagement>`.

---

## .NET / C# Standards

### Project Structure
```
Solution/
├── src/
│   ├── Company.Module.Api/           # ASP.NET Core host, controllers
│   ├── Company.Module.Application/   # Services, interfaces, DTOs
│   ├── Company.Module.Domain/        # Entities, value objects, domain logic
│   └── Company.Module.Infrastructure/# EF Core, external service clients
└── tests/
    ├── Company.Module.UnitTests/
    └── Company.Module.IntegrationTests/
```

### Coding Rules
- Constructor injection via built-in DI. Register services in `Program.cs` or extension methods.
- Enable nullable reference types (`<Nullable>enable</Nullable>`). No suppression operators (`!`) without justification.
- Use `async/await` consistently. Never `Task.Result` or `.Wait()` (deadlock risk). Always pass `CancellationToken`.
- Use `IDisposable`/`IAsyncDisposable` with `using` statements. No manual `Dispose()` calls.
- DTOs for all API contracts. Never expose EF entities in controllers.
- Use `FluentValidation` or DataAnnotations for input validation.
- Return `ProblemDetails` for error responses (RFC 7807).
- Logging: `ILogger<T>` with structured logging. Use log levels consistently (Debug/Info/Warning/Error).

### Naming Conventions
- Namespaces: `Company.Module.Layer` (PascalCase, singular)
- Classes: `PascalCase` — `UserService`, `OrderController`
- Methods: `PascalCase` — `FindByEmailAsync()`, `CreateOrderAsync()`
- Private fields: `_camelCase` — `_userRepository`, `_logger`
- Interfaces: prefix with `I` — `IUserService`, `IOrderRepository`
- Async methods: suffix with `Async` — `GetUserAsync()`, `SaveChangesAsync()`
- DTOs: suffix with `Dto` — `UserDto`, `CreateOrderDto`
- Test classes: suffix with `Tests` — `UserServiceTests`

### Testing (xUnit + Moq)
- Test naming: `MethodName_Scenario_ExpectedResult`
- Use `[Fact]` for single cases, `[Theory]` + `[InlineData]` for parameterized
- Use `[Collection]` to share expensive fixtures
- Mock with `Moq`: `Mock<IService>`, `Setup().ReturnsAsync()`
- Use `WebApplicationFactory<Program>` for integration tests
- Use `FluentAssertions` for readable assertions
- Minimum 80% line coverage for Application layer
- Every bug fix includes a regression test

### Build
- Use `dotnet` CLI. Solutions with multiple projects.
- `dotnet test` must pass before any commit.
- Package versions managed via `Directory.Packages.props` (central package management).

---

## Git Workflow

### Branch Naming
- Feature: `feature/TICKET-123-short-description` or `feature/short-description`
- Bug fix: `fix/TICKET-456-short-description` or `fix/short-description`
- Hotfix: `hotfix/TICKET-789-short-description` or `hotfix/short-description`
- Chore: `chore/short-description`

Use ticket IDs (e.g., JIRA-123) when a ticket tracker is configured. Otherwise use descriptive names.

### Commit Message Format
```
type(scope): short description

Optional longer explanation of what and why.

Refs: TICKET-123 (if ticket tracker is used)
```
Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`

### PR Rules
- Title: `type(scope): description` (matches commit format)
- Description must include: what changed, why, how to test
- Link ticket in description (if ticket tracker is used)
- All CI checks must pass before merge
- Squash merge to main

---

## Project Management

Jira integration is optional. The workflow supports two modes:

**With Jira MCP** (when configured):
- Tickets are read, updated, and transitioned automatically via MCP tools
- Branch names and commits reference Jira ticket IDs
- PRs link to Jira tickets
- Bug Triage Skill creates/links Jira tickets for findings

**Without Jira (manual workflow):**
- Track tasks using GitHub Issues, markdown files in `tasks/todo.md`, or any preferred tool
- Branch names use descriptive slugs without ticket IDs (e.g., `feature/add-user-auth`)
- Commits omit the `Refs:` line
- PRs describe the change without external ticket links
- Bug Triage Skill reports findings inline without ticket linking

Both modes produce the same code quality. The difference is tracking and traceability.

---

## Definition of Done

A task is done when:
1. Code follows the language-specific standards above
2. Unit tests pass with ≥ 80% coverage on new/changed code
3. No new linting warnings or static analysis issues
4. PR created with proper description (and linked ticket, if tracker is used)
5. CI pipeline passes (build, test, analysis)
6. Code reviewed (by Code Review Skill or human)
