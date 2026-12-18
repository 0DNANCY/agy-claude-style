<p align="right">
  <a href="README.md">简体中文</a> · <strong>English (US)</strong>
</p>

> [!NOTE]
> The usage ring, quota popover, and Control Room display the quota already loaded by the Antigravity client. Visible UI updates automatically when client state changes. The popover and Control Room show the local time when the plugin observed the snapshot. To check quota directly, open **Settings → Models** in Antigravity.
>
> Quota and account status requests are handled by the Antigravity client itself. Historical token statistics in the Usage Dashboard come from local conversation logs, and the quota card displays the current snapshot. After installing, upgrading, or uninstalling, restart Antigravity to apply plugin changes.

<div align="center">

<img src="assets/clawd-banner.svg" alt="AGY Claude Style — Clawd Mascot Banner" width="880" />

# 🦀✨ AGY Claude Style (`agy-claude-style`)

**Let `Clawd`, the blinking, slacking-off, ticklish pixel crab, keep you company while coding in Google Antigravity** `(๑•̀ㅂ•́)و✧`

An all-in-one UI restyling, **Apple Design fluid theme**, **Typography Studio**, **local dynamic wallpapers**, **zero-risk Lifecycle Hooks**, 5-language localization, and Token HUD telemetry enhancement plugin for **Google Antigravity** (Windows / macOS / Linux).<br/>
Powered by the native Antigravity plugin architecture and built-in **Chrome DevTools Protocol (CDP)** debug port — **zero modifications to any original installation files**, with `<2KB` lightweight hot reload, one-click online upgrade, and clean restoration 🌊

<p>
  <a href="#version-highlights"><img src="https://img.shields.io/badge/Version-v5.0.2-1D6FE8?style=flat-square" alt="Version: v5.0.2" /></a>
  <a href="#apple-design--theme-workshop"><img src="https://img.shields.io/badge/Theme-Apple_Design_%2B_Classic_Studio-0A84FF?style=flat-square" alt="Theme: Apple Design + Classic Studio" /></a>
  <a href="#clawd-care-guide"><img src="https://img.shields.io/badge/Clawd_Mascot-19_Animations-D97757?style=flat-square" alt="Clawd Mascot: 19 Animations" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-4D6BFE?style=flat-square" alt="Platform: Windows | macOS | Linux" /></a>
  <a href="#core-features"><img src="https://img.shields.io/badge/i18n-5_Languages-E2A45F?style=flat-square" alt="i18n: 5 Languages" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-8FA4FF?style=flat-square" alt="License: MIT" /></a>
</p>

