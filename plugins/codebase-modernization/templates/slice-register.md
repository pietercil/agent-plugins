# Slice Register

The only source of Slice status. Skills read and write this file; nothing else records status.

Statuses, in order: `candidate` → `shaped` → `characterized` → `refactored` → `distilled` → `done`. A Slice may also be `parked` (with reason).

| # | Slice | Context | Status | Spec | Dossier | Updated |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | {{name}} (Tracer Bullet) | {{context}} | candidate | {{tracker ref}} | [dossier](slices/{{slice}}.md) | {{date}} |
