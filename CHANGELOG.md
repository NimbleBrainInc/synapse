# Changelog

All notable changes to this project will be documented in this file.

This project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.43.0] - 2026-12-30

### Changed

- **`connect()` now defaults `forwardKeys` to `true` on hosts declaring `ai.nimblebrain/keydown`.** Apps no longer need to pass `forwardKeys: true` to receive host shortcuts while focus is in the iframe; forwarding stays off on hosts that do not declare the extension (including the bundled dev preview hosts). The default matcher (used for both omitted and explicit `forwardKeys: true`) leaves Ctrl+Alt / AltGraph combos without Meta, Ctrl+letter combos without Cmd on Apple platforms, and native text-editing shortcuts (clipboard, undo/redo, word/line delete, and caret movement, including non-Latin layouts) untouched. Pass `forwardKeys: false` to opt out, or pass a `KeyForwardConfig[]` array to forward only specific combos (including any excluded from the default set).

## [0.42.0] - 2026-12-29

### Changed

- **`ActionMenu` defaults to a borderless vertical three-dot (`⋮`) ghost trigger.** The default icon trigger now renders `⋮` with `variant="ghost"` and size-matched square padding (`0.3rem` for `sm`, `0.45rem` for `md`) instead of a bordered horizontal `⋯` secondary button. Custom `trigger` content without an explicit `variant` also inherits `"ghost"`. Pass `variant="secondary"` to keep the bordered trigger style.

## [0.41.0] - 2026-12-29

### Added

- **`Select` and `ActionMenu` primitives in `@nimblebrain/synapse/ui`.** `Select` wraps native `<select>` with `appearance: none`, `Button`-aligned `sm`/`md` sizing, `field`/`toolbar` surface variants, `fullWidth`, focus-visible and `aria-invalid` rings, and an inline `currentColor` chevron that tracks light/dark tokens. `ActionMenu` provides the WAI-ARIA overflow (`⋯`) menu-button pattern with custom trigger support, optional heading, danger/disabled items, Arrow/Home/End/Escape/Tab navigation, `Escape` propagation isolation inside `Drawer`/`ConfirmDialog`, trigger focus restoration before `onSelect`, outside-pointer/resize dismissal, and pane- and viewport-aware left/right alignment.

### Changed

- **Preview hosts send the NimbleBrain host palette and keep the app frame transparent.** Local dev preview pages (`/__preview` and the standalone preview server) now inject the host palette consistently across light and dark modes while preserving the iframe's own `color-scheme`.

## [0.40.0] - 2026-11-16

### Changed

- **`useDataSync` starts calls at least 3 seconds apart, and runs none while the document is hidden.** A server announces from every write, so an agent writing in bulk announces every few seconds for as long as it runs. Each call is a re-read, and back to back they could spend the user's whole request budget at the host, which then refused the reads the view was showing. The first notice after a quiet spell still runs at once; a stream of them now runs once per interval, with the latest params. Notices that arrive while the document is hidden run once when it is shown again, after any hide, short or long. Pass `{ minIntervalMs }` as the second argument to set the interval (`0` restores calls back to back). `DATA_SYNC_MIN_INTERVAL_MS` and the `DataSyncOptions` type are exported from `@nimblebrain/synapse/react`.

## [0.39.0] - 2026-10-31

### Added

- **`GUTTER_DEFAULT`, `GUTTER_NARROW_DEFAULT` and `GUTTER_NARROW_BREAKPOINT` from `@nimblebrain/synapse/host`.** The same values `@nimblebrain/synapse/ui` exports (`"1.5rem"`, `"1rem"`, `640`), from the entry that does not depend on React, so a host without React can hold its own breakpoint and values equal to the kit's. 0.38.0 said a host could test its values against these, but exported them only from `/ui`, whose entry imports React; this release makes that possible. `/ui` still exports them.

## [0.38.0] - 2026-10-31

### Added

- **A host sets the gutter's values with `--nb-gutter-wide` and `--nb-gutter-narrow`.** The host supplies the gutter's values, as it supplies colour, font and radius; the kit applies them; an app chooses where content insets and where a container bleeds; the host never pads the app's slot. `tokens.gutter` is `var(--nb-gutter, var(--nb-gutter-auto, var(--nb-gutter-wide, 1.5rem)))` and `AppFrame`'s narrow rule reads `var(--nb-gutter-narrow, 1rem)`, so a host can set both values and keep the kit's breakpoint, which `--nb-gutter` (one value at every width) cannot. With no host value the gutter is `1.5rem`, and `1rem` in a frame 640px or narrower, as in 0.37.0.
- **`GUTTER_DEFAULT`, `GUTTER_NARROW_DEFAULT` and `GUTTER_NARROW_BREAKPOINT`** from `@nimblebrain/synapse/ui`: the gutter's defaults (`"1.5rem"`, `"1rem"`) and the frame width, in pixels, at or below which the narrow gutter applies (`640`). A host that supplies its own values can test them against these.

### Changed

- **`ConfirmDialog` and `Drawer` share one lighter scrim.** A kit overlay's scrim covers only the app's frame, never the host chrome around it, and a heavy scrim made the frame's edge read as a break in the page. Both now dim with `rgba(0, 0, 0, 0.2)` (from 0.4 and 0.32); the panel's border and shadow carry the separation.

### Fixed

- **`ConfirmDialog` and `Drawer` open without motion under `prefers-reduced-motion: reduce`.** The scrim fade, the dialog's rise and the drawer's slide-in are dropped, as `SidebarLayout` already did for its own drawer.

## [0.37.0] - 2026-10-30

### Added

- **`Column.primary` names a responsive table's primary column.** The primary column takes the space the others leave, truncates, never hides, and carries the hidden columns' values. It was always the first column, so a table whose first column is a row checkbox made the checkbox the column that grows. Declare `primary` on the record's name column instead. Without it the first column is primary, as in 0.36.0; if several columns declare it, the first of them is.

- **`useToolAllowed(tool)`: whether the viewer may call one of this app's tools.** It reads the host context's `connector.allowedTools`, the list of the app's own tools the viewer may call, which a host computes with the same decision it enforces when the call arrives. Gate a control on the tool behind it rather than on a role, and a change to what a role may do reaches the app without the app changing. `false` until the host lists the tool, and on a host that sends no list, so a restricted control stays hidden.

## [0.36.0] - 2026-10-30

### Added

- **`Table` fits the width it is given when its columns declare a `priority`.** An app's pane is as wide as the host makes it, and a list table either declared column widths and a `minWidth` floor and scrolled sideways below it, or crushed. Declaring `priority` on any column turns on responsive mode: auto layout, one line per cell, and the first column as the primary column, which takes the remaining space and truncates (a `width` on it is its readable minimum). When the columns do not fit, the column with the highest `priority` number hides, rightmost first on a tie, then the next, until they do. The browser measures the fit before paint, on mount, on every resize of the table's container, when `data` or `columns` change, and when a web font finishes loading. A hidden column's value moves under the primary cell's content, as a muted line of label and value pairs, and comes back once the container is wide enough to hold it. A column without a `priority` never hides, so selection and action columns stay, and the first column never hides. A hidden column's sort control, if its header holds one, hides with it. If the table is still too wide with every column that may hide hidden, it scrolls inside its own container when `minWidth` is set, and otherwise overflows.
- **`Column.priority` and `Column.label`.** `priority`: `1` is the most important; higher numbers hide first. `label`: the column's name as plain text, used beside its value when the column is hidden and as the header's `title`; it defaults to `header` when `header` is a string.

A table with no `priority` on any column lays out exactly as before, so a spreadsheet-like table whose columns must all stay keeps fixed layout and its `minWidth` scroller.

To adopt it on a list surface: give each column but the first a `priority` (and a `label` where the header is not plain text), give an action or selection column none, and remove the `minWidth` and the fixed `width`s that were budgeting pixels. A `width` you keep becomes that column's minimum.

## [0.35.1] - 2026-10-29

### Fixed

- **A view gets its tool result even when it subscribes late.** A host sends `ui/notifications/tool-input` and `ui/notifications/tool-result` once, as soon as the handshake completes, and `useToolResult` and `useToolInput` subscribe only when their component mounts, which is after; the payload was dropped and a card rendered under a tool call stayed on its empty state. `connect()` now keeps the latest tool input and tool result, and `app.on("tool-result" | "tool-input", …)` hands it to a subscriber that arrives later, on a microtask and only while it is still subscribed. Partial input and cancellation are not replayed.

## [0.35.0] - 2026-10-18

### Added

- **`useDataSync` re-reads when the view comes back.** A view left in a background tab misses notices while the browser suspends it, a read it had in flight fails, and the host sends nothing on resume, so the view stayed on the failed read until a reload. When the document becomes visible after staying hidden for at least a minute, the callback now runs with `{}`, through the same path as a notice: notices dispatched on resume join it and keep their params, and a call already in flight holds it, so a resume costs at most one re-read. A shorter hide runs nothing, mounting runs nothing, and nothing runs after unmount. It is on for every `useDataSync`, including on a host that does not declare `serverResources.listChanged`, where it is now the only thing that runs the callback.
- **`isSuspensionError(err)`** says whether a rejection is a host's answer to a request the page's suspension interrupted: JSON-RPC error `-32001` with a numeric `data.suspendedMs`. It tells the page's own sleep from a slow server. The tool may have run, so re-read before retrying a write.

## [0.34.0] - 2026-10-16

### Changed

- **`useDataSync` runs at most one refresh at a time per view.** `notifications/resources/list_changed` says only that the server's data changed, so a burst of them asks for one re-read, not one each. Notices that arrive together now run the callback once, on the next macrotask, with the latest notice's params: a backgrounded tab dispatching its queue on resume, or a host relaying a server's write loop, costs one re-read. When the callback returns a promise, notices that arrive before it settles run no new call, and once it settles (resolved or rejected) the callback runs once more if any arrived, so the view always ends on a read taken after the last change. Return the re-read's promise to get this: `useDataSync(() => call())`. The hook does not report the promise's rejection. The callback's return type is `unknown`, so every callback that type-checked before still does. A callback now runs one macrotask after its notice rather than in the same task, and never after the component unmounts.

## [0.33.0] - 2026-10-13

Pairs with a NimbleBrain host that serves `ai.nimblebrain/open` and `ai.nimblebrain/open-connector-settings`. On an older host each resolves `false` without sending.

### Breaking

- **`action` and `useAction` are replaced by `open(app, uri)` and `openConnectorSettings(app)`**, with the hooks `useOpen` and `useOpenConnectorSettings`. Each is a request the host answers. `open` takes what to show as a resource URI and the host finds what shows it, so an app never names another app: `action(app, "openApp", { name: "files", target: uri })` becomes `open(app, uri)`, `action(app, "openApp", { name })` becomes `open(app, "ui://<server>/<view>")` with that app's `ui://` resource, `action(app, "openConversation", { id })` becomes `open(app, \`conversation://${id}\`)`. Each resolves `true` once the host has done it, resolves `false` without sending where the host did not declare its method, and rejects with the host's error when it refuses. `hostSupports` takes `"open"` and `"openConnectorSettings"` in place of `"action"`. `ai.nimblebrain/action` is gone: it let an app neither ask what a host serves nor learn that a request failed.

## [0.32.0] - 2026-10-07

### Changed

- **The document's `color-scheme` follows the host's theme.** `connect()`, `AppProvider` and `connectUI` set `color-scheme` inline on `:root` to the host's mode at the handshake and on every `host-context-changed`, so scrollbars and form controls follow a theme toggle. A host's stylesheet can only seed it at mount, and a sandboxed frame is out of the host's reach afterwards, so a toggled frame kept the mount's scrollbars. An app that sets its own `color-scheme` on `:root` now needs `!important` to keep it.

