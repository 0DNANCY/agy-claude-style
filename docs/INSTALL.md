# Installation, CDP & Proxy Guide

Detailed setup instructions, offline installation steps, CDP requirements, and Windows proxy configuration.

---

## Requirements

- **Google Antigravity Desktop**: Once enabled, the native plugin host connects internally to Antigravity's built-in CDP debug port via `Antigravity/DevToolsActivePort` (or explicit `AG_CDP_PORT`):
  - Windows: `%APPDATA%\Antigravity\DevToolsActivePort`
  - macOS: `~/Library/Application Support/Antigravity/DevToolsActivePort`
  - Linux: `${XDG_CONFIG_HOME:-~/.config}/Antigravity/DevToolsActivePort`
- **No External Node.js Needed (Desktop Users)**: The Control Room (`sidecars/panel/main.mjs`) and internal CDP injector run on Antigravity Desktop's bundled Electron Node runtime.
- **macOS / Linux Installer Prerequisites**: Bash, Python 3 or Node.js for JSON parsing, and `unzip` or Python 3 for ZIP extraction.
- **Node.js >= 22**: Required only for running tests, the developer CLI, or building release archives.

## Enabling CDP on Antigravity 2.33.0+

Antigravity disables CDP by default on version 2.33.0+.

- Wait for your current task to finish and save your edits, then confirm the relaunch prompt in the Claude Style Control Room (or launch Antigravity manually with `--remote-debugging-port=0`).
- `autoRelaunchWithCdp` defaults to `false`. When enabled, the plugin only relaunches automatically when local state confirms no task is running.

## Windows Non-TUN / Process-Level Proxy Tips

No configuration is needed for TUN or direct connections. If you rely on a process-level proxy on Windows:

- **Option A — Built-in Control Room Proxy (Recommended)**: Enable **Standalone Proxy** in the Control Room. Relaunches automatically inject `--proxy-server`, `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`, `GODEBUG=http2client=0`, and `NODE_USE_ENV_PROXY=1`.
- **Option B — External Proxy Launcher** (e.g., `antigravity-proxy-fix` / `Antigravity-Proxy.cmd`):
  - Add `set NODE_USE_ENV_PROXY=1` and `set NO_PROXY=localhost,127.0.0.1,::1`, and forward `%*` to `Antigravity.exe` so `--remote-debugging-port=0` is preserved.
  - Existing `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`, and `NODE_USE_ENV_PROXY` values are preserved on CDP relaunch.
  - Optionally set `AGY_CLAUDE_STYLE_LAUNCH_CMD` to your custom launcher path (`.exe`, `.cmd`, `.bat`, or `.ps1`) so relaunches always invoke it.

## Why the One-Line Installer Is Safe

- **Immutable Release Source**: Fetches from official GitHub Releases rather than a mutable branch.
- **Stream-Truncation Guard**: `install.sh` wraps all logic inside `main "$@"` on the final line so a partial download never half-executes.
- **Integrity & Manifest Checks**: Enforces HTTPS/TLS 1.2+, verifies `SHA256SUMS.txt`, validates `plugin.json`, blocks Zip-Slip / symlinks / oversized archives, and swaps directories atomically while preserving `config.json`, `wallpapers/`, and `fonts/`.

## Offline Install & Manual SHA-256 Verification

Download `agy-claude-style-vX.Y.Z.zip`, `install.sh` / `install.ps1`, and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/0DNANCY/agy-claude-style/releases), verify checksums, and run:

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

## Developer Local CLI

```bash
git clone https://github.com/0DNANCY/agy-claude-style.git
cd agy-claude-style
npm run setup          # Deploy & enable native plugin
npm run status         # Inspect install status
npm run check-update   # Check GitHub Releases
npm run update         # Update in place
npm run uninstall      # Remove plugin
```

Restart Antigravity after installing, upgrading, or uninstalling.
