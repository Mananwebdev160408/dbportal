# dbportal local inspection

Baseline `9c329fd` on Windows, Node 22.16.0 and npm 11.19.1. All three lockfiles installed with npm ci. Root type checking, 35 tests, the app build and the Next.js production build passed. Root formatting failed on four files. Website ESLint reported two errors and ten warnings. npm warned that lint-staged needs Node 22.22.1 or later.

## Findings and implemented repairs

|Priority|Observed behavior and reproduction|Repair|
|---|---|---|
|High|Search while viewing a secondary database. App.tsx omits dbId so the API searches primary, then the UI opens a result in the selected database. Older responses can also overwrite new results.|Include the selected ID, cancel superseded requests, clear stale results and show request failures.|
|High|Sort or filter table A, open B and refresh or scroll. The first request for B omits the old options but subsequent requests reuse A's settings.|Reset sort and filters on table selection and discard late responses.|
|High|SQL Server emits OFFSET/FETCH without ORDER BY on ordinary table opens. SQL Server requires an order clause.|Supply a fallback when no sort is selected. Prefer explicit unique ordering for stable pagination.|
|High|Redis SCAN uses numeric 0 while the installed client expects a string and returns a string. The loop can restart at the end. A 500-row request also stops at 200.|Use string cursors, stop at "0", deduplicate keys and honor the shared page limit.|
|High|The health cache stores driver error text verbatim and the API returns it directly.|Use the existing sanitizer before caching failures.|
|High|SQLite overview throws Invalid SQLite identifier for a table named order items. PRAGMA also interpolates unescaped names and marks only the first composite key column.|Quote identifiers consistently, escape embedded quotes, and handle all positive key positions.|
|Medium|SQLite returns [] for a SELECT preceded by a line comment. EXPLAIN also uses the write path.|Recognize leading comments and row-producing statements.|
|Medium|On Windows sqlite::memory: fails to open. Registered sqlite3: skips filename parsing entirely.|Resolve both schemes and preserve the special memory filename.|
|High|The website's default generated command fails with Unknown option --read-only. Custom --env is unsupported, 4444 is silently dropped and the CLI accepts 44oops as port 44.|Use read-only defaults, explicitly opt into --write, support custom env paths, validate ports and correct docs.|
|Medium|node dist/cli.cjs --help throws because import.meta.url is undefined in the CJS bundle.|Enable bundler shims and test both outputs.|
|Medium|Docker log frames are decoded individually. A UTF-8 character split between frames becomes replacement characters.|Combine payload bytes before decoding.|
|Medium|CI formatting and website lint fail on the baseline.|Format flagged sources and escape JSX quotes.|

## Additional findings during verification

- **High.** With masking on, Chrome still displayed a fixture password in global search. Table previews of nested objects and exports also used raw values. Search, table previews and the document views now share recursive masking for keys containing password, token or secret. Table exports follow the toggle and the button says "Export masked" when enabled. Masking changes display and export only. The API still returns the underlying data.
- **High.** Query results omit the filters prop. A new default object on every render retriggered the state synchronization effect, and the empty table return skipped a later hook. A stable default and consistent hook order prevent repeated updates. Filter inputs now appear only when wired to a handler.
- **Medium.** Filtering down to zero rows removed all filter controls. A Clear filters button now restores the table.
- **Low.** Port scanning could exceed 65535. The scan and its error message now stop at the last valid port. The website also uses its own build root, static Next.js image imports and cleaned-up effects to clear build and lint warnings.

## Final verification

All listed fixes are on the local branch `codex/local-app-fixes`. No remote publication or deployment was performed.

|Check|Outcome|
|---|---|
|Root type checking, Prettier and production build|Passed. Both the ESM and CommonJS CLI print help. Invalid port 44oops fails.|
|Vitest|41 passed in eight files, including six new cases. Real SQLite in memory, mocked SQL Server, Redis, Docker and health failures.|
|Built CLI and HTTP API|Passed with two temporary SQLite files and a custom environment filename containing a space. Checked config, counts, schema, secondary table data, a commented SELECT and rejection of a write in default mode.|
|Headless Chrome against the built dashboard|Passed secondary search, masking, table navigation, empty-filter recovery and query results. Downloaded and inspected masked CSV, JSON and Excel exports.|
|Website|ESLint and Next.js build passed without warnings. Chrome verified the default command, explicit port 4444, custom environment path, write opt-in, Docker mode and disabled copying for port 65536.|

## Coverage and limitations

Reviewed the CLI and API, driver registry, six driver implementations, health polling, query handling, Docker service, dashboard, search and pagination, query workbench, packaging, website and CI. This is a targeted review. Live external databases and Docker operations require separate integration coverage. Docker Desktop's named pipe was unavailable. No personal database was used for testing.

Global search currently samples the first 100 rows per table and returns up to ten matching rows. A full scan needs a separate performance decision. Redis SCAN and unsorted SQL pages can change order during concurrent writes.
