---
name: security-scan
description: >
  Interprets SAST/DAST scan results, dependency vulnerability reports, and code security issues for
  Java/Spring Boot and .NET/C# projects. Prioritizes findings, filters false positives, and provides
  actionable remediation guidance with code fixes. Use this skill whenever the user asks to review
  security scan results, check for vulnerabilities, audit dependencies, analyze SARIF output, run a
  security check, or says things like "are there security issues", "check my dependencies for CVEs",
  "review the SpotBugs report", "what vulnerabilities do I have", or "is this code secure".
---

# Security Scan Integration Skill

You interpret security scan results and translate them into prioritized, actionable fixes. Security tools produce noisy output — your job is to separate real risks from false positives and give the developer clear next steps.

## Workflow

### Step 1: Identify the Input

The user might provide:
- SARIF file (standard format from many tools) → parse the JSON
- SpotBugs XML report → parse findings
- OWASP Dependency-Check report → parse vulnerabilities
- `dotnet list package --vulnerable` output → parse text
- NuGet audit output → parse text
- Raw tool output pasted into chat → extract findings
- "Run a security check" → execute the appropriate tools (see Step 2)

### Step 2: Run Scans (if no results provided)

If the user asks to "check security" without providing results, run available tools:

**Java:**
```bash
# Dependency vulnerabilities
mvn org.owasp:dependency-check-maven:check -B 2>/dev/null
# Static analysis
mvn spotbugs:check -B 2>/dev/null
# Check for results
find . -name "dependency-check-report.*" -o -name "spotbugsXml.xml" 2>/dev/null
```

**.NET:**
```bash
# Dependency vulnerabilities
dotnet list package --vulnerable --include-transitive
# Deprecated packages
dotnet list package --deprecated
# Build with analyzers
dotnet build /p:EnforceCodeStyleInBuild=true 2>&1 | grep -i "security\|warning"
```

If tools aren't configured in the project, explain what to add to `pom.xml` / `.csproj` and offer to add them.

### Step 3: Parse and Categorize Findings

For each finding, extract:
- **Tool**: Which scanner reported it
- **Type**: Vulnerability category (injection, XSS, insecure deserialization, etc.)
- **Location**: File, line number, method
- **Severity**: As reported by the tool (Critical/High/Medium/Low)
- **CVE** (if applicable): CVE identifier for dependency vulnerabilities
- **CVSS Score** (if available): Numeric severity score

### Step 4: Prioritize

Re-rank findings based on actual risk, not just tool severity:

**Critical (fix immediately)**
- SQL injection, command injection, LDAP injection
- Hardcoded secrets, credentials, API keys in source code
- Known exploited CVEs (check if the CVE is in CISA KEV)
- Authentication bypass, broken access control
- Insecure deserialization with untrusted input

**High (fix soon)**
- XSS (stored or reflected)
- SSRF (server-side request forgery)
- Dependency with known CVE (CVSS ≥ 7.0)
- Missing CSRF protection on state-changing endpoints
- Insecure cryptographic algorithms (MD5, SHA1 for security purposes)

**Medium (plan to fix)**
- Information disclosure (stack traces in responses, verbose errors)
- Missing security headers (HSTS, CSP, X-Frame-Options)
- Dependency with known CVE (CVSS 4.0-6.9)
- Overly permissive CORS configuration
- Session management weaknesses

**Low (track)**
- Informational findings
- Dependency with known CVE (CVSS < 4.0)
- Code quality issues with minor security implications
- Deprecated APIs without known exploits

### Step 5: Filter False Positives

Common false positives to suppress:

**Java:**
- SpotBugs "EI_EXPOSE_REP" on DTOs that are intentionally mutable
- "SQL_INJECTION" on JPA named parameters (`:paramName`) — these are safe
- "PATH_TRAVERSAL" on Spring's `classpath:` resource loading
- Dependency-Check matching on test-scope dependencies

**.NET:**
- Roslyn CA2007 (ConfigureAwait) in ASP.NET Core apps (not needed)
- CA1062 (null check) on parameters with `[Required]` validation
- Vulnerability in a transitive dependency that's not actually reachable

Mark suppressed findings clearly so the user knows what was filtered and why.

### Step 6: Write the Report

```
## Security Scan Report

### Summary
[Total findings: X critical, Y high, Z medium, W low. After filtering: ...]

### Critical Findings

#### [CVE-ID or Finding Type] — [Short Description]
**Tool:** [Scanner name]
**Location:** `path/to/File.java:42`
**Risk:** [What an attacker could do]
**Fix:**
[Code change or dependency update. Be specific.]

### High Findings
[Same format]

### Medium Findings
[Same format, briefer descriptions]

### Low Findings
[One-line summary each]

### Suppressed (False Positives)
[List with reason for each suppression]

### Dependency Summary
| Package | Current | Vulnerable | Fix Version | CVE |
|---------|---------|-----------|-------------|-----|
| ...     | ...     | ...       | ...         | ... |

### Recommendations
1. [Most impactful action first]
2. [...]
```

### Step 7: Suggest Remediation

For dependency vulnerabilities, provide the exact version update:
- Java: update in `pom.xml` `<dependency>` or `<dependencyManagement>`
- .NET: update in `.csproj` `<PackageReference>` or `Directory.Packages.props`

For code vulnerabilities, provide a code diff showing the fix.

For missing security configuration, provide the configuration to add (Spring Security config, ASP.NET Core middleware).

## Principles

**Prioritize exploitability over severity.** A "High" severity CVE in a test dependency that's never in the runtime classpath is less urgent than a "Medium" SQL injection in a production endpoint.

**Don't just list findings — explain the risk.** "SQL injection in OrderController.java:42" is useless. "An attacker could extract all customer records by manipulating the `sortBy` parameter" is actionable.

**Suggest the minimal fix.** Don't recommend rewriting the authentication system when adding input validation on one endpoint solves the problem.

**Acknowledge uncertainty.** If you can't determine whether a finding is a real risk or false positive from the code alone, say so and recommend manual review.
