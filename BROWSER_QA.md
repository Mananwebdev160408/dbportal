# Browser verification after bc3177e

This report updates the initial [SQL workbench](WORKBENCH_BROWSER_QA.md), [Docker](DOCKER_BROWSER_QA.md) and [website](WEBSITE_BROWSER_QA.md) observations. Those files describe the original failures. The results below reflect the follow-up changes.

## Verified fixes and coverage

Headless Chrome ran the built dashboard with four simultaneous Docker connections on loopback. PostgreSQL 15 had 627 records, Redis 7 had 251 keys, MongoDB 7 had 230 documents, and MySQL 8.4 had two records. The combined dashboard showed 1,110 records across six objects. SQLite used separate disposable files. No personal MongoDB data was needed.

- MySQL originally returned uppercase metadata keys and rejected numeric prepared LIMIT arguments. Explicit metadata aliases and string pagination arguments restored the combined overview. Chrome verified the MySQL table, schema, filters, sorting and SQL.
- Each server passed overview links, comparison bars, quick table jumps, schema inspection and reload. The PostgreSQL graph identified the foreign key. Redis now disables the unsupported query shortcut and omits ineffective sort and filter controls. A 500-row request returned all 251 keys.
- Exercised all seven connection URI choices, preview and copy, password visibility, PostgreSQL SSL, modal dismissal, pin persistence, keyboard navigation, empty states, all four themes and display modes, all four page sizes, scrolling, sorting, filtering, reload, search and masking. Column resizing had triggered a sort on mouse release. Verified the new width persists, and checked sidebar resizing and light mode persistence.
- PostgreSQL and MySQL replayed the selected history statement despite a different draft, copied masked values from both Table and JSON results, removed stale results on errors, cleared telemetry and displayed zero-row success. The SQL builder also received identifier escaping and type-aware value changes. The two unusual SQLite builder cases still need a dedicated post-fix retest.
- MongoDB passed Find with projection, descending sort, limit, invalid JSON handling, nested masking, column filtering and all seven examples. Saved aggregation pipelines now restore and execute the original pipeline. Reset and switching back from aggregation to a Find example passed.
- Docker lifecycle tests used four disposable fixtures. After fixes, intercepted requests verified Compose tag preservation, registry ports, environment lists and maps, TTY and stdin, and empty-service rejection. Simulated HTTP 500 responses on image and volume bulk actions retained selections and displayed errors. Toolbar reload fetched updated image and volume lists. Container polling, action wording and bulk HTTP error handling also changed. Those last changes did not receive a second live lifecycle test.
- The built website rejected invalid Compose ports, copied a valid custom mapping and the corrected SQLite path, and reported a simulated clipboard denial on the driver card. Updated the other copy handlers, protocol labels and startup documentation.
- Root type and format checks, 41 Vitest cases, the application build and website lint passed. The built Next.js site served the final browser checks.

## Open issues and limits

1. At 390 × 844 the database sidebar takes 240 pixels and the toolbar extends past the viewport. The Docker controls also need a responsive layout.
2. The website simulator still has fixed sample results and several toast-only controls. See the website report for the complete list.
3. The original 100-record search missed Tester625. A follow-up Chrome test on SQLite found Tester625 and Tester1500, counted all 1,500 matches and verified ten previews and the no-match state. MongoDB and Redis search cursors were tested with simulated drivers. Fleet cards still show a static ONLINE label. PostgreSQL logged a deprecation warning for overlapping queries on one client.
4. Docker Compose import supports a subset of YAML. Partial failures inside a successful bulk HTTP response still need clearer feedback. Live host image and volume deletion were intentionally simulated.
5. No live SQL Server, CockroachDB, Atlas, other browser engines or physical mobile devices were tested. This is a functional browser pass, not certification of every input or deployment.

At the end of testing Docker showed no dbp-audit or dbp-uiqa containers. No changes were published.
