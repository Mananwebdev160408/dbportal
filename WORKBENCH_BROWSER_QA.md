# SQL query console browser audit

Tested the production app at `bc3177e` in headless Chrome through Playwright, with two disposable SQLite databases per launch. Tests used the real API and recorded request payloads, response codes, rendered results, clipboard contents and downloaded files. Tests used loopback and an isolated browser profile. All writes targeted disposable fixtures. The test servers have been stopped.

## Reproducible issues

| Priority | Steps and observation | Recommended change |
| --- | --- | --- |
| High | Run `SELECT 888 AS saved`. Replace the editor with `SELECT 999 AS draft` without executing it. Open the 888 entry in Recent Queries and click Run. The editor shows 888 but the network request and result contain **999**. This could execute an unintended draft in write mode. | In QueryWorkbench, remove the delayed callback that captures the old editor state. Dispatch the selected payload directly or use the existing favorite run mechanism after loading the entry. Test with two distinct statements. |
| High | Query a row with a password column, enable masking, open JSON, and use the Results header **Copy**. The screen showed five asterisks but the clipboard contained the original fixture password. The inner COPY_JSON button and CSV, JSON and Excel exports all masked correctly. | Have copyResults serialize the same masked rows as the active view. Check table and JSON modes, nested values and both masking states. |
| Medium | In the SQL builder select a table named `order "items"`, insert the generated SQL and execute it. SQLite returned HTTP 400 because embedded double quotes were left unescaped. | Escape embedded identifier delimiters for the selected SQL dialect before wrapping names. |
| Medium | Filter a TEXT column storing `001` using equality and enter `001`. The generated condition compares with numeric 1 and returns no row. A quoted text comparison returns one. | Use the column type for literal formatting. Preserve text, leading zeroes and large numeric strings. |
| Medium | Run a successful SELECT, then reference a missing table. The error appears but the previous rows remain available for copying and exporting. Empty SQL and blocked writes also left the old results visible. | Track the displayed execution separately or clear old results on failure. If retaining previous rows, identify them as belonging to the previous successful query. |
| Low | Run a two-row query then Clear Results. Rows disappear but telemetry still shows two rows, latency and Ready. | Clear telemetry alongside results and errors. |
| Low | A successful SELECT returning no rows and successful INSERT, UPDATE and DELETE all showed “Run a query to see results here” even after the server confirmed execution. | Distinguish initial, empty, write-success and error states. Show rows affected for writes. |

## Controls exercised successfully

- Both example queries, manual SQL, Run Query and Ctrl+Enter. New Tab created an empty editor. Switching tabs preserved different drafts. Reset Editor cleared the active one.
- Builder visibility, table changes, column checkbox, adding and removing conditions, OR, all nine operators, descending order, limit, generated SQL preview, clipboard copy and insertion. Executed the generated SQL. The quoted-identifier and leading-zero cases above failed.
- Favorite name validation, Save button, Enter shortcut, folders, tags, name/tag/SQL searches, no-match search, loading, immediate execution, deleting, exporting two entries, importing the downloaded file, rejection of malformed JSON, duplicate handling and persistence after reload.
- Recent Queries retained eight entries on reload. Load into Editor, footer Close, header close and overlay dismissal worked. Run failed as detailed above.
- Panel resizing moved the divider by 63 pixels. Result sorting toggled ascending and descending. Table and JSON modes, masking and the inner JSON copy worked. Inspected all three downloaded export formats for the masking marker and absence of the fixture password.
- A missing table and blank SQL returned HTTP 400. Default mode rejected an INSERT with HTTP 403. In a separate write-enabled instance, INSERT, UPDATE and DELETE each reported one affected row. SELECT verified both the updated value and its removal.

## Boundaries

This report covers desktop Chrome and SQLite. MongoDB structured queries, other database dialects, mobile browsers, macOS keyboard behavior, long-running query timeouts, and arbitrary combinations of all control states were outside this particular run. The findings are observations on the specified build, not claims that fixes have been applied.
