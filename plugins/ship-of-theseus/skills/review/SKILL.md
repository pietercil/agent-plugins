---
name: review
description: "Open the evidence map of Living Docs in an offline HTML Review Bundle: a human marks each statement ok, wrong or answered, and the verdicts feed back into the docs."
---

# Review the evidence map

A Review Bundle is a self-contained HTML file in `.modernization/review/`. It needs no network, is gitignored and is never published.

## Process

1. Read `docs/agents/documentation.md`. Missing: tell the user to run `/ship-of-theseus:setup` and stop.
2. Choose the Living Docs to review: the ones the user names, else those changed in the current Change, else all under `doc-paths`.
3. Build the view:
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/build-evidence-map.mjs .modernization/review/evidence-map.html <doc> [<doc> ...]`
4. Tell the user to open `.modernization/review/evidence-map.html` from disk. Statements are coloured by Evidence Level; hovering shows the code references. Per statement: ok, wrong, or a typed answer. **Export verdicts.json** saves the decisions; ask the user where the download landed.
5. When the user hands back `verdicts.json`, apply it (format below):
   - `ok` on a `to-confirm` statement: the human accepts the statement as written. Keep the `to-confirm` tag (no code settles it) and drop the visible "(to confirm)" only when the user says so.
   - `wrong` or an `answer`: rewrite the statement from the answer, then run the `verifier` agent on it and retag it.
   - `untagged` statements: run the `verifier` and tag them.
   Leave the edits uncommitted.
6. Report what changed per doc, and every verdict you could not apply.

## `verdicts.json`

```json
{
  "format": "review-verdicts/1",
  "view": "evidence-map",
  "generated": "2026-12-14",
  "verdicts": [
    { "doc": "docs/reference/orders.md", "line": 42, "statement": "Discounts apply per order.", "level": "to-confirm", "verdict": "wrong", "answer": "Discount applies per order line." }
  ]
}
```

`verdict` is `"ok"`, `"wrong"` or `null` (answer only). Only statements the human touched appear. Match entries on `doc` + `statement`; `line` may have moved.
