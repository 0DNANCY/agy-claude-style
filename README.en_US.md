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

An all-in-one UI restyling, 5-language localization, and Token HUD telemetry enhancement plugin for **Google Antigravity** (Windows / macOS / Linux).<br/>
Powered by live injection over Antigravity's built-in **Chrome DevTools Protocol (CDP)** debug port — **zero modifications to any original installation files**, with hot reload and one-click clean restoration 🌊

<p>
  <a href="#clawd-care-guide"><img src="https://img.shields.io/badge/Clawd_Mascot-19_Animations-D97757?style=flat-square" alt="Clawd Mascot: 19 Animations" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-4D6BFE?style=flat-square" alt="Platform: Windows | macOS | Linux" /></a>
  <a href="#core-features"><img src="https://img.shields.io/badge/Powertools-Control_Room_%2B_Plugin-9A77FF?style=flat-square" alt="Powertools: Control Room + Plugin" /></a>
  <a href="#core-features"><img src="https://img.shields.io/badge/i18n-5_Languages-E2A45F?style=flat-square" alt="i18n: 5 Languages" /></a>
  <a href="#requirements"><img src="https://img.shields.io/badge/Zero--Mod-CDP_Live_Inject-63C59A?style=flat-square" alt="Zero-Mod: CDP Live Inject" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-8FA4FF?style=flat-square" alt="License: MIT" /></a>
</p>

