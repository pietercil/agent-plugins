---
name: status
description: "Report modernization progress from the Slice Register: Slices by status, blockers, and open Open Questions. Read-only apart from confirmed done-marking."
---

# Modernization status

The Slice Register is the only source of Slice status; this skill reads it and reports.

## 1. Read

Done when you hold the Register, every dossier it links and `open-questions.md`.

Read `docs/agents/modernization.md` for the paths. No Register: tell the user to run `/codebase-modernization:map` then `/codebase-modernization:mise-en-place`, and stop.

## 2. Compute

Done when each figure below is computed from the files, not remembered.

- Slices per status (`candidate`, `shaped`, `characterized`, `refactored`, `distilled`, `done`, `parked`) and the Contexts they sit in.
- **Blockers:** `shaped` Slices whose gate is `blocked` (missing fixtures or answers), Slices untouched for more than 30 days, `parked` Slices with their reasons.
- **Open Questions:** count unanswered, oldest first, by owner and by Slice they block; list those with `blocks: yes` first.
- **Safety-gate exceptions** in force.
- **Coverage:** Contexts in the Map with no Slice started.
- `distilled` Slices whose Spec is closed or whose change is merged (read the tracker as `docs/agents/issue-tracker.md` describes): propose `done`.

## 3. Report

Done when the report fits one screen: a status table, then Blockers, then Open Questions, then the suggested next step (the skill that moves the least-advanced active Slice, or `/codebase-modernization:mise-en-place` when none is active).

## 4. Mark done (only on confirmation)

Done when each proposed `done` is confirmed or dropped. Set a Register row to `done` only after the user says yes; change nothing else.
