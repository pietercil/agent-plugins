---
name: characterize
description: "Pin down what one Slice does today: introduce Seams around external systems, write Characterization Tests that pin current behaviour including bugs, extract the business rules with evidence levels, and record Open Questions. The safety gate before any refactor."
---

# Characterize one Slice

Pin current behaviour so a refactor can be proven safe. The tests describe what the code does today, bugs included; a behaviour change is a separate Change. Work on the one Slice the user names, else the Slice-Register row with status `shaped`. Leave all changes uncommitted except test and Seam code the user asks to keep per commit.

## 1. Inputs

Done when you hold the Slice dossier, its Context Profile, `docs/agents/modernization.md` and the row's status.

Read them. No row, or status not `shaped`: tell the user to run `/codebase-modernization:mise-en-place` and stop. List the Slice's open questions with `blocks: yes`: when any exist, tell the user to settle them with `/codebase-modernization:review <slice>` first and stop; do not start with assumptions. Answered questions and statements marked `<!-- ok: ... -->` are the human's input: pin each as a Characterization Test in step 5, which is how they become `tested`. Read the safety-gate exceptions; a listed exception for this Slice is noted for step 6.

## 2. Learn the Slice

Done when the dossier's Seams table lists every external system the Slice touches, its data and its integrations, each with an Evidence Level.

Dispatch in parallel, handing each the dossier's Scope:

- `data-cartographer`: tables, columns, constraints and access paths the Slice reads or writes.
- `integration-tracer`: every call across the Slice's boundary (services, queues, files, e-mail, clock, other databases) and what each returns.
- `rule-extractor`: the business rules the Slice enforces, one row each.

## 3. Agree the Seams

Done when the user has confirmed the Seams and where each test will sit.

Follow the Seam rules of `/mattpocock-skills:tdd`: test only at pre-agreed Seams, existing Seams preferred, as few as possible. Use the `codebase-design` vocabulary and [seam-patterns.md](../../references/seam-patterns.md) for how to introduce a missing Seam with the smallest, behaviour-neutral edit. Propose each Seam with one line on what it catches and misses; wait for the user's confirmation.

## 4. Fixtures from humans

Done when every Seam has a fixture or recorded response from a human, or an Open Question.

Agents and tests never touch production or any live external system, and never read production data. Ask the user for fixtures, recorded responses and sample inputs; mark where they came from. A missing fixture becomes an Open Question in `open-questions.md` and its Seam stays untested (one section per question, fields as in the template: `blocks`, `why`, `found`, `depends`, `options`, `owner`).

## 5. Write the tests

Done when each business rule that is testable has a Characterization Test at a confirmed Seam, the suite is green against the unchanged code, and each test's expected value is a literal taken from observed behaviour.

Use the `/mattpocock-skills:tdd` rules for good tests, one Seam and one test at a time. Run each test against the current code and record what it returns; the observed result is the expectation, even when it looks wrong. A suspected bug gets a test named for the observed behaviour plus a note in the dossier and an Open Question; it is not fixed.

Introduce Seams only with edits that keep behaviour identical, and run the tests after each one.

## 6. Record the rules and the gate

Done when the dossier has the Business rules table, the Characterization Tests table and the gate result.

- Business rules: one row per rule in the project's glossary vocabulary. Evidence Level `tested` with the test name where a test pins it; `read` or `inferred` otherwise; `to-confirm` for intent only a human knows. Run the `verifier` agent (`ship-of-theseus`) over the dossier.
- Questions the code cannot settle go to `open-questions.md`.
- **Gate:** `passed` when every Seam in scope has tests that are green, or a documented safety-gate exception for this Slice exists in `modernization.md`. Otherwise `blocked`, with the missing items (fixtures, answers) listed.
- On `passed` set the Slice's Register status to `characterized`; on `blocked` leave it `shaped`. The Register is the only status source.

## 7. Report

Done when the report gives the gate result, rules by Evidence Level, Seams introduced, tests written and their status, every Open Question raised and the next step: `/codebase-modernization:refactor` when passed, otherwise what the human must supply.
