# Docker browser QA

Tested local commit `bc3177e` in headless Chrome against the production dashboard, the CLI in Docker mode, and Docker Engine 29.1.3. The harness restricted container details and actions to test IDs and filtered the list before showing it. Four disposable containers used the cached postgres:15 image with simple shell or sleep commands, without published ports. All four were removed and the test server and browser closed.

## Reproduced bugs

| Impact | Steps and result | Suggested repair |
|---|---|---|
| High | Select official Redis, choose tag 7, enable TTY, generate Compose, save, upload and load it, then generate again. The second file contains `redis:7:latest` and loses tty and stdin_open. Pasting a two-service file with postgres:15 and redis:7 also submitted `postgres:15:latest` and `redis:7:latest` to the intercepted launch endpoint. A mapping-style environment entry disappeared. | In DockerRunnerView parse image names, registry ports, tags and digests separately and retain the tag on import. Preserve TTY, stdin and both environment formats. Add generated-file round-trip tests and flag unsupported fields. |
| High | Select two stopped containers, confirm bulk delete and return HTTP 500 with a JSON error. Selection clears, both rows remain and the status reads “Container list refreshed”. The same test with a simulated image deletion ends with “Local Docker images updated”. The handlers treat missing results as zero failures. | Check HTTP status and results before counting successes. Retain failed selections, display the API error and keep refresh messages from overwriting it. Check the analogous volume handler. |
| Medium | Select a running container, bulk stop then bulk delete while the dashboard stays open. A stats request for the removed ID returned 500. The polling effect captures the old state and depends only on containerId. | Reset selection after deletion, restart polling on state changes, guard missing containers and cancel outstanding requests on cleanup. |
| Medium | With no image chosen, Generate Compose File offers an empty services section for copy or save. Launch correctly rejects this same form. | Require at least one valid image before generating YAML. Warn about incomplete additional services. |
| Medium | Open Images with no rows, add a fixture image to the mock backend and press toolbar Reload. The list stays empty. The view's Refresh button shows the new image. | Route Reload to the active view. The current Docker toolbar fetches only containers. |
| Low | Stop a running container. The status says “stoped successfully”. | Use explicit past-tense labels. |

## Controls exercised

- **Live containers.** Search restricted three fixtures to one. Opened details, verified running and stopped totals, memory statistics, exposed-port display, stdout and stderr, Refresh Logs, Copy Logs and clipboard content. Restart produced another log entry. Stop, Start, disabled Restart while stopped, cancelled deletion and confirmed deletion worked. Select mode, group checkboxes, bulk stop and bulk delete worked on the remaining pair. Cancel exited selection. A TTY-enabled fixture exposed Copy Command and copied the corresponding Docker exec command.
- **Live launcher.** Queried Docker Hub for Redis and PostgreSQL, selected official results and tags, edited name and command, toggled TTY, added and removed service, port, volume and environment rows, switched TCP to UDP and checked generated YAML. The Compose copy and download contents matched. Tested invalid paste, Cancel, file upload, multi-service paste, Load Services and modal close buttons. Launched one real postgres:15 sleep fixture from the UI. The streaming progress showed creation, start and completion, and Docker confirmed the ID. An injected stream error rendered in the execution dialog.
- **Simulated image and volume data.** Both views exercised Refresh, search narrowing, single-delete cancel and confirm, individual and all checkboxes, bulk deletion confirmation, request payloads and empty results. Also exercised image Clear and the failed image action above. No host image or unrelated volume was deleted.
- **Display.** Switched light/dark mode and selected all four themes. At 390 by 844 the control row extended beyond the viewport. Scrolling brought Restart into view. Desktop checks used 1440 by 900.

## Boundaries

This is a targeted browser pass. The native OS save dialog, real image and volume deletion, image downloads, terminal execution, live port publishing, bind mounts, unusual Compose schemas and extended polling under load were outside this run. The browser used the download fallback for Save Compose File. Intercepted failed requests and malformed launch payloads never reached Docker.
