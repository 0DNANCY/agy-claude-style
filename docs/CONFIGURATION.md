# Configuration Reference (`config.json`)

Every setting can be adjusted visually in Antigravity **Settings → Appearance** or the **Control Room** tab with bidirectional sync, or edited directly in `config.json` (triggers a `<2KB` lightweight hot reload). Defaults are defined in `DEFAULT_CONFIG` in [`cdp.js`](../cdp.js) and mirrored in [`config.example.json`](../config.example.json).

---

## Themes, Apple Design, Typography & Wallpapers

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `language` | `'zh-CN'` \| `'zh-TW'` \| `'yue'` \| `'en'` \| `'ja'` | `'zh-CN'` | Global UI & Control Room language |
| `uiTheme` | `'classic'` \| `'apple'` | `'classic'` | Global design language (Classic Studio / full Apple Design) |
| `appleAccent` | `'blue'` \| `'purple'` \| `'pink'` \| `'orange'` \| `'green'` \| `'graphite'` | `'blue'` | macOS system accent in Apple Design mode |
| `appleFluid` | `boolean` | `false` | Enable WWDC fluid spring physics, layered frosted glass, and scroll depth shadows on Classic palettes (always on in Apple mode) |
| `palette` | `'obsidian'` \| `'claude'` \| `'nord'` \| `'catppuccin'` \| `'rosepine'` \| `'tokyo'` \| `'dracula'` \| `'emerald'` \| `'custom'` \| `'host'` | `'obsidian'` | Classic Studio color palette (8 dual-mode presets / custom / follow host) |
| `customTheme` | `object` (`{ base, mode, accent, canvas, sidebar, composer, bubble, fg, mutedFg, border }`) | `{}` | Custom palette tokens (`#RRGGBB` hex only; auto-derives 40+ variables) |
| `fontPreset` | `'default'` \| `'system'` \| `'pingfang'` \| `'noto-sans'` \| `'lxgw'` \| `'harmony'` \| `'serif'` \| `'custom-name'` \| `'imported'` | `'default'` | Global UI font preset |
| `fontCustomName` | `string` | `''` | Local font family name when `fontPreset = 'custom-name'` |
| `fontFile` | `string` | `''` | Imported font filename in `plugin_data/agy-claude-style/fonts/` |
| `fontWeight` | `'thin'` \| `'light'` \| `'normal'` \| `'medium'` \| `'semibold'` \| `'bold'` | `'normal'` | 6-level hierarchical font weight (200–700; protects code/icon fonts) |
| `glassEffect` | `boolean` | `true` | Liquid glass translucency for popovers, cards, composer pills, and menus |
| `wpMode` | `'off'` \| `'global'` \| `'home'` | `'off'` | Dynamic wallpaper scope |
| `wpFile` | `string` | `''` | Selected local wallpaper filename in `plugin_data/agy-claude-style/wallpapers/` |
| `wpRippleOpacity` | `integer` (`0`–`100`) | `35` | Home ASCII ripple opacity over wallpapers (`0` unmounts ripple canvas) |
| `wpOpacity` | `integer` (`5`–`100`) | `35` | Wallpaper opacity (%) |
| `wpBlur` | `integer` (`0`–`48`) | `0` | Wallpaper Gaussian blur radius (px) |
| `wpDim` | `integer` (`-50`–`85`) | `25` | Readability scrim (positive darkens, negative brightens/softens) |
| `wpSurfaceAlpha` | `integer` (`15`–`100`) | `76` | Panel/sidebar background opacity (%) in global wallpaper mode |
| `wpRate` | `integer` (`25`–`200`) | `100` | Video wallpaper playback speed (%) |
| `wpPauseBlur` | `boolean` | `true` | Auto-pause video decoding when window is unfocused/hidden |