[✨ Core Features](#core-features) · [ Apple Design](#apple-design--theme-workshop) · [🔤 Typography Studio](#typography-studio) · [🧰 Powertools & Control Room](#powertools-control-room) · [🦀 Clawd Care Guide](#clawd-care-guide) · [🚀 Quick Start](#quick-start) · [⚙️ Configuration](#configuration)

</div>

> [!NOTE]
> **Credits & Acknowledgments**: Inspired by and partially derived from [Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style); Codex effort slider style from [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider); Liang Wufeng effort slider style from [mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider). Native plugin host, 3-tab Control Room, and Powertools suite by [@NoFires](https://github.com/0DNANCY/agy-claude-style/pull/19); long-conversation layout performance optimization by [@liuhaodongliu990-cmyk](https://github.com/0DNANCY/agy-claude-style/pull/21). See [Credits](#credits) for details.

---

<a id="table-of-contents"></a>
## 🗺️ Table of Contents

- [✨ Core Features](#core-features)
  - [ 1. Apple Design Theme, Standalone Fluid Physics & Theme Workshop](#apple-design--theme-workshop)
  - [🔤 2. Global Typography & 6-Level Font Weight Studio](#typography-studio)
  - [🎬 3. Local Video/Image Dynamic Wallpapers, Studio Home & Sidebar Polish](#dynamic-wallpapers--studio-home)
  - [🎚️ 4. Three-Style Effort Slider & Token HUD](#effort-slider--token-hud)
  - [🛡️ 5. Zero-Risk Official Lifecycle Hooks & Shadow Checkpoints](#lifecycle-hooks-guardrails)
  - [🌐 6. 5-Language i18n, Translation Protection & Online Hot Upgrade](#i18n--online-upgrade)
  - [🧰 7. Powertools Suite & 3-Tab Control Room](#powertools-control-room)
  - [📢 Stage Progress Prompt Injection (`stagePromptInjection`)](#stage-prompt-injection)
- [🦀 Clawd Care Guide](#clawd-care-guide)
- [🎒 Requirements](#requirements)
- [🚀 Quick Start (Zero-Dependency One-Line Install)](#quick-start)
- [⚙️ Configuration (`config.json`)](#configuration)
- [🗂️ Project Structure](#project-structure)
- [🧪 Development, Testing & Building](#dev-test-build)
- [💌 Credits](#credits)
- [📜 License](#license)

---

<a id="core-features"></a>
<a id="version-highlights"></a>
## ✨ Core Features

<a id="apple-design--theme-workshop"></a>
###  1. Apple Design Theme, Standalone Fluid Physics & Theme Workshop

- **Zero-Restart Dual Design Language (`uiTheme`: `classic` / `apple`)**:
  - Visual **"UI Theme"** card selector at the top of the Control Room and native **Settings → Appearance**, enabling zero-restart switching between **Classic Studio** and full **Apple Design** while preserving your Classic palette on round-trip switches.
  - **6 macOS System Accents (`appleAccent`)**: Blue (`blue`), Purple (`purple`), Pink (`pink`), Orange (`orange`), Green (`green`), and Graphite (`graphite`), automatically adapting to host light and dark modes.
- **Standalone `appleFluid` Fluid Physics Toggle (`v5.0.1`)**:
  - Independently enable or disable Apple Design's **WWDC fluid spring physics, layered frosted glass materials, optical typography, and scroll depth shadows** across all Classic / Claude / Nord / Custom palettes (Control Room `#sw-apple-fluid` synced with native Appearance settings; automatically enabled in Apple Design mode).
  - **1D Damped Spring & Gesture Engine (`features/apple-fluid.js`, `sidecars/panel/ui/apple-fluid.js`)**: Implements an interruptible velocity-preserving spring solver (`Spring1D`), exponential decay momentum projection (`projectMomentum`), and rubber-band boundary damping (`rubberband`), powering draggable spring segmented slider thumbs, 10px hysteresis press compression, origin-anchored popover blur-reveal animations, and scroll depth shadows.
  - Full accessibility support for `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.
- **Classic Studio 8 Dual-Mode Presets + 8-Token Theme Workshop**:
  - **8 Curated Dark/Light Presets (`palette`)**: `obsidian`, `claude`, `nord`, `catppuccin`, `rosepine`, `tokyo`, `dracula`, and `emerald`, plus `host` (follow host) and `custom`.
  - **Live Theme Workshop (`customTheme`)**: Customize 8 core tokens (`accent`, `canvas`, `sidebar`, `composer`, `bubble`, `fg`, `mutedFg`, `border` with strict `#RRGGBB` validation), automatically deriving 40+ host/Onyx/VS Code CSS variables, home ASCII ripple colors, and 4 reasoning effort gradients.

<a id="typography-studio"></a>
### 🔤 2. Global Typography & 6-Level Font Weight Studio

- **Cross-Window / Sidecar / Control Room Font Engine (`features/font-engine.js`)**:
  - **7 Cross-Platform Presets + Local Font Name + Local Import (`fontPreset`)**: `default`, `system`, `pingfang` (PingFang / SF Pro), `noto-sans`, `lxgw` (LXGW WenKai), `harmony` (HarmonyOS Sans), `serif`, `custom-name` (sanitized local family name), and `imported` (local font file).
  - **6-Level Hierarchical Font Weight (`fontWeight`)**: `thin` (200), `light` (300), `normal` (400), `medium` (500), `semibold` (600), and `bold` (700), automatically mapping a 4-tier weight ladder and variable-font `wght` axis with anti-aliased smoothing at light weights, while **strictly protecting code, monospace, and icon fonts**.
- **Local Custom Font Server & Persistence (`font-server.js`, `sidecars/panel/lib/font-store.mjs`)**:
  - Click, drag-and-drop (512KB chunked upload up to 32MB), or paste a local path in the Control Room to import `.ttf` / `.otf` / `.woff2` / `.woff` fonts with extension + magic-byte validation and pure-Node SFNT/WOFF2 metadata parsing (`fvar` variable axis detection).
  - Loaded via the `FontFace` API over loopback HTTP with CDP chunked fallback (immune to `font-src` CSP); stored in `fonts/` and preserved across upgrades.

<a id="dynamic-wallpapers--studio-home"></a>
### 🎬 3. Local Video/Image Dynamic Wallpapers, Studio Home & Sidebar Polish

- **Local Dynamic Wallpaper System (`wallpaper-server.js` + `features/wallpaper.js`)**:
  - Supports `.mp4`, `.webm`, `.gif`, `.webp`, `.png`, `.jpg`/`.jpeg` (up to 128MB) via file picker, 512KB chunked drag-and-drop upload, or local path import; validated by extension + magic bytes and persisted in `plugin_data/agy-claude-style/wallpapers/` without bloating `config.json`.
  - Switch `wpMode` between `off`, `global` (window-wide with `wpSurfaceAlpha` panel translucency), and `home` (home screen only); tune `wpOpacity`, `wpBlur`, `wpDim`, `wpRate`, `wpPauseBlur` (auto-pause when unfocused/hidden), and **`wpRippleOpacity`** (home ASCII ripple opacity over wallpapers; `0%` unmounts the ripple canvas).
  - Built-in loopback `127.0.0.1:0` HTTP `206 Partial Content` `Range` media server with 128-bit random token and `vscode-file:` / loopback Range / CDP chunked Blob triple fallback.
- **Studio Home, Smooth Caret & Left Sidebar Polish**:
  - **Live ASCII Ripple Field (`homeRipple`)**: 2D monospace alphanumeric wave grid on the home screen that ripples outward when clicked `~(˘▾˘~)`.
  - **Minimalist Composer (`composerRestyle`) & Smooth Caret (`smoothCaret`)**: `28px` thin-bordered capsule pills and smooth interpolated caret compatible with multiline wrapping and IME composition, skipping layout reads when unfocused (zero forced synchronous reflow).
  - **Left Sidebar Polish (`features/sidebar-polish.js`)**: Adds `1px` tree guide lines, active-session accent pills with `2.5px` indicators and parent folder highlights; `sidebarFoldEmpty` collapses "No conversations yet" placeholders by default (click to expand); supports `sidebarCompact` and `compactChatLayout`.

<a id="effort-slider--token-hud"></a>
### 🎚️ 4. Three-Style Effort Slider & Token HUD

- **Three-Style Interactive Effort Slider (`effortSliderStyle`)**: Click the reasoning effort badge next to the model name (matching context window suffixes like `200k` / `1M` and preserving `Extra` tags) to open:
  - **Claude Code (`claude`)**: 5-row dynamic matrix noise grid, glowing vertical capsule slider, and `effortAccent` blue-violet gradient.
  - **ChatGPT Codex (`chatgpt`)**: Blue-to-violet progress bar, nebula sweep, starfield particles, and tactile detents.
  - **Liang Wufeng (`liangwufeng`)**: Built-in 31-frame 320×320 WebP cutout portrait with `performanceBackdrop` (`card` / `page` / `off`).
- **Passive Quota Snapshot & Token HUD**:
  - **Zero Active Polling**: No active quota RPC polling or credential probing; consumes quota snapshots already loaded by the Antigravity client and aggregates local logs in a background worker (`telemetry-worker.mjs`).
  - **Corner Usage Ring (`ringMode` / `quotaCycleMode`)**: Toggle between **context remaining (`context`)** and **model quota remaining (`quota`: `auto` / `5h` / `weekly`)**, with one-click `/compact` banners at `≤20%` and `≤10%`.
  - **Per-Turn Token Badges (`turnBadges`) & 4-Tab Telemetry Popover**: Isolates post-compaction `tokenBreakdown` snapshots by checkpoint boundary; displays context breakdown, turns, tools/subagents, quota pools, and reset countdowns, plus optional `hudTopBar`, `hudBottomBar`, `hudRimProgress` (`hudRimSource`), `hudFooterChip`, and `hudCompact`.

<a id="lifecycle-hooks-guardrails"></a>
### 🛡️ 5. Zero-Risk Official Lifecycle Hooks & Shadow Checkpoints

Powered by [hooks.json](hooks.json) and [hooks/cockpit-hook.mjs](hooks/cockpit-hook.mjs) — strictly **Fail-Open**, zero external dependencies, and zero active probing:
- **Loop Breaker (`loopBreakerEnabled` / `loopBreakerThreshold`)**: `PostToolUse` tracks consecutive identical tool errors in the same session and injects a pause/diagnostic hint in `PreInvocation` once the threshold (default `3`) is reached.
- **Non-Invasive Git Shadow Checkpoints (`gitShadowCheckpoint`)**: Creates deduplicated dangling tree snapshots via `git stash create` before turns **without polluting `git status` or `refs/stash`**, viewable read-only via `git show --stat` in the Dashboard.
- **Test Red-to-Green Detection & 0-Token Inline Status (`hookInlineStatus`)**: Detects failing tests turning green and celebrates with Clawd.

<a id="i18n--online-upgrade"></a>
### 🌐 6. 5-Language i18n, Translation Protection & Online Hot Upgrade

- **5-Language Global Localization (`language`)**: Live switching across **简体中文 (`zh-CN`) / 繁體中文 (`zh-TW`) / 粵語 (`yue`) / English (`en`) / 日本語 (`ja`)**, covering the main UI, Plan / Orchestrator views, all 3 Control Room tabs, and **Swarm sidebars (`plugin://swarm--` OOPIF)**.
- **AI Output & Diff Protection (`i18n-core.js`)**: Protects streaming thinking blocks (`.cursor-edit`), `[data-markdown-root]`, Shiki diff lines (`.code-line`, `[data-diff-type]`), code editors, terminals, and review comments from accidental translation while translating nested UI buttons; restores cleanly on removal.
- **In-Plugin Update Checker & Hot-Reload Upgrade (`sidecars/panel/lib/updater.mjs`)**:
  - Check and install updates from the Control Room header, native Appearance settings, or CLI (`npm run check-update` / `npm run update`) with a 6-hour silent cache (`autoCheckUpdate`) and 4.5s multi-source racing (TUN & proxy friendly).
  - Pure-Node PKZIP extraction (CRC32 / Zip-Slip / zip-bomb protection) preserving `config.json`, `wallpapers/`, and `fonts/`, with safe Windows in-place write fallback when directory handles are locked.

<a id="powertools-control-room"></a>
### 🧰 7. Powertools Suite & 3-Tab Control Room

- **3 Control Room Scenario Presets**: One-click switching between `🎯 Focus`, `🎛 Cockpit`, and `✨ Studio`, plus two-step **`↺ Reset to Defaults`** and direct jump buttons from native **Settings → Appearance** to the Control Room.
- **Productivity Suite (`features/*.js`)**:
  - **⏳ Time-Travel Rewind (`rewindPanel` / `doubleEscRewind`)**: Double-tap `Esc` or click native `Undo` for "**Conversation + Code / Conversation Only / Code Only / Cancel**" (`undoConfirmMode`: `picker` / `auto-conversation` / `auto-both`) with async diff preview and lossless Lexical restoration.
  - **🌿 Session Branching & Inline Edit (`branchSession` / `messageEdit`)**: Fork from any assistant reply (`forkConversation` keeping the workspace) or double-click user messages to edit and resend in place.
  - **📎 File Link Context Menu (`fileContextMenu`)**: Open locally, reveal in Finder/Explorer, copy path, open in external editor/terminal with `:line:col`, or insert `@mention` (blocks UNC paths and dangerous `.cmd` characters).
  - **📋 Floating Task Progress Card (`taskProgressCard`)**: Aggregates tool steps, `- [x]` checklists, retry reasons, and live wait timers; draggable or dockable.
  - **📌 Extensions Dock (`headerExtensionsBar` / `sidebarExtensionsSection`)**, **🔔 Unread Title Badge (`windowUnreadTitle`)**, **🫥 Hide on Close (`hideOnClose`)**, and **📂 Stage Auto-Collapse (`stageCollapse` / `stagePromptInjection`)**.
- **3-Tab Control Room (`sidecars/panel/`)**:
  - **Dashboard**: Background-thread JSONL telemetry, 53-week heatmap, Prompt Cache heat & TTL, cache-drop anomaly detection, model health timeline, TTFT / Streaming TPS split, 60+ classic book equivalents, LiteLLM pricing sync, Git shadow checkpoint summaries, and 5h/weekly quota tracking.
  - **Control**: Unified tuning for themes, fonts, wallpapers, HUD, Powertools, Hooks guardrails, presets, and the built-in **Clawd Co-Pilot Stage & 48px Bug-Catcher mini-game**.
  - **Remote & Proxy**: SSH multi-host discovery (`~/.ssh/config`) for remote `.jsonl` telemetry, plus standalone non-TUN process proxy and cold-start alerts.

<a id="stage-prompt-injection"></a>
> [!WARNING]
> **Transparency Note: Stage Progress Prompt Injection (`stagePromptInjection`)**
>
> To pair with **Stage Auto-Collapse (`stageCollapse`)** so the model emits structured intermediate updates during long tasks, the plugin includes an optional `agy_cs_stage_updates` system prompt appendage. **UI collapse and prompt injection are strictly decoupled:**
> - **`stageCollapse` (default `true`)**: Purely frontend rendering — renders stage logs inline and collapses tool/stage groups when a turn finishes, **without modifying any prompt sent to the model**.
> - **`stagePromptInjection` (default `false`)**: Only when **explicitly enabled** does the plugin hook Antigravity's send pipeline to set `noToolExplanation`/`noToolSummary` to `false` and append the following `agy_cs_stage_updates` section to `CascadeConfig.plannerConfig.promptSectionCustomizationConfig.appendPromptSections`:
>   ```text
>   During this task, communicate brief visible progress updates in the user-facing response alongside tool calls. Before the first substantial tool action, write one concise sentence explaining the immediate next action and its purpose. After a meaningful finding, change of direction, or a few execution steps, write one or two concise sentences stating the result and next action. These are intermediate updates, not final answers: continue executing the task after each update. Do not narrate every command. Do not put updates only in private thinking, tool summaries, task artifacts, or notify_user. Use the user language. Never invent progress or expose private reasoning.
>   ```
> - **Token & Cache Note**: Appending ~100 words slightly increases input context and intermediate output tokens; leave it off by default for zero extra token overhead, or toggle it anytime in **Settings → Appearance** or the **Control Room**.

---

<a id="clawd-care-guide"></a>
## 🦀 Clawd Care Guide

Clawd is a dual-layer pixel companion driven by [crab-assets.js](crab-assets.js), [mascot-core.js](mascot-core.js), and [pet-eggs.js](pet-eggs.js), perched on the top-right corner of your composer 🏡:

<div align="center">
  <img src="assets/clawd-moods.svg" alt="Clawd 5 Iconic Pixel Moods" width="880" />
</div>

### 🎮 How to Interact with Clawd (19 Animations & Zero-Risk Easter Eggs)

> [!TIP]
> **Works Without CDP Too**: Even with CDP disabled, the Control Room header includes the **Clawd Co-Pilot Stage + Cockpit Vital Bar + 48px Bug-Catcher Mini-Game** — 100% driven by local signals with **zero extra upstream requests and zero model tokens**.

| Interaction / Easter Egg | How to Trigger | Clawd's Reaction |
| --- | --- | --- |
| 👉 **Poke & Tickle** | Click left/right side / **4 clicks** within `450ms` / **10 pokes** in 5s | `poke-left`/`poke-right` → `tickle` laugh → "Pinch Warning" grump (pat head or feed iced americano to make up!) |
| 💆 **Head Pat** | Sweep cursor left-right over Clawd's head ≥ 3 times without clicking | Purrs with floating pixel hearts `♥`, building local affinity |
| 🤏 **Drag & Relocate** | Hold left button and drag Clawd along the composer top edge | Tilts with drag inertia (`drag`) and settles at the new spot (right-click `↺` to reset) |
| ☕ **Feed & Quick Menu** | Right-click Clawd or use Control Room quick buttons | ☕ Iced Americano (10-min `1.25×` boost) / 🍪 Cache Cookie (`/compact` reminder) / 🐟 Fish Treat / 🦆 Rubber Duck / 🎵 Lo-Fi Music |
| 🕹️ **Konami Disco** | Outside text inputs, press `↑ ↑ ↓ ↓ ← → ← → B A` | 8s 8-bit neon disco mode + unlocks hidden accessory "🕶️ Konami Neon Shades" |
| 🛡️ **Cockpit Hook Sync** | Official `hooks.json` guardrails & local read-only telemetry | `building` / `conducting` / `compacting` / `notification` / test red-to-green confetti 🎉 / cache cooling alert 🧊 |
| 📅 **Dev Culture & Holidays** | Local draft keywords / system clock / home ripple | Sweats on dangerous commands (`git push --force` / `rm -rf`) · Friday 16:00+ deploy meme · Late-night sleep cap 🌙 · 90m stretch reminder 💧 · 1024/Lunar New Year/Halloween/Christmas hats · April Fools upside-down · Home ripple surfing 🌊 · 48px Bug-Catcher game |
| 👒 **Zero-Grind SVG Wardrobe** | Unlocked by healthy engineering habits (never induces token burn) | 🎓 Scholar Hat · 🎻 Swarm Bowtie · 🛡️ Breaker Badge · 🧹 Tidy Sash · 🌙 Nightcap · 👑 Green-Streak Crown · 🦆 Rubber Duck · 🕶️ Neon Shades, with **5 languages × 3 personalities** (`cozy` / `tsundere` / `zen`) |

<details>
<summary>🎀 <b>Click to expand: All 19 Dual-Layer Sprite Animations</b></summary>

- **Idle & Ambient**: `idle`, `idle-look`, `idle-wave`, `idle-laptop`
- **Working**: `thinking`, `typing`, `building`, `compacting`, `music`, `conducting`
- **Moods & Sleep**: `happy`, `notification`, `error`, `sleeping`, `waking`
- **Interactions**: `poke-left`, `poke-right`, `tickle`, `drag`

</details>

---

<a id="requirements"></a>
## 🎒 Requirements

- **Google Antigravity Desktop**: Once enabled, the native plugin host connects internally to Antigravity's built-in **CDP debug port** (reading `Antigravity/DevToolsActivePort`, or via explicit `AG_CDP_PORT`):
  - Windows: `%APPDATA%\Antigravity\DevToolsActivePort`
  - macOS: `~/Library/Application Support/Antigravity/DevToolsActivePort`
  - Linux: `${XDG_CONFIG_HOME:-~/.config}/Antigravity/DevToolsActivePort`

> [!IMPORTANT]
> **Enabling CDP in Antigravity 2.33.0+**
> - Antigravity disables CDP by default. Once your current task finishes and edits are saved, confirm the relaunch prompt in the Claude Style Control Room or launch with debug flags manually.
> - `autoRelaunchWithCdp` defaults to `false`. When enabled, the plugin only relaunches automatically when local state confirms no task is running.

> [!TIP]
> **Windows Non-TUN / Process-Level Proxy Tips** (zero impact on TUN or direct users):
> - **Option A (Recommended · Built-in Control Room Proxy)**: Enable "Standalone Proxy" in the Control Room; relaunches automatically inject `--proxy-server`, `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`, `GODEBUG=http2client=0`, and `NODE_USE_ENV_PROXY=1`.
> - **Option B (External Proxy Launcher, e.g. `antigravity-proxy-fix` / `Antigravity-Proxy.cmd`)**:
>   - Add `set NODE_USE_ENV_PROXY=1` and `set NO_PROXY=localhost,127.0.0.1,::1`, and pass `%*` to `Antigravity.exe` to forward `--remote-debugging-port=0`;
>   - Set `AGY_CLAUDE_STYLE_LAUNCH_CMD` to your custom launcher path (`.exe` / `.cmd` / `.bat` / `.ps1`) if you want CDP relaunches to always go through it.
- **Zero External Node.js Dependency (Desktop Users)**: The Control Room (`sidecars/panel/main.mjs`) and internal CDP injector run on Antigravity Desktop's bundled Electron Node runtime — **no external Node.js, Git, or background watcher daemon required**.
- **Node.js >= 22** (only for running tests, local developer CLI, or packaging): Zero third-party npm dependencies; uses Node's built-in `fetch`, `WebSocket`, and `node:test`.

---

<a id="quick-start"></a>
## 🚀 Quick Start

Install or upgrade with a single command (downloads from official GitHub Releases, verifies `SHA256SUMS.txt`, and preserves `config.json`, `wallpapers/`, and `fonts/`). Restart Antigravity after installing or uninstalling.

### 🪟 Windows (PowerShell)

**Install / Upgrade**

```powershell
irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex
```

**Uninstall**

```powershell
& ([scriptblock]::Create((irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1))) -Uninstall
```

### 🍎 macOS / 🐧 Linux (Bash)

**Install / Upgrade**

```bash
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash
```

**Uninstall**

```bash
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash -s -- --uninstall
```

> [!NOTE]
> **Why is the one-liner safe?**
> - **Immutable Release Source**: Fetches directly from official GitHub Releases rather than a mutable branch.
> - **Stream-Truncation Guard**: `install.sh` wraps all logic inside `main "$@"` on the final line so a partial download never half-executes.
> - **Automatic SHA-256 & Manifest Verification**: Enforces HTTPS/TLS 1.2+, verifies `SHA256SUMS.txt`, validates `plugin.json`, blocks Zip-Slip / symlinks / oversized archives, and swaps directories atomically.

<details>
<summary>🔐 <b>Offline Install / Manual SHA-256 Verification</b></summary>

Download `agy-claude-style-vX.Y.Z.zip`, `install.sh` / `install.ps1`, and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/0DNANCY/agy-claude-style/releases), verify hashes, and run:

```powershell
# Windows
Get-FileHash -Algorithm SHA256 -LiteralPath .\agy-claude-style-vX.Y.Z.zip, .\install.ps1
.\install.ps1 -ArchivePath .\agy-claude-style-vX.Y.Z.zip
```

```bash
# macOS / Linux
shasum -a 256 agy-claude-style-vX.Y.Z.zip install.sh
bash install.sh --archive ./agy-claude-style-vX.Y.Z.zip
```

</details>

macOS / Linux installation requires Bash, Python 3 or Node.js for JSON parsing, and `unzip` or Python 3 for ZIP extraction.

### 🧑‍💻 Developer Local CLI / Manual Clone

```bash
git clone https://github.com/0DNANCY/agy-claude-style.git
cd agy-claude-style
npm run setup      # Deploy & enable native plugin (status / check-update / update / uninstall)
```

- Control Room manifest: [sidecars/panel/sidecar.json](sidecars/panel/sidecar.json) (Aux Pane on a random loopback port with Fail-Closed Host/Origin checks)
- MCP lifecycle host: [plugin/mcp-host.js](plugin/mcp-host.js) (0 tools, 0 context tokens, shares `.watch.pid` lock with the Control Room)

---

<a id="configuration"></a>
## ⚙️ Configuration (`config.json`)

All settings can be edited visually in **Settings → Appearance** or the **Control Room** tab with bidirectional sync, or directly in `config.json` (triggers `<2KB` lightweight hot reload). Full defaults live in `DEFAULT_CONFIG` in [cdp.js](cdp.js) and [config.example.json](config.example.json).

### 🎨 Themes, Apple Design, Typography & Wallpapers

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `language` | `'zh-CN'` \| `'zh-TW'` \| `'yue'` \| `'en'` \| `'ja'` | `'zh-CN'` | 🌐 Global UI & Control Room language |
| `uiTheme` | `'classic'` \| `'apple'` | `'classic'` |  Global design language (Classic Studio / full Apple Design) |
| `appleAccent` | `'blue'` \| `'purple'` \| `'pink'` \| `'orange'` \| `'green'` \| `'graphite'` | `'blue'` | 🎨 6 macOS system accents for Apple Design mode |
| `appleFluid` | `boolean` | `false` | 🫧 Enable WWDC fluid spring physics, layered frosted glass, and scroll depth shadows on Classic Studio palettes (always on in Apple mode) |
| `palette` | `'obsidian'` \| `'claude'` \| `'nord'` \| `'catppuccin'` \| `'rosepine'` \| `'tokyo'` \| `'dracula'` \| `'emerald'` \| `'custom'` \| `'host'` | `'obsidian'` | 🎨 Classic Studio color palette (8 dual-mode presets / custom / follow host) |
| `customTheme` | `object` (`{ base, mode, accent, canvas, sidebar, composer, bubble, fg, mutedFg, border }`) | `{}` | 🖌️ Custom palette tokens (`#RRGGBB` hex only, auto-derives full variable set) |
| `fontPreset` | `'default'` \| `'system'` \| `'pingfang'` \| `'noto-sans'` \| `'lxgw'` \| `'harmony'` \| `'serif'` \| `'custom-name'` \| `'imported'` | `'default'` | 🔤 Global UI font preset (7 cross-platform presets, local family name, or imported file) |
| `fontCustomName` | `string` | `''` | ✏️ Local font family name when `fontPreset = 'custom-name'` |
| `fontFile` | `string` | `''` | 📁 Imported font filename in `plugin_data/agy-claude-style/fonts/` |
| `fontWeight` | `'thin'` \| `'light'` \| `'normal'` \| `'medium'` \| `'semibold'` \| `'bold'` | `'normal'` | ⚖️ 6-level hierarchical font weight (200–700; protects code/icon fonts) |
| `glassEffect` | `boolean` | `true` | 🫧 Liquid glass translucency for popovers, cards, composer pills, and menus |
| `wpMode` | `'off'` \| `'global'` \| `'home'` | `'off'` | 🎬 Dynamic wallpaper scope (off / global window / home screen only) |
| `wpFile` | `string` | `''` | 🖼️ Selected local wallpaper filename in `plugin_data/agy-claude-style/wallpapers/` |
| `wpRippleOpacity` | `integer` (`0`–`100`) | `35` | 🌊 Home ASCII ripple opacity over wallpapers (`0` unmounts ripple canvas) |
| `wpOpacity` | `integer` (`5`–`100`) | `35` | 🌫️ Wallpaper opacity (%) |
| `wpBlur` | `integer` (`0`–`48`) | `0` | 🌀 Wallpaper Gaussian blur radius (px) |
| `wpDim` | `integer` (`-50`–`85`) | `25` | 🌗 Readability scrim (positive darkens, negative brightens/softens) |
| `wpSurfaceAlpha` | `integer` (`15`–`100`) | `76` | 🪟 Panel/sidebar background opacity (%) in global wallpaper mode |
| `wpRate` | `integer` (`25`–`200`) | `100` | ⏩ Video wallpaper playback speed (%) |
| `wpPauseBlur` | `boolean` | `true` | 🔋 Auto-pause video wallpaper decoding when window is unfocused/hidden |

### 🏠 Home, HUD, Clawd Mascot & Reasoning

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `homeLayout` | `'studio'` \| `'classic'` \| `'off'` | `'studio'` | 🏠 New-session home layout mode |
| `homeRipple` | `boolean` | `true` | 🌊 Interactive ASCII matrix ripple background on home screen |
| `composerRestyle` | `boolean` | `true` | 💊 Minimalist capsule workspace bar & composer restyle |
| `logoInk` | `'accent'` \| `'foreground'` | `'accent'` | ✒️ Home Antigravity logo stroke tint |
| `mascot` | `'crab'` \| `'off'` | `'crab'` | 🦀 Pixel crab companion `Clawd` on the composer |
| `petMode` | `'companion'` \| `'quiet'` | `'companion'` | 🐾 Clawd interaction mode (lively companion / quiet) |
| `petPersonality` | `'cozy'` \| `'tsundere'` \| `'zen'` | `'cozy'` | 💬 Clawd quote personality |
| `petAccessory` | `string` (`'auto'` / `'none'` / unlocked accessory ID) | `'auto'` | 👒 Equipped SVG wardrobe accessory |
| `inlineStats` | `boolean` | `true` | 🍩 Inline session stats & corner remaining-capacity ring |
| `ringMode` | `'context'` \| `'quota'` | `'context'` | 🔋 Corner ring mode (context remaining vs. model quota remaining) |
| `quotaCycleMode` | `'auto'` \| `'5h'` \| `'weekly'` | `'auto'` | ⏳ Quota cycle display (lowest-of-both / 5-hour / weekly) |
| `turnBadges` | `boolean` | `true` | 🏷️ Per-turn Token badges below each AI reply |
| `hudTopBar` | `boolean` | `false` | 📏 Composer top context progress bar |
| `hudBottomBar` | `boolean` | `false` | 📊 Composer bottom detailed HUD telemetry bar |
| `hudRimProgress` | `boolean` | `false` | 🌈 Composer border wrap-around progress bar |
| `hudRimSource` | `'auto'` \| `'context'` \| `'quota'` | `'auto'` | 🎯 Rim progress data source |
| `hudFooterChip` | `boolean` | `false` | 💠 Bottom bar remaining-capacity chip |
| `hudCompact` | `boolean` | `false` | 🧩 Compact Token HUD layout |
| `effortSliderStyle` | `'claude'` \| `'chatgpt'` \| `'liangwufeng'` | `'claude'` | 🎚️ Effort slider style |
| `effortAccent` | `boolean` | `true` | 💜 Blue-violet effort gradient in Claude mode |
| `performanceBackdrop` | `'card'` \| `'page'` \| `'off'` | `'card'` | 🖼️ 31-frame portrait backdrop scope in Liang Wufeng mode |
| `smoothCaret` | `boolean` | `true` | ✨ Smooth interpolated typing caret (zero layout reads when unfocused) |
| `sidebarRestyle` | `boolean` | `true` | 📑 Claude-style sidebar tree guides & active-session pill |
| `sidebarCompact` | `boolean` | `false` | 📏 Compact sidebar row spacing |
| `sidebarFoldEmpty` | `boolean` | `true` | 📁 Collapse "No conversations yet" placeholders by default |
| `compactChatLayout` | `boolean` | `false` | 🗜️ Compact chat messages, cards, and header spacing |
| `placeholderStyle` | `'studio'` \| `'host'` | `'studio'` | 💬 Composer placeholder text style |

### 🧰 Powertools, Hooks Guardrails, Proxy & Daemon

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `stageCollapse` | `boolean` | `true` | 📂 Render-layer inline stage progress & auto-collapse after turn completion |
| `stagePromptInjection` | `boolean` | `false` | 📢 Append `agy_cs_stage_updates` prompt rule (default off; see [Transparency Note](#stage-prompt-injection)) |
| `windowUnreadTitle` | `boolean` | `true` | 🔔 Show unread/approval count badge in window title for background sessions |
| `rewindPanel` | `boolean` | `true` | ⏳ Time-travel rewind bar & native Undo confirmation (`double-Esc` supported) |
| `undoConfirmMode` | `'picker'` \| `'auto-conversation'` \| `'auto-both'` | `'picker'` | 🧭 Undo confirmation behavior |
| `branchSession` | `boolean` | `true` | 🌿 Show "Fork conversation from here" button on assistant replies |
| `messageEdit` | `boolean` | `true` | ✏️ Double-click or click edit on user messages to fork and resend in place |
| `fileContextMenu` | `boolean` | `true` | 📎 Quick-action & external editor/terminal menu on file references |
| `taskProgressCard` | `boolean` | `true` | 📋 Draggable/dockable floating task steps & checklist card |
| `headerExtensionsBar` | `boolean` | `true` | 📌 Pin favorite extension sidebars to the top header bar |
| `sidebarExtensionsSection` | `boolean` | `true` | 🧭 Show "Installed Extensions" collapsible group in the left sidebar |
| `pinnedHeaderExtensions` | `string[]` | `[]` | 📍 Extension IDs pinned to the header bar |
| `pinnedSidebarExtensions` | `string[]` | `[]` | 📂 Extension IDs pinned to the sidebar section |
| `sidebarExtensionsExpanded` | `boolean` | `false` | 🔽 Whether the sidebar extensions group is expanded by default |
| `hideOnClose` | `boolean` | `true` | 🫥 Hide window instead of quitting when clicking the close button |
| `loopBreakerEnabled` | `boolean` | `true` | 🛡️ Enable official Hooks loop-breaker guardrail |
| `loopBreakerThreshold` | `integer` (`2`–`10`) | `3` | 🔁 Consecutive identical tool errors before pausing retries |
| `gitShadowCheckpoint` | `boolean` | `true` | 📸 Non-invasive `git stash create` dangling tree snapshot before turns |
| `hookInlineStatus` | `boolean` | `false` | 🧪 0-Token Hooks inline status & test red-to-green bar in composer |
| `sshRemoteStats` | `boolean` | `false` | 🖥️ Aggregate remote SSH workstation JSONL telemetry in Dashboard |
| `sshHost` | `string` | `''` | 🌐 `~/.ssh/config` host alias or safe hostname |
| `proxyEnabled` | `boolean` | `false` | 🛡️ Enable standalone non-TUN process proxy env vars on launch/relaunch |
| `proxyUrl` | `string` | `''` | 🔗 Local proxy URL (e.g. `http://127.0.0.1:7890`) |
| `proxyBypass` | `string` | `'localhost,127.0.0.1,::1'` | 🚦 Proxy bypass list (always preserves loopback for CDP) |
| `proxyForceHttp1` | `boolean` | `true` | 🔌 Inject `GODEBUG=http2client=0` to prevent HTTP/2 drops on some proxies |
| `proxyColdStartAlert` | `boolean` | `true` | 🚨 Alert when proxy is not ready on cold start |
| `autoRelaunchWithCdp` | `boolean` | `false` | 🔄 Auto-relaunch Antigravity 2.33.0+ with `--remote-debugging-port=0` when idle |
| `autoCheckUpdate` | `boolean` | `true` | 🆕 Silently check GitHub Releases every 6h when opening Control Room / Appearance |
| `pollIntervalMs` | `integer` (`250`–`60000`, UI min `1000`) | `2500` | ⏱️ UI telemetry polling interval (ms) |

### 🛡️ Hot Reload, Config Merge & Host Isolation
- **Lightweight `<2KB` Hot Reload**: When only `config.json` changes and `style.css` / runtime hashes are unchanged, only a `<2KB` config refresh snippet is injected.
- **Atomic Write, Host Isolation & 3-Way Merge**: Settings are validated and atomically written; `sanitizeConfigForPage` strips sensitive host fields (`sshHost`, `proxyUrl`, `fontFile`, etc.) from page context; frontend state uses 3-way merge to preserve local UI preferences.
- **Fail-Closed PID Ownership**: `sidecars/panel/main.mjs` and `plugin/mcp-host.js` coordinate via `STATE_DIR/.watch.pid` and verify command-line & plugin-directory ownership before signaling or replacing processes.

---

<a id="project-structure"></a>
## 🗂️ Project Structure

```text
agy-claude-style/
├── .github/workflows/                 # GitHub Actions CI & pure-source Release workflows
│   ├── ci.yml                         # PR / main branch automated tests & package build check
│   └── release.yml                    # Tag v* or manual trigger -> ZIP + install.sh/ps1 + SHA256SUMS.txt
├── CHANGELOG.md                       # Version changelog (extracted automatically by release workflow)
├── plugin.json                        # Antigravity native plugin manifest (MCP host + Control Room sidecar)
├── mcp_config.json                    # MCP stdio host configuration
├── hooks.json                         # Antigravity official Lifecycle Hooks manifest
├── hooks/
│   └── cockpit-hook.mjs               # Zero-risk guardrails (loop breaker, Git shadow checkpoint, test red-to-green)
├── assets/                            # README & plugin SVG illustrations
├── install.ps1                        # Windows PowerShell zero-dependency one-line installer/uninstaller
├── install.sh                         # macOS / Linux Bash zero-dependency one-line installer/uninstaller
├── wallpaper-server.js                # Loopback Range streaming wallpaper server & magic-byte validator
├── font-server.js                     # Local custom font server, SFNT/WOFF2 parser & magic-byte validator
├── cdp.js                             # CDP client, config validation/atomic write, PID ownership & injection payloads
├── inject.js                          # In-plugin CDP injector, hot-reload controller, media/font & proxy relaunch
├── config.example.json                # Default config template (synced with DEFAULT_CONFIG)
├── style.css                          # Palettes, Apple Design frosted layers, fluid styles, wallpapers, HUD & sliders
├── ui-runtime.js                      # Main runtime: Store/Fiber bridge, Dashboard, HUD, Settings integration & orchestration
├── ui-rewind.js                       # Time-travel rewind controller (two-step safe rewind, async diff, Lexical restore)
├── features/                          # Modular feature engines & Powertools suite
│   ├── apple-fluid.js                 # WWDC fluid spring physics (Spring1D / momentum / rubberband / scroll shadows)
│   ├── font-engine.js                 # Global typography & 6-level weight engine (FontFace API dual-channel loader)
│   ├── theme-engine.js                # Apple accents, 8 dual-mode presets & 8-token custom palette derivation
│   ├── wallpaper.js                   # Local video/image wallpaper renderer (global/home modes + idle pause)
│   ├── branch-edit.js                 # Conversation forking & inline double-click message editing
│   ├── extensions-dock.js             # Header/sidebar extension dock pinning & popovers
│   ├── file-menu.js                   # File reference context menu, external editor/terminal launch & @mention
│   ├── hide-on-close.js               # Intercept close button to hide window (Win / macOS / Linux)
│   ├── sidebar-polish.js              # Sidebar tree guide lines, active parent highlight & empty-project folding
│   ├── stage-collapse.js              # Stage progress inline/auto-collapse & optional agy_cs_stage_updates prompt
│   ├── task-progress.js               # Floating/docked task progress card, checklists & wait timer
│   └── unread-title.js                # Background unread badge & multi-tab status tracking
├── plugin/                            # Antigravity native plugin MCP lifecycle host
│   ├── mcp-host.js                    # Zero-tool lightweight MCP stdio host (IDE lifecycle, coordinates .watch.pid)
│   └── host-lifecycle.js              # Plugin start/stop checks, LS awareness, orphan guard & clean restore
├── sidecars/panel/                    # Native Aux Pane 3-tab Control Room & built-in Electron CDP supervisor
│   ├── sidecar.json                   # Sidecar Aux Pane manifest (restart_policy: always)
│   ├── main.mjs                       # Loopback HTTP/API server, wallpaper/font upload, updater & CDP supervisor
│   ├── index.html                     # 3-tab Control Room shell (Dashboard / Control / Remote & Proxy)
│   ├── lib/                           # telemetry-worker, telemetry-db, font-store, wallpaper-store, updater, pricing, ssh-remote, proxy
│   └── ui/                            # control-tab, dashboard-tab, remote-tab, pet-stage, apple-fluid, apple-theme.css, panel.css
├── i18n-core.js                       # 5-language DOM i18n engine (with AI output/diff protection & clean restore)
├── i18n-locales.js                    # Dictionaries for zh-CN / zh-TW / yue / en / ja
├── sidecar-core.js                    # Lightweight Swarm sidebar translation runtime
├── usage-core.js                      # Trajectory parsing, token breakdown, compaction isolation, quota pools & book ruler
├── effort-core.js                     # Effort level & context suffix parsing, damped detent math & 3 slider styles
├── mascot-core.js                     # Clawd state machine (19 animations, sleep/wake, reactions, priority)
├── pet-eggs.js                        # Clawd zero-risk Easter eggs, SVG wardrobe, quotes & 48px Bug-Catcher game
├── ripple-core.js                     # Home ASCII matrix noise & 2D water-wave solver
├── crab-assets.js                     # Built-in 19 dual-layer pixel crab sprites (body + ink PNG Data URIs)
├── perf-assets.js                     # Built-in 31-frame 320×320 WebP portrait sequence
├── scripts/
│   ├── cli.mjs                        # Cross-platform zero-dependency CLI (install / uninstall / status / check-update / update)
│   ├── build-common.mjs               # Shared build helpers (payload collection, ZIP packaging)
│   └── build-package.mjs              # Builds cross-platform agy-claude-style-v<version>.zip release archive
└── test/                              # node:test unit & E2E test suite (181 tests)
```

---

<a id="dev-test-build"></a>
## 🧪 Development, Testing & Building

```bash
# Run all unit & sandbox E2E tests (Node.js >= 22, zero dependencies, no npm install needed)
npm test

# Install dev-only tooling (ESLint; never shipped in the plugin package) and lint
npm ci
npm run lint
npm run lint:fix

# package.json is the single source of truth for the version: verify / propagate to plugin.json, cdp.js & README badges
npm run version:check
npm run version:sync -- 5.0.3

# Build cross-platform plugin archive dist/agy-claude-style-v<version>.zip
npm run build:package

# Local CLI: install / status / check-update / update / uninstall
npm run setup
npm run status
npm run check-update
npm run update
npm run uninstall
```

### 🚀 Automated CI & Release

Configured with pure-source GitHub Actions workflows ([ci.yml](.github/workflows/ci.yml) & [release.yml](.github/workflows/release.yml)):
- **PR / `main` CI**: Runs the full `npm test` suite and verifies `npm run build:package` on Windows, macOS and Linux; a separate `lint` job runs `npm run lint` and `npm run version:check`.
- **Pre-release version gate**: The release workflow runs `version:check` first and fails on any version drift.
- **Tag-Triggered Release**: Pushing a tag like `v5.0.1` (`git tag v5.0.1 && git push origin v5.0.1`) runs tests, packages `agy-claude-style-v5.0.1.zip`, `install.sh`, `install.ps1`, and `SHA256SUMS.txt`, and publishes a GitHub Release with notes extracted from [CHANGELOG.md](CHANGELOG.md).

---

<a id="credits"></a>
## 💌 Credits

This project draws inspiration from and integrates work by the following open-source projects and contributors 🌸:

- **Inspiration & Partial Source**: [https://github.com/Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- **Codex Effort Slider Style**: [https://github.com/Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)
- **Liang Wufeng Effort Slider Style**: [https://github.com/mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- **Community PRs**:
  - [@zhyan0603](https://github.com/zhyan0603) ([PR #13](https://github.com/0DNANCY/agy-claude-style/pull/13): PID ownership check & `<2KB` config hot reload)
  - [@NoFires](https://github.com/NoFires) ([PR #19](https://github.com/0DNANCY/agy-claude-style/pull/19): Native plugin host, 3-tab Control Room & initial Powertools suite)
  - [@liuhaodongliu990-cmyk](https://github.com/liuhaodongliu990-cmyk) ([PR #21](https://github.com/0DNANCY/agy-claude-style/pull/21): Eliminated forced synchronous layout reads on long conversations)

---

<a id="license"></a>
## 📜 License

All code written by the maintainers and contributors in this repository is licensed under the [MIT License](LICENSE).

<div align="center">

```text
      ╭───────────────────────────────────╮
      │  "What's up next? Let's ship it!" │
      ╰─────────────────┬─────────────────╯
                 ████████████████
                 ██▀▀████████▀▀██
             ████████████████████████
                 ████████████████
                 ██ ██      ██ ██
```

<sub>May Clawd quietly cheer you on through every line of code `(っ˘ω˘ς ) ☕️` · Star ⭐ if you enjoy it!</sub>

</div>
