# .NET / C# Review Checklist

## Async/Await
- `Task.Result` or `Task.Wait()` → flag as Critical. Causes deadlocks in ASP.NET Core. Use `await`.
- `async void` methods (except event handlers) → flag as Critical. Exceptions are unobservable.
- Missing `CancellationToken` parameter on async methods → flag as Warning.
- Missing `ConfigureAwait(false)` in library code → flag as Suggestion.
- Fire-and-forget `Task` (not awaited, no `_` discard) → flag as Warning.
- `Task.Run()` in ASP.NET Core request pipeline → flag as Warning. Wastes thread pool threads.

## Null Safety
- Null-forgiving operator `!` without justification → flag as Warning.
- Missing null checks on injected dependencies (constructor params) → flag as Warning.
- `Nullable` not enabled in project (`<Nullable>enable</Nullable>`) → flag as Suggestion.
- Returning `null` from methods that should return empty collections → flag as Warning. Return `Array.Empty<T>()` or `Enumerable.Empty<T>()`.

## Dependency Injection
- `new`-ing up services instead of injecting them → flag as Warning.
- Registering scoped services as singletons → flag as Critical (captured dependency, concurrency bugs).
- Missing interface for service classes → flag as Suggestion (testability).
- Service locator pattern (`IServiceProvider.GetService()` in business logic) → flag as Warning.
- Missing registration in DI container for new services → flag as Warning.

## API Design
- EF entities exposed in controller responses → flag as Warning. Use DTOs.
- Missing `[ApiController]` attribute on API controllers → flag as Suggestion.
- Not returning `ProblemDetails` for errors (RFC 7807) → flag as Warning.
- Catching generic `Exception` in controllers → flag as Warning. Use middleware.
- Business logic in controllers → flag as Warning. Delegate to service layer.
- Missing `[FromBody]`/`[FromQuery]` attributes when ambiguous → flag as Suggestion.

## Resource Management
- `IDisposable` not using `using` statement or declaration → flag as Critical.
- `IAsyncDisposable` not using `await using` → flag as Critical.
- `HttpClient` created with `new` instead of `IHttpClientFactory` → flag as Warning (socket exhaustion).
- Database connections not disposed → flag as Critical.
- Missing `IDisposable` implementation on classes that hold disposable resources → flag as Warning.

## Entity Framework
- Tracking queries for read-only operations → flag as Suggestion. Use `AsNoTracking()`.
- N+1 query patterns (lazy loading in loops) → flag as Warning. Use `Include()` or projection.
- Missing `SaveChangesAsync()` after modifications → flag as Critical.
- Calling `ToList()` before filtering (loading full table into memory) → flag as Critical.
- Raw SQL without parameterization → flag as Critical (SQL injection).
- Missing index annotations on frequently queried columns → flag as Suggestion.

## Testing
- New public service methods without corresponding tests → flag as Warning.
- Tests without assertions → flag as Warning.
- Not using `[Fact]`/`[Theory]` attributes → flag as Warning.
- Missing `[InlineData]` cases for edge conditions in `[Theory]` tests → flag as Suggestion.
- Not following Arrange-Act-Assert structure → flag as Suggestion.
- Test methods not following naming convention `MethodName_Scenario_ExpectedResult` → flag as Suggestion.

## Logging
- `Console.WriteLine` in production code → flag as Warning. Use `ILogger<T>`.
- Logging sensitive data (passwords, tokens, PII) → flag as Critical.
- String interpolation in log messages → flag as Suggestion. Use structured logging: `_logger.LogInformation("User {UserId} logged in", userId)`.
- Missing `_logger.LogError(ex, ...)` in catch blocks → flag as Warning.

## Common .NET Pitfalls
- `string.Format` instead of string interpolation (in non-logging contexts) → flag as Suggestion.
- Mutable static fields in ASP.NET Core services → flag as Critical (thread safety).
- Missing `sealed` on classes not designed for inheritance → flag as Suggestion.
- Using `DateTime.Now` instead of `DateTime.UtcNow` (or `DateTimeOffset`) → flag as Warning.
- Hardcoded configuration values → flag as Warning. Use `IOptions<T>` / `IConfiguration`.
- Empty catch blocks → flag as Warning. At minimum log the exception.

## Performance
- `LINQ` `.ToList()` followed by `.Where()` → flag as Warning. Filter before materializing.
- Allocating in hot paths (loops, frequent methods) → flag as Suggestion.
- Missing `ResponseCaching` or output caching on static responses → flag as Suggestion.
- Synchronous I/O in async context → flag as Warning.
