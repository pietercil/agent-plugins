# Open Questions

What the code cannot settle. A human answers; the answer replaces the `to-confirm` statement it came from. Agents never guess these and never contact live systems to find out.

One section per question, so a reader (and the Review Bundle) gets the whole picture. Fill every field you can from the code; leave a field out rather than guess it. Fields, in order:

- `blocks`: `yes` when characterization tests cannot be written without the answer, else `no`; after a dash, what it blocks.
- `raised-by`: the skill, Context or Slice that raised it.
- `where`: the document and section where the uncertainty sits.
- `owner`: who can answer, by role.
- `why`: what in the code prompted the question.
- `found`: what the code already shows, with exact repo-relative `path:line-line` references (the Review Bundle shows these lines as snippets and links).
- `depends`: which rule, test or Slice step depends on the answer.
- `options`: the plausible answers, each with what it would mean (`A: ... → consequence`).
- `answer` and `answered`: filled by a human, never by an agent.
- an optional `mermaid` block that sketches where in the flow the uncertainty sits.

### Q1: {{the question in one sentence}}

- blocks: yes — {{what it blocks}}
- raised-by: {{skill / Context / Slice}}
- where: {{doc and section}}
- owner: {{role}}
- why: {{what in the code prompted it}}
- found: {{what the code shows}} <!-- ev: read {{file:line}} -->
- depends: {{rule, test or step}}
- options:
  - A: {{answer}} → {{what it means}}
  - B: {{answer}} → {{what it means}}
- answer:
- answered:

```mermaid
flowchart LR
  entry[Entry point] --> logic[Where the doubt is]
  logic -.-> unknown[Unknown behaviour]
```
