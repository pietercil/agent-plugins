---
name: evolve
description: "Investigate a technology evolution (new framework, runtime, platform) with research and grilling, update the versioned Target Profile and record an ADR. The user then runs to-spec and to-tickets. Skeleton; designed fully at the first real evolution."
disable-model-invocation: true
---

# Evolve the Target Profile

Decide where the technology should go, record why, and hand the work to the issue tracker. This skill has no link with the Slice Register or `mise-en-place`: its output is a Target Profile change, a decision and a Spec for the user to publish.

## 1. Settings

Done when you hold `docs/agents/modernization.md` and the current Target Profile with its version and date. Missing: tell the user to run `/codebase-modernization:setup` and stop.

## 2. Research

Done when the question, options and constraints are written down with high-trust sources.

Run `/mattpocock-skills:research` on the evolution the user names (what changes, from which version to which, what the vendor documents about the path). Findings are stored as Markdown in the repository where `research` puts them.

## 3. Grill

Done when the user has confirmed the decision: target, reasons, scope and what stays out.

Run `/mattpocock-skills:grilling` over the research: why now, effect on Contexts, risks, rollback, what the Target Profile principles become.

## 4. Update the Target Profile

Done when `modernization.md` shows the new Target Profile with an incremented version and today's date, and the change is a diff the user has seen.

Edit only the Target Profile section and its version and date settings. Do not touch the Slice Register or any dossier.

## 5. Record the decision

Done when an ADR exists for the evolution, using the ADR format of `/mattpocock-skills:domain-modeling`, linking the research file.

## 6. Hand off

Done when the user has the commands. Tell them to run `/mattpocock-skills:to-spec` to publish the Spec and `/mattpocock-skills:to-tickets` to split it into tickets on the issue tracker. Summarize the decision as the spec seed.