## [0.31.2] - 2026-10-07

### Fixed

- **`ConfirmDialog` and `Drawer` open in the part of the frame on screen.** A host that sizes the app's frame to its content scrolls its own page, so the frame's viewport is the whole frame: a confirmation opened after scrolling down was centred at the frame's middle, above what the user could see, and a drawer's header could sit off screen. Each time an overlay opens it measures the frame's visible slice with a new `IntersectionObserver` (which works in a sandboxed cross-origin frame without host help) and lays its panel out in that slice; the scrim still covers the whole frame. The slice is measured at open: a host page scrolled while the overlay is open does not move it. Initial focus no longer scrolls. Where the whole frame is visible, or the engine has no `IntersectionObserver`, the overlays lay out as before.

## [0.31.1] - 2026-10-07

### Fixed

- **`ConfirmDialog` and `Drawer` cover the whole frame wherever they are declared.** Each scrim is shown in the browser's top layer (`popover="manual"`), so no ancestor clips it or paints over it. In Safari, a confirmation declared in a pinned (`position: sticky`) header inside a scrolling list showed its scrim over the list only and no panel, leaving nothing to click. The DOM position, focus handling, Escape and Tab are unchanged, and a confirmation raised inside a drawer stacks above it. An engine without popovers renders the overlay as before. A popup an app portals to `<body>` from inside an open overlay now renders under it, as under a native modal dialog.

## [0.31.0] - 2026-10-06

