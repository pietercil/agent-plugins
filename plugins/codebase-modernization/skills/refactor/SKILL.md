---
name: refactor
description: "Refactor one characterized Slice toward the Target Profile in small behaviour-neutral steps, tests green throughout, then hand it to ship-of-theseus:distill. Refuses without the safety gate."
---

# Refactor one Slice

Move one Slice toward the Target Profile without changing its behaviour. The Characterization Tests are the safety net; they stay green after every step. Work on the Slice the user names, else the Slice-Register row with status `characterized`. Commit nothing; a human reviews code and docs in one PR.

## 1. Safety gate

Done when the gate is confirmed passed, or you stopped.

Read `docs/agents/modernization.md`, the Slice Register and the dossier. Proceed only when the row's status is `characterized` (or later) **or** the dossier names a documented safety-gate exception recorded in `modernization.md` with reason and who accepted it. Otherwise stop and tell the user to run `/codebase-modernization:characterize`. Run the Slice's tests: red before any edit means stop and report; refactoring on red hides what you break.

## 2. Plan the steps

Done when the dossier's Refactoring log lists an ordered plan of small steps, each naming the Target Profile gap it closes and the pattern from [refactoring-patterns.md](../../references/refactoring-patterns.md), and the user has confirmed the plan.

Read the Context Profile's "Gaps against the Target Profile" and the dossier's Business rules. Prefer the smallest steps that close the gaps in scope; for replacing a large part, use the strangler pattern so old and new run side by side. Use the `codebase-design` vocabulary for the target shape (deeper modules, fewer Seams). Anything that changes behaviour is not a step: list it as a proposed separate Change for the user and leave it out.

## 3. Execute

Done when every planned step is applied and the full Slice test suite is green after the last one.

Per step: make the edit, run the Slice's tests, then tick the step in the Refactoring log (pattern used, tests green). A step that turns a test red is reverted at once and recorded with the reason; the plan is revised with the user. Never edit a Characterization Test to make it pass; a test that must change because the code under it moved (a rename, a new Seam signature) changes only its wiring, and the assertion literals stay as they are. When behaviour appears to differ, stop and ask.

Do not touch production or live external systems; only the Seams and fixtures the dossier records.

## 4. Update the register

Done when the Slice's Register status reads `refactored` and its Updated date is today. No other row changes.

## 5. Hand over to distill

Done when `/ship-of-theseus:distill` has run for this Change and its report is shown.

Run it with the Slice's Spec reference. It updates the Living Docs (architecture, reference, data model `.dbml`) in the same working tree. When it finishes, set the Register status to `distilled`.

## 6. Report

Done when the report lists the steps applied, the test results before and after, the behaviour-change candidates raised as separate Changes, the Open Questions that remain and the docs `distill` touched. The Slice becomes `done` when the user merges the PR and updates the Register (or `/codebase-modernization:status` sees it merged).
