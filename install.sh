#!/usr/bin/env bash
# AGY Claude Style - macOS and Linux installer, updater and uninstaller.
# Run directly or via: curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash
set -euo pipefail

PLUGIN_NAME="agy-claude-style"
SIDECAR_NAME="agy-claude-style/panel"
REPO_OWNER="0DNANCY"
REPO_NAME="agy-claude-style"
LEGACY_LAUNCH_AGENT="io.github.0dnancy.agy-claude-style"

MODE="install"
REQ_VERSION=""
INSTALL_DIR=""
ARCHIVE_PATH=""
SOURCE_DIR=""
OUT_FILE=""
JSON_OUT=0
SILENT=0
GEMINI_DIR=""
PLUGIN_DATA_DIR=""
AG_CONFIG_PATH=""
JSON_BIN="none"
CURL_HTTPS_FLAGS=(-fsSL)

is_sandbox() {
  [ -n "${AGY_CS_TEST_SYSTEM_ROOT:-}" ]
}

resolve_gemini_dir() {
  if [ -n "${AGY_CS_TEST_SYSTEM_ROOT:-}" ]; then
    printf '%s/.gemini' "${AGY_CS_TEST_SYSTEM_ROOT%/}"
    return
  fi
  if [ -n "${ANTIGRAVITY_GEMINI_DIR:-}" ]; then
    printf '%s' "${ANTIGRAVITY_GEMINI_DIR%/}"
    return
  fi
  printf '%s/.gemini' "$HOME"
}

resolve_legacy_dir() {
  if [ -n "${AGY_CS_TEST_SYSTEM_ROOT:-}" ]; then
    printf '%s/LegacyAppSupport/%s' "${AGY_CS_TEST_SYSTEM_ROOT%/}" "$PLUGIN_NAME"
  elif [ "$(uname -s)" = "Darwin" ]; then
    printf '%s/Library/Application Support/%s' "$HOME" "$PLUGIN_NAME"
  else
    printf '%s/%s' "${XDG_CONFIG_HOME:-$HOME/.config}" "$PLUGIN_NAME"
  fi
}

json_tool() {
  if command -v python3 >/dev/null 2>&1; then
    echo "python3"
  elif command -v node >/dev/null 2>&1; then
    echo "node"
  else
    echo "none"
  fi
}

strip_deprecated_copy_config() {
  local src="$1" dst="$2"
  mkdir -p "$(dirname "$dst")"
  if [ "$JSON_BIN" = "python3" ]; then
    python3 - "$src" "$dst" <<'PY' 2>/dev/null || return 1
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
with open(src, 'r', encoding='utf-8') as f:
    data = json.load(f)
if not isinstance(data, dict):
    sys.exit(1)
data.pop('exitOnHostClose', None)
tmp = f"{dst}.tmp.{os.getpid()}"
with open(tmp, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')
os.replace(tmp, dst)
PY
    return $?
  elif [ "$JSON_BIN" = "node" ]; then
    node - "$src" "$dst" <<'JS' 2>/dev/null || return 1
const fs = require('fs');
const [src, dst] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(src, 'utf8'));
if (!data || typeof data !== 'object' || Array.isArray(data)) process.exit(1);
delete data.exitOnHostClose;
const tmp = `${dst}.tmp.${process.pid}`;
fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
fs.renameSync(tmp, dst);
JS
    return $?
  else
    cp "$src" "$dst"
    return 0
  fi
}

