---
name: mise-en-place
description: "Pick one vertical slice to refactor next: grill the user until exactly one Slice is pinned down (capability, boundaries, Context, risk), then register it and prepare its Spec. The first Slice is a small Tracer Bullet."
---

# Mise en place for one Slice

Get exactly ONE Slice ready to work on now, never several and never all up front. The Map only supplies suggestions; the Slice comes out of the conversation with the user. Leave all changes uncommitted.

## 1. Settings and inputs

Done when you hold `docs/agents/modernization.md`, the Map, the Context Profiles and the Slice Register (or know it does not exist yet).

Read `docs/agents/modernization.md`, `map-path`, `contexts-path`, `slice-register-path` and `docs/modernization/open-questions.md`. Missing `modernization.md`: tell the user to run `/codebase-modernization:setup`. Missing Map: tell the user to run `/codebase-modernization:map`. Stop in both cases (one section per question, fields as in the template: `blocks`, `why`, `found`, `depends`, `options`, `owner`).

## 2. Offer suggestions

Done when the user has seen the candidates and chosen a starting point or named their own.

Show up to five candidates from the Map's "Suggested first Slices", hotspots, coupling and security findings, each with one line on why. These are suggestions only; the user may name something else.

With an empty Slice Register the first Slice is the **Tracer Bullet**: small, low-risk, and cutting through every layer (entry point, logic, data, integration), so the whole route from characterization to Living Docs is proven before bigger Slices follow. Recommend the candidate that best fits that, and say why.

## 3. Grill

Done when every field of the Scope section of [slice-dossier.md](../../templates/slice-dossier.md) has an answer the user confirmed, and the Slice is one vertical cut.

Run `/mattpocock-skills:grilling` for the interview, one decision tree, recommended answer per question. Pin down:

- **Capability:** the user-visible or business behaviour the Slice covers, in the project's glossary vocabulary.
- **Boundaries:** entry points, modules, tables and files in; what is explicitly out.
- **Context:** which Context it lives in; other Contexts it touches.
- **Risk:** what breaks if it goes wrong, who depends on it, what is hard to test.
- **Seams and external systems:** each external system the Slice touches, whether a Seam exists, and who can supply fixtures. Missing fixtures become Open Questions; agents never use production or live systems.
- **Goal against the Target Profile:** which gaps this Slice closes.
- **Safety gate:** Characterization Tests come first. An exception needs the user's reason, which goes in `modernization.md` under safety-gate exceptions.

Check each answer against the code before accepting it (search the named files and tables). A claim the code contradicts goes back to the user. Behaviour changes are never part of a Slice; the user files them as a separate Change.

## 4. Register

Done when the dossier exists, the Slice Register has one new row with status `shaped`, and no other row changed.

- Create the Slice Register from [slice-register.md](../../templates/slice-register.md) when absent. Add the row; mark the first one "(Tracer Bullet)".
- Write the dossier at `docs/modernization/slices/<slice>.md` from the template, filling Scope and Seams; leave rules, tests and log empty for later skills. Tag statements with Evidence Levels.
- Add unanswered questions to `open-questions.md`.

## 5. Hand off the Spec

Done when the user has the next commands and a summary to start them from.

`to-spec` and `to-tickets` are the user's to run: they publish through the issue tracker (`docs/agents/issue-tracker.md`). Print a short spec seed (Problem, Solution, scope in and out, Seams, acceptance: the Slice's behaviour is pinned by Characterization Tests, refactored to the Target Profile, and documented), then tell the user to run `/mattpocock-skills:to-spec` and, for tickets, `/mattpocock-skills:to-tickets`. When the user returns with the tracker reference, put it in the Register's Spec column.

## 6. Report

Done when the report names the Slice, its Context, the Register row, the dossier path and the open questions raised, and proposes the next step to the user: run `/codebase-modernization:review <slice>` to dig into the open questions with the Review Bundle (diagrams, options per question, readiness checklist), then `/codebase-modernization:characterize`. Offer to start the review right away.
