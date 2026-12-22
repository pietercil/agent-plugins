---
name: setup
description: "Configure codebase-modernization for this repo: Target Profile, audit modules, Context hints, safety-gate exceptions. Writes docs/agents/modernization.md; re-runnable."
disable-model-invocation: true
---

# Set up codebase-modernization

Write `docs/agents/modernization.md` from [modernization.template.md](./modernization.template.md). Explore, present, confirm, then write. A re-run shows a diff against the existing file and keeps the user's own edits.

## Process

### 1. Explore

Read what exists: `docs/agents/modernization.md` (prior run), `docs/agents/documentation.md`, `docs/agents/issue-tracker.md`, `AGENTS.md` / `CLAUDE.md`, `GLOSSARY.md`, `docs/adr/`, `docs/modernization/`. Detect the git host from `git remote get-url origin` (Azure DevOps, GitHub, GitLab are built in): leave `source-url-template` empty for those, and ask for a template with `{base}`, `{path}`, `{ref}`, `{start}`, `{end}` for any other host. Detect the stack from the build files (solution/project files, `package.json`, `pom.xml`, ...) and list which `${CLAUDE_PLUGIN_ROOT}/references/stacks/` files match.

### 2. Check the dependencies

- `docs/agents/documentation.md` must exist; missing: stop and tell the user to run `/ship-of-theseus:setup` first. `map` and `characterize` write Living Docs through it.
- `docs/agents/issue-tracker.md` must exist; missing: stop and tell the user to run `setup-matt-pocock-skills`. Specs and tickets only go through it.

### 3. Ask, one question at a time

Lead each question with the recommended answer. Skip a question the exploration already settled.

1. **Target Profile**: start from [the neutral default](../../references/target-profile-default.md) plus the matching stack references. Which principles or versions change? Record a version (`1`) and today's date.
2. **Audit modules**: which optional audits apply (`performance`, `security`)? Default none.
3. **Context hints**: any known deployable or build boundary the folders hide?
4. **Safety-gate exceptions**: none unless the user names one, with reason and who accepted it.

### 4. Confirm and write

Show the full `modernization.md` and the block below. Let the user edit before you write.

Edit whichever of `CLAUDE.md` / `AGENTS.md` exists; if neither does, ask which to create. Add or update a `### Modernization` entry under `## Agent skills`:

```md
### Modernization

The codebase is modernized one Slice at a time. Target Profile, settings and safety-gate exceptions are in `docs/agents/modernization.md`; the Slice Register in `docs/modernization/slices.md` is the only status source. Start with `/codebase-modernization:map`.
```

Propose adding `.modernization/review/` to `.gitignore` (Review Bundles are local and never committed); add it when the user agrees. Create no other folders; the skills create theirs on first use.

### 5. Report

Done when every file written and every item skipped is listed. Name the next skill: `/codebase-modernization:map`.
