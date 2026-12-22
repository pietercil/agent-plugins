# A human's confirmation is recorded next to the evidence level, never as one

During modernization a human answers Open Questions and marks statements `ok` in the Review Bundle. That settles the question for the people involved, but it is not proof about the code: a person can be wrong, and the answer can go stale. So a confirmation is recorded as a separate marker beside the evidence tag (`<!-- ok: 2026-12-22 -->`) and the Evidence Level (ADR 0006) stays as it is. The Review Bundle shows such a statement as "confirmed by a human" and states the aim: pin it with a unit or integration test, which `characterize` does, and only then does the statement become `tested`.

## Considered Options

- **A fifth Evidence Level `confirmed`**: rejected. It would put a person's word on the same ladder as code and tests and hollow out "the code is the source of truth".
- **Overwrite the level when a human answers**: rejected. It loses the difference between what the code shows and what someone said, and the `verifier` would have nothing left to check.
- **Ignore human answers**: rejected. Many rules exist only in people's heads; without a record the same question gets asked again.

## Consequences

The `verifier` ignores the `ok` marker. The Review Bundle treats `tested`, answered questions and `ok`-marked statements as settled, in that order of strength, and shows the aim for the last two. `characterize` turns settled rules into tests, which is the only way a human confirmation becomes `tested`.
