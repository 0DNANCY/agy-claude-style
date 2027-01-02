# Feature Guide

Detailed overview of everything included in **AGY Claude Style**.

> [!NOTE]
> The usage ring, quota popover, and Control Room display the quota already loaded by the Antigravity client. Visible UI updates automatically when client state changes, and timestamps reflect the local time the plugin observed the snapshot. To check quota directly, open **Settings → Models** in Antigravity.
>
> Quota and account status requests are handled by the Antigravity client itself. Historical token statistics in the Usage Dashboard come from local conversation logs, while the quota card displays the current snapshot. After installing, upgrading, or uninstalling, restart Antigravity to apply plugin changes.

---

## 1. Apple Design Theme, Fluid Physics & Theme Workshop

- **Zero-Restart Dual Design Language (`uiTheme`: `classic` / `apple`)**: Switch between **Classic Studio** and full **Apple Design** from the Control Room header or native **Settings → Appearance** without restarting. Your Classic palette is preserved when switching back.
- **6 macOS System Accents (`appleAccent`)**: `blue`, `purple`, `pink`, `orange`, `green`, and `graphite`, adapting automatically to host light and dark modes.
- **Standalone `appleFluid` Toggle**: Enable WWDC fluid spring physics, layered frosted glass materials, optical typography, and scroll depth shadows independently on any Classic, Claude, Nord, or Custom palette (automatically active in Apple Design mode). Includes accessibility degradation for `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast: more`.
- **Classic Studio Presets (`palette`)**: 8 dark/light dual-mode presets (`obsidian`, `claude`, `nord`, `catppuccin`, `rosepine`, `tokyo`, `dracula`, `emerald`), plus `host` (follow host) and `custom`.
- **Live Theme Workshop (`customTheme`)**: Customize 8 core tokens (`accent`, `canvas`, `sidebar`, `composer`, `bubble`, `fg`, `mutedFg`, `border` with strict `#RRGGBB` validation) to derive 40+ host/Onyx/VS Code CSS variables, home ripple colors, and reasoning effort gradients.

## 2. Typography Studio

- **Cross-Surface Font Engine (`features/font-engine.js`)**: Applies consistently across the main window, Sidecar iframes, and the Control Room.
- **Font Presets (`fontPreset`)**: 7 cross-platform presets (`default`, `system`, `pingfang`, `noto-sans`, `lxgw`, `harmony`, `serif`), `custom-name` (sanitized local font family name), and `imported` (local font file).
- **6-Level Hierarchical Font Weight (`fontWeight`)**: `thin` (200), `light` (300), `normal` (400), `medium` (500), `semibold` (600), and `bold` (700), automatically mapping a 4-tier weight ladder and variable-font `wght` axis while protecting code, monospace, and icon fonts.
- **Local Font Import**: Click, drag-and-drop (512KB chunked upload, up to 32MB), or paste a local path in the Control Room to import `.ttf`, `.otf`, `.woff2`, or `.woff` files. Stored under `fonts/` and preserved across upgrades.

## 3. Local Dynamic Wallpapers, Studio Home & Sidebar Polish

- **Local Dynamic Wallpapers (`wpMode`: `off` / `global` / `home`)**: Supports `.mp4`, `.webm`, `.gif`, `.webp`, `.png`, `.jpg`/`.jpeg` (up to 128MB) via picker, chunked drag-and-drop, or local path import. Stored in `plugin_data/agy-claude-style/wallpapers/` without bloating `config.json`.
  - Controls: `wpOpacity`, `wpBlur`, `wpDim`, `wpSurfaceAlpha` (panel translucency in global mode), `wpRate` (video playback speed), `wpPauseBlur` (auto-pause when unfocused/hidden), and `wpRippleOpacity` (`0%` unmounts the ripple canvas).
- **Live ASCII Ripple Field (`homeRipple`)**: Interactive 2D monospace alphanumeric wave grid on the home screen that ripples outward on click.
- **Minimalist Composer (`composerRestyle`) & Smooth Caret (`smoothCaret`)**: `28px` capsule controls and an interpolated caret supporting multiline wrapping and IME composition without forced layout reads when unfocused.
- **Left Sidebar Polish (`features/sidebar-polish.js`)**: `1px` tree guide lines, active-session accent pills with `2.5px` indicators and parent folder highlights, `sidebarFoldEmpty` (collapses empty "No conversations yet" placeholders by default; click to expand), `sidebarCompact`, and `compactChatLayout`.

## 4. Three-Style Effort Slider & Token HUD

- **Interactive Effort Slider (`effortSliderStyle`)**: Click the reasoning effort badge next to the model name (matches context window suffixes like `200k` / `1M` and preserves `Extra` tags):
  - **Claude Code (`claude`)**: 5-row dynamic matrix noise grid, glowing vertical capsule slider, and optional `effortAccent` blue-violet gradient.
  - **ChatGPT Codex (`chatgpt`)**: Blue-to-violet progress bar, nebula sweep, starfield particles, and tactile detents.
  - **Liang Wufeng (`liangwufeng`)**: Built-in 31-frame 320x320 WebP cutout portrait with `performanceBackdrop` (`card`, `page`, or `off`).
