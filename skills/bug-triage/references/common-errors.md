# Common Error Patterns

## Java / Spring Boot

### NullPointerException
Common causes in Spring Boot:
- Calling a method on `Optional.get()` without checking `isPresent()` → use `orElseThrow()` with a domain exception
- Field injection failed silently (missing `@Component` or missing component scan) → verify bean registration
- `@Autowired` on a field that's used before injection (in constructor or field initializer) → switch to constructor injection
- Returned null from a repository custom query → return `Optional<T>` instead
- Accessing a lazy-loaded JPA relationship outside a transaction → add `@Transactional` or use `JOIN FETCH`

### LazyInitializationException
"Could not initialize proxy — no Session":
- Entity relationship accessed after the Hibernate session closed
- Fix: use `JOIN FETCH` in the query, or `@EntityGraph`, or `@Transactional` on the calling service method
- Root cause is often: entity returned from service layer and accessed in controller (leaking persistence context)

### DataIntegrityViolationException
- Unique constraint violation → check for race condition or missing pre-validation
- Foreign key constraint → parent entity doesn't exist or was deleted concurrently
- Not-null constraint → required field missing in the request DTO

### TransactionRequiredException
- Write operation attempted outside a transaction → add `@Transactional` to the service method
- Propagation issue: calling a `@Transactional` method from within the same class bypasses the proxy → extract to a separate service or use `self` injection

### BeanCreationException
- Circular dependency → redesign one of the dependencies, use `@Lazy` as a temporary measure
- Missing bean → check component scanning, `@Configuration` classes, and `@ConditionalOn*` annotations
- Constructor parameter not resolvable → missing `@Bean` definition or missing dependency in pom.xml

### HttpMessageNotReadableException
- Request body doesn't match DTO structure → validate JSON matches the expected fields
- Enum value not recognized → check case sensitivity or add `@JsonCreator`
- Date format mismatch → configure `ObjectMapper` or use `@JsonFormat`

### MethodArgumentNotValidException
- Bean Validation constraint violated → check `@NotNull`, `@Size`, `@Pattern` annotations on the DTO
- Nested object not validated → add `@Valid` on the nested field

---

## .NET / C#

### NullReferenceException
Common causes in ASP.NET Core:
- Navigation property not included in EF query → add `.Include()` or use projection
- Service not registered in DI → add `services.AddScoped<IService, Service>()` in `Program.cs`
- Async method returning `null` instead of `Task<T>` → check all code paths return a value
- Deserializing JSON with missing required properties → check `[Required]` attributes or use `JsonPropertyName`

### InvalidOperationException
"Sequence contains no elements":
- `.First()` on empty collection → use `.FirstOrDefault()` with null check, or `.Single()` if exactly one expected
- Missing `.Where()` clause → the query returns nothing

"The ConnectionString property has not been initialized":
- Missing `appsettings.json` configuration or wrong environment → check `ASPNETCORE_ENVIRONMENT` and connection string registration

### DbUpdateException / DbUpdateConcurrencyException
- Unique constraint violation → same as Java: race condition or missing validation
- Concurrency conflict → implement optimistic concurrency with `[ConcurrencyCheck]` or `[Timestamp]`
- Foreign key violation → parent entity missing or deleted

### TaskCanceledException / OperationCanceledException
- HTTP request timed out → increase timeout on `HttpClient` or investigate slow downstream service
- `CancellationToken` triggered (user navigated away) → this is often expected, log as Information not Error
- `Task.Delay` cancelled → usually benign in shutdown scenarios

### ObjectDisposedException
"Cannot access a disposed context":
- DbContext used after scope ended → typically caused by capturing a scoped DbContext in a singleton, or using it in a background task
- Fix: inject `IServiceScopeFactory` and create a new scope for background work

### JsonException
- Deserialization failed → request body malformed or wrong content type
- Circular reference in serialization → add `[JsonIgnore]` or configure `ReferenceHandler.IgnoreCycles`
- Property name mismatch → check `JsonPropertyName` attributes or serializer options

### ArgumentException / ArgumentNullException
- Null or invalid argument passed to a method → trace the call chain to find where the bad value originates
- Often a missing validation at the API boundary → add `[Required]` or FluentValidation rule

---

## Cross-Platform Patterns

### N+1 Query Problem
Symptom: Slow response, many SQL queries in logs for a single request.
Both stacks: Loading a collection, then iterating and accessing a navigation property on each item.
- Java fix: `JOIN FETCH` in JPQL, or `@EntityGraph`
- .NET fix: `.Include()` in LINQ, or projection with `.Select()`

### Deadlocks
Java: Less common due to one-thread-per-request model, but possible with `synchronized` blocks.
.NET: Calling `.Result` or `.Wait()` on async code in a synchronous context. Fix: make the entire call chain async.

### Memory Leaks
- Event handlers not unsubscribed → use weak references or proper disposal
- Static collections growing without bound → add eviction or use `ConcurrentDictionary` with size limits
- Large objects cached without expiration → add TTL to cache entries

### Configuration Errors
- Missing environment variable → application fails at startup with unclear error
- Wrong database connection string → connection timeout or auth failure
- Missing API key → 401 responses from downstream services