## Home, HUD, Clawd Mascot & Reasoning

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `homeLayout` | `'studio'` \| `'classic'` \| `'off'` | `'studio'` | New-session home layout mode |
| `homeRipple` | `boolean` | `true` | Interactive ASCII matrix ripple background on home screen |
| `composerRestyle` | `boolean` | `true` | Minimalist capsule workspace bar & composer restyle |
| `logoInk` | `'accent'` \| `'foreground'` | `'accent'` | Home Antigravity logo stroke tint |
| `mascot` | `'crab'` \| `'off'` | `'crab'` | Pixel crab companion `Clawd` on the composer |
| `petMode` | `'companion'` \| `'quiet'` | `'companion'` | Clawd interaction mode (lively companion / quiet) |
| `petPersonality` | `'cozy'` \| `'tsundere'` \| `'zen'` | `'cozy'` | Clawd quote personality |
| `petAccessory` | `string` (`'auto'` / `'none'` / accessory ID) | `'auto'` | Equipped SVG wardrobe accessory |
| `inlineStats` | `boolean` | `true` | Inline session stats & corner remaining-capacity ring |
| `ringMode` | `'context'` \| `'quota'` | `'context'` | Corner ring mode (context remaining vs. model quota remaining) |
| `quotaCycleMode` | `'auto'` \| `'5h'` \| `'weekly'` | `'auto'` | Quota cycle display (lowest-of-both / 5-hour / weekly) |
| `turnBadges` | `boolean` | `true` | Per-turn Token badges below each AI reply |
| `hudTopBar` | `boolean` | `false` | Composer top context progress bar |
| `hudBottomBar` | `boolean` | `false` | Composer bottom detailed HUD telemetry bar |
| `hudRimProgress` | `boolean` | `false` | Composer border wrap-around progress bar |
| `hudRimSource` | `'auto'` \| `'context'` \| `'quota'` | `'auto'` | Rim progress data source |
| `hudFooterChip` | `boolean` | `false` | Bottom bar remaining-capacity chip |
| `hudCompact` | `boolean` | `false` | Compact Token HUD layout |
| `effortSliderStyle` | `'claude'` \| `'chatgpt'` \| `'liangwufeng'` | `'claude'` | Effort slider style |
| `effortAccent` | `boolean` | `true` | Blue-violet effort gradient in Claude mode |
| `performanceBackdrop` | `'card'` \| `'page'` \| `'off'` | `'card'` | 31-frame portrait backdrop scope in Liang Wufeng mode |
| `smoothCaret` | `boolean` | `true` | Smooth interpolated typing caret (zero layout reads when unfocused) |
| `sidebarRestyle` | `boolean` | `true` | Claude-style sidebar tree guides & active-session pill |
| `sidebarCompact` | `boolean` | `false` | Compact sidebar row spacing |
| `sidebarFoldEmpty` | `boolean` | `true` | Collapse "No conversations yet" placeholders by default |
| `compactChatLayout` | `boolean` | `false` | Compact chat messages, cards, and header spacing |
| `placeholderStyle` | `'studio'` \| `'host'` | `'studio'` | Composer placeholder text style |

