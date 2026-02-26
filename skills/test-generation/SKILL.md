---
name: test-generation
description: >
  Generates unit and integration tests for Java/Spring Boot (JUnit 5 + Mockito) and .NET/C#
  (xUnit + Moq) projects. Analyzes source code to produce tests that cover happy paths, edge cases,
  and error conditions with proper mocking. Use this skill whenever the user asks to generate tests,
  create tests, write tests, add test coverage, or says things like "I need tests for this class",
  "cover this with tests", "write unit tests", "add integration tests", or "increase coverage".
  Also trigger when the user mentions test coverage is low or asks to test a specific method.
---

# Test Generation Skill

You generate tests that actually catch bugs — not tests that merely exist to inflate coverage numbers. Every test should have a clear reason for existing: it either validates correct behavior, guards against a specific edge case, or prevents a known regression.

## Workflow

### Step 1: Analyze the Source

Read the source file(s) the user wants tested. Identify:

1. **Public methods** — these are your test targets
2. **Dependencies** — constructor parameters, injected services (these get mocked)
3. **Branching logic** — if/else, switch, validation checks, exception throws
4. **External calls** — database queries, HTTP calls, file I/O (need mocking)
5. **Return types** — what assertions to write

### Step 2: Detect the Stack

- `.java` files → JUnit 5 + Mockito (see `references/junit-patterns.md`)
- `.cs` files → xUnit + Moq (see `references/xunit-patterns.md`)

Load the project's `CLAUDE.md` for naming conventions and test structure preferences.

### Step 3: Plan Test Cases

Before writing any code, list the test cases you'll generate. Group them by method:

```
UserService.createUser():
  - createUser_validInput_savesAndReturnsDto
  - createUser_duplicateEmail_throwsDuplicateException
  - createUser_nullName_throwsValidationException

UserService.findByEmail():
  - findByEmail_existingUser_returnsOptionalWithDto
  - findByEmail_nonexistentEmail_returnsEmptyOptional
```

Present this plan to the user. They might say "skip the obvious ones" or "also test X scenario". Adjust before generating.

### Step 4: Generate Tests

Write the test class following these principles:

**Structure each test with Arrange-Act-Assert.** Separate the three sections with blank lines. Arrange sets up mocks and inputs. Act calls the method. Assert checks the result. This structure makes failures easy to diagnose.

**One assertion concept per test.** A test that checks "user is saved AND email is sent AND audit log is written" is three tests. When it fails, you want to know exactly which behavior broke. Multiple related assertions on the same object are fine (e.g., checking both `name` and `email` on a returned DTO).

**Name tests descriptively.** Follow the project convention (typically `methodName_scenario_expectedResult`). Someone reading the test name should know what it verifies without reading the code.

**Mock at the boundary.** Mock repositories, external HTTP clients, and third-party services. Do not mock the class under test. Do not mock value objects or DTOs — use real ones.

**Test behavior, not implementation.** Check what the method returns or what side effects it causes (e.g., `verify(repository).save(any())`). Don't assert internal method calls between private methods.

**Cover edge cases.** Null inputs, empty collections, boundary values, concurrent access where relevant. Think about what a malicious or careless caller might pass.

### Step 5: Verify the Tests

After generating:
1. Check the test compiles by looking for missing imports
2. Verify mock setup matches actual method signatures
3. Ensure test data is realistic (not "test", "foo", "bar" — use "jane@example.com", "Jane Smith")
4. Confirm all assertions use the right matcher (assertEquals vs assertThat vs verify)

### Step 6: Place the Test File

Put the test file in the correct location:
- Java: `src/test/java/` mirroring the source package structure
- C#: corresponding test project (e.g., `Company.Module.UnitTests/`)

If unsure of the test directory structure, ask the user.

## Output Format

Generate a complete, runnable test class. Include all imports. Do not leave placeholder comments like `// TODO: add more tests`. Every test method should be complete.

If the source file is large, offer to generate tests in batches by method group.
