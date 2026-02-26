# Java / Spring Boot Review Checklist

## Dependency Injection
- Field injection (`@Autowired` on fields) → flag as Warning. Use constructor injection.
- Multiple constructors with `@Autowired` → flag. Only one constructor needed (auto-detected by Spring).
- Circular dependencies → flag as Critical. Redesign the dependency graph.

## Null Safety
- Methods returning `null` → flag as Warning. Return `Optional<T>` instead.
- `Optional.get()` without `isPresent()` check → flag as Critical (throws NoSuchElementException).
- `Optional` as method parameter → flag as Warning. Use overloaded methods or `@Nullable`.
- `Optional` as field → flag as Warning. Optional is for return types, not storage.

## Transaction Management
- `@Transactional` on repository methods → flag as Warning. Belongs on service layer.
- `@Transactional` on controller methods → flag as Warning. Belongs on service layer.
- `@Transactional` on private methods → flag as Critical. Spring proxies don't intercept private calls.
- Missing `@Transactional` on service methods that do multiple writes → flag as Warning.
- `@Transactional(readOnly = true)` missing on read-only service methods → flag as Suggestion.

## API Design
- JPA entities exposed in controller responses → flag as Warning. Use DTOs.
- Missing `@Valid` on `@RequestBody` parameters → flag as Warning.
- Catching generic `Exception` in controllers → flag as Warning. Let `@ControllerAdvice` handle it.
- Business logic in controllers → flag as Warning. Delegate to service layer.
- Hard-coded HTTP status codes → flag as Suggestion. Use `ResponseEntity` or `@ResponseStatus`.

## Resource Management
- Streams, connections, or readers not in try-with-resources → flag as Critical.
- Manual `close()` calls instead of try-with-resources → flag as Warning.
- `@PreDestroy` cleanup missing for resources opened in `@PostConstruct` → flag as Warning.

## Testing
- New public service methods without corresponding tests → flag as Warning.
- Tests without assertions (just calling the method) → flag as Warning.
- `@SpringBootTest` for unit tests → flag as Warning. Use `@WebMvcTest` or `@DataJpaTest` for sliced tests.
- Mocking the class under test → flag as Critical. Mock only dependencies.
- Test methods not following naming convention `methodName_scenario_expectedResult` → flag as Suggestion.

## Logging
- `System.out.println` or `System.err.println` → flag as Warning. Use SLF4J logger.
- Logging sensitive data (passwords, tokens, PII) → flag as Critical.
- String concatenation in log statements → flag as Suggestion. Use parameterized logging: `log.info("User {} logged in", userId)`.
- Missing `log.error()` in catch blocks → flag as Warning (silent failures).

## Common Spring Boot Pitfalls
- `@Component` on a class that should be `@Service` or `@Repository` → flag as Suggestion.
- Missing `@ResponseStatus` on custom exception classes → flag as Suggestion.
- `@Value` with missing default and no required flag → flag as Warning (fails at startup if property missing).
- Hardcoded configuration values → flag as Warning. Use `application.yml` / `@ConfigurationProperties`.
- Using `Date` or `Calendar` → flag as Suggestion. Use `java.time` API.

## Performance
- N+1 query patterns (lazy loading in loops) → flag as Warning.
- Missing `@Cacheable` on expensive, idempotent reads → flag as Suggestion.
- `findAll()` without pagination on potentially large tables → flag as Warning.
- Blocking calls inside `@Async` methods → flag as Warning.
