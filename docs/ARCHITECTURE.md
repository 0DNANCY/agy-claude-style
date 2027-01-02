# Architecture & Technical Implementation

This document covers the internal architecture, runtime mechanics, security boundaries, repository layout, and development workflow of **AGY Claude Style**.

---

## Native Plugin & CDP Injection Architecture

AGY Claude Style runs as a native Antigravity plugin with zero modifications to any original installation file:

- **Control Room Sidecar ([`sidecars/panel/sidecar.json`](../sidecars/panel/sidecar.json))**: Mounted in the Aux Pane (`restart_policy: always`), running a loopback HTTP/API server on a random port with fail-closed Host and Origin checks.
- **MCP Lifecycle Host ([`plugin/mcp-host.js`](../plugin/mcp-host.js))**: Zero-tool lightweight stdio host (0 context tokens) that tracks the IDE lifecycle and coordinates ownership with the sidecar.
- **Fail-Closed PID Ownership**: `sidecars/panel/main.mjs` and `plugin/mcp-host.js` coordinate via `STATE_DIR/.watch.pid`, verifying command-line and plugin-directory ownership before signaling or replacing any process.
- **Zero External Node.js Dependency (Desktop Users)**: Both the Control Room and internal CDP injector run on Antigravity Desktop's bundled Electron Node runtime.

## Hot Reload, Config Safety & Isolation

- **Lightweight `<2KB` Config Hot Reload**: When only `config.json` changes and `style.css` / runtime bundle hashes stay the same, only a `<2KB` config refresh snippet is sent over CDP instead of re-injecting the full stylesheet and runtime.
- **Atomic Writes & 3-Way Merge**: Config changes are validated before atomic replacement. Frontend loading applies a 3-way merge to preserve local UI preferences.
- **Host Isolation (`sanitizeConfigForPage`)**: Sensitive host-side fields (`sshHost`, `proxyUrl`, `fontFile`, etc.) are stripped before payloads reach page context.

## Core Subsystems

