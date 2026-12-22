---
name: map
description: "Map a whole repository shallowly: Contexts, entry points, data, integrations, configuration, build and quality risks. Writes docs/modernization/map.md and one Context Profile per Context; first step of a modernization."
---

# Map the repository

Build the shallow picture of the whole repository. Depth belongs to a Slice; here every Context gets the same cheap pass. Business rules are out of scope (`characterize` extracts them). Leave all changes uncommitted: a human reviews them in one PR.

## 1. Settings

Done when you hold `docs/agents/modernization.md` and `docs/agents/documentation.md`.

Read both. Either missing: tell the user to run `/codebase-modernization:setup` or `/ship-of-theseus:setup` and stop. Read the Target Profile, the Context hints and `stack-references`.

## 2. Adopt existing docs

Done when `ship-of-theseus:adopt` has run, or the user declined, or the repository has no documents.

Run `/ship-of-theseus:adopt` first when document-like files exist, so existing claims are verified before the Map leans on them.

## 3. Find the Contexts

Done when every build unit in the repository belongs to exactly one Context and the user has confirmed the list.

A Context is one deployable or build group. Read solution and project files, package manifests, pipeline definitions, Dockerfiles and deploy scripts; boundaries come from build and deploy structure, not folders. Start from the Context hints in `modernization.md`. Present the list (name, build units, why they group) and wait for confirmation.

## 4. Map each Context

Done when each confirmed Context has a Context Profile with every section of [context-profile.md](../../templates/context-profile.md) filled or marked `(none found)`.

Dispatch one `context-mapper` agent per Context, in parallel. Hand each its build units, the checklists in [domain-checklists.md](../../references/domain-checklists.md), the matching stack references under `${CLAUDE_PLUGIN_ROOT}/references/stacks/` and the Target Profile. For the data model run `/ship-of-theseus:document` on the Reference type when `dbml-command` is set; otherwise leave the `.dbml` to the Context's findings.

## 5. Find the hotspots

Done when the hotspot table is filled from git history.

Dispatch one `hotspot-analyst`. It ranks files by size and change frequency with `${CLAUDE_PLUGIN_ROOT}/scripts/git-churn.sh`.

## 6. Write the Map

Done when `map-path` and every Context Profile exist, every statement carries an Evidence Level tag, and the Contexts table, cross-cutting section, hotspots, security findings and suggested first Slices are filled from [map.md](../../templates/map.md).

- Write Context Profiles to `contexts-path`; keep the Map shallow and link to them.
- Run the `verifier` agent over the written files (`ship-of-theseus`) and drop or correct every `contradicted` statement.
- Secrets and security issues found on the way are listed under "Secrets and security findings" with file and line; they are never fixed, never quoted with their values, and never tested against a live system.
- Questions the code cannot settle go to `docs/modernization/open-questions.md` from [open-questions.md](../../templates/open-questions.md); never guess them (one section per question, fields as in the template: `blocks`, `why`, `found`, `depends`, `options`, `owner`).
- Suggested first Slices are suggestions only; `mise-en-place` decides.

## 7. Report

Done when the report lists the Contexts with risk, the top hotspots, every security finding by location, the count of Open Questions and `to-confirm` statements, and names the next step: review the Map, then `/codebase-modernization:mise-en-place` for the first Slice.
