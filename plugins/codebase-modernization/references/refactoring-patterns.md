# Refactoring patterns

Behaviour-neutral moves for bringing a Slice toward the Target Profile. Every step is small, ends with the Slice's tests green and is recorded in the dossier's Refactoring log. Seam-introducing edits are in [seam-patterns.md](./seam-patterns.md).

| Gap | Pattern | What to do |
| --- | --- | --- |
| Logic in controller, code-behind or UI | **Extract to domain module** | Move the decision code into a module with a small interface; the entry point only translates input and output. |
| Business rules scattered over places | **Consolidate rule** | Move each rule from the Business rules table to one named place; delete the duplicates once tests are green. |
| Long method | **Extract function / decompose** | Extract by rule or step; names come from the glossary. |
| Shallow, leaky modules | **Deepen module** | Merge thin pass-through classes behind one interface; hide internals (see `codebase-design`). |
| Static or global access | **Inject dependency** | Pass the dependency in; remove the static after the last caller moved. |
| Raw SQL or procedures with rules | **Move rule to domain** | Reimplement the rule in the domain module behind the data Seam, keep the old path until both give identical results on the fixtures, then switch. Behaviour is compared, never assumed. |
| Duplicate code | **Extract shared function** | Only when the copies are the same rule; copies that merely look alike stay apart. |
| Config and secrets in code | **Externalize configuration** | Read through a configuration Seam; secrets from the secret store. Rotating a leaked secret is a separate Change for the owner. |
| Outdated API or framework call | **Adapter swap** | Put the old call behind an adapter, add the new adapter, compare on fixtures, switch, remove the old one. |
| Dead code | **Delete after proof** | Remove only with evidence it is unreachable (no references, no reflection or config use); tests green. |
| Naming drift from the domain | **Rename** | Rename to the glossary term across code and docs in one step. |

## Strangler (replacing a large part)

For a part too big for in-place steps:

1. Put a **facade** in front of the old implementation at an existing or new Seam. All callers go through it.
2. Build the new implementation behind the same interface, one capability at a time.
3. Route a capability to the new implementation only after Characterization Tests (and a side-by-side comparison on fixtures) show identical results.
4. Keep the old path until every capability moved and one release cycle passed; then delete it as its own step.
5. Each routing change is one step in the log and reversible by switching the route back.

## Rules for every step

- One reason per step; if you cannot name it in a sentence, split it.
- Tests green before and after; red means revert.
- Characterization assertions stay as recorded; only wiring changes.
- No behaviour change hidden in a refactor. Spot a bug: record it, propose a separate Change.
- Leave the code compiling and the suite runnable after every step.