[✨ Core Features](#core-features) · [🧰 Powertools & Control Room](#powertools-control-room) · [🦀 Clawd Care Guide](#clawd-care-guide) · [🚀 Quick Start](#quick-start) · [⚙️ Configuration](#configuration) · [🗂️ Project Structure](#project-structure) · [💌 Credits](#credits)

</div>

> [!NOTE]
> **Credits & Acknowledgments**: Inspired by and partially derived from [Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style); Codex effort slider style from [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider); Liang Wufeng effort slider style from [mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider). Native plugin host, 3-tab Control Room, and Powertools suite by [@NoFires](https://github.com/0DNANCY/agy-claude-style/pull/19); long-conversation layout performance optimization by [@liuhaodongliu990-cmyk](https://github.com/0DNANCY/agy-claude-style/pull/21). See [Credits](#credits) for details.

---

<a id="table-of-contents"></a>
## 🗺️ Table of Contents

- [✨ Core Features](#core-features)
  - [🧰 Powertools Suite & 3-Tab Control Room (`v2.2.0`)](#powertools-control-room)
  - [📢 Stage Progress Prompt Injection (`stagePromptInjection`)](#stage-prompt-injection)
- [🦀 Clawd Care Guide](#clawd-care-guide)
- [🎒 Requirements](#requirements)
- [🚀 Quick Start](#quick-start)
  - [🪟 Windows](#-windows)
  - [🍎 macOS / 🐧 Linux](#-macos--linux)
  - [🧑‍💻 Developer Local CLI / Manual Clone](#-developer-local-cli--manual-clone)
- [⚙️ Configuration (`config.json`)](#configuration)
- [🗂️ Project Structure](#project-structure)
- [🧪 Development, Testing & Building](#dev-test-build)
- [💌 Credits](#credits)
- [📜 License](#license)

---

<a id="core-features"></a>
## ✨ Core Features

### 🌌 1. Studio Home, Liquid Glass & Breathing ASCII Ripple Sea
- **Native Identity & Theme Palettes**: Keeps Antigravity's native arch logo at the top of the home view (with `accent` / `foreground` ink toggle), horizontally aligned with the greeting; includes `obsidian`, `claude`, `nord`, `catppuccin`, `rosepine`, `tokyo`, `dracula`, `emerald`, `custom` (8-token studio), and `host` palettes, automatically adapting to dark and light themes 🎨.
- **Liquid Glass & Compact Chat (`glassEffect` / `compactChatLayout`)**: Adds subtle frosted glass translucency to popovers, cards, composer pills, and menus; `compactChatLayout` tightens chat bubbles, tool cards, and header spacing so more content fits on screen.
- **Live ASCII Matrix Ripple Field (`homeRipple`)**: Renders a 2D monospace alphanumeric wave grid with drifting cloud ambiance on the home screen; clicking empty space drops a pebble into the character sea and triggers a damped water-ripple animation `~(˘▾˘~)`.
- **Coding Usage Dashboard (`Overview` / `Models` · `All` / `30 Days` / `7 Days`)**: Aggregates local cached conversations loaded by the client while excluding subagent double-counts, displaying 6 core metrics (sessions, messages, total tokens, active days, peak hour, top model), a `26×7` contribution heatmap, 30d/7d stacked model bars, and **60+ classic book token equivalents** — quietly telling you how many copies of *Alice's Adventures in Wonderland* or *Harry Potter* your coding today equals 📖✨.

### ⌨️ 2. Minimalist Composer, Smooth Caret & Polished Sidebar
- **Minimalist Composer (`composerRestyle`)**: Restyles workspace and environment pills into sleek `28px` thin-bordered capsules with bottom controls resting cleanly on the canvas, supporting `studio` / `host` placeholder styles (`placeholderStyle`).
- **Smooth Typing Caret (`smoothCaret`)**: Renders a smoothly interpolated caret animation (`.ag-cs-smooth-caret`) compatible with multiline wrapping and IME composition, automatically skipping layout measurements when unfocused for zero forced synchronous reflow (`Fixes #20`) 🍫.
- **Sidebar Polish (`sidebarRestyle` / `sidebarCompact`)**: Unifies sidebar row heights and hover highlights with an optional compact spacing mode.

### 🎚️ 3. Three-Style Interactive Effort Slider (`effortSliderStyle`)
Click the reasoning effort badge next to the model name (`Low` / `Medium` / `High` / `XHigh` / `Max`, accurately matching context window suffixes like `200k` / `1M` and preserving the host `Extra` tag) to open a visual reasoning slider:
- **Claude Code (`claude`)**: 5-row dynamic matrix noise dot grid, glowing vertical capsule slider, and `effortAccent` blue-violet gradient.
- **ChatGPT Codex (`chatgpt`)**: Blue-to-violet gradient progress bar, high-tier nebula sweep, starfield particles, and tactile detents ✨.
- **Liang Wufeng (`liangwufeng`)**: Built-in 31-frame 320×320 WebP cutout portrait backdrop with three render modes: `performanceBackdrop` (`card` / `page` / `off`).

### 📊 4. Token HUD & Corner Remaining-Capacity Ring
- **Corner Usage Ring (`ringMode` / `quotaCycleMode`) & Low-Balance Alerts**: Switch between **current context remaining (`context`)** and **model quota remaining (`quota`)**, with `quotaCycleMode` (`auto` / `5h` / `weekly`). Color-coded thresholds (🔵 `>30%` healthy · 🟡 `≤30%` low · 🔴 `≤10%` critical); when context remaining drops to **`≤20%` (yellow warning)** or **`≤10%` (red alert)**, click the banner or `/compact` to insert `/compact` into the active conversation.
- **Per-Turn Token Badges (`turnBadges`)**: Displays `#T{n}` model name, total context & turn delta, output/thinking tokens, tool call count, subagent summary, decode speed (`tok/s`), and cache hit rate beneath each AI turn.
- **4-Tab Deep Telemetry Popover**: Context breakdown, conversation turns, tool & subagent stats, and model quota pool remaining percentages (with 5h / weekly reset countdowns when provided by the client ⏳).
- **Optional Surround HUD**: Five collapsible toggles (`hudTopBar`, `hudBottomBar`, `hudRimProgress` with `hudRimSource`: `auto` / `context` / `quota`, `hudFooterChip`, `hudCompact`), all off by default.

### 🦀 5. Pixel Crab Companion `Clawd` (`mascot`)
- A lively pixel crab `Clawd` (with **19 dual-layer sprite animations**) perches on the top-right corner of the composer, reacting to `idle`, `thinking`, `typing`, `error`, `sleeping`, `waking`, and more — or pulling out a tiny laptop to slack off and waving at you 👋.
- **Always Polite**: Automatically adjusts spacing or ducks away when queued messages, `/` command menus, or question cards appear above the composer so send/edit/delete buttons are never blocked.

### 🌐 6. 5-Language Global i18n & Dual-Entry Real-Time Sync
- **5-Language Global Localization (`language`)**: Live switching across **简体中文 (`zh-CN`) / 繁體中文 (`zh-TW`) / 粵語 (`yue`) / English (`en`) / 日本語 (`ja`)**, covering the main Antigravity UI, Plan / Orchestrator views, plugin panels, and **Swarm sidebars (`plugin://swarm--` OOPIF)**. Automatically protects code editors, terminals, AI output, diff lines, review comments, and `data-ag-no-i18n` zones, restoring cleanly on removal.
- **Dual-Entry Real-Time Sync**: Settings live in both **Antigravity native `Settings → Appearance`** and the **right-hand "Control Room" Aux Pane**. Edits from either side are validated, atomically written to `config.json`, and synced both ways via 3-way merge.

---

<a id="powertools-control-room"></a>
### 🧰 7. Powertools Suite & 3-Tab Control Room (`v2.2.0`)

Modular productivity enhancements (`features/*.js`) and a native Aux Pane Control Room (`sidecars/panel/`):

- **⏳ Time-Travel Rewind (`rewindPanel` / `doubleEscRewind`)**: Double-tap `Esc` in the composer or click any message's native `Undo` button to open the "**Conversation + Code / Conversation Only / Code Only / Cancel**" picker (`undoConfirmMode`: `picker` / `auto-conversation` / `auto-both`), with async diff previews and lossless Lexical editor restoration (preserving newlines, indentation, and file mentions).
- **🌿 Branch & In-Place Edit (`branchSession` / `messageEdit`)**:
  - **Fork conversation** from any assistant reply (`forkConversation`) while keeping the workspace intact;
  - Double-click or click Edit on any historical user message to **edit in place and resend**, automatically rewinding the trajectory to that step.
- **📎 File Link Context Menu (`fileContextMenu`)**: Click file/path references in chat to open locally, reveal in Finder/Explorer, copy full path, open in detected external editors/terminals (with `:line:col` jump args), or insert as `@mention`, with UNC path and Windows `.cmd` metacharacter guards.
- **📋 Task Progress Floating Card (`taskProgressCard`)**: Summarizes tool steps, Markdown `- [x]` checklist completion, retry reasons (EOF / timeout / rate-limit / upstream busy / region), and live elapsed timer, draggable or dockable at the top.
- **📌 Extensions Dock (`headerExtensionsBar` / `sidebarExtensionsSection`)**: Pin favorite extension sidebars to the top header or left sidebar.
- **🔔 Background Unread Badge (`windowUnreadTitle`) & Hide on Close (`hideOnClose`)**: Updates window title badge when background conversations await approval or finish; optionally minimizes to background on window close.
- **📂 Stage Collapse & Progress Updates (`stageCollapse` & `stagePromptInjection`)**: Collapses intermediate tool/stage groups in long runs; prompt injection is strictly decoupled and opt-in (see below).
- **🎛️ 3-Tab Control Room (`sidecars/panel/`)**:
  - **Dashboard**: Local + SSH remote JSONL telemetry, 53-week heatmap, cache drop anomaly detection, model health timeline, TTFT / Streaming TPS breakdown, LiteLLM reference pricing sync, client quota snapshot, and Cockpit Guardrails / Git Shadow Snapshots.
  - **Control**: One-stop visual studio for themes, wallpapers, HUD, Powertools, 3 scene presets (`Focus` / `Cockpit` / `Studio`), and proxy settings.
  - **Remote & Proxy**: SSH workstation history aggregation (`~/.ssh/config` discovery) and standalone non-TUN Windows proxy configuration with cold-start alerts.

<a id="stage-prompt-injection"></a>
> [!WARNING]
> **Transparency Notice: Stage Progress Prompt Injection (`stagePromptInjection`)**
>
> To pair with **Stage Collapse (`stageCollapse`)**, the plugin includes an optional `agy_cs_stage_updates` system prompt appendage. **Since `v2.2.0`, UI collapsing and prompt injection are strictly decoupled:**
> - **`stageCollapse` (default `true`)**: Purely frontend rendering — displays stage logs inline and collapses completed groups without modifying any prompt sent to the model.
> - **`stagePromptInjection` (default `false`)**: Only when **explicitly enabled** does the plugin hook the send pipeline (`noToolExplanation`/`noToolSummary = false`) and append the following instruction to `CascadeConfig.plannerConfig.promptSectionCustomizationConfig.appendPromptSections` (titled `agy_cs_stage_updates`):
>   ```text
>   During this task, communicate brief visible progress updates in the user-facing response alongside tool calls. Before the first substantial tool action, write one concise sentence explaining the immediate next action and its purpose. After a meaningful finding, change of direction, or a few execution steps, write one or two concise sentences stating the result and next action. These are intermediate updates, not final answers: continue executing the task after each update. Do not narrate every command. Do not put updates only in private thinking, tool summaries, task artifacts, or notify_user. Use the user language. Never invent progress or expose private reasoning.
>   ```
> - **Token & Cache Note**: Enabling this adds ~100 words to input context and brief progress text to output; keep it disabled by default for zero extra token overhead, or toggle anytime in **Settings → Appearance** or the **Control Room**.

---

<a id="clawd-care-guide"></a>
## 🦀 Clawd Care Guide

Clawd is a dual-layer pixel companion driven by [crab-assets.js](crab-assets.js) and [mascot-core.js](mascot-core.js), living on the top-right corner of your composer 🏡:

<div align="center">
  <img src="assets/clawd-moods.svg" alt="Clawd 5 Iconic Pixel Moods" width="880" />
</div>

### 🎮 How to Interact with Clawd (All 19 Animations & Zero-Risk Easter Eggs)

> [!TIP]
> **Works Even Without CDP**: Even with the CDP debug port disabled, the top of the native "Claude Style" Control Room includes the **Clawd Co-Pilot Stage + Cockpit Vitals Bar + 48px Bug-Catcher Mini-Game**, 100% driven by local signals with **zero upstream requests and zero model token usage**.

| Interaction / Easter Egg | How to Trigger | Clawd's Reaction |
| --- | --- | --- |
| 👉 **Poke & Tickle** | Click left/right body / **4 clicks** within `450ms` / **10 pokes** in 5s | `poke-left`/`poke-right` turn → `tickle` laugh → "Claw Warning" grumpy mode (pet head or feed iced americano to make up!) |
| 💆 **Head Petting** | Sweep mouse left-right over Clawd's head ≥ 3 times without clicking | Purrs happily + floating pixel hearts `♥`, building local affinity |
| 🤏 **Drag & Perch** | Hold left-click and drag Clawd along the composer top edge | Tilts with drag velocity (`drag`) and perches at the new spot (right-click `↺` to reset) |
| ☕ **Snacks & Context Menu** | Right-click Clawd on the composer or use Control Room buttons | ☕ Iced Americano (10m `1.25×` energy boost) / 🍪 Cache Cookie (high-context `/compact` hint) / 🐟 Fish Treat / 🦆 Rubber Duck / 🎵 Lo-Fi Music |
| 🕹️ **Konami Disco** | Type `↑ ↑ ↓ ↓ ← → ← → B A` when not typing in an input | 8s 8-bit neon disco mode + unlocks hidden accessory "🕶️ Konami Neon Visor" |
| 🛡️ **Cockpit Hook Link** | Official `hooks.json` guardrails & local read-only telemetry | `building` / `conducting` / `compacting` / `notification` / test red-to-green confetti 🎉 / cache cooling alert 🧊 |
| 📅 **Dev Culture & Holidays** | Local draft keywords / system clock / home ripple | Sweats on risky commands (`git push --force` / `rm -rf`) · Friday 16:00+ deploy meme · Late-night sleep cap 🌙 · 90m stretch reminder 💧 · 1024/CNY/Halloween/Christmas hats · April Fools upside-down walk · Home wave surfing 🌊 · 48px Bug-Catcher mini-game |
| 👒 **Zero-Grind SVG Wardrobe** | Automatically unlocked by healthy engineering habits | 🎓 Scholar Hat · 🎻 Swarm Bowtie · 🛡️ Breaker Shield · 🧹 Tidy Headband · 🌙 Night Moon Cap · 👑 Green Streak Crown · 🦆 Duck Buddy · 🕶️ Neon Visor, with 5 languages × 3 personalities (Cozy / Tsundere / Zen) |

<details>
<summary>🎀 <b>Expand to view all 19 dual-layer Clawd sprite animations</b></summary>

- **Idle & Random**: `idle` (breathing), `idle-look` (looking around), `idle-wave` (waving), `idle-laptop` (typing on mini laptop)
- **Hard at Work**: `thinking` (thinking bubbles), `typing` (fast typing), `building` (hammering), `compacting` (packing context), `music` (listening with headphones), `conducting` (waving baton)
- **Moods & Sleep**: `happy` (confetti hop), `notification` (new alert), `error` (oops error), `sleeping` (`Zzz` nap), `waking` (waking stretch)
- **Player Interactions**: `poke-left`, `poke-right`, `tickle`, `drag`

</details>

---

<a id="requirements"></a>
## 🎒 Requirements

- **Google Antigravity Desktop**: When the native plugin is enabled, the host automatically connects to Antigravity's built-in **CDP debug port** (reading `Antigravity/DevToolsActivePort` or explicit `AG_CDP_PORT`):
  - Windows: `%APPDATA%\Antigravity\DevToolsActivePort`
  - macOS: `~/Library/Application Support/Antigravity/DevToolsActivePort`
  - Linux: `${XDG_CONFIG_HOME:-~/.config}/Antigravity/DevToolsActivePort`

> [!IMPORTANT]
> **Enabling CDP on Antigravity 2.33.0+**
> - Antigravity disables CDP by default. Once current tasks finish and edits are saved, confirm restart from the Claude Style Control Room, or launch Antigravity with `--remote-debugging-port=0`.
> - `autoRelaunchWithCdp` is off by default. Even when enabled, the plugin only auto-relaunches when local state confirms no tasks are active.

> [!TIP]
> **Windows Non-TUN / Process-Level Proxy Tips** (zero impact on TUN or direct users):
> - **Option A (Recommended · Built-in Standalone Proxy)**: Enable "Standalone Proxy" in the Control Room; the plugin injects `--proxy-server`, `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`, `GODEBUG=http2client=0`, and `NODE_USE_ENV_PROXY=1` on relaunch.
> - **Option B (External Proxy Launcher, e.g. `antigravity-proxy-fix` / `Antigravity-Proxy.cmd`)**:
>   - Add `set NODE_USE_ENV_PROXY=1` and `set NO_PROXY=localhost,127.0.0.1,::1` and forward `%*` to `Antigravity.exe` so `--remote-debugging-port=0` passes through;
>   - Or set `AGY_CLAUDE_STYLE_LAUNCH_CMD` to your launcher path (`.exe` / `.cmd` / `.bat` / `.ps1`).
- **Zero External Node.js Runtime Needed (Desktop Plugin Users)**: After installation, the Control Room (`sidecars/panel/main.mjs`) and CDP injector run inside Antigravity Desktop's built-in Electron Node runtime — **no external Node.js or Git required**, and no persistent background watcher.
- **Node.js >= 22** (only needed for running automated tests, developer CLI, or building release archives): Zero third-party npm dependencies; uses Node's built-in `fetch`, `WebSocket`, and `node:test`.

---

<a id="quick-start"></a>
## 🚀 Quick Start

Install or upgrade with a single command (automatically fetches the official Release, verifies `SHA256SUMS.txt`, and preserves your `config.json` and `wallpapers/`). Restart Antigravity after installing or uninstalling.

### 🪟 Windows (PowerShell)

```powershell
# Install / Upgrade
irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex

# Uninstall
& ([scriptblock]::Create((irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1))) -Uninstall
```

### 🍎 macOS / 🐧 Linux (Bash)

```bash
# Install / Upgrade
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash

# Uninstall
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash -s -- --uninstall
```

> [!NOTE]
> **Why the one-liner remains secure:**
> - **Immutable Release Source**: Fetches directly from official GitHub Release assets rather than the mutable `main` branch.
> - **Truncated-Stream Guard**: `install.sh` wraps all execution inside `main "$@"` on the final line, so an interrupted download will not partially execute.
> - **Automatic SHA-256 & Manifest Verification**: Enforces HTTPS/TLS 1.2+, verifies `SHA256SUMS.txt` and `plugin.json`, blocks Zip-Slip / symlinks / oversized archives, and swaps directories atomically.

<details>
<summary>🔐 <b>Offline Install / Manual SHA-256 Verification</b></summary>

For offline environments or manual inspection before running, download `agy-claude-style-vX.Y.Z.zip`, `install.sh` / `install.ps1`, and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/0DNANCY/agy-claude-style/releases), verify checksums, and run:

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

On macOS/Linux, the installer requires Bash plus JSON parsing (Python 3 or Node.js) and ZIP extraction (`unzip` or Python 3).

---

### 🧑‍💻 Developer Local CLI / Manual Clone

```bash
git clone https://github.com/0DNANCY/agy-claude-style.git
cd agy-claude-style
npm run setup      # Deploy and enable native plugin (npm run status / npm run uninstall)
```

- Control Room manifest: [sidecars/panel/sidecar.json](sidecars/panel/sidecar.json) (Aux Pane, random localhost port, Fail-Closed Host & Origin checks)
- MCP lifecycle host: [plugin/mcp-host.js](plugin/mcp-host.js) (0 tools, 0 context tokens, shares `.watch.pid` lock with Control Room)

---

<a id="configuration"></a>
## ⚙️ Configuration (`config.json`)

All settings can be adjusted live in **Settings → Appearance** or the **Control Room** tab with two-way sync, or edited directly in `config.json` (triggering `<2KB` config hot-refresh). See `DEFAULT_CONFIG` in [cdp.js](cdp.js) and [config.example.json](config.example.json).

### 🎨 Visual, Home, HUD & Reasoning Settings

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `language` | `'zh-CN'` \| `'zh-TW'` \| `'yue'` \| `'en'` \| `'ja'` | `'zh-CN'` | 🌐 Global UI & Control Room language |
| `palette` | `'obsidian'` \| `'claude'` \| `'nord'` \| `'catppuccin'` \| `'rosepine'` \| `'tokyo'` \| `'dracula'` \| `'emerald'` \| `'custom'` \| `'host'` | `'obsidian'` | 🎨 Color theme preset, custom studio palette, or follow host |
| `customTheme` | `object` (`{ base, mode, accent, canvas, sidebar, composer, bubble, fg, mutedFg, border }`) | `{}` | 🖌️ Custom palette tokens (`#RRGGBB` hex only) |
| `glassEffect` | `boolean` | `true` | 🫧 Frosted liquid glass effect on popovers, cards, and menus |
| `wpMode` | `'off'` \| `'global'` \| `'home'` | `'off'` | 🎬 Dynamic wallpaper scope |
| `wpFile` | `string` | `''` | 🖼️ Selected local wallpaper filename (`plugin_data/agy-claude-style/wallpapers/`) |
| `wpOpacity` | `integer` (`5`–`100`) | `35` | 🌫️ Wallpaper opacity (%) |
| `wpBlur` | `integer` (`0`–`48`) | `0` | 🌀 Wallpaper Gaussian blur radius (px) |
| `wpDim` | `integer` (`-50`–`85`) | `25` | 🌗 Readability dim/brighten overlay (%) |
| `wpSurfaceAlpha` | `integer` (`15`–`100`) | `76` | 🪟 Canvas & sidebar surface opacity under global wallpaper (%) |
| `wpRate` | `integer` (`25`–`200`) | `100` | ⏩ MP4 / WebM video wallpaper playback speed (%) |
| `wpPauseBlur` | `boolean` | `true` | 🔋 Pause video decoding when window is unfocused or hidden |
| `homeLayout` | `'studio'` \| `'classic'` \| `'off'` | `'studio'` | 🏠 New conversation home layout |
| `homeRipple` | `boolean` | `true` | 🌊 Interactive ASCII matrix wave background |
| `composerRestyle` | `boolean` | `true` | 💊 Minimalist pill workspace bar & composer restyle |
| `mascot` | `'crab'` \| `'off'` | `'crab'` | 🦀 Pixel crab `Clawd` on composer corner |
| `logoInk` | `'accent'` \| `'foreground'` | `'accent'` | ✒️ Home Antigravity logo tint |
| `inlineStats` | `boolean` | `true` | 🍩 Inline session stats & corner remaining-capacity ring |
| `ringMode` | `'context'` \| `'quota'` | `'context'` | 🔋 Corner ring mode (context remaining vs. model quota remaining) |
| `quotaCycleMode` | `'auto'` \| `'5h'` \| `'weekly'` | `'auto'` | ⏳ Quota cycle display (`auto` / `5h` / `weekly`) |
| `turnBadges` | `boolean` | `true` | 🏷️ Per-turn Token telemetry badges |
| `hudTopBar` | `boolean` | `false` | 📏 Top composer context progress bar |
| `hudBottomBar` | `boolean` | `false` | 📊 Bottom composer detailed HUD telemetry bar |
| `hudRimProgress` | `boolean` | `false` | 🌈 Composer border rim progress indicator |
| `hudRimSource` | `'auto'` \| `'context'` \| `'quota'` | `'auto'` | 🎯 Rim progress data source |
| `hudFooterChip` | `boolean` | `false` | 💠 Footer remaining-capacity chip |
| `hudCompact` | `boolean` | `false` | 🧩 Compact Token HUD layout |
| `effortSliderStyle` | `'claude'` \| `'chatgpt'` \| `'liangwufeng'` | `'claude'` | 🎚️ Effort slider popover style |
| `effortAccent` | `boolean` | `true` | 💜 Blue-violet effort accent in Claude mode |
| `performanceBackdrop` | `'card'` \| `'page'` \| `'off'` | `'card'` | 🖼️ Portrait backdrop scope in Liang Wufeng mode |
| `smoothCaret` | `boolean` | `true` | ✨ Smoothly interpolated typing caret |
| `sidebarRestyle` | `boolean` | `true` | 📑 Claude-style sidebar tree guides & active pills |
| `sidebarCompact` | `boolean` | `false` | 📏 Compact sidebar spacing |
| `sidebarFoldEmpty` | `boolean` | `true` | 📁 Fold empty "No conversations yet" project rows by default |
| `compactChatLayout` | `boolean` | `false` | 🗜️ Compact chat bubbles, cards, and headers |
| `placeholderStyle` | `'studio'` \| `'host'` | `'studio'` | 💬 Composer placeholder text style |

### 🧰 Powertools, Proxy, SSH & Guardrails

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `stageCollapse` | `boolean` | `true` | 📂 Render stage updates inline and collapse completed groups |
| `stagePromptInjection` | `boolean` | `false` | 📢 Append `agy_cs_stage_updates` prompt instruction (off by default; see [notice](#stage-prompt-injection)) |
| `windowUnreadTitle` | `boolean` | `true` | 🔔 Show unread badge in window title for background sessions |
| `rewindPanel` | `boolean` | `true` | ⏳ Time-travel rewind bar & native Undo interceptor (`Esc ×2`) |
| `undoConfirmMode` | `'picker'` \| `'auto-conversation'` \| `'auto-both'` | `'picker'` | 🧭 Undo confirmation behavior |
| `branchSession` | `boolean` | `true` | 🌿 Show "Fork from here" button on assistant replies |
| `messageEdit` | `boolean` | `true` | ✏️ Double-click / button to edit user messages in place & resend |
| `fileContextMenu` | `boolean` | `true` | 📎 File link context menu & external editor launch |
| `taskProgressCard` | `boolean` | `true` | 📋 Draggable/dockable floating task progress card |
| `headerExtensionsBar` | `boolean` | `true` | 📌 Pin favorite extensions to top header |
| `sidebarExtensionsSection` | `boolean` | `true` | 🧭 Show "Installed Extensions" section in left sidebar |
| `pinnedHeaderExtensions` | `string[]` | `[]` | 📍 Extension IDs pinned to header |
| `pinnedSidebarExtensions` | `string[]` | `[]` | 📂 Extension IDs pinned to sidebar |
| `sidebarExtensionsExpanded` | `boolean` | `false` | 🔽 Expand sidebar extensions section by default |
| `hideOnClose` | `boolean` | `true` | 🫥 Minimize/hide window instead of quitting on close |
| `sshRemoteStats` | `boolean` | `false` | 🖥️ Aggregate JSONL telemetry from remote SSH workstations |
| `sshHost` | `string` | `''` | 🌐 `~/.ssh/config` host alias or safe hostname |
| `proxyEnabled` | `boolean` | `false` | 🛡️ Enable standalone non-TUN proxy env flags on relaunch |
| `proxyUrl` | `string` | `''` | 🔗 Local proxy URL (e.g. `http://127.0.0.1:7890`) |
| `proxyBypass` | `string` | `'localhost,127.0.0.1,::1'` | 🚦 Proxy bypass list (always keeps loopback for CDP) |
| `proxyForceHttp1` | `boolean` | `true` | 🔌 Inject `GODEBUG=http2client=0` to avoid HTTP/2 drops |
| `proxyColdStartAlert` | `boolean` | `true` | 🚨 Show cold-start alert when proxy flags are missing/mismatched |
| `autoRelaunchWithCdp` | `boolean` | `false` | 🔄 Auto-relaunch Antigravity with `--remote-debugging-port=0` when idle |
| `autoCheckUpdate` | `boolean` | `true` | 🆕 Silently check GitHub Releases every 6h when opening settings/panel |
| `pollIntervalMs` | `integer` (`250`–`60000`, UI min `1000`) | `2500` | ⏱️ UI telemetry polling interval (ms) |

### 🛡️ Hot-Refresh, Config Merge & Host Security
- **Lightweight `<2KB` Config Hot-Refresh**: When only `config.json` changes while `style.css` and runtime script hashes match, the watcher pushes a `<2KB` config refresh payload instead of re-injecting the full bundle.
- **Atomic Writes & 3-Way Merge**: Settings updates are validated and atomically written via temp-file rename; frontend reloads perform a **3-way merge** against `localStorage` so only externally changed keys override local UI state.
- **Fail-Closed PID Ownership**: `sidecars/panel/main.mjs` and `plugin/mcp-host.js` coordinate via `STATE_DIR/.watch.pid`, verifying command line, executable, and plugin directory before claiming or replacing a lock.

---

<a id="project-structure"></a>
## 🗂️ Project Structure

```text
agy-claude-style/
├── .github/workflows/                 # GitHub Actions CI & Release workflows
│   ├── ci.yml                         # PR / main branch test & package verification
│   └── release.yml                    # Tag v* or manual dispatch release packaging
├── CHANGELOG.md                       # Version changelog (auto-extracted by Release workflow)
├── plugin.json                        # Antigravity native plugin manifest
├── hooks.json                         # Official Antigravity Lifecycle Hooks (PreInvocation / PostToolUse / Stop)
├── hooks/cockpit-hook.mjs             # Zero-dependency fail-open loop breaker & Git shadow checkpoint hook
├── mcp_config.json                    # MCP stdio host config
├── assets/                            # README & plugin SVG assets
├── install.ps1                        # Windows PowerShell installer / updater / uninstaller
├── install.sh                         # macOS / Linux Shell installer / updater / uninstaller
├── wallpaper-server.js                # Loopback Range media server & Magic Bytes validator
├── cdp.js                             # CDP client, config validation/atomic write & injection helpers
├── inject.js                          # Live CDP injector, hot-reload controller & proxy relaunch
├── config.example.json                # Example config template (synced with DEFAULT_CONFIG)
├── style.css                          # Themes, liquid glass, wallpaper layers, Studio home, HUD & sliders
├── ui-runtime.js                      # Main runtime: Store/Fiber bridge, dashboard, HUD & feature orchestration
├── ui-rewind.js                       # Time-travel rewind controller & Lexical lossless restore
├── features/                          # Modular Powertools feature engines
├── plugin/                            # Antigravity native plugin MCP lifecycle host
├── sidecars/panel/                    # Native Aux Pane 3-tab Control Room & CDP supervisor
├── i18n-core.js                       # 5-language DOM translator (with protected zones & lossless restore)
├── i18n-locales.js                    # 5-language dictionaries (incl. Swarm, Plan & Powertools)
├── sidecar-core.js                    # Swarm sidebar lightweight translator
├── usage-core.js                      # Trajectory parser, token breakdown, heatmap & book yardsticks
├── effort-core.js                     # Effort level parser, detents & 3 slider modes
├── mascot-core.js                     # Clawd pixel crab state machine
├── pet-eggs.js                        # Clawd interaction, easter eggs, SVG wardrobe & 5×3 quotes engine
├── ripple-core.js                     # Home ASCII matrix noise & 2D wave solver
├── crab-assets.js                     # 19 dual-layer Clawd sprite sheets
├── perf-assets.js                     # 31-frame 320×320 WebP portrait sequence
├── scripts/                           # CLI & build-package scripts
└── test/                              # node:test unit, installer & feature test suites
```

---

<a id="dev-test-build"></a>
## 🧪 Development, Testing & Building

```bash
# Run full unit & sandbox E2E test suite (Node.js >= 22)
npm test

# Build cross-platform plugin archive dist/agy-claude-style-v<version>.zip
npm run build:package

# Local deploy / status / uninstall
npm run setup
npm run status
npm run uninstall
```

### 🚀 Automated CI & Release
- **PR / `main` CI** ([ci.yml](.github/workflows/ci.yml)): Runs `npm test` and validates `npm run build:package` on `ubuntu-latest`.
- **Tag Release** ([release.yml](.github/workflows/release.yml)): Pushing a `v*` tag (e.g. `git tag v4.2.0 && git push origin v4.2.0`) runs tests, packs `agy-claude-style-v<version>.zip` + `SHA256SUMS.txt`, extracts the matching section from [CHANGELOG.md](CHANGELOG.md), and publishes a GitHub Release.
- **Manual Dispatch**: Can also be triggered from **Actions → Release → Run workflow**.

---

<a id="credits"></a>
## 💌 Credits

This project draws inspiration from or integrates work by the following open-source projects and community contributors 🌸:

- **Original Inspiration & Base Code**: [https://github.com/Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- **Codex Effort Slider Style**: [https://github.com/Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)
- **Liang Wufeng Effort Slider Style**: [https://github.com/mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- **Community PR Contributors**:
  - [@zhyan0603](https://github.com/zhyan0603) ([PR #13](https://github.com/0DNANCY/agy-claude-style/pull/13): PID ownership check & `<2KB` config hot-refresh)
  - [@NoFires](https://github.com/NoFires) ([PR #19](https://github.com/0DNANCY/agy-claude-style/pull/19): Native plugin host, 3-tab Control Room & initial Powertools suite)
  - [@liuhaodongliu990-cmyk](https://github.com/liuhaodongliu990-cmyk) ([PR #21](https://github.com/0DNANCY/agy-claude-style/pull/21): Eliminated forced layout reads when opening long conversations)

---

<a id="license"></a>
## 📜 License

All code written by the maintainers and contributors in this repository is open-sourced under the [MIT License](LICENSE).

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

<sub>May a tiny pixel crab cheer you on with every line of code `(っ˘ω˘ς ) ☕️` · Star ⭐ the repo if you enjoy it!</sub>

</div>
