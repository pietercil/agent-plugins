---
name: adopt
description: "Take over existing documentation: inventory it, verify it against the code, classify it, and centralize what holds into the Living Docs."
---

# Adopt existing documentation

Documentation written before this plugin has no standards and may be wrong. Adoption sorts it: what the code confirms moves into the Living Docs, the rest is archived with a banner. This skill never deletes a document. Leave all changes uncommitted: a human reviews them in one PR.

## 1. Settings

Done when you hold `documentation.md` and know the archive location.

Read `docs/agents/documentation.md`. Missing: tell the user to run `/ship-of-theseus:setup` and stop. `archive-path` defaults to `docs/archive/` when the setting is absent.

## 2. Inventory

Done when every document-like file outside vendored, generated and build folders is listed with its path, apparent type, last-commit date (`git log -1 --format=%cs -- <path>`) and size.

Include Markdown, text, reStructuredText, AsciiDoc, doc-comment files and wiki exports. Name documents you cannot read (Word, PDF, images) in the report and leave them alone.

## 3. Verify

Done when every inventoried document has a `verifier` result.

Dispatch one `verifier` agent per document, in parallel for many. Hand each the document path and `code-paths`.

## 4. Classify

Done when every document and every passage in a mixed document has one outcome, and the user has confirmed the table. Present the table first and wait; move nothing before the confirmation.

| Outcome | When |
| --- | --- |
| `adopt` | Most statements are `confirmed` and fit a Living Doc type in [DOC-TYPES.md](../document/DOC-TYPES.md). |
| `rewrite` | The topic is right but many statements are `contradicted`; `document` writes it fresh. |
| `archive` | Little is confirmed, it is obsolete, or it duplicates another document. |
| `spec` | It is analysis, a ticket export or meeting material. It stays where it is; it is distilled only when the user asks. |

## 5. Centralize

Done when each outcome is carried out and every relative link that pointed at a moved file is fixed.

- `adopt`: merge the `confirmed` statements into the Living Doc of the matching type at its location in `documentation.md`. Keep each statement's Evidence Level tag as the verifier assigned it; carry `contradicted` statements over only in corrected form.
- `rewrite`: list the doc type and scope for `document`; do not write them here.
- `archive`: `git mv` the file under `archive-path`, then put this banner on top:

  ```md
  > **Not verified.** Archived by `adopt` on <date>: <reason>. Statements below were not confirmed against the code.
  ```

  Add a row to `<archive-path>/INDEX.md` (create it with the header `| archived file | original path | date | reason | verifier result |`).
- `spec`: no action; list them in the report.

## 6. Report

Done when each document appears with its outcome and reason, and the statements still `to-confirm` are listed for a human to answer. Mention `/ship-of-theseus:prune-archive` for cleaning the archive later.
