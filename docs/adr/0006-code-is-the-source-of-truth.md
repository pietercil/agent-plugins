# The code is the source of truth, and every doc statement is verified against it

Living Docs describe the system as it is now, and the code is the only thing that is always current. So Claude writes a statement into a Living Doc only after reading the code that confirms it, and tags the statement with an Evidence Level that says how it was confirmed. A statement no code can confirm (intent, business reason, behaviour outside the repository) is not dropped and not asserted: it is tagged `to-confirm` and a human answers it. A read-only `verifier` agent checks statements against the code, for new docs and for docs that already exist.

## Considered Options

- **Trust what existing docs say**: rejected. Documentation written without standards drifts silently, and a wrong statement that looks authoritative costs more than a missing one.
- **Verify at PR review only**: rejected. A reviewer cannot re-derive every statement from the code, so verification has to happen where the statement is written.
- **Require a test for every statement**: rejected. It is the strongest evidence but too expensive as a rule. `tested` is the top Evidence Level, not a requirement.

## Consequences

Doc types carry an Evidence Level per statement (see `DOC-TYPES.md`). Old docs without tags count as unverified until `adopt` has checked them. `to-confirm` statements collect into Open Questions that a human answers.