- **Corner Usage Ring (`ringMode` / `quotaCycleMode`)**: Toggle between context remaining (`context`) and model quota remaining (`quota`: `auto`, `5h`, or `weekly`), with one-click `/compact` banners at `<=20%` and `<=10%`.
- **Per-Turn Token Badges (`turnBadges`) & 4-Tab Telemetry Popover**: Isolates post-compaction `tokenBreakdown` snapshots by checkpoint boundary; shows context breakdown, turns, tools/subagents, quota pools, and reset countdowns. Optional HUD bars: `hudTopBar`, `hudBottomBar`, `hudRimProgress` (`hudRimSource`), `hudFooterChip`, and `hudCompact`.

## 5. Lifecycle Hooks Guardrails

Built into [`hooks.json`](../hooks.json) and [`hooks/cockpit-hook.mjs`](../hooks/cockpit-hook.mjs) — strictly fail-open, zero external dependencies, zero active probing:

- **Loop Breaker (`loopBreakerEnabled` / `loopBreakerThreshold`)**: `PostToolUse` tracks consecutive identical tool errors in the same session and injects a pause/diagnostic hint in `PreInvocation` at the threshold (default `3`).
- **Git Shadow Checkpoints (`gitShadowCheckpoint`)**: Creates deduplicated dangling tree snapshots via `git stash create` before turns without polluting `git status` or `refs/stash`, inspectable read-only via `git show --stat` in the Dashboard.
- **Test Red-to-Green Detection & Inline Status (`hookInlineStatus`)**: Detects failing tests turning green and displays 0-token inline status updates.

## 6. 5-Language i18n & Online Upgrade

- **5 Languages (`language`)**: Live switching across `zh-CN` (Simplified Chinese), `zh-TW` (Traditional Chinese), `yue` (Cantonese), `en` (English), and `ja` (Japanese) — covering the main UI, Plan / Orchestrator views, all 3 Control Room tabs, and Swarm sidebars (`plugin://swarm--` OOPIF).
- **Translation Protection**: Leaves AI output, streaming thinking blocks, markdown roots, Shiki diff lines, code editors, terminals, and review comments untouched while translating nested UI buttons. Restores cleanly on uninstall.
- **In-Plugin Update Checker & Hot Reload**: Check and install updates from the Control Room header, native Appearance settings, or CLI (`npm run check-update` / `npm run update`) with a 6-hour silent cache (`autoCheckUpdate`) while preserving `config.json`, `wallpapers/`, and `fonts/`.

## 7. Powertools Suite & 3-Tab Control Room

- **Scenario Presets**: Switch between `Focus`, `Cockpit`, and `Studio` presets at the top of the Control Room, with two-step reset to defaults and direct jump links from **Settings → Appearance**.
- **Productivity Tools (`features/*.js`)**:
  - **Time-Travel Rewind (`rewindPanel`)**: Double-tap `Esc` or click native `Undo` for Conversation + Code / Conversation Only / Code Only / Cancel (`undoConfirmMode`), with async diff preview and lossless Lexical restoration.
  - **Session Branching & Inline Edit (`branchSession`, `messageEdit`)**: Fork from any assistant reply keeping the workspace, or double-click user messages to edit and resend in place.
  - **File Link Context Menu (`fileContextMenu`)**: Open locally, reveal in Explorer/Finder, copy path, open in external editor/terminal at `:line:col`, or insert `@mention` (blocks UNC paths and dangerous `.cmd` characters).
  - **Floating Task Progress Card (`taskProgressCard`)**: Draggable/dockable card aggregating tool steps, `- [x]` checklists, retry reasons, and wait timers.
  - **Extensions Dock (`headerExtensionsBar`, `sidebarExtensionsSection`)**, **Unread Title Badge (`windowUnreadTitle`)**, **Hide on Close (`hideOnClose`)**, and **Stage Auto-Collapse (`stageCollapse`, `stagePromptInjection`)**.
- **3-Tab Control Room (`sidecars/panel/`)**:
  - **Dashboard**: Background-thread JSONL telemetry, 53-week heatmap, Prompt Cache heat & TTL, cache-drop anomaly detection, model health timeline, TTFT / Streaming TPS split, 60+ classic book equivalents, LiteLLM pricing sync, Git shadow checkpoint summaries, and 5h/weekly quota tracking.
  - **Control**: Unified tuning for themes, fonts, wallpapers, HUD, Powertools, Hooks guardrails, presets, and the built-in Clawd Co-Pilot Stage.
  - **Remote & Proxy**: SSH multi-host discovery (`~/.ssh/config`) for remote `.jsonl` telemetry, plus standalone non-TUN process proxy and cold-start alerts.
