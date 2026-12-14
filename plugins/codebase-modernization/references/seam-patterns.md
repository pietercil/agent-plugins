# Seam patterns

How to get a legacy Slice under test with the smallest edit that keeps behaviour identical. Vocabulary from `codebase-design`: a Seam is where behaviour can be observed or replaced without editing the code under test; an adapter is what sits behind it. Prefer the highest Seam that still catches the behaviour; fewer Seams are better.

Run the tests after every edit that introduces a Seam. If behaviour changes, revert.

| Obstacle | Pattern | Smallest edit |
| --- | --- | --- |
| Static or global call to an external system | **Extract interface and inject** | Introduce an interface with the existing signature, move the call into an adapter, pass the interface in (constructor or parameter); default to the old adapter so callers do not change. |
| Dependency created inside the method (`new Client()`) | **Parameterize constructor / method** | Add a parameter with the old construction as default. |
| Singleton or static state | **Introduce a wrapper** | Wrap the static in an instance adapter; tests use a fake. |
| Clock, random, GUIDs, environment | **Inject the source** | Interface for "now", "next id", "setting"; production adapter delegates to the real one. |
| Database access scattered in the code | **Repository or query seam** | One interface per aggregate or per query group; characterize at the interface with an in-memory or containerised database loaded from human-supplied fixtures. |
| Stored procedure or view holding rules | **Test at the data boundary** | Run the procedure in a throw-away database created from schema scripts and fixtures; never against a shared or production one. |
| Long method with mixed concerns | **Sprout / wrap** | Put new behaviour into a new function called from the old one; do not restructure the old one yet. |
| UI or controller with logic | **Test at the entry point** | Call the controller or component with fixture input and stubbed services; assert on the response. |
| Remote HTTP service | **Recorded response** | Typed client interface; tests replay a human-supplied recording. |
| File drops and scheduled jobs | **File system adapter** | Interface for read/write/list; temp directory in tests. |

## Fixtures

Fixtures and recordings come from a human: sanitised samples, documented examples or anonymised exports the user hands over. Mark each with its source in the dossier. Never generate a fixture by calling a live system. A missing fixture is an Open Question and its Seam stays untested.

## Characterization test recipe

1. Choose an input (from a fixture).
2. Run the unchanged code and capture the output (return value, written rows, sent messages, files).
3. Assert that output as a literal. The test name states the observed behaviour.
4. Suspected defect: keep the test, add a note and an Open Question.
5. Vary inputs until each decision point of the rules table is hit at least once.
