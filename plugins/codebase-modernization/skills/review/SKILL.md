---
name: review
description: "Open the Review Bundle: an offline HTML page showing the Map graph, Data map, Open Questions, Slice board and evidence map, where a human marks findings ok, wrong or answered and the verdicts feed back into the docs."
---

# Review Bundle

The Review Bundle is one self-contained HTML page in `review-path` (default `.modernization/review/`). It needs no network, is gitignored and is never published or committed.

## 1. Build

Done when `<review-path>/index.html` exists.

Read `docs/agents/modernization.md` for the paths; missing: tell the user to run `/codebase-modernization:setup` and stop. Run:

`node ${CLAUDE_PLUGIN_ROOT}/scripts/build-review.mjs` (add `--doc <file>` for further Living Docs whose statements should appear in the evidence map, and `--dbml <path>` when `dbml-path` in `docs/agents/documentation.md` differs from `docs/reference/data-model.dbml`)

The script reads the Map, Context Profiles, Slice Register, dossiers and `open-questions.md` and prints how many items each view holds. A view with no data says what to run first. Check `.gitignore` covers `review-path`; propose the entry when it does not.

## 2. Hand over

Done when the user knows where the file is and what each tab does.

Tell the user to open the file from disk. Tabs: **Map** (Contexts as circles: size = lines, colour = risk, arrows = dependencies), **Data map** (tables, columns, relations and owners from the `.dbml`, rendered locally by the page; filter box), **Open Questions** (open and answered), **Slices** (Slice Register as a board, read-only), **Evidence map** (every statement coloured by Evidence Level, code references on hover). Per item: ok, wrong, or a typed answer. **Export verdicts.json** saves the decisions; ask where the download landed.

## 3. Apply verdicts

Done when every verdict is applied or listed as not applied. Edits stay uncommitted.

Read the user's `verdicts.json` (format below). Match entries on `doc` plus the statement, question or Context name; `line` may have moved.

- `open-questions` with an `answer`: write it in the Answer column and today's date in Answered. Then find the `to-confirm` statement it settles (the row's "Where it matters"), rewrite it from the answer, drop its "(to confirm)" mark and run the `verifier` agent on it; keep the `to-confirm` tag when no code backs the answer, because a human's answer is not code.
- `map` with `wrong` or an `answer`: correct the Context row or Profile from the answer and re-verify. `ok` needs no change.
- `data-map` with `wrong` or an `answer`: correct the `.dbml` (or its generator input) from the answer; a human answer about the production schema keeps `to-confirm`, because agents never inspect a live database.
- `evidence-map` with `wrong` or an `answer`: rewrite the statement and re-verify; with `ok` on a `to-confirm` statement keep the tag. For `untagged` statements run the `verifier` and tag them.

## 4. Report

Done when the report lists, per document, what changed and every verdict that could not be applied, with the reason.

## `verdicts.json`

```json
{
  "format": "review-verdicts/2",
  "generated": "2026-12-14",
  "verdicts": [
    { "view": "open-questions", "doc": "docs/modernization/open-questions.md", "line": 7, "number": "1", "question": "Is the nightly job still used?", "verdict": null, "answer": "No, retired in 2024." },
    { "view": "map", "doc": "docs/modernization/map.md", "line": 5, "context": "Billing", "verdict": "wrong", "answer": "Depends on Catalog only." },
    { "view": "data-map", "doc": "data-model.dbml", "table": "order_lines", "verdict": "wrong", "answer": "Also has a discount_id column." },
    { "view": "evidence-map", "doc": "docs/modernization/map.md", "line": 12, "statement": "…", "level": "to-confirm", "verdict": "ok", "answer": null }
  ]
}
```

`verdict` is `"ok"`, `"wrong"` or `null` (answer only). Only items the human touched appear.
