---
name: audit
description: "Run an optional audit module (performance or security) over one Context or Slice and record findings with evidence level and severity. Findings become Slice candidates; nothing is fixed."
argument-hint: "<performance|security> [context or slice]"
---

# Audit a Context or Slice

An optional deep look through one lens. It finds and records; fixing is a Slice or Change of its own. Static reading only: leave all changes uncommitted.

## 1. Settings

Done when you know the module, the scope and that the module is switched on.

Read `docs/agents/modernization.md`. The module (`performance` or `security`) must appear in `audit-modules`; if not, tell the user to add it there (or run `/codebase-modernization:setup`) and stop. Scope is the Context or Slice named in the argument; ask when it is missing. Read the Context Profile or Slice dossier for the scope and the Map's hotspots.

## 2. Run the module

Done when every item of the module checklist has a finding or a `(none found)` with what you searched.

Work through [audit-performance.md](../../references/audit-performance.md) or [audit-security.md](../../references/audit-security.md). Read code, configuration, schema scripts and tests; use the Context's hotspots to decide where to look first. For a large scope dispatch one read-only agent per area of the checklist.

Never run load, scans, exploits or queries against a running or external system, and never use a credential you find. The audit is evidence from the repository; what only a running system would show becomes a `to-confirm` finding with the measurement a human would need to take.

## 3. Record findings

Done when each finding sits in the Audit findings section of the scope's Context Profile (or Slice dossier) with severity (`high`, `medium`, `low`), Evidence Level tag, `path:line` and one sentence on impact; the `verifier` agent has run over them.

- Secrets and credentials: location and kind only, never the value.
- Severity reflects impact times likelihood as far as the code shows.
- Add one-line Slice candidates for `high` and `medium` findings to the Map's "Suggested first Slices". `mise-en-place` decides; nothing enters the Slice Register here.
- Questions only a human or a running system can answer go to `open-questions.md` (one section per question, fields as in the template: `blocks`, `why`, `found`, `depends`, `options`, `owner`).

## 4. Report

Done when the report gives findings by severity with locations, the candidates added and the questions raised. Fixes follow through `/codebase-modernization:mise-en-place`; urgent security findings the user may route to their owners at once.
