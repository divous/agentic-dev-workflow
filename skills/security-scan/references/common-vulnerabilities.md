# Common Vulnerability Patterns and Fixes

## Injection

### SQL Injection

**Java — Vulnerable:**
```java
String query = "SELECT * FROM users WHERE email = '" + email + "'";
entityManager.createNativeQuery(query);
```
**Java — Fixed:**
```java
entityManager.createNativeQuery("SELECT * FROM users WHERE email = :email")
    .setParameter("email", email);
```
Or use Spring Data JPA methods which are safe by default.

**.NET — Vulnerable:**
```csharp
var query = $"SELECT * FROM Users WHERE Email = '{email}'";
context.Database.ExecuteSqlRaw(query);
```
**.NET — Fixed:**
```csharp
context.Database.ExecuteSqlInterpolated($"SELECT * FROM Users WHERE Email = {email}");
// Or use LINQ (always safe):
context.Users.Where(u => u.Email == email);
```

### Command Injection

**Java — Vulnerable:**
```java
Runtime.getRuntime().exec("ls " + userInput);
```
**Java — Fixed:**
```java
ProcessBuilder pb = new ProcessBuilder("ls", userInput);
// ProcessBuilder with array args prevents injection
```

**.NET — Vulnerable:**
```csharp
Process.Start("cmd", "/c dir " + userInput);
```
**.NET — Fixed:**
```csharp
var psi = new ProcessStartInfo("cmd") { ArgumentList = { "/c", "dir", userInput } };
```

---

## Authentication & Authorization

### Missing Authorization Check

**Java — Vulnerable:**
```java
@GetMapping("/admin/users")
public List<UserDto> getAllUsers() { ... }
// No @PreAuthorize or security check
```
**Java — Fixed:**
```java
@PreAuthorize("hasRole('ADMIN')")
@GetMapping("/admin/users")
public List<UserDto> getAllUsers() { ... }
```

**.NET — Vulnerable:**
```csharp
[HttpGet("admin/users")]
public async Task<ActionResult<List<UserDto>>> GetAllUsers() { ... }
```
**.NET — Fixed:**
```csharp
[Authorize(Roles = "Admin")]
[HttpGet("admin/users")]
public async Task<ActionResult<List<UserDto>>> GetAllUsers() { ... }
```

### Hardcoded Secrets

**Vulnerable (both):**
```
private static final String API_KEY = "sk-live-abc123...";
```
**Fixed:** Use environment variables or a secret manager.
- Java: `@Value("${api.key}")` or Spring Cloud Config
- .NET: `IConfiguration["ApiKey"]` or Azure Key Vault

---

## Data Exposure

### Sensitive Data in Logs

**Java — Vulnerable:**
```java
log.info("User login: email={}, password={}", email, password);
```
**Java — Fixed:**
```java
log.info("User login: email={}", email);
// Never log passwords, tokens, or PII
```

### Stack Traces in API Responses

**Java — Vulnerable:**
```java
@ExceptionHandler(Exception.class)
public ResponseEntity<String> handle(Exception e) {
    return ResponseEntity.status(500).body(e.getMessage() + "\n" + Arrays.toString(e.getStackTrace()));
}
```
**Java — Fixed:**
```java
@ExceptionHandler(Exception.class)
public ResponseEntity<ErrorResponse> handle(Exception e) {
    log.error("Unhandled exception", e);
    return ResponseEntity.status(500).body(new ErrorResponse("Internal server error"));
}
```

---

## Dependency Vulnerabilities

### How to Update

**Java (Maven):**
```xml
<!-- In pom.xml or parent pom dependencyManagement -->
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
    <version>2.17.0</version> <!-- Update to fixed version -->
</dependency>
```

**.NET:**
```xml
<!-- In .csproj or Directory.Packages.props -->
<PackageReference Include="System.Text.Json" Version="8.0.5" /> <!-- Update to fixed version -->
```

### Transitive Dependency Fixes

If the vulnerability is in a transitive dependency:

**Java:** Add a direct dependency with the fixed version in `<dependencyManagement>` to override the transitive version.

**.NET:** Add a direct `<PackageReference>` to the fixed version. NuGet will prefer the directly referenced version.

---

## Security Headers

### Missing Headers Checklist

| Header | Purpose | Value |
|--------|---------|-------|
| `Strict-Transport-Security` | Force HTTPS | `max-age=31536000; includeSubDomains` |
| `Content-Security-Policy` | Prevent XSS | `default-src 'self'` (adjust per app) |
| `X-Content-Type-Options` | Prevent MIME sniffing | `nosniff` |
| `X-Frame-Options` | Prevent clickjacking | `DENY` or `SAMEORIGIN` |
| `Referrer-Policy` | Control referrer info | `strict-origin-when-cross-origin` |

**Java (Spring Security):**
```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http.headers(headers -> headers
        .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'"))
        .frameOptions(frame -> frame.deny())
    );
    return http.build();
}
```

**.NET (ASP.NET Core):**
```csharp
app.UseHsts();
app.Use(async (context, next) => {
    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Append("X-Frame-Options", "DENY");
    context.Response.Headers.Append("Content-Security-Policy", "default-src 'self'");
    await next();
});
```
