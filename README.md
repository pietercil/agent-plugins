# agent-plugins

A Claude Code marketplace with plugins for software teams. Domain language is in [GLOSSARY.md](GLOSSARY.md); decisions are in [docs/adr/](docs/adr/).

## Install

```
/plugin marketplace add pietercil/agent-plugins
/plugin install ship-of-theseus@agent-plugins
```

Installing `ship-of-theseus` also enables `mattpocock-skills`, which it depends on ([ADR 0004](docs/adr/0004-hard-dependency-on-mattpocock-skills.md)).

## Documentation site

The flow (which skill when), every skill and the glossary are on the [documentation site](https://pietercil.github.io/agent-plugins/). It is generated from the plugin sources in `website/` ([ADR 0005](docs/adr/0005-marketplace-site-is-public-and-generated.md)).

## Plugins

### ship-of-theseus

Keeps a project's documentation true while its code changes. Run `/ship-of-theseus:setup` once per project, then:

| Skill | Use it to |
| --- | --- |
| `setup` | Configure code paths, audiences, changelog on/off and reference command. Re-runnable. |
| `distill` | Move the durable knowledge of a Change into the Living Docs before opening the PR. |
| `document` | Write or refresh one doc type for one scope, e.g. for an existing project. |
| `check` | Report Doc Drift, read-only. |
| `release-notes` | Merge Change Fragments into `CHANGELOG.md` and the end-user release notes. |
| `adopt` | Take over existing documentation: verify it against the code, classify it, centralize what holds. |
| `prune-archive` | Clean up the archive `adopt` leaves behind; you decide per document. |

The `verifier` agent checks doc statements against the code and is used by `document`, `distill`, `check` and `adopt`. Every statement carries an Evidence Level (ADR 0006).
A Stop hook asks Claude to run `check` once when production code changed without any doc change. It needs `docs/agents/documentation.md`, so it stays silent in projects that have not run `setup`.

### codebase-modernization

Modernizes a legacy codebase one vertical Slice at a time and builds the documentation as it goes. Depends on `ship-of-theseus` and `mattpocock-skills`. Run `/codebase-modernization:setup` once per project, then `/codebase-modernization:map`.

| Skill | Purpose |
| --- | --- |
| `setup` | Write the Target Profile, audit modules and safety-gate exceptions to `docs/agents/modernization.md`. |
| `map` | Map the whole repository shallowly: Contexts, data, integrations, hotspots. Writes `docs/modernization/map.md` and Context Profiles. |
| `mise-en-place` | Pick one vertical Slice to refactor next: interview, Slice Register row, dossier, Spec seed. |
| `characterize` | Pin current behaviour of one Slice: Seams, Characterization Tests, business rules with evidence levels. The safety gate before `refactor`. |
| `refactor` | Refactor one characterized Slice toward the Target Profile in small steps, tests green; hands over to `ship-of-theseus:distill`. |
| `audit` | Optional performance or security audit of a Context or Slice; findings recorded, nothing fixed. |
| `status` | Progress, blockers and open questions from the Slice Register. |
| `review` | Offline Review Bundle that explains with diagrams where clarity is missing, in your language (EN/NL/FR) and level, focused on one Slice, with exact code snippets and repository links, opened in the browser automatically; mark findings ok / wrong / answered and feed the verdicts back. |
| `evolve` | Skeleton: research a technology evolution, update the Target Profile, record an ADR; you then run `to-spec` and `to-tickets`. |

## Develop

```
claude plugin validate .
bash tests/doc-drift-hook.test.sh
```