read_plugin_enabled() {
  [ -f "$AG_CONFIG_PATH" ] || { echo "false"; return; }
  if [ "$JSON_BIN" = "python3" ]; then
    python3 - "$AG_CONFIG_PATH" "$PLUGIN_NAME" <<'PY' 2>/dev/null || echo "false"
import json, sys
try:
    with open(sys.argv[1], 'r', encoding='utf-8') as f:
        doc = json.load(f)
    entry = (doc.get('plugins') or {}).get(sys.argv[2])
    if isinstance(entry, bool):
        print('true' if entry else 'false')
    elif isinstance(entry, dict):
        print('true' if entry.get('enabled', True) else 'false')
    else:
        print('false')
except Exception:
    print('false')
PY
  elif [ "$JSON_BIN" = "node" ]; then
    node - "$AG_CONFIG_PATH" "$PLUGIN_NAME" <<'JS' 2>/dev/null || echo "false"
const fs = require('fs');
try {
  const doc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const e = doc?.plugins?.[process.argv[3]];
  if (typeof e === 'boolean') console.log(e ? 'true' : 'false');
  else if (e && typeof e === 'object') console.log(e.enabled === false ? 'false' : 'true');
  else console.log('false');
} catch { console.log('false'); }
JS
  else
    grep -q "\"$PLUGIN_NAME\"" "$AG_CONFIG_PATH" && echo "true" || echo "false"
  fi
}

set_plugin_enabled_in_config() {
  local enable="$1"
  if [ "$enable" != "true" ] && [ ! -f "$AG_CONFIG_PATH" ]; then
    return 0
  fi
  mkdir -p "$(dirname "$AG_CONFIG_PATH")"
  if [ "$JSON_BIN" = "python3" ]; then
    python3 - "$AG_CONFIG_PATH" "$PLUGIN_NAME" "$enable" <<'PY'
import json, os, sys
cfg_path, plugin_name, enable_str = sys.argv[1], sys.argv[2], sys.argv[3]
enable = enable_str == 'true'
doc = {}
if os.path.exists(cfg_path):
    try:
        with open(cfg_path, 'r', encoding='utf-8') as f:
            parsed = json.load(f)
        if isinstance(parsed, dict):
            doc = parsed
    except Exception:
        doc = {}
if not isinstance(doc.get('plugins'), dict):
    doc['plugins'] = {}
if enable:
    entry = doc['plugins'].get(plugin_name)
    if not isinstance(entry, dict):
        entry = {}
    entry['enabled'] = True
    doc['plugins'][plugin_name] = entry
else:
    doc['plugins'].pop(plugin_name, None)
tmp = f"{cfg_path}.tmp.{os.getpid()}"
with open(tmp, 'w', encoding='utf-8') as f:
    json.dump(doc, f, ensure_ascii=False, indent=2)
    f.write('\n')
os.replace(tmp, cfg_path)
PY
  elif [ "$JSON_BIN" = "node" ]; then
    node - "$AG_CONFIG_PATH" "$PLUGIN_NAME" "$enable" <<'JS'
const fs = require('fs');
const [cfgPath, pluginName, enableStr] = process.argv.slice(2);
const enable = enableStr === 'true';
let doc = {};
if (fs.existsSync(cfgPath)) {
  try {
    const p = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (p && typeof p === 'object' && !Array.isArray(p)) doc = p;
  } catch {}
}
if (!doc.plugins || typeof doc.plugins !== 'object' || Array.isArray(doc.plugins)) doc.plugins = {};
if (enable) {
  const prev = doc.plugins[pluginName];
  const entry = prev && typeof prev === 'object' && !Array.isArray(prev) ? { ...prev } : {};
  entry.enabled = true;
  doc.plugins[pluginName] = entry;
} else {
  delete doc.plugins[pluginName];
}
const tmp = `${cfgPath}.tmp.${process.pid}`;
fs.writeFileSync(tmp, JSON.stringify(doc, null, 2) + '\n', 'utf8');
fs.renameSync(tmp, cfgPath);
JS
  else
    if [ "$enable" = "true" ] && [ ! -f "$AG_CONFIG_PATH" ]; then
      printf '{\n  "plugins": {\n    "%s": {\n      "enabled": true\n    }\n  }\n}\n' "$PLUGIN_NAME" > "$AG_CONFIG_PATH"
    fi
  fi
}

