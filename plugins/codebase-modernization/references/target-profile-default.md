# Neutral Target Profile (default)

Principles without a stack. `setup` copies them into `docs/agents/modernization.md`; stack references under `references/stacks/` add the specifics. A project edits freely; `evolve` versions the result.

- **Deep modules.** Small interfaces hiding real behaviour; callers do not need to know the internals (see `codebase-design`).
- **Seams at the edges.** Every external system (database, queue, service, file share) sits behind one Seam, so a test can replace it.
- **Business rules in one place.** Rules live in the domain layer, not in controllers, views, stored procedures or scripts.
- **Explicit dependencies.** Dependencies are passed in, not reached for through globals, statics or service locators.
- **Configuration and secrets outside the code.** Per-environment values come from configuration; secrets come from a secret store, never the repository.
- **Tests as the safety net.** Behaviour is pinned by tests at the Seams before it changes; new behaviour is test-first.
- **Observable.** Failures are logged with context; operations can tell healthy from broken.
- **One reason to change per module.** Boundaries follow the domain, not the technology layer.
- **Reproducible build.** One command builds, tests and packages from a clean checkout.
- **Documented as it changes.** Living Docs move with the code (`ship-of-theseus`).
