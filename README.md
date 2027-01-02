# AGY Claude Style

<img align="right" src="assets/sticker-logo.png" alt="AGY Claude Style" width="175" />

English | [简体中文](README.zh_CN.md)

A UI restyling, Apple Design fluid theme, dynamic wallpaper, 5-language localization, Token HUD, and pixel crab companion plugin for **Google Antigravity**, built on the native plugin host and built-in CDP with zero modifications to original files.

<p>
  <a href="https://github.com/0DNANCY/agy-claude-style/releases"><img src="https://img.shields.io/badge/Version-v5.0.4-1D6FE8?style=flat&logo=github" alt="Version: v5.0.4" /></a>
  <a href="docs/INSTALL.md"><img src="https://img.shields.io/badge/Platform-Win%20%7C%20macOS%20%7C%20Linux-4D6BFE?style=flat" alt="Platform: Windows | macOS | Linux" /></a>
  <a href="docs/FEATURES.md#6-5-language-i18n--online-upgrade"><img src="https://img.shields.io/badge/i18n-5%20Languages-D97757?style=flat" alt="i18n: 5 Languages" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-E2844F?style=flat" alt="License: MIT" /></a>
</p>

<br clear="right" />

## Features

1. **Dual themes & fluid motion** — Switch between Classic Studio (8 dark/light presets + custom 8-token workshop) and Apple Design (6 macOS accents) with standalone `appleFluid` spring physics.
2. **Typography Studio** — 7 cross-platform presets, local font name or `.ttf`/`.otf`/`.woff2`/`.woff` import, and 6-level hierarchical font weights while protecting code and icon fonts.
3. **Local dynamic wallpapers & studio polish** — Video/image wallpapers (`off`, `global`, or `home`), interactive ASCII ripple background, minimalist composer, smooth caret, and sidebar tree guides.
4. **Effort slider & passive Token HUD** — 3 interactive effort slider styles (`claude`, `chatgpt`, `liangwufeng`), corner context/quota ring, and per-turn token badges fed by already-loaded client snapshots.
5. **Lifecycle Hooks guardrails** — Fail-open loop breaker for runaway tool retries, non-invasive Git shadow checkpoints (`git stash create`), and test red-to-green detection.
6. **5-language i18n & online updates** — Live switching across `zh-CN`, `zh-TW`, `yue`, `en`, and `ja` with AI output/diff protection, plus in-plugin update checks that preserve user config and media.
7. **Powertools, Control Room & Clawd** — Time-travel rewind, session branching, inline message edit, file context menu, task progress card, 3-tab Control Room, and the interactive pixel crab **Clawd** (19 animations, works even without CDP).

> **Note:** Quota UI reflects snapshots already loaded by the Antigravity client (verify directly in **Settings → Models**). Optional stage prompt injection (`stagePromptInjection`) is **off by default** — see [Configuration](docs/CONFIGURATION.md#stage-prompt-injection) for the exact text.

## Quick Start

One-line install or upgrade fetches the latest official release, verifies `SHA256SUMS.txt`, and preserves your `config.json`, `wallpapers/`, and `fonts/`. Restart Antigravity afterward.

**Windows (PowerShell)**

```powershell
# Install / Upgrade
irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex

# Uninstall
& ([scriptblock]::Create((irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1))) -Uninstall
```

**macOS / Linux (Bash)**

```bash
# Install / Upgrade
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash

# Uninstall
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash -s -- --uninstall
```

See [Installation Guide](docs/INSTALL.md) for Antigravity 2.33.0+ CDP setup, Windows non-TUN proxy options, offline SHA-256 verification, and local developer CLI commands.

## Documentation

| Document | Contents |
| --- | --- |
| [Features](docs/FEATURES.md) | Detailed breakdown of themes, typography, wallpapers, HUD, Hooks, Powertools, and Control Room |
| [Configuration](docs/CONFIGURATION.md) | Complete `config.json` reference and `stagePromptInjection` transparency note |
| [Installation & Proxy](docs/INSTALL.md) | Requirements, CDP enablement, Windows proxy tips, offline install, and CLI |
| [Clawd Care Guide](docs/CLAWD.md) | Pixel mood gallery, interactions, Easter eggs, wardrobe, and all 19 animations |
| [Architecture & Dev](docs/ARCHITECTURE.md) | Technical internals, security boundaries, project layout, testing, and CI/Release |
| [Changelog](CHANGELOG.md) | Version release history |

## Credits

- Inspired by and partially derived from [Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- Effort slider styles from [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider) and [mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- Community contributions from [@zhyan0603](https://github.com/zhyan0603) ([PR #13](https://github.com/0DNANCY/agy-claude-style/pull/13)), [@NoFires](https://github.com/NoFires) ([PR #19](https://github.com/0DNANCY/agy-claude-style/pull/19)), and [@liuhaodongliu990-cmyk](https://github.com/liuhaodongliu990-cmyk) ([PR #21](https://github.com/0DNANCY/agy-claude-style/pull/21))

## License

Licensed under the [MIT License](LICENSE).