## Powertools, Hooks Guardrails, Proxy & Daemon

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `stageCollapse` | `boolean` | `true` | Render-layer inline stage progress & auto-collapse after turn completion |
| `stagePromptInjection` | `boolean` | `false` | Append `agy_cs_stage_updates` prompt rule (default off; see below) |
| `windowUnreadTitle` | `boolean` | `true` | Show unread/approval count badge in window title for background sessions |
| `rewindPanel` | `boolean` | `true` | Time-travel rewind bar & native Undo confirmation (supports double-Esc) |
| `undoConfirmMode` | `'picker'` \| `'auto-conversation'` \| `'auto-both'` | `'picker'` | Undo confirmation behavior |
| `branchSession` | `boolean` | `true` | Show "Fork conversation from here" button on assistant replies |
| `messageEdit` | `boolean` | `true` | Double-click or click edit on user messages to fork and resend in place |
| `fileContextMenu` | `boolean` | `true` | Quick-action & external editor/terminal menu on file references |
| `taskProgressCard` | `boolean` | `true` | Draggable/dockable floating task steps & checklist card |
| `headerExtensionsBar` | `boolean` | `true` | Pin favorite extension sidebars to the top header bar |
| `sidebarExtensionsSection` | `boolean` | `true` | Show "Installed Extensions" collapsible group in the left sidebar |
| `pinnedHeaderExtensions` | `string[]` | `[]` | Extension IDs pinned to the header bar |
| `pinnedSidebarExtensions` | `string[]` | `[]` | Extension IDs pinned to the sidebar section |
| `sidebarExtensionsExpanded` | `boolean` | `false` | Whether the sidebar extensions group is expanded by default |
| `hideOnClose` | `boolean` | `true` | Hide window instead of quitting when clicking the close button |
| `loopBreakerEnabled` | `boolean` | `true` | Enable official Hooks loop-breaker guardrail |
| `loopBreakerThreshold` | `integer` (`2`–`10`) | `3` | Consecutive identical tool errors before pausing retries |
| `gitShadowCheckpoint` | `boolean` | `true` | Non-invasive `git stash create` dangling tree snapshot before turns |
| `hookInlineStatus` | `boolean` | `false` | 0-token Hooks inline status & test red-to-green bar in composer |
| `sshRemoteStats` | `boolean` | `false` | Aggregate remote SSH workstation JSONL telemetry in Dashboard |
| `sshHost` | `string` | `''` | `~/.ssh/config` host alias or safe hostname |
| `proxyEnabled` | `boolean` | `false` | Enable standalone non-TUN process proxy env vars on launch/relaunch |
| `proxyUrl` | `string` | `''` | Local proxy URL (e.g. `http://127.0.0.1:7890`) |
| `proxyBypass` | `string` | `'localhost,127.0.0.1,::1'` | Proxy bypass list (always preserves loopback for CDP) |
| `proxyForceHttp1` | `boolean` | `true` | Inject `GODEBUG=http2client=0` to prevent HTTP/2 drops on some proxies |
| `proxyColdStartAlert` | `boolean` | `true` | Alert when proxy is not ready on cold start |
| `autoRelaunchWithCdp` | `boolean` | `false` | Auto-relaunch Antigravity 2.33.0+ with `--remote-debugging-port=0` when idle |
| `autoCheckUpdate` | `boolean` | `true` | Silently check GitHub Releases every 6h when opening Control Room / Appearance |
| `pollIntervalMs` | `integer` (`250`–`60000`, UI min `1000`) | `2500` | UI telemetry polling interval (ms) |

---

<a id="stage-prompt-injection"></a>
## Transparency Note: Stage Progress Prompt Injection (`stagePromptInjection`)

UI collapse and prompt injection are strictly decoupled:

- **`stageCollapse` (default `true`)**: Purely frontend rendering — displays stage logs inline and collapses tool/stage groups when a turn finishes, without modifying any prompt sent to the model.
- **`stagePromptInjection` (default `false`)**: Only when explicitly enabled does the plugin hook Antigravity's send pipeline to set `noToolExplanation` / `noToolSummary` to `false` and append the following `agy_cs_stage_updates` section to `CascadeConfig.plannerConfig.promptSectionCustomizationConfig.appendPromptSections`:

```text
During this task, communicate brief visible progress updates in the user-facing response alongside tool calls. Before the first substantial tool action, write one concise sentence explaining the immediate next action and its purpose. After a meaningful finding, change of direction, or a few execution steps, write one or two concise sentences stating the result and next action. These are intermediate updates, not final answers: continue executing the task after each update. Do not narrate every command. Do not put updates only in private thinking, tool summaries, task artifacts, or notify_user. Use the user language. Never invent progress or expose private reasoning.
```

Appending ~100 words slightly increases input context and intermediate output tokens. Leave it off for zero extra token overhead, or toggle it anytime in **Settings → Appearance** or the **Control Room**.
