# Writing each Living Doc type

Every Living Doc describes the system as it is now, for the reader named below, in the terms of `GLOSSARY.md` (English, with the Dutch business term beside it where the glossary has one).

- **Functional Description** (analysts, business): per capability, what the system does: rules, flows, exceptions, in business language.
- **Architecture Overview** (developers, agents): contexts, modules, integrations, data flows. Mermaid diagrams at C4 level 1-2. State boundaries and ownership; link ADRs for why.
- **Reference** (developers, integrators): exact facts: API endpoints, configuration keys with defaults, data model. Generated from code wherever possible; otherwise a flat table per area. The data model is a `.dbml` file, see below.
- **Runbook** (operations, support): task-first: deploy, monitor, troubleshoot (symptom, cause, fix), roll back. Every step is a command or click path someone can follow at 3 a.m.
- **User Guide** (end users): "How do I ..." from the user's point of view, in the user's words.
- **Onboarding Guide** (new developers): clone to first green test, then a short tour of the codebase pointing at the other docs.
- **Agent Docs** (agents): conventions and pointers: how to build and test, where docs live. Link rather than copy.
- **Release Notes**: written by `release-notes` from Change Fragments.

## Evidence Levels

The code is the source of truth (ADR 0006 in the marketplace repository). Every statement in a Living Doc ends with a tag in an HTML comment, so it stays invisible to business readers and parseable by tools. A statement is one sentence, list item or table row; a table row carries its tag in the last cell. Strongest first:

| Level | Meaning | Tag |
| --- | --- | --- |
| `tested` | a test or run proves it | `<!-- ev: tested tests/OrdersTests.cs::DiscountPerLine -->` |
| `read` | the code states it literally; refs are exact repo-relative `path:line` or `path:line-line`, never a bare file name | `<!-- ev: read src/Orders/Discount.cs:42 -->` |
| `inferred` | concluded from several places | `<!-- ev: inferred src/Shipping/Rules.cs:10, src/Shipping/Rules.cs:88 -->` |
| `to-confirm` | no code settles it (intent, rationale, behaviour outside the repository) | `<!-- ev: to-confirm -->` |

Rules:

- Tag the weakest level the evidence supports. A conclusion from several places is `inferred`, even when it feels certain.
- Mark every `to-confirm` statement visibly too, with "(to confirm)" at its end, so readers see it. A human answers it; the answer replaces the statement and its tag.
- A statement without a tag has not been verified.
- A human's confirmation is recorded beside the tag as `<!-- ok: 2026-12-22 -->` and never changes the level (ADR 0007 in the marketplace repository). The `verifier` ignores the marker; the aim is a test that turns the statement into `tested`.
- Write only statements you can tag. When the code is silent and the point matters, write the `to-confirm` statement instead of omitting it.

## Data model as `.dbml`

The Reference's data model is a [DBML](https://dbml.dbdiagram.io/docs/) file at `dbml-path` in `docs/agents/documentation.md`.

- With `dbml-command` set, run it and keep its output.
- Without it, write the file by hand from the first source that exists: DDL or migrations, then an ORM model snapshot, then entity classes. Describe tables, columns (type, `pk`, `not null`, `unique`, `default`) and `Ref` lines.
- Start the file with a comment naming the source and the level: `// source: db/migrations/ (read)`. It stays `read` until a human supplies a real schema dump and you compare against it; then say which dump and use `tested`.
- Record the owning context in a table `Note` (`Note: 'owner: Billing'`) when the code shows it. Tables reached only through dynamic SQL get a `// to-confirm` comment.
- Use names exactly as in the database. Do not use any third-party service to render or convert the file.
