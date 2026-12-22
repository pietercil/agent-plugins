---
name: review
description: "Open the Review Bundle: an offline HTML page that explains, with diagrams, where clarity is still missing before characterization and refactoring, in your language and at your level. A human marks findings ok, wrong or answered; the verdicts feed back into the docs."
argument-hint: "[slice]"
---

# Review Bundle

The Review Bundle is one self-contained HTML page in `review-path` (default `.modernization/review/`). It needs no network, is gitignored and is never published or committed. It is the tool that settles what is unclear before `characterize` and `refactor`.

## 1. Choose language, level and focus

Done when you know language, level and scope.

Ask the user with one question each (recommend the first option):

- **Language:** English, Dutch or French. All text you write for the page is in this language.
- **Level:** `business` (concepts and consequences, no code), `analyst` (functional terms and data, code on click) or `developer` (names, paths and code references visible).
- **Focus:** a Slice name from the Slice Register, or the whole repository when no Slice exists yet. With an argument or with exactly one active Slice, propose that Slice first.

## 2. Prepare

Done when the settings are read and every open question in focus has its explanation fields.

Read `docs/agents/modernization.md` for the paths; missing: tell the user to run `/codebase-modernization:setup` and stop.

For each open question in focus that lacks `why`, `found`, `depends`, `options`, `owner` or a sketch, read the code around its `where` and complete the missing fields **in the source document** ([open-questions.md template](../../templates/open-questions.md)), with Evidence tags on every code statement and a `blocks` decision. Questions that sit in a dossier or Context Profile as a bullet stay there; give them a section in `open-questions.md` when they need the full explanation, and link the bullet to it.

Then make the code references exact, focus items first: run `node ${CLAUDE_PLUGIN_ROOT}/scripts/resolve-refs.mjs --apply`. It rewrites unique matches to repo-relative paths and lists the rest (ambiguous, missing, no line, out of range). Settle every listed reference that is in focus by reading the code and fixing the tag in the source document; `read` needs `path:line`, and a claim about a whole file is `inferred`. Hand the doc to the `ship-of-theseus:verifier` when many were wrong. Out-of-focus leftovers stay listed in the page in red.

Then write `<review-path>/narrative.json` so the page speaks the chosen language and level (the script reads it; structure below). It holds your wording only; the facts stay in the documents. Write plain words for `business`, functional words for `analyst`, precise names for `developer`.

## 3. Build

Done when `<review-path>/index.html` exists and has opened in the browser.

`node ${CLAUDE_PLUGIN_ROOT}/scripts/build-review.mjs --lang <en|nl|fr> --level <business|analyst|developer> [--slice <name>]`

Add `--doc <file>` for further Living Docs whose statements belong in the evidence map, and `--dbml <path>` when `dbml-path` in `docs/agents/documentation.md` differs from `docs/reference/data-model.dbml`. The script opens the page in the default browser when it is done (`--no-open` skips this; it also stays closed in CI or without a display) and prints the path as a fallback. Questions and evidence show the cited lines as exact snippets (cited lines plus two lines of context, at most 30 lines, from the working tree, with the commit named and "changed since this commit" when the file differs). `developer` opens them, `analyst` collapses them, `business` embeds no code at all. Each reference links to the repository (Azure DevOps, GitHub, GitLab from `git remote`, or `source-url-template` in `docs/agents/modernization.md`) when the commit or branch is on the remote; otherwise only the snippet shows, with the note to push. A page with snippets carries a banner: it contains source code, keep it on this computer. The script prints what each view holds. Check `.gitignore` covers `review-path`; propose the entry when it does not.

## 4. Hand over

Done when the user knows where the file is and where to start.

Tell the user to open the file from disk and start at **Overview**: it lists the questions that block characterization. The tabs: **System map** (Contexts, outside systems, uncertain connections dotted), **Clarity** (how well each Context is backed, with open questions pinned), **Questions** (every question with why, what the code shows, what depends on it, options with consequences, a sketch), **Data model**, **Hotspots**, **Slices** (readiness checklist and next step), **Target gap**, **Evidence**. In the page the user can switch language and level; the explanations you wrote stay in the language you wrote them in. **Export verdicts.json** saves the decisions; ask where the download landed.

## 5. Apply verdicts

Done when every verdict is applied or listed as not applied. Edits stay uncommitted.

Read `verdicts.json` (format below). Match entries on `doc` plus the statement, question or name; `line` may have moved.

- `open-questions` with an `answer`: write it in the `answer` field with today's date in `answered`, rewrite the `to-confirm` statement it settles, drop its "(to confirm)" mark and add the human marker `<!-- ok: <date> -->` next to its evidence tag. The evidence level stays `to-confirm` when no code backs the answer: a human answer is a stepping stone, and the aim is a unit or integration test (the next `characterize` pins it). Run the `verifier` on the rewritten statement.
- `ok` on a statement: add `<!-- ok: <date> -->` beside its tag; never change the evidence level.
- `wrong` or an `answer` on a statement, Context or table: correct it from the answer (for tables: the `.dbml` or its generator input) and run the `verifier`.
- Answers about the production schema or live behaviour stay `to-confirm`: agents never inspect live systems.

## 6. Report

Done when the report lists, per document, what changed and every verdict that could not be applied, with the reason. If the Slice's blocking questions are all answered, name `/codebase-modernization:characterize` as the next step.

## `narrative.json`

```json
{
  "intro": "One paragraph on what this page shows for this Slice, in the chosen language and level.",
  "questions": {
    "<question id or number>": {
      "question": "Reworded in plain language",
      "why": "...", "found": "...", "depends": "...", "owner": "...",
      "options": [ { "key": "A", "text": "...", "consequence": "..." } ],
      "diagram": "flowchart LR\n  a[Order arrives] --> b{Where is the doubt?}"
    }
  }
}
```

Any field present replaces the document's value for that question in the page. `diagram` is Mermaid source.

## `verdicts.json`

```json
{
  "format": "review-verdicts/3",
  "generated": "2026-12-22",
  "lang": "nl", "level": "analyst", "slice": "assortment-product-group",
  "verdicts": [
    { "view": "open-questions", "doc": "docs/modernization/open-questions.md", "line": 7, "number": "1", "question": "...", "blocks": "yes", "verdict": null, "answer": "No, retired in 2024." },
    { "view": "map", "doc": "docs/modernization/map.md", "line": 5, "context": "Billing", "verdict": "wrong", "answer": "Depends on Catalog only." },
    { "view": "data-map", "doc": "data-model.dbml", "table": "order_lines", "verdict": "wrong", "answer": "Also has a discount_id column." },
    { "view": "evidence-map", "doc": "docs/modernization/map.md", "line": 12, "statement": "...", "level": "to-confirm", "verdict": "ok", "answer": null }
  ]
}
```

`verdict` is `"ok"`, `"wrong"` or `null` (answer only). Only items the human touched appear.