### Apple Fluid Physics Engine
Implemented in [`features/apple-fluid.js`](../features/apple-fluid.js) and [`sidecars/panel/ui/apple-fluid.js`](../sidecars/panel/ui/apple-fluid.js):
- Velocity-preserving interruptible 1D damped spring solver (`Spring1D`)
- Exponential-decay momentum projection (`projectMomentum`)
- Rubber-band boundary damping (`rubberband`)
- Powers draggable segmented slider thumbs, 10px hysteresis press compression, origin-anchored popover blur-reveal transitions, and scroll depth shadows
- Respects `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.

### Custom Font Server & Dual-Channel Loader
Implemented in [`font-server.js`](../font-server.js), [`sidecars/panel/lib/font-store.mjs`](../sidecars/panel/lib/font-store.mjs), and [`features/font-engine.js`](../features/font-engine.js):
- Accepts `.ttf`, `.otf`, `.woff2`, and `.woff` up to 32MB (512KB chunked upload or local path import).
- Validates both file extension and magic bytes; parses SFNT/WOFF2 font names, weights, and variable-font `fvar` axes in pure Node.
- Loads fonts via the `FontFace` API over loopback HTTP with CDP chunked fallback (unaffected by `font-src` CSP).

### Dynamic Wallpaper Range HTTP Server
Implemented in [`wallpaper-server.js`](../wallpaper-server.js) and [`features/wallpaper.js`](../features/wallpaper.js):
- Binds to `127.0.0.1:0` with a random 128-bit token and serves `206 Partial Content` HTTP `Range` streams.
- Validates extensions and magic bytes for `.mp4`, `.webm`, `.gif`, `.webp`, `.png`, `.jpg`/`.jpeg` (up to 128MB).
- Uses a triple fallback chain: `vscode-file:` → loopback Range HTTP → CDP chunked Blob.

### Telemetry & Passive Quota Handling
- Zero active quota RPC polling or credential probing; consumes only snapshots already loaded by the Antigravity client.
- Background worker ([`sidecars/panel/lib/telemetry-worker.mjs`](../sidecars/panel/lib/telemetry-worker.mjs)) streams local JSONL logs and aggregates metrics for the Dashboard.
- [`usage-core.js`](../usage-core.js) isolates post-compaction `tokenBreakdown` snapshots by checkpoint boundary.

### Translation Protection (`i18n-core.js`)
- Strictly skips streaming thinking blocks (`.cursor-edit`), `[data-markdown-root]`, Shiki diff lines (`.code-line`, `[data-diff-type]`), code editors, terminals, and review comments while still translating nested UI controls.
- Restores original DOM text cleanly on teardown.

### Online Updater (`sidecars/panel/lib/updater.mjs`)
- Multi-source race with 4.5s timeout convergence (TUN and proxy friendly) and 6-hour silent check cache (`autoCheckUpdate`).
- Pure-Node PKZIP extractor with CRC32 verification, Zip-Slip protection, and zip-bomb limits.
- Preserves `config.json`, `wallpapers/`, and `fonts/`, with safe Windows in-place write fallback when directory handles are locked.

### Lifecycle Hooks (`hooks.json`, `hooks/cockpit-hook.mjs`)
- Strictly fail-open, zero external dependencies, zero active probing.
- Loop breaker tracks consecutive identical tool errors in `PostToolUse` and injects a pause hint in `PreInvocation`.
- Shadow checkpoints invoke `git stash create` and deduplicate dangling tree objects without modifying `git status` or `refs/stash`.

---

## Project Structure

```text
agy-claude-style/
├── .github/workflows/
│   ├── ci.yml                         # PR / main tests, lint, version check & packaging
│   └── release.yml                    # Tag v* -> ZIP + install.sh/ps1 + SHA256SUMS.txt
├── assets/
│   ├── sticker-logo.png               # README sticker logo
│   ├── clawd-moods.svg                # 5 Clawd pixel mood cards (shown in docs/CLAWD.md)
│   └── logo.svg                       # Native plugin icon (referenced by plugin.json)
├── docs/
│   ├── ARCHITECTURE.md                # This file
│   ├── CLAWD.md                       # Clawd interactions, Easter eggs & 19 animations
│   ├── CONFIGURATION.md               # Complete config.json reference & prompt transparency note
│   ├── FEATURES.md                    # Detailed feature guide
│   └── INSTALL.md                     # Install, CDP, proxy & offline verification guide
├── hooks/
│   └── cockpit-hook.mjs               # Fail-open loop breaker, shadow checkpoints & test detector
├── plugin/
│   ├── mcp-host.js                    # Zero-tool MCP stdio lifecycle host
│   └── host-lifecycle.js              # Start/stop checks, LS awareness, orphan guard & restore
├── features/
│   ├── apple-fluid.js                 # Spring1D, momentum, rubberband & scroll shadows
│   ├── branch-edit.js                 # Session forking & inline message editing
│   ├── extensions-dock.js             # Header/sidebar extension dock pinning
│   ├── file-menu.js                   # File link context menu & external app launch
│   ├── font-engine.js                 # Global typography & 6-level weight engine
│   ├── hide-on-close.js               # Hide window on close (Win / macOS / Linux)
│   ├── sidebar-polish.js              # Tree guide lines, active parent highlight & empty folding
│   ├── stage-collapse.js              # Stage inline/collapse & optional prompt injection
│   ├── task-progress.js               # Floating/docked task progress card
│   ├── theme-engine.js                # Apple accents, 8 dual-mode presets & custom tokens
│   ├── unread-title.js                # Background unread title badge
│   └── wallpaper.js                   # Local video/image wallpaper renderer
├── sidecars/panel/
│   ├── sidecar.json                   # Aux Pane registration manifest
│   ├── main.mjs                       # Loopback API server, uploads, updater & CDP supervisor
│   ├── index.html                     # 3-tab Control Room shell
│   ├── lib/                           # file-actions, font-store, pricing, proxy, sidecar-owner,
│   │                                  # ssh-remote, subagent-tree, telemetry-db, telemetry-worker,
│   │                                  # updater, wallpaper-store
│   └── ui/                            # apple-fluid, apple-theme.css, control-tab, dashboard-tab,
│                                      # panel.css, pet-stage, remote-tab
├── scripts/
│   ├── cli.mjs                        # Zero-dependency CLI (install/uninstall/status/check-update/update)
│   ├── build-common.mjs               # Payload collection & pure-Node ZIP builder
│   ├── build-package.mjs              # Builds dist/agy-claude-style-v<version>.zip
│   └── sync-version.mjs               # Single-source version check & sync
├── test/                              # node:test unit & E2E test suite (23 test files)
├── cdp.js                             # CDP client, config validation/atomic write & payloads
├── inject.js                          # In-plugin injector, hot reload & proxy relaunch
├── font-server.js                     # Local custom font server & SFNT/WOFF2 parser
├── wallpaper-server.js                # Loopback Range media server & magic-byte validator
├── style.css                          # Themes, Apple Design glass, wallpapers, HUD & sliders
├── ui-runtime.js                      # Main runtime: Store/Fiber bridge, HUD & orchestration
├── ui-rewind.js                       # Time-travel rewind controller
├── i18n-core.js                       # 5-language DOM translation engine with protection zones
├── i18n-locales.js                    # zh-CN / zh-TW / yue / en / ja dictionaries
├── sidecar-core.js                    # Lightweight Swarm sidebar translation runtime
├── usage-core.js                      # Trajectory parsing, compaction isolation & quota pools
├── effort-core.js                     # Effort level parsing, detent math & 3 slider styles
├── mascot-core.js                     # Clawd state machine (19 animations)
├── pet-eggs.js                        # Clawd Easter eggs, SVG wardrobe & Bug-Catcher game
├── ripple-core.js                     # Home ASCII matrix noise & 2D wave solver
├── crab-assets.js                     # 19 dual-layer pixel crab sprites (PNG Data URIs)
├── perf-assets.js                     # 31-frame 320x320 WebP portrait sequence
├── config.example.json                # Default config template (synced with DEFAULT_CONFIG)
├── plugin.json                        # Native plugin manifest
├── mcp_config.json                    # MCP stdio host config
├── hooks.json                         # Official Lifecycle Hooks manifest
├── install.sh                         # macOS / Linux installer & uninstaller
├── install.ps1                        # Windows PowerShell installer & uninstaller
└── CHANGELOG.md                       # Release changelog
```

---

## Development, Testing & Building

Requires **Node.js >= 22** (zero runtime npm dependencies; ESLint is dev-only and never shipped in the plugin archive).

```bash
# Run all unit & sandbox E2E tests (no npm install needed)
npm test

# Install dev-only tooling (ESLint) and lint
npm ci
npm run lint
npm run lint:fix

# Verify or sync versions from package.json -> plugin.json, cdp.js & README badges
npm run version:check
npm run version:sync -- 5.0.4

# Build cross-platform archive dist/agy-claude-style-v<version>.zip
npm run build:package

# Local CLI
npm run setup
npm run status
npm run check-update
npm run update
npm run uninstall
```

### Automated CI & Release

Defined in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) and [`.github/workflows/release.yml`](../.github/workflows/release.yml):

- **PR / `main` CI**: Runs `npm test` and `npm run build:package` on Windows, macOS, and Linux, plus a `lint` job running `npm run lint` and `npm run version:check`.
- **Pre-release version gate**: `release.yml` runs `version:check` first and fails on any version drift.
- **Tag-triggered release**: Pushing a tag like `v5.0.4` (`git tag v5.0.4 && git push origin v5.0.4`) tests, packages `agy-claude-style-v5.0.4.zip`, `install.sh`, `install.ps1`, and `SHA256SUMS.txt`, and publishes a GitHub Release with notes extracted from [`CHANGELOG.md`](../CHANGELOG.md).