Pairs with a NimbleBrain host that sends the `ai.nimblebrain/styles` host-context field ([nimblebrain#817](https://github.com/NimbleBrainInc/nimblebrain/issues/817)). On a host that does not, nothing changes.

### Added

- **`accent`, `processing` and `processingLight` take a NimbleBrain host's values and follow a theme toggle.** The spec's `styles.variables` has no key for them, so a NimbleBrain host sends them in `hostContext["ai.nimblebrain/styles"].variables`, on the handshake and on every `host-context-changed`. `connect()`, `AppProvider` and `connectUI` apply those variables inline beside the spec's, and `theme.tokens` includes them; on a key both carry, the spec's value wins. Before, these reached an app only through a stylesheet the host wrote once at mount, which kept the mount's mode after a toggle.

## [0.30.0] - 2026-10-06

Needs a NimbleBrain host that sends the spec keys below ([nimblebrain#1633](https://github.com/NimbleBrainInc/nimblebrain/pull/1633)). On an older one, the status colours show the neutral defaults.

### Breaking

- **The status colours, the info ground and on-fill text read the MCP Apps spec's theme variables, not NimbleBrain-private ones.** Claude and ChatGPT send only spec keys, so on those hosts `danger`, `success`, `warning`, `infoLight`, `accentFg` and `dangerFg` always showed the neutral defaults. They now take the host's values on any MCP Apps host, and refresh on a theme toggle.

  | Token | Was | Now |
  | --- | --- | --- |
  | `danger` | `--nb-color-danger` | `--color-text-danger` |
  | `success` | `--nb-color-success` | `--color-text-success` |
  | `warning` | `--nb-color-warning` | `--color-text-warning` |
  | `infoLight` | `--nb-color-info-light` | `--color-background-info` |
  | `accentFg`, `dangerFg` | `--nb-color-accent-foreground`, `--nb-color-danger-foreground` | `--color-text-inverse` |

  `processing` and `processingLight` keep `--nb-color-processing` and `--nb-color-processing-light`: the spec has no processing hue, so they are the kit's own variables.

  **Migration:** a host sends the spec keys in `hostContext.styles.variables`. Keep sending the `--nb-*` names too until every app is on this release. An app or theme that sets the old names on its own `:root` renames them as in the table. `accentFg` and `dangerFg` now share one variable: in dark mode the neutral default is near-black on both fills, where `accentFg` used to be white.

### Changed

- **`fontHeading` falls back to `--font-sans`** when `--nb-font-heading` is unset, so headings take the host's family on any MCP Apps host rather than `system-ui`. The spec names no heading family; `--nb-font-heading` stays as the kit's override.

## [0.29.0] - 2026-10-04

### Breaking

- **`ListDetailLayout.List` and `ListDetailLayout.Detail` inset their own content by the gutter.** The detail pads by `gutter`, the list by `gutter` less a `ListRow`'s own padding, so row text lands on the same line as the page's title and tabs. The panes still run edge to edge, so their scrollbars sit on the frame's edge or the divider.

  **Migration:** remove the horizontal padding your app adds inside a pane (a `padding: "1.25rem 1.5rem"` wrapper becomes `paddingBlock: "1.25rem"`), or pass `inset={false}` to a pane whose content runs edge to edge itself.

### Added

- **`tokens.gutter`** (`var(--nb-gutter, var(--nb-gutter-auto, 1.5rem))`): the inset between the frame's edge and content. It is the kit's to draw: the host hands an app an edge-to-edge slot, and an app names no spacing of its own. `AppFrame` narrows it to `1rem` when the frame is 640px or narrower, by container query, so it follows the pane the host gives the app rather than the device. Set `--nb-gutter` to override it. App content outside a kit layout (a banner over the page, say) insets by `tokens.gutter` too, the way it takes colour from `tokens.accent`, so the value lives in one place.

### Changed

- **`AppFrame.Header`, `AppFrame.Body` and `AppFrame.Footer` inset by `tokens.gutter`** in place of a fixed `1.5rem`. A wide frame looks as it did; a frame 640px or narrower gets `1rem`.

## [0.28.0] - 2026-10-04

### Breaking

- **`app.isNimbleBrainHost` is removed.** It reported the host's name, and nothing is gated on a name: a NimbleBrain extension is available when the host declares it.

  **Migration:** check the capability you need with `hostSupports(app, "<extension>")` or `app.hostCapabilities`. Where you need the name itself, read `app.hostInfo.name`.

- **`callTool` and `callToolAsTask` read every answer as a `CallToolResult`.** A non-null answer without a `content` array resolves with `data: null` and `content: []` rather than the answer as `data`. Every host this package targets answers `tools/call` with the tool's `CallToolResult`, and a completed task inlines one.

  **Migration:** none for an app on a current host. A host that answered a bare JSON object must answer the `CallToolResult` (`{ content, structuredContent?, isError? }`).

- **`pickFile`, `pickFiles` and `uploadFiles` require the `{ files: FileResult[] }` answer and a string `id` on each file**, and reject otherwise with an error naming the method.

  **Migration:** none for an app on a current host. A host must answer `{ files }`, with `{ files: [] }` when the user cancels.

- **`dist/synapse-runtime.iife.global.js` is removed.** It was a second copy of `dist/connect.iife.global.js`.

  **Migration:** load `@nimblebrain/synapse/iife` (`dist/connect.iife.global.js`). Both expose `window.Synapse`.

### Changed

- **The preview hosts (`synapse preview` and the Vite plugin's `/__preview`) report `hostInfo.name: "synapse-preview"`.** They still declare `ai.nimblebrain/action` and `ai.nimblebrain/keydown`, so the extensions they emulate work in preview.

### Fixed

- **An accepted cancel no longer reports an error when its follow-up read fails.** `cancel()` now resolves with the last task seen when the `tasks/get` after an accepted `tasks/cancel` fails, and rejects only when `tasks/cancel` fails. `useCallToolAsTask` keeps polling and ends quietly on `cancelled`, where it used to set `error` for a cancel that worked.

## [0.27.0] - 2026-10-04

### Breaking

- **`callToolAsTask` and `useCallToolAsTask` speak the MCP tasks extension (`io.modelcontextprotocol/tasks`, protocol 2026-07-28)** in place of the 2025-11-25 tasks utility. The `tools/call` declares the extension in its `_meta` and carries no `params.task`. The server answers with the result or with a task, and both come back as a handle: a call answered outright gives a handle whose `task` is already `completed` and whose `result()` resolves at once. `result()` polls `tasks/get` at the task's `pollInterval` (2 s when it names none, never under 250 ms) and resolves the result a completed task carries inline; it rejects after three failed polls in a row, or at once on `-32602` (unknown task). `tasks/result`, `tasks/list` and `notifications/tasks/status` are no longer used. See [long-running tools](https://synapse.nimblebrain.ai/docs/guides/long-running-tools/).
  - The host declares the extension as `hostCapabilities.experimental["io.modelcontextprotocol/tasks"] = {}`; presence is the signal. `app.supportsTasks` is `true` for any declaration there, and `requests.tools.call` is no longer read. `TasksCapability` is now `Record<string, unknown>`.
  - `result()` rejects with the new `TaskError` when the task fails (its message and `code` are the server's inlined error), is cancelled, or asks for input. Synapse cannot answer an input request, so on `input_required` it sends `tasks/cancel` first. `TaskError.task.status` says which.
  - `onStatus` reports the status changes the handle's own polls observe (`result()`, `refresh()`, `cancel()`); the host pushes none, so a handle nobody polls reports nothing.
  - `cancel()` sends `tasks/cancel`, then resolves with the task from one `tasks/get`.
  - `result()` takes `{ signal }`: aborting it stops polling without cancelling the task. `useCallToolAsTask` aborts on unmount and on a re-fire.
  - `ttl` is gone from the call: the `options` argument of `callToolAsTask` and of the hook's `fire`, and the `CallToolAsTaskOptions` type, are removed. `Task.ttl` is the host's `ttlMs`, or `null` when it names none.
  - `connect()` no longer advertises `appCapabilities.tasks`: the extension is declared per call.
  - `useCallToolAsTask` reports a task's real status: a completed task whose result has `isError: true` stays `completed` (with `result` and `error` both set), where the hook used to show `failed`.

  **Migration:** drop the `options`/`ttl` argument from `callToolAsTask(app, name, args)` and `fire(args)`, and the `CallToolAsTaskOptions` import. Catch `TaskError` where you handled a rejected `result()`. A host must declare `experimental["io.modelcontextprotocol/tasks"]`, answer `tools/call` with a result or a task, and serve `tasks/get` (with the outcome inline) and `tasks/cancel`; the NimbleBrain host does from its matching release. This version pairs with that host: against a host still on the 2025-11-25 utility, calls run outright or fail to poll.

## [0.26.0] - 2026-10-04

### Added

- **`notify` and `useNotify()` show the user a notice through the host**, labelled with your app: for what they would otherwise miss, such as an export finishing. `notify(app, { level, title, description? })` sends `ai.nimblebrain/notify` and resolves `true` once the host shows it. Where the host does not declare it, it resolves `false` without sending, since a notice is never essential. The host refuses a bad level, an empty or long title, or a burst past its limit, and the call rejects with its reason. See [connect](https://synapse.nimblebrain.ai/docs/api/connect/).

## [0.25.1] - 2026-10-03

### Fixed

- **`uploadFiles` uploads dropped files.** A dropped file is a reference only the frame it was dropped on may read, so the host's upload of it failed with "Failed to fetch". `uploadFiles` now reads each file in the app's frame and sends a copy holding its bytes; a file over `maxSize` goes unread for the host to refuse, and one that cannot be read rejects naming it.

## [0.25.0] - 2026-10-03

### Breaking

- **Synapse runs on `@modelcontextprotocol/ext-apps` 2.x and the MCP TypeScript SDK 2.x.** The peer dependencies are `@modelcontextprotocol/ext-apps@^2.0.0`, `@modelcontextprotocol/client@^2.0.0` and `@modelcontextprotocol/core@^2.0.0`, in place of `ext-apps@^1.7.5` and `@modelcontextprotocol/sdk@^1.29.0`. ext-apps 2 needs `zod@^4.2.0` and Node 20+. The MCP Apps wire protocol is unchanged, so an app on 0.25 runs in a host on ext-apps 1.x and an app on 0.24 runs in a host on 2.x. See ext-apps' [migration guide](https://apps.extensions.modelcontextprotocol.io/api/documents/migrate-to-v2.html).

  **Migration:** remove `@modelcontextprotocol/sdk` if nothing else uses it, install `@modelcontextprotocol/ext-apps@^2`, `@modelcontextprotocol/client@^2`, `@modelcontextprotocol/core@^2` and `zod@^4.2`, and import SDK types from `@modelcontextprotocol/client` instead of `@modelcontextprotocol/sdk/types.js`.

### Changed

- **The `connect` script and an app's Synapse code are about 17% larger** (about 135 KB gzipped, from 116 KB), because ext-apps 2's `App` is built on the SDK 2 client's protocol layer. The script is built for the browser, so it does not carry the client's Node build.

## [0.24.0] - 2026-10-03

### Added

- **`uploadFiles` stores files the app already holds**, such as files dropped on it, the way a pick stores them: same limits, same `{ files }` answer, same refusal. It speaks `ai.nimblebrain/upload-files`, gated on its own declaration, so `hostSupports(app, "uploadFiles")` tells an app whether to offer a drop target. The `File`s cross whole through `postMessage`, never as base64 in a tool call. `useFileUpload()` returns it too. See [connect](https://synapse.nimblebrain.ai/docs/api/connect/).

## [0.23.0] - 2026-10-02

### Added

- **`setLocation`, `onNavigate` and `useTrail` report where the app is, so the host shows its title and breadcrumb.** They speak `ai.nimblebrain/location` (the whole trail, root first) and `ai.nimblebrain/navigate` (the level the user picked). Gated like the other extensions: where the host does not declare `ai.nimblebrain/location`, nothing is sent and `useTrail` returns `false`, so the view keeps its own. See [hooks](https://synapse.nimblebrain.ai/docs/api/hooks/).
- **`PageHeader`'s `title` is optional**, for a view whose host already shows it.

## [0.22.0] - 2026-09-26

### Breaking

- **`sendMessage` takes the text alone, and sends no `_meta["ai.nimblebrain/context"]`.** `sendMessage(text, context)` and `useSendMessage()`'s second argument are gone. What the user is acting on reaches the agent through the spec's `updateModelContext`, which the NimbleBrain host attaches to the next turn.

  **Migration:** replace `sendMessage(text, { action, entity })` with `updateModelContext({ action, entity })` followed by `sendMessage(text)`, or put what the agent needs in the text.

- **The NimbleBrain host serves two actions: `openApp` (`{ name }`) and `openConversation` (`{ id }`).** `navigate` and `startChat` are retired from the host, and `action` still sends any name.

  **Migration:** `action(app, "startChat", { prompt })` becomes `sendMessage(prompt)`. `action(app, "navigate", { route })` becomes `action(app, "openApp", { name })` for an app, or `openLink(url)` for an external page.

## [0.21.1] - 2026-09-18

### Fixed

- **`resource-openai-csp` drops to `warn`: emitting `openai/widgetCSP` was not observed to change what ChatGPT enforces.** 0.21.0 made the check an **error** on the premise that `openai/widgetCSP` is the key ChatGPT reads, inferred from a frame carrying `ui.csp` alone getting no policy. A server emitting both dialects was then measured (2026-09-18, developer mode, via CDP against the live frame): the component still ran under ChatGPT's own default sandbox CSP — a boilerplate allowlist carried as a `<meta http-equiv="Content-Security-Policy">` on the sandbox shell and inherited by the frame the component is injected into, with no per-widget policy applied. So the earlier result was the host's default in both cases, not evidence about which key it reads.

  This file's rule is that `error` is for a break and `warn` for "documented, not observed to enforce". Neither dialect meets the bar for `error`, so `resource-openai-csp` joins `resource-csp` at `warn`. Keep emitting both — OpenAI documents `openai/widgetCSP`, and it remains the only way to declare `redirect_domains` — but a run no longer fails on it, and servers on `nimblebrain-synapse` 0.7.0 pass `--target chatgpt` again.

  Whether a custom policy is honoured at all for an unreviewed app, or whether a bare scheme-source such as `data:` is rejected by the vendor's origin-list validation, is **unmeasured**. Either would explain the observation; neither is asserted here.

## [0.21.0] - 2026-09-17

### Changed

- **`synapse check --target chatgpt` asserts the security policy that host was observed to read, and fails servers it used to pass.** Claude and the NimbleBrain host read the spec's nested `ui.csp`. ChatGPT was measured (2026-09-17, developer mode) applying no policy at all to a frame whose resource carried `ui.csp` alone; the key it read is the sibling `openai/widgetCSP`, which OpenAI documents as a legacy compatibility key while describing `ui.csp` as generally preferred for new UI. Two checks now cover ChatGPT's dialect: `resource-openai-csp` (**error**) requires `openai/widgetCSP`, spelled with its `connect_domains` / `resource_domains` keys; `resource-openai-data-fonts` (warn) checks a `data:` font against that allowlist. `resource-csp` and `resource-data-fonts` keep reading `ui.csp` for the hosts that read it — so `resource-csp` drops to **warn** for `chatgpt` and `resource-data-fonts` leaves that profile.

  **This is a behaviour change, not an addition**, which is why it is a minor and not a patch: a `chatgpt` run that passed now fails for every server emitting `ui.csp` alone — which is every server on `nimblebrain-synapse` 0.7.0. Upgrade the server to `nimblebrain-synapse` 0.7.1, which emits both dialects, or pass `--target` without `chatgpt`.

## [0.20.0] - 2026-09-17

### Breaking

- **The NimbleBrain host extension methods are renamed under the `ai.nimblebrain/` prefix.** `synapse/action` is `ai.nimblebrain/action`, `synapse/request-file` is `ai.nimblebrain/request-file`, and `synapse/keydown` is `ai.nimblebrain/keydown`. Each name is both the method and the identifier a host declares in `hostCapabilities.experimental`, so `NIMBLEBRAIN_EXTENSIONS` lists one name per extension. The prefix names the owner: these are the NimbleBrain host's extensions, and this package implements a client for them.

  **Migration:** apps change nothing in code. A host handles the new method names and declares the extensions under them. Apps pin this package independently, so a host serving apps built on an earlier release keeps handling `synapse/action`, `synapse/request-file` and `synapse/keydown` as well, until none of its apps is on one. The two sets of names do not collide, so handling both is safe.

- **`sendMessage`'s chat context moves to `_meta["ai.nimblebrain/context"]`.** It was sent as `_meta.context`. It is still sent only to a host that identifies as NimbleBrain, and the `sendMessage(text, context)` signature is unchanged.

  **Migration:** a host reads the context from `_meta["ai.nimblebrain/context"]` on the `ui/message` text block, and from `_meta.context` while it serves apps built on an earlier release.

- **Host fonts arrive as the spec's `styles.css.fonts`, and the font-descriptor API is gone.** A host sends `@font-face` CSS in `hostContext.styles.css.fonts`; `connect()` loads it with ext-apps `applyHostFonts`, and the cross-host client injects it into the same `__mcp-host-fonts` style element. The CSS is loaded once and stays in place across later host-context changes. Removed: the `synapse/fontFaces` host-context key, `FONT_FACES_CONTEXT_KEY`, `Theme.fontFaces`, `SynapseUITheme.fontFaces`, `FontFaceDescriptor` and `FontDisplayValue`.

  **Migration:** a host builds `@font-face` rules from its descriptors and sends them as `styles.css.fonts`, e.g. `@font-face { font-family: 'Your Sans'; src: url('/fonts/your-sans.woff2') format('woff2'); font-weight: 400 700; font-display: swap; }`, in the handshake: a mid-session change of typeface is not applied. A host serving apps built on an earlier release keeps sending the `synapse/fontFaces` host-context key beside it, until none of its apps is on one. An app that read `theme.fontFaces` reads nothing; the typeface is loaded for it.

- **The NimbleBrain extensions are gated on the host declaring them, not on the host's name.** `action`/`useAction`, `pickFile`/`pickFiles`/`useFileUpload` and `forwardKeys` work only on a host whose `ui/initialize` result declares `ai.nimblebrain/action`, `ai.nimblebrain/request-file` or `ai.nimblebrain/keydown` in `hostCapabilities.experimental`. Where it is not declared, `action` sends nothing, the picker rejects, and keys are not captured, whatever the host calls itself. `NIMBLEBRAIN_EXTENSIONS` lists all three.

  **Migration:** apps change nothing in code. A host that implements an extension declares it, e.g. `experimental: { "ai.nimblebrain/request-file": {} }`, and a test double standing in for such a host declares it too. Declaring is safe ahead of the apps: an app built on an earlier release ignores the declaration.

- **Spec calls check the host's declaration before sending.** `callTool` and `useCallTool` reject with `HostCapabilityError` when the host did not declare `serverTools`, and `readServerResource` does the same without `serverResources`. `sendMessage`/`useSendMessage` send nothing without `message`, and `updateModelContext`/`useModelContext` send nothing without `updateModelContext`. `openLink` opens the URL with `window.open` without `openLinks`. Before this change, each of these was sent regardless. A host that did not implement the request might never answer it, and a request has no deadline, so the call could wait forever.

  **Migration:** a host declares what it serves before its apps move to this release; an app built on an earlier release ignores the declaration. An app that wants to hide a control reads `app.hostCapabilities` first.

- **Capability failures throw `HostCapabilityError`.** `downloadFile`, `pickFile`, `pickFiles` and `callToolAsTask` throw it in place of a plain `Error`, with a new message. Its `capability` field names what the host did not declare.

  **Migration:** check `error instanceof HostCapabilityError` or read `error.capability` instead of matching the message.

- **`connectUI`'s `callTool()` rejects when the tool result reports failure.** MCP carries a tool failure inside the result (`isError: true`), not as a JSON-RPC error, and a host reports a refusal the same way: ChatGPT answers a call to a tool the app may not see with `isError: true` and the text `Tool is not visible to app`. The promise used to resolve with that result, typed as the caller's success type. It now rejects with `ToolCallError`, whose `message` is the result's first text block and whose `result` is the whole result. The React path (`connect()`) is unchanged: it already parses `isError` onto its result.

  **Migration:** a component that inspected `isError` on the resolved value catches `ToolCallError` instead, exported from `@nimblebrain/synapse/host`. A component on the `window.SynapseUI` script, which exposes only `connect`, checks `error.name === "ToolCallError"`.

- **The cross-host client speaks MCP Apps only.** ChatGPT, Claude and NimbleBrain all implement the standard, so `connectUI` has one bridge for a framed component and one for a standalone page.

  - **The `chatgpt` adapter is gone**, with `createChatGPTAdapter`. A framed component uses the MCP Apps bridge in ChatGPT too: ChatGPT answers `ui/initialize`, delivers `ui/notifications/tool-result` and answers `tools/call`.
  - **Detection no longer reads `window.openai`.** ChatGPT injects it into every frame it serves, spec-only components included, so a component that found it selected an adapter speaking a bridge other than the standard one ChatGPT answers. A frame is now always `"mcp-apps"`.
  - **`HostKind` is `"mcp-apps" | "generic"`**, naming the bridge rather than the product. `"chatgpt"`, `"claude"` and `"nimblebrain"` are gone, from `host()` and from the `host` option.
  - **The mcp-ui dialect is gone.** The client no longer posts `ui-lifecycle-iframe-ready`, `ui-size-change`, `link` or `prompt`, and ignores `ui-lifecycle-iframe-render-data`. A size is reported once the handshake completes, never before.

  **Migration:** a component that passed `host: "claude"` or `host: "nimblebrain"` passes `host: "mcp-apps"`, or omits it. Any other value throws a `TypeError` from `connectUI`, rather than rendering standalone inside a frame. One that compared `host()` against a product name uses `capabilities()`. A host that fed a component only through the mcp-ui frames must answer `ui/initialize` and send `ui/notifications/tool-result`.

### Added

- **`app.hostCapabilities`**: the `hostCapabilities` the host declared in `ui/initialize`.
- **`hostSupports(app, extension)`**: whether the host declared a NimbleBrain extension (`"action"`, `"requestFile"`, `"keydown"`).
- **`HostCapabilityError`** and **`NIMBLEBRAIN_EXTENSIONS`**, exported from the package root. The `connect` IIFE exposes `HostCapabilityError` and `hostSupports`.
- **Both dev preview hosts declare what they answer** (`synapse preview` and the Vite plugin's `/__preview`): `serverTools`, `openLinks`, `updateModelContext`, `ai.nimblebrain/action` and `ai.nimblebrain/keydown`, plus `serverResources` where the Vite preview proxies it.
- **`synapse check --target <nimblebrain|claude|chatgpt> <server-url>`.** Connects to a running server and checks what a host sees of it: that `ui://` resources are served as `text/html;profile=mcp-app`, that every `ui.resourceUri` reads, that `ui.visibility` and `ui.csp` are well-formed, that the server declares `io.modelcontextprotocol/ui`, that no `data:` font is loaded without being declared, and — when the server answers `401` — that the challenge names `resource_metadata`, the metadata's `resource` equals the server URL exactly, the authorization server's `issuer` equals the advertised string exactly, and every tool declares `securitySchemes`. Each target's profile sets which checks apply and whether a failure is an error or a warning; any error exits non-zero, so the command can gate a server's CI. `--token` (or `SYNAPSE_CHECK_TOKEN`) runs the session checks against a server that requires auth.

### Fixed

- **The ESM and CJS builds no longer carry a private copy of `@modelcontextprotocol/sdk` and `zod`.** `connect()` imports two runtime schemas from `@modelcontextprotocol/sdk/types.js`, and the SDK was not external, so the build inlined the SDK's types module and zod v4 into this package's own chunk. An app bundling this package then shipped two copies of each: this package's, and the one `@modelcontextprotocol/ext-apps` imports. The SDK is now external and a peer dependency, at the range `@modelcontextprotocol/ext-apps` already requires, so an app that installs that peer has it. A single-file app built with Vite is about 114 KB smaller raw, 32 KB gzipped. The IIFE builds are self-contained by design and unchanged.

## [0.19.0] - 2026-09-16

### Breaking

- **The `HostInfo` type is gone.** It described the result of detecting a host from the handshake response, which this package no longer does: the spec's client parses the handshake, and identity is read from it (`app.hostInfo`, `app.isNimbleBrainHost`). Nothing produced a `HostInfo` any more.

  **Migration:** read `app.hostInfo` (`{ name, version }`) and `app.isNimbleBrainHost`. An import of the type now fails to compile.

- **This package no longer ships a transport of its own.** `src/transport.ts` and the `JsonRpc*` types that existed to describe its frames are deleted; the spec's client owns the wire. Neither was exported, so nothing outside could name them.

- **`connect()` runs on the spec's own client.** `@modelcontextprotocol/ext-apps`'s `App` owns the transport, the handshake and the wire schemas; this package is the framework on top of it — theme injection, parsed payloads, multi-subscriber events, resize, and the NimbleBrain extensions. The public API is unchanged: `connect`, `AppProvider`, every method on the `App` object, all sixteen React exports, `callToolAsTask`, `pickFile`/`pickFiles`, `action` and `downloadFile` keep their names and call shapes.

  What changes is what reaches the wire, and what the wire is allowed to say:

  - **A handshake result that is not the shape the spec defines is refused**, and `connect()` rejects instead of half-adopting it. `hostInfo`, `hostCapabilities` and `hostContext` are all required; `hostContext.styles.variables` may only carry the 76 names the spec's enum lists, and one key outside it rejects the whole result; `hostContext.toolInfo.tool` must be a valid `Tool`. A host that answers with the pre-spec `serverInfo`/`capabilities` naming cannot connect at all.
  - **`ui/message` and `ui/update-model-context` travel as requests**, which is what the spec defines them as. They were notifications. `ui/resource-teardown` is a request too, and is now answered rather than only observed.
  - **Request ids are numbers**, counted from zero, because that is how the MCP SDK numbers them. The spec allows a string or a number; a host that accepts only strings drops these.
  - **Every request this SDK sends carries no deadline.** The MCP SDK's default is 60 seconds, which is wrong for a picker waiting on a person, a blocking `tasks/result`, or a slow tool, so each request passes the longest timer a browser accepts instead.
  - **`callTool()` validates the result against the spec's `CallToolResult`**, and rejects instead of resolving when it does not match — most visibly, a content block whose `type` is not one the spec defines. `_meta` survives, on the result and on each block, and a result carrying only `structuredContent` is valid.
  - **`destroy()` rejects whatever is in flight** with the client's own `Connection closed`, where it used to say `Transport destroyed`.

  **Migration:** a host must answer the handshake exactly as the spec defines it — including sending no `styles.variables` key outside the spec's list, since one such key leaves the app blank — accept a numeric request id, and answer `ui/message` and `ui/open-link`. For NimbleBrain that means a release after v0.26.0.

- **The file picker's result is an object: `synapse/request-file` answers `{ files }`.** `pickFile` resolves the first entry or `null`, and `pickFiles` resolves the array, as before — but the host now answers `{ files: [...] }`, with `{ files: [] }` for a cancel, rather than a bare object, a bare array, or `null`.

  A JSON-RPC result is an object by definition, and MCP types it as one. The bare shapes cannot be parsed by a spec client at all: the call hangs instead of resolving, which is what made this the one wire change the rebuild could not avoid.

  **Migration:** the SDK's API is unchanged; the host's answer is not. A NimbleBrain host needs a release after v0.26.0. A host of your own returns `{ files: FileResult[] }`.

- **`useDataSync` fires when the app's own server announces a change, and hands the callback that notification's params.** It subscribes to `notifications/resources/list_changed`, which a server sends when its data changes and an MCP Apps host forwards to that server's views (host capability `serverResources.listChanged`). The callback receives the notification's params as the spec defines them, or `{}` when there are none. NimbleBrain's `synapse/data-changed` is no longer handled: the `"data-changed"` event and the `DataChangedEvent` type are gone.

  The server that owns the data is the one that knows it changed. Its announcement covers every write — the agent's, a webhook's, a call from another view — and arrives on any host that forwards it. The signal it replaces was a host's guess from the agent's tool calls: it fired on reads as well as writes, missed every change the agent did not make, and existed on one host.

  **Migration:** the server must announce its writes, or `useDataSync` does not fire; send `notifications/resources/list_changed` from the tool that wrote. In the callback, drop any use of `source`, `server` or `tool`, and any filter on the tool name: the notification only ever comes from the app's own server and names no tool, so the answer to it is to re-read. Replace `app.on("data-changed", …)` with `app.on("notifications/resources/list_changed", …)` — and search for it rather than waiting on `tsc`, because a leftover `on("data-changed", …)` still type-checks through the catch-all string overload and never fires. Delete any import of `DataChangedEvent`, which now fails to compile.

- **The `@modelcontextprotocol/ext-apps` peer range is `^1.7.5`, and the host's tasks capability is read from `hostCapabilities.experimental`.** `connect()` reads one key — `experimental["io.modelcontextprotocol/tasks"]`, the identifier the MCP extension registry defines for Tasks. A top-level `hostCapabilities.tasks` is no longer read, and no vendor alias is read either.

  The ext-apps host capability type has no `tasks` field, so a client that validates the handshake against the spec's schema strips a top-level one. `experimental` is the one slot whose contents survive that parse, and only from ext-apps 1.7.5: every earlier release empties it too.

  **Migration:** install `@modelcontextprotocol/ext-apps@^1.7.5`, and publish the capability as `experimental: { "io.modelcontextprotocol/tasks": { cancel: {}, requests: { tools: { call: {} } } } }`. A host that advertises only a top-level `tasks`, or the same capability under another name, now reads as not supporting tasks: `app.supportsTasks` is `false` and `callToolAsTask` throws.

- **An app reaches its own MCP server and nothing else. The cross-server surface is gone.** Removed: `CallToolOptions` and its `server` field, `connect({ internal })`, `callToolAsTask`'s `internal` option, and `AppInternals.internalApp`. `callTool` now takes `(name, args?)` and `useCallTool`'s `call` takes `(args?)`.

  Apps are isolated by design, and the trust this rested on was not real: it came from the app's own name, which is just the connector's server name. A host scopes every call to the server that mounted the app, so a named target was either the app's own server or ignored. Work that spans two sources belongs to the agent, which can call both and hand one result to the other — nothing about an app has to know a second server exists.

  **Migration:** delete the `internal` prop or option, and drop the third argument to `callTool`. If an app depended on reaching another server, that capability was never functional through this surface; ask the agent instead (`app.sendMessage`).

- **Apps no longer receive actions. The `"action"` event and its types are gone.** Removed: the `"action"` overload of `App.on` and its `AppEventName` member, `AgentAction`, `BuiltinActionType`, `NavigatePayload`, and `NotifyPayload`. No host sends `synapse/action` to an app, so the subscription never fired and the types described a message that does not exist.

  Sending one is unchanged: `action(app, name, params)` and `useAction()` still send `synapse/action` to a NimbleBrain host.

  **Migration:** delete any import of the four types, which now fails to compile. Delete any `on("action", …)` subscription too, but search for it rather than waiting on `tsc`: it still type-checks through the catch-all string overload, as a subscription to a method named `action` that nothing sends. Neither handled anything that was ever delivered.

- **`downloadFile` sends the spec's `ui/download-file`, and returns a promise.** The file travels as one embedded MCP resource at `file:///<filename>`: a string as the resource's `text`, a `Blob` read and base64-encoded as its `blob`. The promise resolves with the host's result, which is `{ isError: true }` when the host declined or the user cancelled, and rejects, without sending, when the host did not advertise the `downloadFile` capability. `synapse/download-file` is no longer sent.

  An app that hands the user a file now works on any host that advertises the `downloadFile` capability, not only on NimbleBrain. The bytes are always embedded, never linked: a host will not fetch a URI an app names on the user's behalf. Reading a `Blob` is asynchronous, which is why the function now returns a promise instead of `void`.

  **Migration:** the arguments are unchanged. Handle the promise, with `await` or a `.catch`, because it rejects on a host that did not advertise `downloadFile`. A NimbleBrain host needs v0.25.0 or later, the first to answer `ui/download-file`. Check `isError` if the app should tell the user a file was not saved.

### Fixed

- **The Vite dev preview answers the resource methods its handshake announces.** It declares `serverResources`, whose spec meaning is that the host proxies resource reads to the MCP server, but `resources/read` and `resources/list` reached the preview page and were logged rather than answered — so an app that took the capability at its word waited on a reply nobody would send, and `readServerResource()` had nothing on the other end in `synapse dev`. Both now proxy to the server over `POST /__mcp`, alongside the tool call that already did.

  The set of proxied methods is one allowlist, read by the page and enforced again at `/__mcp`, so a method the host never announced cannot reach the server through it. Declaring a capability and backing it are now the same edit.

- **Neither client reports its size before the handshake.** `connect()` sent `ui/notifications/size-changed` ahead of `ui/initialize`, and the cross-host client sent one ahead of `ui/notifications/initialized`. A host may drop anything that arrives before the handshake opens, and a strict one does — leaving the frame hidden, which presents as a component that never rendered rather than as a protocol error. `ui/initialize` is now the first frame either client sends, and the spec's own client does the same.

  The cross-host client still emits its *legacy* size frame immediately, because a pre-standard host never answers the handshake at all and needs a size now. Exactly one dialect is ever in flight: legacy before the handshake, spec after.

- **Both preview hosts answer `ui/initialize` the way the spec spells it**, with `hostInfo` and `hostCapabilities` rather than `serverInfo` and `capabilities`. A spec client validates the result and refuses a reply that is merely close, so an app built on the official ext-apps `App` could not connect to preview at all. This package ships two hand-written hosts — the standalone `synapse preview` harness and the dev server's `/__preview` page — and this fix lands in both.

  Two more defects in the same handshake came out with it. Each host gated request handling on `msg.id` being *truthy*, and the MCP SDK numbers request ids from zero — so both silently ignored the first request every spec client sends, which is its `ui/initialize`. And both published three CSS variables the spec's style-variable enum does not name; that enum is a strict record, so one extra key made a spec client reject the whole result rather than ignore the key. The kit's own defaults back those three, so the colours still render — from the cascade layer instead of the wire.

### Added

- **The Vite dev preview forwards the server's `notifications/resources/list_changed` into the app**, over a `GET /__events` stream, as an MCP Apps host does — so `useDataSync` fires locally when the server announces a write. Nothing else the server sends is forwarded.

- **A conformance suite, run in CI** (`npm run conformance`). The spec's own `AppBridge` as the host in real Chromium, driving `connect()` and the vendored cross-host IIFE; and the spec's own `App` as the client, driving each of the two preview hosts. Every bridge here is hand-written, and a hand-written parser agrees with its author's mistakes — so the spec's implementation is the only thing that can answer whether ours is correct. See `conformance/README.md`.

## [0.18.0]

### Added

- **`ConfirmDialog` — ask before doing something, and say what "it" is.** Props: `open`, `onOpenChange`, `title`, `description?`, `children?`, `confirmLabel?` (default "Confirm"), `cancelLabel?` (default "Cancel"), `pendingLabel?`, `destructive?`, `onConfirm`. The shape matches the confirmation dialog in the NimbleBrain host, so app and host confirmations read alike.

  Apps had no kit answer for a destructive action, so each one hand-rolled a modal: a fixed `div` with no Escape and no focus trap, and a "danger" button made by overriding a primary button's background inline. This replaces that pattern.

  - `onConfirm` may return a promise. While it runs, both buttons are disabled, Confirm shows `pendingLabel`, and nothing dismisses the dialog — closing over a running action would leave its outcome with nowhere to be reported. It closes (`onOpenChange(false)`) when the promise resolves, and stays open with the error's message shown when it throws, so the user can retry or cancel.
  - A `destructive` dialog opens with focus on Cancel, so a reflexive Enter declines rather than deletes. Otherwise focus opens on Confirm.
  - `role="alertdialog"`, `aria-modal`, named by the title and described by the description. Escape, the scrim and Cancel all deny.
  - Like `Drawer`, it is a positioned `div` rather than a native `<dialog>`, because the app iframe sandbox withholds `allow-modals`. It renders in place, so it can be declared beside the control that opens it — including inside a `Drawer`.

- **`Button variant="danger"`**, filled in the danger colour, for the verb that destroys something. `ConfirmDialog` uses it for a `destructive` Confirm.

- **`tokens.dangerFg`** (`--nb-color-danger-foreground`), the text colour on a danger fill. The neutral defaults are white on the light theme's red and near-black on the dark theme's brightened red, where white falls under 3:1.

### Changed

- **Overlays nest.** `Drawer` and `ConfirmDialog` share one modal behaviour — focus in on open and back on close, the Tab trap, scroll lock, Escape — and it knows which overlay is innermost. Escape and Tab go to the innermost one only, so a confirmation raised inside a drawer closes on Escape and leaves the drawer open. Before, every open overlay listened for Escape on `window`, so one keypress closed them all. A single `Drawer` behaves as it did in every respect but one: a child with `autoFocus` now keeps focus on open, where it used to be moved to the panel.

## [0.17.1] - 2026-09-09

### Fixed

- **`PageLayout` renders a `<section>`, so a page inside a page is not two banners.** Its root was a `<div>`, and `<header>` maps to the `banner` landmark unless it descends from sectioning content — so a `PageLayout` rendered in a pane of another one produced two elements both claiming to head the document. It is invisible on screen and visible in the landmark list a screen-reader user navigates by, which is why it shipped: a consuming app hit it, diagnosed it, and wrapped its own instance, and no app should have to rediscover that.

  A section at every depth rather than only when nested, because an embedded app is not the document: the host owns the real banner, and what a Synapse app renders is a section of the host's page.

## [0.17.0] - 2026-09-08

### Breaking

- **One connection API. `createSynapse` / `Synapse` / `SynapseProvider` are gone; `connect()` / `App` / `AppProvider` is the whole surface.**

  `connect()` landed in 0.3.0 to replace `createSynapse()`, and the 0.3.0 notes marked the old call deprecated — but nothing enforced it, and every feature wave since landed on the deprecated path. `App` froze at five hooks while `Synapse` grew to thirteen. That is not a migration in progress; it is a fork whose dead branch was carrying the product.

  It cost more than confusion. The two families were indistinguishable at the import site and disjoint at runtime, so a hook from the wrong one type-checked, built, and threw `useApp must be used within an <AppProvider>` at mount — which is how a saved-chart panel went down the first time a user opened it. Removing one half is what makes that class of failure unrepresentable.

  Caret ranges on `0.x` do not cross a minor, so this arrives only on a deliberate bump.

  | Removed | Use |
  |---|---|
  | `createSynapse(options)` | `await connect(options)` |
  | `Synapse` (type) | `App` |
  | `SynapseOptions` | `ConnectOptions` |
  | `SynapseTheme` | `Theme` (no `primaryColor` — it was a constant no host ever set) |
  | `<SynapseProvider>` | `<AppProvider>` |
  | `useSynapse()` | `useApp()` |
  | `useConnectTheme()` | `useTheme()` |
  | `useVisibleState()` | `useModelContext()` |
  | `useChat()` | `useSendMessage()` |
  | `useAgentAction(cb)` | `app.on("action", cb)` |
  | `synapse.chat(text, ctx)` | `app.sendMessage(text, ctx)` |
  | `synapse.setVisibleState(s, sum)` | `app.updateModelContext(s, sum)`, or `useModelContext` for the debounce |
  | `synapse.readResource(uri)` | `app.readServerResource({ uri })` |
  | `synapse.getTheme()` / `onThemeChanged(cb)` | `app.theme` / `app.on("theme-changed", cb)` |
  | `synapse.getHostContext()` / `onHostContextChanged(cb)` | `app.hostContext` / `app.on("host-context-changed", cb)` |
  | `synapse.onDataChanged(cb)` | `app.on("data-changed", cb)` |
  | `synapse.onAction(cb)` | `app.on("action", cb)` |
  | `synapse.action(name, params)` | `action(app, name, params)` |
  | `synapse.pickFile(o)` / `pickFiles(o)` | `pickFile(app, o)` / `pickFiles(app, o)` |
  | `synapse.downloadFile(f, c, m)` | `downloadFile(app, f, c, m)` |
  | `synapse.callToolAsTask(n, a, o)` | `callToolAsTask(app, n, a, o)` |
  | `synapse.ready` | the `connect()` promise itself |
  | `synapse._request` / `_onMessage` | no replacement — `callTool`'s `server` option covers the one real use, and the plumbing is now module-private |
| `synapse._hostTasksCapability` | `app.supportsTasks` |
| `VisibleState` (type) | `ModelContext` |
  | `Synapse.createSynapse` (IIFE global) | `Synapse.connect` |

- **`createStore` / `useStore` / `Store` / `StoreConfig` removed.** Zero consumers anywhere, and it was built on two NimbleBrain-private methods with no spec equivalent. Re-addable in ~110 lines against `App` if a real one appears.

- **The NimbleBrain extensions are functions over `App`, not methods on it.** `action`, `pickFile`, `pickFiles`, `downloadFile` and `callToolAsTask` all take the app as their first argument and are imported from the package root. The point of the convergence was a smaller object with a nice front door, not the same seventeen methods under a new name — and an app that never picks a file no longer carries the picker.

- **`sendMessage` sends `_meta.context` only on a NimbleBrain host.** `context` is a NimbleBrain convention riding the spec's open `_meta`; `Synapse.chat` already gated it and `App.sendMessage` did not. The gate is what the merged method keeps. On any other host the message is sent without it.

- **`app.updateModelContext` sends immediately.** The 250 ms debounce that `setVisibleState` applied now lives in `useModelContext`, where the rapid-change problem actually is. A non-React caller that relied on the debounce should coalesce its own pushes.

- **`AppProvider` renders nothing until the handshake completes**, where `SynapseProvider` rendered children immediately and left them to race the connection. A migrated app shows its own frame a tick later than it used to; nothing below the provider can now observe a half-connected app.

### Added

- **`connect({ internal })`** — the cross-server call mode `createSynapse` had. An internal app's `callTool` carries its own name as `server`.
- **`callTool(name, args, { server })`** — route one call to a sibling server explicitly, instead of reaching past the SDK for a raw `tools/call`.
- **`connect({ forwardKeys })`** — keyboard forwarding, off by default and gated on a NimbleBrain host. `SynapseProvider` forwarded Escape and every Ctrl/Cmd combo unconditionally; forwarding to a host that does not implement `synapse/keydown` only swallows the key. Pass `true` for the old default set, or an array for specific combos.
- **`app.hostContext`, `app.isNimbleBrainHost`, `app.destroyed`** — handshake state that previously existed only on `Synapse`.
- **`useCallTool`, `useDataSync`, `useHostContext`, `useModelContext`, `useFileUpload`, `useAction`, `useSendMessage`, `useCallToolAsTask`** now work under `<AppProvider>`. This is the parity that was missing; every one of them was previously reachable only from the provider being removed.
- **`connect()` advertises `appCapabilities.tasks`.** It did not before, correctly, because `App` could not task-augment a call. It can now, so it says so — per MCP 2025-11-25 a requestor advertises exactly what it can use.
- **`app.supportsTasks`** — whether the host negotiated the tasks utility, as a plain answer to a plain question. The old form of this was reading `_hostTasksCapability`, an `@internal` member consumers were told to feature-detect against; a capability question deserves a public name, not a documented peek into plumbing.

### Internal

- **The helpers' plumbing is module-private.** `action`, `pickFile`, `pickFiles`, `downloadFile` and `callToolAsTask` reach the transport through a `WeakMap` keyed by the app, not through a member on it. An `_internals` (or `_request`) member is still a member — it type-checks, autocompletes, and hands every consumer a transport the SDK does not model a use for. Underscore and an `@internal` tag are a request, not a boundary, and treating one as a boundary is how a bridge script came to hand-roll its own `tools/call`.

### Fixed

- **A partial `host-context-changed` no longer wipes the fields it omits** (#46). The spec types the notification as "a partial context update containing only changed fields", so it is a delta and `hostContext` is the state it updates. It was being applied as a replacement, which meant a host toggling dark mode with a bare `{ theme: "dark" }` lost its whole palette mid-session — `styles.variables` re-derived as `{}` and `applyTheme` stripped every host CSS variable from the DOM — and lost every extension it had published, so `useHostContext().workspace` read `undefined` after any toggle.

  The merge is shallow. `styles.variables` is a complete map when a host sends one, so deep-merging it would leave no way to remove a variable. Fonts keep their own fold on top, because it encodes a rule a merge cannot: a batch whose entries are all malformed must leave the loaded faces alone rather than unload the host's typeface.

  `on("host-context-changed", …)` delivers the **merged snapshot**, because that is what `hostContext` means and a delta cannot distinguish an omitted field from a cleared one. The notification exactly as sent is still available by subscribing to the wire method, `on("ui/notifications/host-context-changed", …)`.

- **A host that errors `ui/initialize` no longer leaves the app blank.** `AppProvider` gates children on the handshake and had no rejection path, so a refused handshake rendered nothing forever with only an unhandled rejection to show for it. The rejection now re-throws during render, which makes it an ordinary React error: it reaches the nearest error boundary and is loud in development.

### Changed

- Smaller published package: unpacked 2,125,422 → 2,062,828 bytes. The runtime JS that a bundler actually pulls in drops ~15 KB (315,987 → 301,104 bytes across ESM+CJS), and `react/index.js` drops 13% (13,267 → 11,499 raw, 2,956 → 2,638 gzipped). The `connect.iife` global barely moves, because Zod dominates it — a separate problem, untouched here.
- `./host` (`connectUI` / `window.SynapseUI`), `./ui`, `./vite` and `./codegen` are unchanged, and so is every wire frame. Only the TypeScript surface moved.

## [0.16.0] - 2026-09-07

### Breaking

- **`Text truncate` now forms a block box.** It set `overflow`, `text-overflow` and `white-space` on a `<span>`, and the first two do not apply to a non-replaced INLINE box — so the only declaration that survived was `white-space: nowrap`, and the prop did the opposite of its name: text became unwrappable instead of clipped. Inside an auto-layout `<table>` that widened the column to the full string and carried every later column off the pane. It now sets `display: block` and `min-width: 0` alongside, so the box can both clip and shrink as a flex item.

  Nothing can have depended on the intended behaviour, because it never had any — but **a layout tuned around the broken behaviour will move**. Filed here rather than under Fixed because it is the one change in this release that reaches an existing consumer's rendering. Caret ranges on `0.x` do not cross a minor, so it arrives only on a deliberate bump.

### Added

- **`PageLayout` — one screen of an app, assembled in the one order that works.** A header naming what you are looking at, a tab bar of that thing's facets, an optional toolbar over the content, then the content. Every level of an app is this shape, and descending changes only whose facets the bar holds: at the root the header names the app and the tabs are its sections; a level down a trail appears, the header names the record, and the tabs are the record's own.

  **It is a component even though the kit's rule says thin compositions stay recipes**, because that rule measures mechanical complexity and this is not a complexity problem. Assembling these DIFFERENTLY is a defect rather than a preference, and prose does not stop it: two tab bars stacked until nobody could tell which row changed what, a chrome bar whose rule missed the host's by a few pixels, an unbounded description pushing content below the fold — all shipped, all ordering mistakes a component makes unavailable. The amended rule: a layout becomes a component when it is complex to build **or** when getting its arrangement wrong is a bug.

- **`Breadcrumb`, `PageHeader`, `Tabs` — the pieces it is built from**, exported for apps that need one without the whole shape. A hierarchy deeper than two levels cannot be navigated by a back button, and every app that grew one has been assembling the same four pieces itself. `PageHeader` fixes their order (trail → title + status + actions → description) because a multi-screen app only reads as one app if the top of every screen has one rhythm.

  `Tabs` exists beside `SegmentedControl` rather than instead of it, and the split is the point. They are mechanically the same control and different jobs: **tabs change which FACET of one chosen entity is shown** (they add no selection, so they add no level), **a segmented control narrows or reshapes a SET**. An app using one component for both stacks two or three identical pill rows down the page — app nav, entity facets, list filter, all in one costume — and the reader cannot tell which row changes what. The distinction is carried in the form: an underlined bar that belongs to the thing above it, versus a raised track that belongs to the thing below it. `Tabs` ships the full tablist contract (roving tabindex, arrow keys, wrap) because half of the pattern is worse than none of it.

  **There is deliberately no app-chrome bar, and no slot for an app's sections.** A Synapse app does not own its window: the host spends the left edge on a rail and the right on a chat panel, so a bar of the app's own is a third chrome layer whose rule lands a few pixels off the chat panel's — two near-parallel lines that read as a mistake rather than as structure, and no amount of styling reconciles them. The measured column is ~1000px on a laptop with chat open, so a row spent on chrome is a row taken from the thing someone opened the app to see.

  An app's sections are facets of the app exactly as a record's tabs are facets of the record, so they go in a `Tabs` bar under the header — **one shape at every level, and only the tab bar's contents change as you descend.** At the root the header names the app and the tabs are its sections; a level down the header names the record, a trail appears above it, and the tabs are the record's own. The sections are not repeated at depth: two tab bars stacked is what made the screen unreadable in the first place, and the trail is how you get back to them.

- **`Table` gains `minWidth`** — the width below which the table scrolls inside its own container rather than crushing. A fixed-layout table has no lower bound of its own, so seven columns in a 400px pane become seven clipped headers and a badge overflowing its cell; this is where a caller says how narrow is too narrow.

  It is the whole of the scrolling API on purpose. A flag that merely turned scrolling on would have no well-defined moment to engage: under fixed layout the table always fits its container, and under auto layout it engages at whatever width the content happens to reach — which is not a decision anyone made. You cannot scroll meaningfully without saying where scrolling starts.

  Opt-in rather than a default because it costs the sticky header: an `overflow-x` container captures the stickiness `position: sticky` resolves against the page's own scroller, and CSS offers no way to scroll one axis while leaving the other visible.

### Fixed

- **`Table` honours a declared column `width`.** Declaring `width` on any column now switches the table to `table-layout: fixed`; columns without one divide the remainder equally. Under auto layout — the CSS default — a declared width is advisory and content wins, so `Column.width` was a knob that silently did nothing and a truncating cell had no width to be clipped against. **A column that truncates must declare a width**; nothing fails loudly when you forget, because the table renders and the columns you cannot see are simply past the right edge.

## [0.15.0] - 2026-07-27

### Breaking

- **The `warm` tone and the `warm` / `warmLight` tokens are removed.** `--nb-color-warm` was a second accent channel that no host injects — the NimbleBrain runtime's projection covers ten colour vars and this was never among them — so every app rendering `<Badge tone="warm">` painted the SDK's own fallback, `#d4620a`, a hex from a retired brand generation. A library cannot ship a channel it has no unbranded value for: the neutral answer to "a second accent" is that there isn't one.

  **Migration.** `tone="warm"` → `tone="accent"` where the badge is informational, `tone="warning"` where it is a caution. `tokens.warm` / `tokens.warmLight` → `tokens.accent` / `tokens.infoLight`, or the `warning` pair. Apps pinned to `^0.11.0`–`^0.14.0` are unaffected until they bump, since caret on `0.x` will not cross a minor.

### Fixed

- **Headings fall back to the body stack, not a serif.** `tokens.fontHeading` fell back to `Georgia, 'Times New Roman', serif`, so any host that injects no `--nb-font-heading` rendered headings in a display serif — the same brand-by-default problem the removal of `@nimblebrain/synapse/ui/fonts` addressed in 0.13.0, one token over. The fallback is now the sans stack: one family, hierarchy from weight and size.
- **The vendored Python IIFE tracks the build.** `python/nimblebrain_synapse/_assets/synapse-ui.iife.js` is a second shipping path, and it carried the old values independently of `dist/`.

### Added

- **A neutrality guard on the colour defaults.** Every hex in `DEFAULT_THEME_VARS` *and* in the `tokens` `var()` fallbacks must appear in a declared sanctioned set — neutral ladder, a generic blue, and the generic semantic hues. Both maps, because both are the unbranded-default claim and the brand orange sat in both: one is the block the SDK injects, the other is what each component resolves against when a host declares nothing. Typography got a guard in 0.13.0; colour had none, which is how that orange survived two releases under docblocks claiming the values were unbranded. An allowlist rather than a denylist: a denylist only catches the brand values someone thought to name, which is how the last one got in.
## [0.14.1] - 2026-07-27

### Fixed

- **The defaults no longer add DOM requirements that break an existing caller.** Through 0.13.0 this module needed exactly `document.documentElement.style.setProperty`, plus a feature-checked `document.fonts`. 0.14.0 moved the neutral defaults into a `<style>` element and started clearing stale keys, which silently added four more requirements — `getElementById`, `createElement`, `head.prepend` and `removeProperty`. A caller whose `document` supplied the old envelope and not the new one began throwing.

  The throw is not contained: it unwinds through `applyTheme` into the handshake, so the app never finishes connecting and the symptom is a dead session with nothing pointing at theming. `removeProperty` is the quieter half — `appliedInlineKeys` is empty on the first apply, so that pass is skipped entirely and the throw waits for a theme toggle.

  Both new capabilities are now feature-checked at the point of use, the way `applyThemeFontFaces` has always checked `document.fonts`. A document that cannot carry a stylesheet gets no default layer and keeps its session; the host's variables are still written inline, which is the part that carries its brand. This restores 0.13.0's capability envelope exactly — it does not widen it.

## [0.14.0] - 2026-07-27

Makes the neutral default theme behave like a default. It was applied as inline properties on `documentElement`, which outranks every author stylesheet — so it beat the very declarations it was meant to back up.

### Requires: a host channel that can be updated

The SDK no longer overrides what a host declares for a token, so a host is now responsible for keeping its own token values current. **Anything that varies with light/dark must reach the app on a channel the host can update.** A host that bakes its tokens into the app document once, at mount, and cannot rewrite them afterwards will hold those tokens at their mount-time values across a theme toggle.

This is a pre-existing condition that 0.14.0 stops masking, not one it introduces. Since 0.10.2 the SDK's inline defaults overrode such tokens outright, which hid the staleness by discarding the host's values — the bug this release fixes. Bumping from 0.10.2–0.13.x will surface it; bumping from 0.9.x or earlier, which shipped no default map, changes nothing about it either way.

Against the NimbleBrain runtime that condition holds today: `--color-text-accent` and the `--nb-color-*` family are delivered in a `srcdoc` block fixed at mount, so they keep their mount-mode values when the user flips the theme, four of them landing under WCAG AA on a dark background. Tracked as [nimblebrain#817](https://github.com/NimbleBrainInc/nimblebrain/issues/817). Worth fixing on its own schedule — it is not a reason to hold this bump.

### Fixed

- **A default no longer overrides the host.** `applyThemeVariables` now installs `DEFAULT_THEME_VARS` as a `@layer synapse-defaults` stylesheet instead of writing it to `documentElement.style`. An unlayered rule outranks a layered one, so a host's or app's own `:root` declaration wins, while a var nobody declares still resolves to a theme-correct neutral default — which is what the map was always documented to do.

  This mattered because `hostContext.styles.variables` is a closed enum: a host whose design system is larger than that enum has to deliver the remainder as a stylesheet injected into the app document, and that is the only channel available to it. Every such var that the SDK also defaulted was silently replaced by the SDK's value, permanently, with no self-heal path. A host sending its brand accent that way rendered in the SDK's neutral blue instead.

  The host's protocol-delivered variables still go inline, so they continue to win over both the layer and any app rule. Overriding a default from an app now needs no `!important` — a plain `:root` rule is enough. The defaults arrive as an injected `<style>`, the same channel `base-reset` and the interactive components already require.

- **A narrowed variable set no longer leaves the previous one pinned inline.** An ext-apps `host-context-changed` carries only the fields that changed, so a notification that flips mode while omitting `styles` reaches `applyThemeVariables` as an empty var set. Applying the defaults inline used to mask that by rewriting every defaulted key on each call; a layer cannot, because it cannot outrank an inline property. A key the SDK wrote inline on a previous call and the incoming set does not carry is now removed, letting the cascade resolve it against the host's stylesheet, the app's rule, or the layer — rather than pinning the previous theme's values while the layer flips.

  Removal is keyed off what the SDK last wrote, not off `DEFAULT_THEME_VARS`. Those are different sets: a host may send any spec-enum var, and roughly 25 theme-sensitive ones (`--color-text-danger`, `--color-background-inverse`, …) have no neutral default, so keying off the default map would leave exactly those pinned at the previous mode's value. It also means the SDK never clears an inline property it did not set, so an app writing `documentElement.style` itself is left alone.

## [0.13.0] - 2026-07-26

Moves typography onto the same host-wins footing as colour. The token contract could always *name* a font family (`--font-sans`), but a CSS custom property cannot carry the `@font-face` rule that loads one — and an app iframe is its own document, inheriting no faces from the host page. So a host sending only tokens was naming a typeface the app had no way to render. Hosts now send the faces alongside the tokens, and the SDK ships no font data at all.

### Added

- **Host fonts on the cross-host client.** The `mcpapps` adapter (the MCP Apps standard path, which both Claude and the NimbleBrain runtime route through) carries `synapse/fontFaces` into `SynapseUITheme`, so `connectUI` apps receive host typography too. ChatGPT's Apps SDK supplies only a mode string, so that adapter cannot.
- **`SynapseTheme.fontFaces`** — an optional list of `@font-face` descriptors (`family`, `src`, and optional `weight` / `style` / `display`) a host sends to style the app in its own typeface. Arrives over the wire as the `synapse/fontFaces` host-context extension (`McpUiHostContext` declares `[key: string]: unknown` for forward compatibility, so this is spec-legal; hosts that omit it are unaffected). `src` takes any CSS `src` descriptor, so relative paths (`url('/fonts/x.woff2')`), absolute URLs, and `data:` URIs all work — whatever origin it names must satisfy the app iframe's `font-src` CSP.
- **`applyTheme(mode, tokens, fontFaces?)`** — internal, and now the single funnel by which theming reaches the DOM, replacing bare `applyThemeVariables` at all six call sites (both connection paths' handshake and `host-context-changed`, plus `<SynapseProvider>` and `applyHostTheme`). Colour and typography travel together deliberately: a vars-only *or* faces-only entry point invites a caller to wire one and forget the other, shipping a host's palette under the wrong typeface. The package's public surface is unchanged — no theming entry point is exported, since every funnel call is inside the SDK.

### Fixed

- **Loaded faces survive a partial `host-context-changed`.** The ext-apps notification carries only the fields that changed, so a bare `{ theme: "dark" }` toggle must not be read as "the host has no fonts". One rule now holds end to end — at the wire, in both connection paths, and at the sink: **absent means unchanged, an explicit list (including empty) replaces.** `applyTheme(mode, tokens)` therefore leaves loaded faces alone rather than wiping them. Without this a dark-mode toggle dropped the app's typeface mid-session, including under `<SynapseProvider>`, whose `ThemeInjector` re-applies the theme a tick after the transport handler.
- **`getTheme()` and the `onThemeChanged` payload agree with the DOM.** Both resolve through the same fold, so neither reports typography the app isn't actually using.
- **A fonts-only host change reaches theme subscribers.** `onThemeChanged`'s equality filter compares font faces, so a host swapping typeface without touching mode or tokens no longer updates the DOM while every `useTheme()` consumer reports the old faces.

### Breaking

- **`@nimblebrain/synapse/ui/fonts` is removed.** It injected a Fontshare stylesheet for one host's brand from inside a general-purpose library — fetching a third-party CDN as an import side effect, into a sandboxed iframe whose CSP blocked it anyway. A library that hardcodes a consumer's brand doesn't merely couple to it: it rots silently when that consumer rebrands, which is exactly what happened here.

  **Migration.** Delete `import "@nimblebrain/synapse/ui/fonts"` from your app entry; the app then renders in web-safe fallbacks until its host sends `fontFaces`. Existing apps pinned to `^0.11.0` / `^0.12.0` are unaffected until they bump, since caret on `0.x` will not cross a minor.

### Changed

- **The no-host path is now a supported configuration, not a degraded one.** With no host, no network and no font files, an app renders in web-safe stacks (`system-ui` / `ui-monospace` / `Georgia`) — pinned by test, along with the guarantees that the SDK names no font CDN and carries no font binaries. Hosts should still give every `--font-*` token value a web-safe tail: a bare family name with no matching face falls through to the browser default.

## [0.12.2] - 2026-07-24

### Fixed

- **`Drawer` traps Tab focus** (a11y). The sandbox-safe rebuild in 0.12.1 focused into the panel and locked background scroll but let a keyboard user `Tab` out to controls behind the scrim. `Tab` / `Shift+Tab` now cycle within the panel's focusable elements (and stay on the panel when it holds nothing tabbable). Scope: this contains Tab while focus is inside the panel — the full native-`inert` behavior (recovering focus that drops to `<body>` when a focused child unmounts, and fencing off portal'd overlays) is a larger FocusScope effort tracked in #43.

## [0.12.1] - 2026-07-24

### Fixed

- **`Drawer` no longer white-screens an app.** The platform mounts every app in a sandboxed iframe that withholds `allow-modals`, so the old native-`<dialog>` `Drawer` threw on `showModal()` and unmounted the whole app the moment it opened — the one environment these components run in is exactly the one a `<dialog>` can't. It is now a plain positioned-`<div>` overlay with the same API (`open` / `onClose` / `onEscape` / `side` / `width` and the `Header` / `Body` / `Footer` slots), hand-rolling what `showModal()` gave for free: the scrim, focus-into-panel on open (restored on close), background-scroll lock, and Escape. It renders nothing when closed, so an always-mounted `open={false}` Drawer no longer covers the layout.

## [0.12.0] - 2026-07-12

Adds a **cross-host UI client** so one Synapse-authored component renders in ChatGPT (OpenAI Apps SDK) and Claude (the **MCP Apps standard**, SEP-1865), not only the NimbleBrain runtime. The host bridge each surface needs — feature-detect the environment, locate pushed data, route theme / resize / link / follow-up — is now a versioned framework surface (`connectUI`) instead of a per-app hand-rolled shim. Purely additive: the ext-apps `connect` / `createSynapse` paths and every existing app are untouched.

### Added

- **`connectUI()`** — a framework-agnostic, **push-first** client (`@nimblebrain/synapse` and `@nimblebrain/synapse/host`). `data()` / `onData()` deliver the tool output that spawned the widget; `theme()` / `onTheme()`, `resize()`, `openLink()`, `sendPrompt()`, and `capabilities()` are cross-host primitives; `callTool()` is the pull escape hatch that rejects with `HostUnsupportedError` where a host advertises no widget→server call. The client applies theme to the DOM for both conventions at once (`data-theme` attribute + CSS variables), so apps never wire theming by hand.
- **Host adapters** behind the detection seam: `chatgpt` (`window.openai.toolOutput` + `openai:set_globals`; `sendFollowUpMessage`; `openExternal`; `callTool`), an **MCP Apps standard** adapter for Claude Desktop and the runtime (the `ui/*` JSON-RPC bridge over `postMessage`: `ui/initialize` → `ui/notifications/initialized` → `tool-result` / `host-context-changed`, plus `size-changed`, `ui/open-link`, `ui/message`, and `tools/call` for pull; theme mode **and** `hostContext.styles.variables` tokens flow through; the legacy mcp-ui `ui-lifecycle-*` messages are folded in as a compat shim so a pre-standard host still renders), and an `inline` fallback (baked-in `<script type="application/json">` for SSR / standalone). `synapse/*` NimbleBrain-private fields never appear in host payloads.
- **MCP Apps server descriptors** (`SynapseUI`, Python) — the tool declares the nested `_meta.ui.resourceUri` and the component is served under `text/html;profile=mcp-app` (alongside the unchanged ChatGPT `text/html+skybridge` resource), so an MCP Apps host mounts the widget. Plain MCP clients still read `structuredContent` and degrade gracefully.
- **`@nimblebrain/synapse/iife/ui`** (`window.SynapseUI`) — a lean IIFE (~7 KB; no ext-apps / Zod in its graph) a self-contained `ui://` component inlines to speak every host bridge. The full runtime IIFE (`window.Synapse`) also exposes `connectUI`.

## [0.11.0] - 2026-06-23

Fixes a silent full-pane collapse. `AppFrame` fills its host pane with `height: 100%`, but that only resolves against a definite-height ancestor chain (`#root` → `body` → `html`) — and the SDK shipped no such chain. A Synapse app iframe is its own bare document, so unless the app added `html, body, #root { height: 100% }` to its own `index.html`, `AppFrame`'s `height: 100%` resolved against a content-height ancestor and the whole app collapsed to content height: full width, short height (e.g. an empty board rendering as a ~442px band inside an 868px pane). The precondition the shell depended on was neither supplied nor enforced, so multiple apps hit it.

### Added

- `@nimblebrain/synapse/ui/base` — a side-effect import that injects the root-height chain (`html, body, #root { height: 100% }`) plus `body { margin: 0 }`. Import it in an app entry to establish the chain before first paint (no layout jump), or for a full-pane app that renders without `AppFrame`.

### Fixed

- `AppFrame` now establishes the root-height chain itself, calling the same base reset on render, so **every** app built on it fills the pane with no per-app `index.html` requirement — existing apps included. The fix uses a percentage chain rather than a viewport unit (`vh`/`dvh`): percentages resolve against the actual allocated pane, staying correct on hosts that give an app a pane shorter than the viewport (where a viewport unit would overflow with a second scrollbar). `AppFrame`'s `height: 100%` and internal scroll model are unchanged; the missing precondition is simply now supplied.

## [0.10.2] - 2026-06-23

Fixes three `ui` tokens that were theme-blind in dark mode. `tokens.bgSubtle`, `tokens.fgFaint`, and `tokens.borderStrong` reference CSS vars (`--color-background-tertiary`, `--color-text-tertiary`, `--color-border-secondary`) that no host injected, so they always resolved to their hardcoded **light** fallbacks — rendering white-on-white surfaces, invisible borders, and illegible faint text whenever a host signaled dark. This hit the SDK's own components (Card, ListRow, Prose, Table, Badge, Button, Avatar, SearchField, SegmentedControl, EmptyState, StatusDot) and any app pairing one of these with a theme-aware token. A `var()` fallback is a static literal that can't branch on theme, so the fix is a theme-aware default layer, not a smarter fallback.

### Fixed

- The SDK now ships a **neutral default theme** (`theme-defaults.ts`) that backs every color var the token contract references, in both light and dark. It's applied to `:root` beneath the host's variables — so the host's brand values still win for the keys it provides, and any var the host omits resolves to a theme-correct neutral default. The three previously-unbacked tokens now render correctly in dark mode against any host, a standalone `connect()` widget, or a third-party host. Values stay neutral (brand arrives only by host injection), preserving the library's host-agnostic design.
- The preview harnesses (`vite` plugin host + `preview` server) now inject the three vars in both themes, so `synapse dev`/`preview` matches a complete host, and a duplicate `--color-text-primary` key in those theme maps was removed.

### Changed

- Theme variables now reach the DOM through a single shared path, `applyThemeVariables(mode, hostVars)`, replacing three near-duplicate inline injectors in `core.ts`, `connect.ts`, and the React `<SynapseProvider>`. No public API change.

## [0.10.1] - 2026-06-19

Fixes a master/detail overlap. A too-wide child in `ListDetailLayout.List` — e.g. an auto-layout `<table>` that won't shrink below its content — spilled out of the fixed-width list rail and painted over the detail pane. Surfaced dogfooding the People CRM, whose list rendered a 3-column table inside the 320px rail.

### Fixed

- `ListDetailLayout.List` now clips horizontal overflow (`overflow: hidden auto`) and sets `minWidth: 0` on the side-by-side rail, so an oversized child scrolls/clips within the rail instead of overlapping the detail pane. Prefer `ListRow` for master lists; reserve `Table` for full-width surfaces.

## [0.10.0] - 2026-06-19

Makes the `Drawer` header affordances first-class so consumers stop re-rolling them, and adds a bottom-sheet variant. Surfaced by dogfooding the CRM and todo-board retrofits, where each app had hand-rolled a back button, lost heading semantics, and keyed touch sizing off viewport width. Purely additive — existing `Drawer` / `Drawer.Header` usage is unchanged.

### Added

- `Drawer.Header` `title` prop — renders a real `<h2>` and wires the dialog's accessible name via `aria-labelledby` (replacing consumer `aria-label` when present).
- `Drawer.Header` `onBack` prop — a leading back button (e.g. to pop a panel stack).
- `Drawer.Header` `actions` prop — a trailing slot placed before the close button.
- `Drawer` `side="bottom"` — a bottom-sheet variant (full width, content height capped at 92%).
- The header's close/back icon buttons grow to a 44px hit target under `@media (pointer: coarse)` — keyed to input modality, not viewport width, so touch laptops get large targets and narrow desktop windows don't.



## [0.9.0] - 2026-06-07

Adds `@nimblebrain/synapse/ui` — a token-driven, brand-free component layer so embedded Synapse apps share one system with per-host personality. Components hold no brand; the host injects the theme via CSS variables (`hostContext.styles.variables`), so the same app adopts any host's look with no re-render. Purely additive — no changes to existing exports. See [PR #12](https://github.com/NimbleBrainInc/synapse/pull/12).

### Added

- `@nimblebrain/synapse/ui` subpath export with a `var(--token, neutral-fallback)` token contract (no brand baked in).
- Primitives: `Stack`, `Inline`, `Spacer`, `Divider`. Typography: `Text`, `Heading`, `Prose`.
- Components: `Avatar`, `Badge`, `Button`, `TextLink`, `Card`, `Drawer` (native `<dialog>`), `EmptyState`, `ListRow`, `Pagination`, `SearchField`, `SegmentedControl`, `Spinner`, `StatusDot`, `Table`.
- Layouts: `AppFrame`, `SidebarLayout` (reflow/drawer), `ListDetailLayout`, plus the `useBreakpoint` hook.
- `@nimblebrain/synapse/ui/fonts` subpath for font wiring.



## [0.8.0] - 2026-04-27

Fixes the file picker, which was effectively dead in NimbleBrain hosts and inflated bytes through tool-call JSON. `pickFile` / `pickFiles` now resolve to a stable workspace file ID; the host persists the bytes server-side over multipart.

### Breaking

- `FileResult.base64Data` removed; `FileResult.id` (workspace file ID, `fl_` + 24 hex) added. Tools that need the bytes look the file up by ID server-side instead of receiving them inline. The prior shape capped uploads at the JSON body limit; this removes that ceiling.

### Fixed

- `pickFile` / `pickFiles` sent `synapse/pick-file`, but the NimbleBrain bridge handles `synapse/request-file` — calls would hang until the iframe's request timeout. Both methods now send `synapse/request-file`.

## [0.7.0] - 2026-04-24

Adds iframe-side support for the [MCP 2025-11-25 tasks utility](https://docs.nimblebrain.ai/apps/synapse/#long-running-tools) so widgets can fire long-running tools without blocking. See [PR #8](https://github.com/NimbleBrainInc/synapse/pull/8).

### Added

- `synapse.callToolAsTask(name, args?, opts?)` returns a `TaskHandle` (`result()` / `refresh()` / `cancel()` / `onStatus()`) for long-running tools.
- `useCallToolAsTask(name)` React hook with notification subscription and polling fallback.
- `Task`, `TaskStatus`, `CreateTaskResult`, `TasksCapability`, `TaskHandle`, `CallToolAsTaskOptions`, `UseCallToolAsTaskResult` exports.

### Changed

- `createSynapse()` advertises `appCapabilities.tasks` on init; `parseToolResult` preserves `_meta` (including `io.modelcontextprotocol/related-task`).

### Breaking

- TypeScript mocks of `Synapse` must add stubs for `callToolAsTask` and `_hostTasksCapability` (now required interface members). Runtime API unchanged.

## [0.6.0] - 2026-04-24

### Breaking

- `HostInfo` no longer carries a `theme` field. It was redundant after the host-context unification; read theme via `synapse.getTheme()` / `useTheme()` instead. `HostInfo` reports identity only (host name, protocol version, `isNimbleBrain`).

### Added

- `useHostContext()` React hook and `synapse.getHostContext()` / `synapse.onHostContextChanged()` for reading and observing the full ext-apps host context — including host-specific extensions like NimbleBrain's `workspace` field. Returns the spec-typed `McpUiHostContext`.

### Changed

- `getTheme()` / `useTheme()` / `onThemeChanged()` are now selectors over the unified host-context state. Same API and behavior, but `onThemeChanged` no longer fires when only non-theme fields (e.g. workspace) change.

## [0.5.0] - 2026-04-21

Minor bump: removes a public method from the `Synapse` interface. Also changes the wire format of `synapse/download-file` (now sends a `Blob`, not a string) — must ship paired with a host bridge that accepts a `Blob` payload.

### Fixed

- `downloadFile()` with a Blob now delivers the actual bytes. Previously the Blob path replaced the content with the literal string `"[Blob content not serializable]"` before sending, producing a 31-byte text file on disk. `downloadFile()` now sends the Blob directly over the `postMessage` structured-clone channel; the host bridge downloads it as-is. String content is wrapped in a `Blob` before sending so exactly one shape travels the wire.
- When a Blob is passed with an intrinsic `type` and no explicit `mimeType` arg, the Blob's type is used on the wire (previously the SDK would emit `application/octet-stream` and the host would rewrap the Blob, losing the correct MIME). Precedence is: explicit `mimeType` arg > Blob's intrinsic type > `application/octet-stream` fallback.

### Removed

- **BREAKING:** `saveFile()` / `synapse/save-file`. The method had no host handler (silently no-op) and its signature was indistinguishable from `downloadFile()`. Use `downloadFile()`. If you need to persist a generated file to the workspace so the agent can reference it, that will be a distinct, spec'd API when the need arises.

## [0.4.4] - 2026-04-20

### Fixed

- Spec-compliant theme propagation in Vite preview and `createSynapse` handshake. Preview host now sends tokens under `hostContext.styles.variables` and emits `ui/notifications/host-context-changed` (replacing the legacy `hostContext.tokens` field and `synapse/theme-changed` method). `createSynapse` now injects host CSS variables and notifies theme subscribers immediately after the handshake resolves, so widgets see the host-provided theme on first paint instead of only on subsequent changes.

## [0.4.3] - 2026-04-16

### Added

- `Synapse.readResource(uri)` — reads an MCP resource from the originating server via the ext-apps `resources/read` bridge. Returns the spec-shaped `ReadResourceResult`.
- `App.readServerResource(params)` — spec-aligned equivalent on the low-level `App` type. Accepts `ReadResourceRequest["params"]` so callers can pass `_meta` (progress tokens, related-task).
- `ReadResourceRequest` and `ReadResourceResult` re-exported from the package root so consumers don't need a direct `@modelcontextprotocol/sdk` import.

### Fixed

- Vite preview harness no longer emits `synapse/data-changed` on UI-initiated tool-call responses. The old behavior created a feedback loop (tool call → `data-changed` → `useDataSync` refetches → tool call → …).

## [0.3.0] - 2026-03-31

### Added

- `connect()` — async entry point that owns the handshake and resolves with a ready-to-use `App` object. Replaces the `createSynapse()` + `await ready` pattern.
- `App.on()` — generic event subscription with short-name mapping (`"tool-result"`, `"tool-input"`, `"theme-changed"`, `"teardown"`)
- `App.resize()` — manual and auto resize with `ResizeObserver` (16ms debounce)
- `App.updateModelContext()` — push LLM-visible state (replaces `setVisibleState` name in the new API)
- `App.sendMessage()` — send chat messages (replaces `chat` name in the new API)
- `ToolResultData` type — parsed tool result with `content`, `structuredContent`, and `raw` fields
- `Theme` type — simplified theme interface (mode + tokens, no primaryColor)
- `Dimensions` type — container dimensions from the host
- `ConnectOptions` interface
- React: `AppProvider` component wrapping `connect()`
- React: `useApp()`, `useToolResult()`, `useToolInput()`, `useResize()`, `useConnectTheme()` hooks
- IIFE build: `window.Synapse` global with `connect`, `createSynapse`, `createStore`
- Package export: `./iife` entry point (`dist/connect.iife.global.js`)
- Content parser implementing the 5-step RFC algorithm for `tool-result` notifications
- Event-name mapping module (`tool-result` → `ui/notifications/tool-result`, etc.)
- Resize module with manual and auto modes

### Changed

- IIFE global renamed from `window.NbSynapse` to `window.Synapse`

### Deprecated

- `createSynapse()` — use `connect()` instead. `createSynapse()` continues to work for backwards compatibility.
- `SynapseProvider` — use `AppProvider` instead for new apps.

## [0.2.2]

### Changed

- `downloadFile()` renamed to `saveFile()` (message: `synapse/save-file`)
- `requestFile()` renamed to `pickFile()` (message: `synapse/pick-file`)
- `requestFiles()` renamed to `pickFiles()`

## [0.1.0]

### Added

- `createSynapse()` — framework-agnostic core with typed tool calls, data sync, theme tracking, and keyboard forwarding
- `createStore()` — reactive state store with optional persistence and agent visibility
- React bindings (`@nimblebrain/synapse/react`): `SynapseProvider`, `useSynapse`, `useCallTool`, `useDataSync`, `useTheme`, `useAction`, `useChat`, `useVisibleState`, `useStore`
- Vite plugin (`@nimblebrain/synapse/vite`): dev server CORS, HMR for sandboxed iframes, runtime injection
- Code generation CLI (`@nimblebrain/synapse/codegen`): generate TypeScript types from manifests, running servers, or schema directories
- IIFE build (`synapse-runtime.iife.js`) for iframe injection without a bundler