cleanup_legacy_artifacts() {
  local cleaned="false"
  local plist app_path legacy_dir
  if [ -n "${AGY_CS_TEST_SYSTEM_ROOT:-}" ]; then
    plist="${AGY_CS_TEST_SYSTEM_ROOT%/}/LaunchAgents/${LEGACY_LAUNCH_AGENT}.plist"
    app_path="${AGY_CS_TEST_SYSTEM_ROOT%/}/Applications/Antigravity (AGY Claude Style).app"
  else
    plist="${HOME}/Library/LaunchAgents/${LEGACY_LAUNCH_AGENT}.plist"
    app_path="${HOME}/Applications/Antigravity (AGY Claude Style).app"
  fi
  if [ -f "$plist" ]; then
    if ! is_sandbox && command -v launchctl >/dev/null 2>&1; then
      launchctl unload -w "$plist" >/dev/null 2>&1 || true
    fi
    rm -f "$plist" && cleaned="true"
  fi
  if [ -d "$app_path" ]; then
    rm -rf "$app_path" && cleaned="true"
  fi
  legacy_dir="$(resolve_legacy_dir)"
  if [ -d "$legacy_dir" ] && [ "$legacy_dir" != "$INSTALL_DIR" ]; then
    rm -rf "$legacy_dir" && cleaned="true"
  fi
  for f in agy-claude-style-watcher manifest.json .install-mode .watch.pid; do
    if [ -e "${INSTALL_DIR}/${f}" ]; then
      rm -f "${INSTALL_DIR}/${f}" && cleaned="true"
    fi
  done
  echo "$cleaned"
}

read_installed_version() {
  local pj="${INSTALL_DIR}/plugin.json"
  [ -f "$pj" ] || { echo ""; return; }
  if [ "$JSON_BIN" = "python3" ]; then
    python3 -c "import json,sys; print(json.load(open(sys.argv[1],encoding='utf-8')).get('version',''))" "$pj" 2>/dev/null || true
  elif [ "$JSON_BIN" = "node" ]; then
    node -e "console.log(JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).version||'')" "$pj" 2>/dev/null || true
  fi
}

extract_zip_safe() (
  set -euo pipefail
  local zip_path="$1" dest_dir="$2"
  if [ "$(wc -c < "$zip_path")" -gt 67108864 ]; then
    echo '[!] Plugin archive is too large' >&2
    return 1
  fi
  mkdir -p "$dest_dir"
  local tmp_extract
  tmp_extract="$(mktemp -d)"
  trap 'rm -rf "$tmp_extract"' EXIT
  if [ "$JSON_BIN" = "python3" ]; then
    python3 - "$zip_path" "$tmp_extract" <<'PY'
import pathlib, stat, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    seen = set()
    size = 0
    for item in archive.infolist():
        path = pathlib.PurePosixPath(item.filename)
        key = str(path).casefold()
        size += item.file_size
        if (path.is_absolute() or ".." in path.parts or "\\" in item.filename or ":" in item.filename
                or stat.S_ISLNK(item.external_attr >> 16) or key in seen or size > 128 * 1024 * 1024):
            raise SystemExit("Unsafe, duplicate or oversized archive entry")
        seen.add(key)
    archive.extractall(sys.argv[2])
PY
  elif command -v unzip >/dev/null 2>&1; then
    local total
    total="$(unzip -l "$zip_path" | awk 'END {print $1}')"
    [[ "$total" =~ ^[0-9]+$ ]] && [ "$total" -le 134217728 ] || return 1
    if unzip -Z -l "$zip_path" | awk '/^l/ {links=1} END {exit !links}'; then return 1; fi
    unzip -Z1 "$zip_path" | awk '/(^\/|(^|\/)\.\.(\/|$)|[:\\])/ {exit 1}'
    unzip -n -q "$zip_path" -d "$tmp_extract"
  else
    echo "[!] Neither unzip nor python3 is available to extract $zip_path" >&2
    exit 1
  fi
  local src_root="$tmp_extract"
  if [ ! -f "${src_root}/plugin.json" ]; then
    local sub_count
    sub_count="$(find "$tmp_extract" -mindepth 1 -maxdepth 1 -type d | wc -l | tr -d ' ')"
    if [ "$sub_count" = "1" ]; then
      local only_dir
      only_dir="$(find "$tmp_extract" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
      if [ -f "${only_dir}/plugin.json" ]; then
        src_root="$only_dir"
      fi
    fi
  fi
  copy_source_dir "$src_root" "$dest_dir"
)

