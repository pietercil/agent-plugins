# Modernization

How the `codebase-modernization` skills modernize this codebase. Edit freely; re-running `/codebase-modernization:setup` shows a diff before changing anything and never overwrites your edits silently.

## Settings

One `key: value` per line.

- target-profile-version: {{target-profile-version}}
- target-profile-date: {{target-profile-date}}
- map-path: docs/modernization/map.md
- contexts-path: docs/modernization/contexts/
- slice-register-path: docs/modernization/slices.md
- review-path: .modernization/review/
- source-url-template: {{source-url-template}}
- audit-modules: {{audit-modules}}
- stack-references: {{stack-references}}

## Target Profile

The state we modernize towards. Every Slice is judged against this; `evolve` updates it (new version, new date, ADR).

{{target-profile}}

## Context hints

Where the build or deploy structure draws a boundary the folders do not show. Leave empty to let `map` find them.

{{context-hints}}

## Safety-gate exceptions

Characterization Tests come before any refactor. A Slice or area listed here may be refactored without them, with the reason and who accepted it. Empty by default.

{{safety-gate-exceptions}}
