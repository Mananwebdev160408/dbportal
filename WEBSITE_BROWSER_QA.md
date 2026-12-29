# Website browser inspection

Tested the production Next.js website from local revision `bc3177e` in headless Chrome through Playwright. The website sandbox uses fixtures. These results cover the documentation site, independently of the CLI dashboard and live databases.

## Reproduced defects and suggested fixes

| Priority | Reproduction and observed result | Suggested repair |
| --- | --- | --- |
| High | In Compose, select Nginx and enter `65536`, `-5` or `1.5` as the host port. Export copies the exact value and announces success. Docker Compose rejected all three mappings with `invalid hostPort` using `config --quiet`. | Validate the binding before rendering and copying, show the valid range and disable invalid export. |
| High | Copy the SQLite example from Drivers. The text `sqlite://./data/application.sqlite3` parses to pathname `/data/application.sqlite3`. The driver uses that path and loses the working-directory prefix, so the example can point at a different file. | Use `sqlite:./data/application.sqlite3` and test the example with the driver. |
| Medium | The MySQL card advertises `mysql2://`. The built registry lists `mysql:` and `mariadb:` only. FAQ entry four lists `MONGO_URI`, `MYSQL_URL` and `REDIS_URL` though the CLI reads `DATABASE_URL` and numbered variants. The telemetry FAQ claims a fixed port 4444, while the default is automatic. | Derive protocol labels from the registry. Consolidate the two connection FAQs and align port, network and write-mode descriptions with actual CLI behavior. |
| Medium | Simulate a denied clipboard write. Hero, Drivers, Compose and desktop dock each announce success and produce an unhandled rejected promise. The CLI builder correctly reports a clipboard failure. | Reuse the CLI builder's awaited copy/error handling throughout. Reset success when changing the selected command or preset. |
| Medium | Sandbox asks visitors to switch tables. Clicking all 17 table buttons across the four databases never changes the records. The first table remains selected. | Track an active table per database, provide corresponding sample rows, or make unsupported entries noninteractive. |
| Medium | In the sandbox, each JSON button announces a drawer without showing one. Logs, Launch Container and Export Compose also only show messages. | Supply fixture drawers and a downloadable example, or label these actions as previews. Avoid reporting a completed export when no file was created. |
| Medium | SQL Editor reports three returned rows for both `SELECT 1` and blank input. The same relational graph appears for all four engines, including Redis. | Disable blank runs, clearly identify canned results and show appropriate schema examples or unavailable states for each driver. |

## Controls exercised

- At 1440 × 900, clicked the logo, all ten dock destinations and the startup copy shortcut. Checked all ten Alt + digit shortcuts against the active section. Both Hero tabs copied their expected commands.
- At 390 × 844, checked the menu, backdrop dismissal, all ten navigation destinations and automatic closure, quick copy, Docker tab and CLI copy. No page-wide horizontal overflow appeared in the tested states. The preloader intercepted an early click on the first run. The retest waited for it to clear.
- Switched between all four sandbox databases, inspected their distinct fixture rows, clicked all 17 table selectors and all 11 JSON controls, and opened each graph and editor. Ran a sample or blank query per driver. In Docker mode, toggled all four sample containers twice and verified each returned to its original state. Clicked every Logs control, Launch Container and Export Compose. Returned to Database Fleet.
- Captured the copied text from all six driver cards and four Compose presets. Confirmed each preset resets its port and maps a custom host port to the expected container port. Checked CLI default, explicit 4444, a custom environment filename with a space, read-only toggle, Docker mode, switching back, and disabled copy for an invalid port or environment path.
- Opened and closed all six FAQs. Inspected hrefs for the npm package, GitHub repository, project board, maintainer profile and Discord invite. No external links were followed.

## Scope

Temporary loopback servers and Chrome sessions were stopped. Tests intercepted clipboard writes to protect the system clipboard and simulated rejection separately. External requests were blocked. This pass did not validate remote destinations, system clipboard permissions, touch dragging, other browsers or every responsive breakpoint. No application files were modified for this website inspection.
