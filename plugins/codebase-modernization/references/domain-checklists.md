# Domain checklists for `map`

Each item is a search to finish: hold a file and line, or note what you searched and found nothing. Domain 5 (business rules) is deliberately absent; `characterize` owns it.

## 1. Structure and dependencies

- Build units (projects, packages, modules) and what each produces.
- Dependencies between build units; cycles.
- External packages and their versions; end-of-life or unmaintained ones.
- Layering: where UI, application logic, domain and data access live; where the layering is broken.

## 2. Entry points and runtime

- Web endpoints, UI routes, scheduled jobs, message consumers, CLI commands, event handlers.
- Start-up and composition: how dependencies are wired.
- Background and long-running work; threading or concurrency hazards.
- Authentication and authorization checks: where they are enforced.

## 3. Data

- Data stores (engine, version) and which build unit owns which schema or tables.
- How data is accessed (ORM, raw SQL, stored procedures, views, triggers).
- Schema source of truth: migrations, scripts, or none.
- Data written by more than one Context.
- Size hints visible in code (batch sizes, retention, archive jobs). Never connect to a database to find out.

## 4. Integrations

- Outbound: HTTP/SOAP/RPC clients, queues, file drops, e-mail, other databases.
- Inbound: APIs, webhooks, file pickups, scheduled imports.
- For each: direction, protocol, where its address/credentials come from, whether a Seam exists today.
- Systems named in code or config that nothing visible calls (possible dead integrations).

## 6. Configuration, secrets, environments

- Configuration files, per-environment overrides, feature flags.
- Where secrets live (config files, code, environment variables, secret store). List locations, never values.
- Environment differences visible in the repository (dev/test/prod switches).
- Settings read at run time vs build time.

## 7. Build, deploy, operations

- How the code is built and tested; whether one command from a clean checkout works.
- Pipeline definitions, deploy scripts, infrastructure as code, containers.
- Logging, monitoring, health checks, alerting hooks.
- Scheduled and manual operational steps that exist only in scripts or comments.

## 8. Quality risks

- Tests that exist: kinds, rough coverage areas, whether they run.
- Very large files, long methods, deep nesting, duplication.
- Dead code and unused projects.
- Outdated or vulnerable dependencies visible from manifests.
- Hard-coded values, `TODO`/`HACK` markers, disabled tests.
- Security smells noticed on the way (injection-prone string building, secrets in code, missing validation): list under security findings, do not fix.
