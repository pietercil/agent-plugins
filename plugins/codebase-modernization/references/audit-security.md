# Audit module: security

Static checklist, organised after the common web risk classes. Each item is finished with a finding (file and line, severity, Evidence Level) or `(none found)` plus what you searched. Findings are recorded and routed, never exploited and never fixed here. Secrets are named by location and kind only; the value is never copied.

- **Access control:** endpoints without authorization checks, checks done only in the UI, object identifiers taken from the client without ownership checks, admin paths.
- **Authentication and sessions:** password storage and hashing, session and token lifetime and storage, missing lockout or MFA hooks, tokens in URLs or logs.
- **Injection:** SQL built by string concatenation, command execution with user input, template, LDAP, XPath, and deserialization of untrusted data.
- **Cross-site and request forgery:** unescaped output, `innerHTML` or raw HTML binding, missing anti-forgery tokens, permissive CORS.
- **Secrets and configuration:** credentials, keys and connection strings in code, config or history (list location and kind); debug modes and verbose errors in production settings; default accounts.
- **Cryptography:** outdated or home-made algorithms, fixed keys or IVs, missing TLS validation, weak random sources.
- **Input and file handling:** missing validation, path traversal, unrestricted uploads, unbounded request sizes, XML external entities.
- **Dependencies:** packages with known end-of-life status or advisories visible from manifests and lock files; unpinned versions.
- **Logging and data exposure:** personal or secret data in logs, stack traces to clients, over-broad API responses.
- **Infrastructure as code and pipelines:** public storage or ports, over-broad roles, secrets in pipeline files.
- **Trust boundaries:** data crossing from external systems taken as trusted; calls to internal services without authentication.

Output per finding: `path:line | severity | evidence | impact | who should be told`.
Security findings of severity `high` are reported to the user in the audit report at once, before any Slice is planned.