copy_source_dir() {
  local src="$1" dst="$2"
  mkdir -p "$dst"
  local count=0
  while IFS= read -r -d '' file; do
    local rel="${file#${src%/}/}"
    case "$rel" in
      .git/*|dist/*|node_modules/*|installer/*|test/*|wallpapers/*|fonts/*|*/.DS_Store|.DS_Store|Thumbs.db|.watch.pid|watch.log|config.json)
        continue
        ;;
    esac
    local target="${dst%/}/${rel}"
    mkdir -p "$(dirname "$target")"
    cp -f "$file" "$target"
    count=$((count + 1))
  done < <(find "${src%/}" -type f -print0)
  echo "$count"
}

resolve_release_version() {
  local tag="$REQ_VERSION"
  if [ -z "$tag" ]; then
    local body=""
    if body="$(curl "${CURL_HTTPS_FLAGS[@]}" --max-time 15 -H 'User-Agent: agy-claude-style-installer' \
      "https://api.github.com/repos/$REPO_OWNER/$REPO_NAME/releases/latest" 2>/dev/null)" && [ -n "$body" ]; then
      case "$JSON_BIN" in
        python3) tag="$(printf '%s' "$body" | python3 -c 'import json,sys; print(json.load(sys.stdin)["tag_name"])' 2>/dev/null || true)" ;;
        node) tag="$(printf '%s' "$body" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).tag_name)' 2>/dev/null || true)" ;;
      esac
    fi
    if [ -z "$tag" ]; then
      local effective_url=""
      effective_url="$(curl "${CURL_HTTPS_FLAGS[@]}" --max-time 15 -H 'User-Agent: agy-claude-style-installer' \
        -o /dev/null -w '%{url_effective}' "https://github.com/$REPO_OWNER/$REPO_NAME/releases/latest" 2>/dev/null || true)"
      if [[ "$effective_url" == */releases/tag/* ]]; then
        tag="${effective_url##*/}"
      fi
    fi
    if [ -z "$tag" ]; then
      echo '[!] Failed to resolve latest release version. Set --version explicitly.' >&2
      return 1
    fi
  fi
  if [[ ! "$tag" =~ ^v?[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]]; then
    echo '[!] Invalid release version' >&2
    return 1
  fi
  printf '%s\n' "${tag#v}"
}

install_verified_payload() (
  set -euo pipefail
  local parent target work stage previous lock archive asset release expected checksums actual count manifest_name
  parent="$(dirname "$INSTALL_DIR")"
  mkdir -p "$parent"
  parent="$(cd -P "$parent" && pwd)"
  target="$parent/$(basename "$INSTALL_DIR")"
  if [ "$target" = '/' ] || [ "$target" = '//' ] || [ "$target" = "$parent/." ] || [ "$target" = "$parent/.." ]; then
    echo '[!] Unsafe plugin installation directory' >&2
    return 1
  fi
  work="$parent/.$(basename "$target").update"
  mkdir -p "$work"
  [ ! -L "$work" ] || return 1
  lock="$work/lock"
  if ! (set -C; printf '%s\n' "$$" > "$lock") 2>/dev/null; then
    local recovery="$lock.recovery" owner
    (set -C; printf '%s\n' "$$" > "$recovery") 2>/dev/null || return 1
    owner="$(cat "$lock" || true)"
    if [[ ! "$owner" =~ ^[0-9]+$ ]] || [ "$owner" -le 0 ] || kill -0 "$owner" 2>/dev/null; then
      rm -f "$recovery"
      echo '[!] Another plugin installation is in progress' >&2
      return 1
    fi
    rm -f "$lock"
    (set -C; printf '%s\n' "$$" > "$lock") || { rm -f "$recovery"; return 1; }
    rm -f "$recovery"
  fi
  previous="$work/previous"
  stage=''
  archive=''
  cleanup_install() {
    local status=$?
    if [ ! -e "$target" ] && [ -d "$previous" ]; then mv "$previous" "$target" || true; fi
    if [ -n "$stage" ] && [ -d "$stage" ]; then rm -rf "$stage"; fi
    rm -f "$lock"
    return "$status"
  }
  trap cleanup_install EXIT
  if [ ! -e "$target" ] && [ -d "$previous" ]; then mv "$previous" "$target"; fi
  if [ -e "$target" ]; then
    if [ -L "$target" ] || [ ! -d "$target" ] || [ -e "$target/.git" ]; then
      echo '[!] Unsafe plugin installation directory' >&2
      return 1
    fi
    if [ -n "$(ls -A "$target")" ]; then
      manifest_name="$(read_manifest_field "$target" name)"
      if [ "$manifest_name" != "$PLUGIN_NAME" ]; then
        echo '[!] Refusing to replace an unrelated directory' >&2
        return 1
      fi
    fi
  fi
  if [ -d "$previous" ]; then rm -rf "$previous"; fi
  stage="$(mktemp -d "$work/stage-XXXXXX")"
  expected="${REQ_VERSION#v}"
  if [ -n "$SOURCE_DIR" ]; then
    count="$(copy_source_dir "$SOURCE_DIR" "$stage")"
  else
    archive="$ARCHIVE_PATH"
    if [ -z "$archive" ]; then
      expected="$(resolve_release_version)"
      asset="agy-claude-style-v$expected.zip"
      release="https://github.com/$REPO_OWNER/$REPO_NAME/releases/download/v$expected"
      checksums="$(curl "${CURL_HTTPS_FLAGS[@]}" --max-time 30 --max-filesize 65536 "$release/SHA256SUMS.txt")"
      local sha
      sha="$(printf '%s\n' "$checksums" | awk -v name="$asset" '$2 == name || $2 == "*" name {print tolower($1)}')"
      if [[ ! "$sha" =~ ^[a-f0-9]{64}$ ]]; then
        echo '[!] Official release checksum is missing or ambiguous' >&2
        return 1
      fi
      archive="$stage/$asset"
      curl "${CURL_HTTPS_FLAGS[@]}" --max-time 60 --max-filesize 67108864 "$release/$asset" -o "$archive"
      if command -v sha256sum >/dev/null 2>&1; then
        actual="$(sha256sum "$archive" | awk '{print $1}')"
      else
        actual="$(shasum -a 256 "$archive" | awk '{print $1}')"
      fi
      if [ "$actual" != "$sha" ]; then
        echo '[!] Release SHA-256 verification failed' >&2
        return 1
      fi
    fi
    count="$(extract_zip_safe "$archive" "$stage")"
    case "$archive" in "$stage/"*) rm -f "$archive" ;; esac
  fi
  local incoming_version
  incoming_version="$(read_manifest_field "$stage" version)"
  if [ "$(read_manifest_field "$stage" name)" != "$PLUGIN_NAME" ] || [ -z "$incoming_version" ] ||
     { [ -n "$expected" ] && [ "$incoming_version" != "$expected" ]; }; then
    echo '[!] Plugin manifest does not match the selected version' >&2
    return 1
  fi
  local file
  for file in mcp_config.json plugin/mcp-host.js cdp.js inject.js ui-runtime.js sidecars/panel/sidecar.json sidecars/panel/main.mjs; do
    [ -f "$stage/$file" ] || { echo "[!] Missing plugin file $file" >&2; return 1; }
  done
  for file in config.json wallpapers fonts; do
    if [ -e "$target/$file" ] && [ ! -L "$target/$file" ] && [ ! -e "$stage/$file" ]; then
      cp -R "$target/$file" "$stage/$file"
    fi
  done
  if [ -d "$target" ]; then mv "$target" "$previous" || return 1; fi
  mv "$stage" "$target" || return 1
  if [ -d "$previous" ]; then rm -rf "$previous" || true; fi
  printf '%s\n' "$count"
)

