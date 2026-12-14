# Map

Shallow picture of the whole repository. Written by `/codebase-modernization:map`; every statement ends with an Evidence Level tag (see `ship-of-theseus` DOC-TYPES.md). Deep detail belongs in the Context Profiles, never here.

Mapped: {{date}} · Commit: {{commit}} · Target Profile: v{{target-profile-version}}

## Contexts

One row per deployable or build group. Boundaries come from build and deploy structure, not folders.

| Context | Purpose | Entry points | Depends on | Size | Risk |
| --- | --- | --- | --- | --- | --- |
| [{{name}}](contexts/{{name}}.md) | {{one sentence}} <!-- ev: read {{file:line}} --> | {{entry points}} | {{contexts}} | {{lines of code}} | {{low/medium/high}} |

## Cross-cutting

- **Data stores:** {{engines, schemas, who owns what}} <!-- ev: ... -->
- **Integrations:** {{external systems, direction, protocol}} <!-- ev: ... -->
- **Configuration, secrets, environments:** {{where they live, how they differ}} <!-- ev: ... -->
- **Build, deploy, operations:** {{pipeline, hosting, scheduling}} <!-- ev: ... -->

## Hotspots

Files that are large and change often. See the hotspot view in the Review Bundle.

| File | Lines | Commits (12 months) |
| --- | --- | --- |

## Secrets and security findings

Listed, not fixed. Fixing is a Change of its own.

- {{finding}} <!-- ev: ... -->

## Suggested first Slices

Suggestions only; `mise-en-place` decides.

- {{slice}}: {{why}}

## Open Questions

See [open-questions.md](open-questions.md).
