---
name: prune-archive
description: "Clean up the documentation archive left by adopt: per archived document the user chooses delete, restore or keep."
disable-model-invocation: true
---

# Prune the archive

The archive holds documents that `adopt` could not confirm against the code. The user decides per document. Nothing is removed without that decision.

## Process

1. Read `docs/agents/documentation.md` for `archive-path` (default `docs/archive/`) and `<archive-path>/INDEX.md`. Missing index or an empty archive: say so and stop.
2. Build the review table. Done when every archived document has a row with: original path, why it was archived, the verifier result recorded in the index, and its last-commit date.
3. Ask the user for a decision per row and wait for all of them:
   - `delete`: remove it. Git history keeps it recoverable.
   - `restore`: it is wanted as a Living Doc again; it needs a rewrite.
   - `keep`: leave it archived.
4. Carry out the decisions. Done when the index matches the archive folder.
   - `delete`: `git rm` the file and remove its index row.
   - `restore`: name the doc type and scope, run `/ship-of-theseus:document` for them, and remove the archived file and its index row only once the new Living Doc exists.
   - `keep`: no action.
5. Commit the deletions as one commit, `Prune archived docs (<n> deleted)`. Every deletion was confirmed by the user, so this commit needs no further review. Leave restore work uncommitted: its new docs need review (ADR 0002).
6. Report counts per decision and the restore tasks still open.