read_manifest_field() {
  local manifest="$1/plugin.json" field="$2"
  case "$JSON_BIN" in
    python3) python3 -c 'import json,sys; print(json.load(open(sys.argv[1],encoding="utf-8")).get(sys.argv[2],""))' "$manifest" "$field" ;;
    node) node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))[process.argv[2]]||"")' "$manifest" "$field" ;;
    *) echo '[!] A JSON parser is required to verify the plugin manifest' >&2; return 1 ;;
  esac
}

emit_json_out() {
  local json_text="$1"
  if [ -n "$OUT_FILE" ]; then
    mkdir -p "$(dirname "$OUT_FILE")"
    printf '%s\n' "$json_text" > "$OUT_FILE"
  fi
}

require_arg() {
  if [ "$#" -lt 2 ] || [ -z "${2:-}" ]; then
    echo "[!] Missing value for $1" >&2
    exit 1
  fi
}

main() {
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --uninstall|uninstall) MODE="uninstall"; shift ;;
      --status|status) MODE="status"; shift ;;
      --version) require_arg "$@"; REQ_VERSION="$2"; shift 2 ;;
      --install-dir) require_arg "$@"; INSTALL_DIR="$2"; shift 2 ;;
      --archive) require_arg "$@"; ARCHIVE_PATH="$2"; shift 2 ;;
      --source-dir) require_arg "$@"; SOURCE_DIR="$2"; shift 2 ;;
      --out) require_arg "$@"; OUT_FILE="$2"; shift 2 ;;
      --json) JSON_OUT=1; shift ;;
      --silent|-s) SILENT=1; shift ;;
      *) shift ;;
    esac
  done

  GEMINI_DIR="$(resolve_gemini_dir)"
  [ -n "$INSTALL_DIR" ] || INSTALL_DIR="${GEMINI_DIR}/config/plugins/${PLUGIN_NAME}"
  PLUGIN_DATA_DIR="${GEMINI_DIR}/antigravity/plugin_data/${PLUGIN_NAME}"
  AG_CONFIG_PATH="${GEMINI_DIR}/config/config.json"
  JSON_BIN="$(json_tool)"
  if command -v curl >/dev/null 2>&1 && { curl --help all 2>/dev/null | grep -q -- '--proto' || curl --help 2>/dev/null | grep -q -- '--proto'; }; then
    CURL_HTTPS_FLAGS=(--proto '=https' --tlsv1.2 -fsSL)
  else
    CURL_HTTPS_FLAGS=(-fsSL)
  fi

  if [ "$MODE" = "status" ]; then
    INSTALLED="false"
    [ -f "${INSTALL_DIR}/plugin.json" ] && INSTALLED="true"
    VER="$(read_installed_version)"
    ENABLED="$(read_plugin_enabled)"
    HAS_CFG="false"; [ -f "${PLUGIN_DATA_DIR}/config.json" ] && HAS_CFG="true"
    HAS_WP="false"; [ -d "${PLUGIN_DATA_DIR}/wallpapers" ] && HAS_WP="true"
    JSON_PAYLOAD="{\"ok\":true,\"mode\":\"status\",\"installed\":${INSTALLED},\"installedVersion\":\"${VER}\",\"pluginEnabled\":${ENABLED},\"installDir\":\"${INSTALL_DIR}\",\"pluginDataDir\":\"${PLUGIN_DATA_DIR}\",\"hasConfig\":${HAS_CFG},\"hasWallpapersDir\":${HAS_WP}}"
    emit_json_out "$JSON_PAYLOAD"
    if [ "$SILENT" -eq 0 ]; then
      if [ "$JSON_OUT" -eq 1 ]; then
        printf '%s\n' "$JSON_PAYLOAD"
      else
        echo "AGY Claude Style: ${INSTALLED} (version=${VER:-none}, enabled=${ENABLED})"
        echo "  Plugin Dir: ${INSTALL_DIR}"
        echo "  Data Dir:   ${PLUGIN_DATA_DIR}"
      fi
    fi
    return 0
  fi

  if [ "$MODE" = "uninstall" ]; then
    set_plugin_enabled_in_config "false"
    LEGACY_CLEANED="$(cleanup_legacy_artifacts)"
    rm -rf "$INSTALL_DIR"
    ENABLED="$(read_plugin_enabled)"
    JSON_PAYLOAD="{\"ok\":true,\"mode\":\"uninstall\",\"installDir\":\"${INSTALL_DIR}\",\"pluginDataDir\":\"${PLUGIN_DATA_DIR}\",\"legacyCleaned\":${LEGACY_CLEANED},\"pluginEnabled\":${ENABLED},\"lsHotReloaded\":false,\"requiresRestart\":true}"
    emit_json_out "$JSON_PAYLOAD"
    if [ "$SILENT" -eq 0 ]; then
      if [ "$JSON_OUT" -eq 1 ]; then
        printf '%s\n' "$JSON_PAYLOAD"
      else
        echo "[OK] Uninstalled AGY Claude Style from ${INSTALL_DIR}"
        echo "     User data preserved at ${PLUGIN_DATA_DIR}"
        echo "     Restart Antigravity to apply the removal."
      fi
    fi
    return 0
  fi

  FILE_COUNT="$(install_verified_payload)"
  mkdir -p "$PLUGIN_DATA_DIR"
  ACTIVE_CFG="${PLUGIN_DATA_DIR}/config.json"
  LEGACY_CFG="$(resolve_legacy_dir)/config.json"
  PRESERVED="false"
  MIGRATED="false"
  if [ -f "$ACTIVE_CFG" ]; then
    strip_deprecated_copy_config "$ACTIVE_CFG" "$ACTIVE_CFG" || true
    PRESERVED="true"
  elif [ -f "$LEGACY_CFG" ]; then
    if strip_deprecated_copy_config "$LEGACY_CFG" "$ACTIVE_CFG"; then
      MIGRATED="true"
      PRESERVED="true"
    fi
  fi

  LEGACY_CLEANED="$(cleanup_legacy_artifacts)"

  if [ ! -f "$ACTIVE_CFG" ] && [ -f "${INSTALL_DIR}/config.example.json" ]; then
    cp "${INSTALL_DIR}/config.example.json" "$ACTIVE_CFG"
  fi

  set_plugin_enabled_in_config "true"
  VER="$(read_installed_version)"
  ENABLED="$(read_plugin_enabled)"

  JSON_PAYLOAD="{\"ok\":true,\"mode\":\"install\",\"version\":\"${VER}\",\"installDir\":\"${INSTALL_DIR}\",\"pluginDataDir\":\"${PLUGIN_DATA_DIR}\",\"configPath\":\"${ACTIVE_CFG}\",\"preservedExistingConfig\":${PRESERVED},\"migratedLegacyConfig\":${MIGRATED},\"legacyCleaned\":${LEGACY_CLEANED},\"pluginEnabled\":${ENABLED},\"lsHotReloaded\":false,\"requiresRestart\":true,\"fileCount\":${FILE_COUNT}}"
  emit_json_out "$JSON_PAYLOAD"
  if [ "$SILENT" -eq 0 ]; then
    if [ "$JSON_OUT" -eq 1 ]; then
      printf '%s\n' "$JSON_PAYLOAD"
    else
      echo "[OK] Installed AGY Claude Style v${VER:-?} (${FILE_COUNT} files) -> ${INSTALL_DIR}"
      echo "     Restart Antigravity to load the plugin."
    fi
  fi
}

main "$@"
