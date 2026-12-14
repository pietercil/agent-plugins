# Context: {{name}}

One deployable or build group. Written by `/codebase-modernization:map`; tag every statement with an Evidence Level.

## Purpose

{{what it does for the business, one paragraph}} <!-- ev: ... -->

## Structure

- **Build unit(s):** {{projects, packages}} <!-- ev: read ... -->
- **Entry points:** {{web endpoints, jobs, consumers, CLI}} <!-- ev: read ... -->
- **Internal layout:** {{modules and how they depend on each other}} <!-- ev: ... -->

## Data

- **Stores and owned tables:** {{...}} <!-- ev: read ... -->
- **Data model:** see the `.dbml` Reference when one exists.

## Integrations

| System | Direction | Protocol | Seam today | Evidence |
| --- | --- | --- | --- | --- |

## Configuration, secrets, environments

- {{key areas, where they live, how environments differ}} <!-- ev: ... -->

## Build, deploy, operations

- {{how it is built, deployed, scheduled, monitored}} <!-- ev: ... -->

## Quality risks

- {{complexity, duplication, missing tests, dead code, outdated dependencies}} <!-- ev: ... -->

## Gaps against the Target Profile

| Principle | State here | Gap |
| --- | --- | --- |

## Audit findings

Written by `audit <module>`; each finding has a severity and an Evidence Level.

| Module | Finding | Severity | Location | Evidence |
| --- | --- | --- | --- | --- |

## Open Questions

- {{question}}
