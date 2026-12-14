# Audit module: performance

Static checklist. Each item is finished with a finding (file and line, severity, Evidence Level) or `(none found)` plus what you searched. Anything that only a measurement settles is `to-confirm` and names the measurement.

- **Data access:** queries inside loops (N+1), missing paging on large reads, `SELECT *`, unbounded result sets, queries without supporting indexes (visible in schema scripts), lazy loading in hot paths, chatty round trips.
- **Transactions and locking:** long transactions, locks held across remote calls, isolation levels, retry storms.
- **Computation:** nested loops over large collections, repeated parsing or serialization, regular expressions on user input, heavy work on the request path that could be deferred.
- **Memory and I/O:** loading whole files or sets into memory, unclosed streams or connections, large object allocation in loops, synchronous I/O on hot paths.
- **Concurrency:** sync-over-async, blocking calls on shared threads, missing cancellation, unbounded parallelism.
- **Caching:** repeated identical reads, caches without expiry or invalidation, cache stampede risk.
- **Remote calls:** calls in sequence that could run in parallel, missing timeouts, no batching, retries without back-off.
- **Front end (when present):** bundle size and lazy loading, change-detection hot spots, unbounded lists without virtualization, large uncompressed assets.
- **Scheduled jobs:** overlapping runs, jobs scanning whole tables, no limits.
- **Hotspots:** cross-check each finding with the Map's hotspots; a large, busy file with a finding ranks higher.

Output per finding: `path:line | severity | evidence | impact | measurement a human would take`.
