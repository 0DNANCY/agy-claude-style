# AGY Claude Style - Windows installer, updater and uninstaller.
# Run directly or via: irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex
[CmdletBinding()]
param(
  [switch]$Uninstall,
  [switch]$Status,
  [string]$Version = '',
  [string]$InstallDir = '',
  [string]$ArchivePath = '',
  [string]$SourceDir = '',
  [string]$OutFile = '',
  [switch]$Json,
  [switch]$Silent
)

$ErrorActionPreference = 'Stop'
$PluginName = 'agy-claude-style'
$SidecarName = 'agy-claude-style/panel'
$RepoOwner = '0DNANCY'
$RepoName = 'agy-claude-style'
$UninstallRegKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\AgyClaudeStyle'

try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls13
} catch {
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
}

function Get-TestSystemRoot {
  $raw = $env:AGY_CS_TEST_SYSTEM_ROOT
  if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
  return [System.IO.Path]::GetFullPath($raw.Trim())
}

function Test-IsSandbox {
  return -not [string]::IsNullOrWhiteSpace((Get-TestSystemRoot))
}

function Resolve-GeminiDir {
  $testRoot = Get-TestSystemRoot
  if ($testRoot) { return (Join-Path $testRoot '.gemini') }
  if (-not [string]::IsNullOrWhiteSpace($env:ANTIGRAVITY_GEMINI_DIR)) {
    return [System.IO.Path]::GetFullPath($env:ANTIGRAVITY_GEMINI_DIR.Trim())
  }
  return (Join-Path $env:USERPROFILE '.gemini')
}

function Get-DefaultInstallDir {
  $g = Resolve-GeminiDir
  return (Join-Path (Join-Path (Join-Path $g 'config') 'plugins') $PluginName)
}

function Get-PluginDataDir {
  $g = Resolve-GeminiDir
  return (Join-Path (Join-Path (Join-Path $g 'antigravity') 'plugin_data') $PluginName)
}

function Get-AntigravityConfigPath {
  $g = Resolve-GeminiDir
  return (Join-Path (Join-Path $g 'config') 'config.json')
}

function Get-LegacyInstallDir {
  $testRoot = Get-TestSystemRoot
  if ($testRoot) {
    return (Join-Path (Join-Path $testRoot 'LegacyLocalAppData') $PluginName)
  }
  return (Join-Path $env:LOCALAPPDATA $PluginName)
}

function Write-Utf8NoBomAtomic([string]$Path, [string]$Content) {
  $dir = [System.IO.Path]::GetDirectoryName($Path)
  if ($dir -and -not (Test-Path -LiteralPath $dir)) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
  }
  $tmp = "$Path.tmp.$PID.$([System.Threading.Thread]::CurrentThread.ManagedThreadId)"
  $enc = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($tmp, $Content, $enc)
  try {
    Move-Item -LiteralPath $tmp -Destination $Path -Force
  } catch {
    [System.IO.File]::Copy($tmp, $Path, $true)
    Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
  }
}

function Copy-ConfigStrippingDeprecated([string]$SrcPath, [string]$DestPath) {
  try {
    $raw = [System.IO.File]::ReadAllText($SrcPath, [System.Text.Encoding]::UTF8)
    $obj = $raw | ConvertFrom-Json
    if ($null -eq $obj) { return $false }
    if ($obj.PSObject.Properties['exitOnHostClose']) {
      $obj.PSObject.Properties.Remove('exitOnHostClose')
    }
    $json = ($obj | ConvertTo-Json -Depth 16) + "`n"
    Write-Utf8NoBomAtomic -Path $DestPath -Content $json
    return $true
  } catch {
    return $false
  }
}

function Read-PluginEnabledState {
  $cfgPath = Get-AntigravityConfigPath
  if (-not (Test-Path -LiteralPath $cfgPath)) { return $false }
  try {
    $doc = ([System.IO.File]::ReadAllText($cfgPath, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json
    if ($null -eq $doc -or -not $doc.PSObject.Properties['plugins']) { return $false }
    $plugins = $doc.plugins
    if ($null -eq $plugins -or -not $plugins.PSObject.Properties[$PluginName]) { return $false }
    $entry = $plugins.$PluginName
    if ($entry -is [bool]) { return $entry }
    if ($null -ne $entry -and $entry.PSObject.Properties['enabled']) { return [bool]$entry.enabled }
    return $true
  } catch {
    return $false
  }
}

function Set-PluginEnabledInConfig([bool]$Enable) {
  $cfgPath = Get-AntigravityConfigPath
  if (-not $Enable -and -not (Test-Path -LiteralPath $cfgPath)) { return }
  $doc = $null
  if (Test-Path -LiteralPath $cfgPath) {
    try {
      $doc = ([System.IO.File]::ReadAllText($cfgPath, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json
    } catch { $doc = $null }
  }
  if ($null -eq $doc) { $doc = New-Object psobject }
  if (-not $doc.PSObject.Properties['plugins'] -or $null -eq $doc.plugins) {
    $doc | Add-Member -MemberType NoteProperty -Name 'plugins' -Value (New-Object psobject) -Force
  }
  if ($Enable) {
    $entry = $null
    if ($doc.plugins.PSObject.Properties[$PluginName]) {
      $existing = $doc.plugins.$PluginName
      if ($existing -is [psobject]) { $entry = $existing }
    }
    if ($null -eq $entry) { $entry = New-Object psobject }
    $entry | Add-Member -MemberType NoteProperty -Name 'enabled' -Value $true -Force
    $doc.plugins | Add-Member -MemberType NoteProperty -Name $PluginName -Value $entry -Force
  } else {
    if ($doc.plugins.PSObject.Properties[$PluginName]) {
      $doc.plugins.PSObject.Properties.Remove($PluginName)
    }
  }
  $json = ($doc | ConvertTo-Json -Depth 16) + "`n"
  Write-Utf8NoBomAtomic -Path $cfgPath -Content $json
}

function Clear-LegacyArtifacts([string]$TargetInstallDir) {
  $cleaned = $false
  $testRoot = Get-TestSystemRoot

  if (-not (Test-IsSandbox)) {
    try {
      Get-Process -Name 'agy-claude-style-watcher' -ErrorAction SilentlyContinue | ForEach-Object {
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
        $cleaned = $true
      }
    } catch {}
    try {
      if (Test-Path -LiteralPath $UninstallRegKey) {
        Remove-Item -LiteralPath $UninstallRegKey -Recurse -Force -ErrorAction SilentlyContinue
        $cleaned = $true
      }
    } catch {}
  }

  $shortcuts = @()
  if ($testRoot) {
    $shortcuts += (Join-Path (Join-Path $testRoot 'Startup') 'AGY-Claude-Style.lnk')
    $shortcuts += (Join-Path (Join-Path $testRoot 'StartMenu') 'Antigravity (AGY Claude Style).lnk')
    $shortcuts += (Join-Path (Join-Path $testRoot 'Desktop') 'Antigravity (AGY Claude Style).lnk')
  } else {
    $startup = [Environment]::GetFolderPath('Startup')
    $programs = [Environment]::GetFolderPath('Programs')
    $desktop = [Environment]::GetFolderPath('DesktopDirectory')
    if ($startup) { $shortcuts += (Join-Path $startup 'AGY-Claude-Style.lnk') }
    if ($programs) {
      $shortcuts += (Join-Path (Join-Path $programs 'Antigravity') 'Antigravity (AGY Claude Style).lnk')
      $shortcuts += (Join-Path $programs 'Antigravity (AGY Claude Style).lnk')
    }
    if ($desktop) { $shortcuts += (Join-Path $desktop 'Antigravity (AGY Claude Style).lnk') }
  }
  foreach ($lnk in $shortcuts) {
    if ($lnk -and (Test-Path -LiteralPath $lnk)) {
      Remove-Item -LiteralPath $lnk -Force -ErrorAction SilentlyContinue
      $cleaned = $true
    }
  }

  $legacyDir = Get-LegacyInstallDir
  if ($legacyDir -and (Test-Path -LiteralPath $legacyDir)) {
    $a = [System.IO.Path]::GetFullPath($legacyDir).TrimEnd('\')
    $b = [System.IO.Path]::GetFullPath($TargetInstallDir).TrimEnd('\')
    if (-not [string]::Equals($a, $b, [System.StringComparison]::OrdinalIgnoreCase)) {
      Remove-Item -LiteralPath $legacyDir -Recurse -Force -ErrorAction SilentlyContinue
      $cleaned = $true
    }
  }

  $oldUninstaller = Join-Path (Get-PluginDataDir) 'agy-claude-style-uninstaller.exe'
  if (Test-Path -LiteralPath $oldUninstaller) {
    Remove-Item -LiteralPath $oldUninstaller -Force -ErrorAction SilentlyContinue
    $cleaned = $true
  }

  if (Test-Path -LiteralPath $TargetInstallDir) {
    foreach ($f in @('agy-claude-style-watcher.exe', 'agy-claude-style-installer.exe', 'manifest.json', '.install-mode', '.watch.pid', 'Antigravity (AGY Claude Style).lnk')) {
      $p = Join-Path $TargetInstallDir $f
      if (Test-Path -LiteralPath $p) {
        Remove-Item -LiteralPath $p -Force -ErrorAction SilentlyContinue
        $cleaned = $true
      }
    }
  }
  return $cleaned
}

function Read-InstalledVersion([string]$TargetInstallDir) {
  $pj = Join-Path $TargetInstallDir 'plugin.json'
  if (-not (Test-Path -LiteralPath $pj)) { return $null }
  try {
    return (([System.IO.File]::ReadAllText($pj, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json).version
  } catch {
    return $null
  }
}

function Expand-PluginZipSafe([string]$ZipPath, [string]$DestDir) {
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  if ((Get-Item -LiteralPath $ZipPath).Length -gt 64MB) { throw 'Update archive is too large' }
  if (-not (Test-Path -LiteralPath $DestDir)) {
    New-Item -ItemType Directory -Path $DestDir -Force | Out-Null
  }
  $fullDest = [System.IO.Path]::GetFullPath($DestDir).TrimEnd('\') + '\'
  $archive = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
  try {
    $entries = @($archive.Entries | Where-Object { -not [string]::IsNullOrEmpty($_.Name) })
    $hasRootPluginJson = $false
    $firstSegments = New-Object 'System.Collections.Generic.HashSet[string]'
    foreach ($e in $entries) {
      $norm = $e.FullName.Replace('\', '/').TrimStart('/')
      if ($norm -eq 'plugin.json') { $hasRootPluginJson = $true }
      $idx = $norm.IndexOf('/')
      if ($idx -gt 0) { [void]$firstSegments.Add($norm.Substring(0, $idx)) }
    }
    $stripPrefix = ''
    if (-not $hasRootPluginJson -and $firstSegments.Count -eq 1) {
      foreach ($s in $firstSegments) { $stripPrefix = "$s/" }
    }
    $count = 0
    $expandedBytes = 0
    $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
    foreach ($e in $entries) {
      $norm = $e.FullName.Replace('\', '/').TrimStart('/')
      if ($stripPrefix -and $norm.StartsWith($stripPrefix, [System.StringComparison]::Ordinal)) {
        $norm = $norm.Substring($stripPrefix.Length)
      }
      if ([string]::IsNullOrWhiteSpace($norm)) { continue }
      if ($norm -match '^(installer|\.git|wallpapers|fonts)(/|$)' -or $norm -eq 'config.json') { continue }
      $expandedBytes += $e.Length
      if ($expandedBytes -gt 128MB) { throw 'Expanded plugin archive is too large' }
      if ($norm.Contains(':') -or -not $seen.Add($norm)) { throw 'Unsafe or duplicate archive entry' }
      $rel = $norm.Replace('/', '\')
      $target = [System.IO.Path]::GetFullPath((Join-Path $DestDir $rel))
      if (-not $target.StartsWith($fullDest, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Unsafe zip entry path: $($e.FullName)"
      }
      $parent = [System.IO.Path]::GetDirectoryName($target)
      if ($parent -and -not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
      }
      $srcStream = $e.Open()
      try {
        $dstStream = [System.IO.File]::Create($target)
        try { $srcStream.CopyTo($dstStream) } finally { $dstStream.Dispose() }
      } finally {
        $srcStream.Dispose()
      }
      $count++
    }
    return $count
  } finally {
    $archive.Dispose()
  }
}

function Copy-SourceDirectory([string]$SrcDir, [string]$DestDir) {
  $fullSrc = [System.IO.Path]::GetFullPath($SrcDir).TrimEnd('\') + '\'
  $fullDest = [System.IO.Path]::GetFullPath($DestDir).TrimEnd('\') + '\'
  $skipTop = @('.git', 'dist', 'node_modules', 'installer', 'test')
  $count = 0
  Get-ChildItem -LiteralPath $SrcDir -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($fullSrc.Length).Replace('\', '/')
    $first = ($rel.Split('/'))[0]
    if ($skipTop -contains $first) { return }
    if ($_.Name -in @('.DS_Store', 'Thumbs.db', '.watch.pid', 'watch.log', 'config.json')) { return }
    $target = [System.IO.Path]::GetFullPath((Join-Path $DestDir $rel.Replace('/', '\')))
    if (-not $target.StartsWith($fullDest, [System.StringComparison]::OrdinalIgnoreCase)) { return }
    $parent = [System.IO.Path]::GetDirectoryName($target)
    if ($parent -and -not (Test-Path -LiteralPath $parent)) {
      New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    [System.IO.File]::Copy($_.FullName, $target, $true)
    $count++
  }
  return $count
}

function Resolve-ReleaseVersion([string]$RequestedVersion) {
  $headers = @{ 'User-Agent' = 'agy-claude-style-installer/4.0.0' }
  $tag = $RequestedVersion
  if (-not $tag) {
    try {
      $rel = Invoke-RestMethod -Uri "https://api.github.com/repos/$RepoOwner/$RepoName/releases/latest" -Headers $headers -TimeoutSec 10
      $tag = [string]$rel.tag_name
    } catch {
      $tag = ''
    }
    if (-not $tag) {
      $req = [System.Net.HttpWebRequest]::Create("https://github.com/$RepoOwner/$RepoName/releases/latest")
      $req.Method = 'HEAD'
      $req.AllowAutoRedirect = $false
      $req.Timeout = 10000
      $req.UserAgent = 'agy-claude-style-installer/4.0.0'
      try {
        $resp = $req.GetResponse()
        try {
          $loc = $resp.Headers['Location']
          if ($loc -match '/releases/tag/([^/?#]+)') { $tag = $Matches[1] }
        } finally {
          $resp.Close()
        }
      } catch [System.Net.WebException] {
        $resp = $_.Exception.Response
        if ($resp) {
          try {
            $loc = $resp.Headers['Location']
            if ($loc -match '/releases/tag/([^/?#]+)') { $tag = $Matches[1] }
          } finally {
            $resp.Close()
          }
        }
      }
    }
  }
  if ($tag -notmatch '^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$') { throw 'Invalid release version' }
  return $tag.TrimStart('v')
}

function Install-VerifiedPayload([string]$Target, [string]$ExpectedVersion) {
  $parent = [IO.Path]::GetDirectoryName($Target)
  if (-not $parent) { throw 'Refusing to install at a filesystem root' }
  $work = Join-Path $parent ('.' + [IO.Path]::GetFileName($Target) + '.update')
  New-Item -ItemType Directory -Path $work -Force | Out-Null
  if ((Get-Item -LiteralPath $work -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
    throw 'Unsafe plugin staging directory'
  }
  $lockPath = Join-Path $work 'lock'
  try {
    $lock = [IO.File]::Open($lockPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::Read)
  } catch [IO.IOException] {
    $recovery = $lockPath + '.recovery'
    $recoveryLock = [IO.File]::Open($recovery, [IO.FileMode]::CreateNew)
    try {
      $ownerPid = 0
      if (-not [int]::TryParse([IO.File]::ReadAllText($lockPath).Trim(), [ref]$ownerPid) -or
          $ownerPid -le 0 -or (Get-Process -Id $ownerPid -ErrorAction SilentlyContinue)) {
        throw 'Another plugin installation is in progress'
      }
      [IO.File]::Delete($lockPath)
      $lock = [IO.File]::Open($lockPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::Read)
    } finally {
      $recoveryLock.Dispose()
      [IO.File]::Delete($recovery)
    }
  }
  $stage = Join-Path $work ('stage-' + [guid]::NewGuid().ToString('N'))
  $previous = Join-Path $work 'previous'
  $download = Join-Path $work ([guid]::NewGuid().ToString('N') + '.zip')
  $old = $null
  try {
    $bytes = [Text.Encoding]::ASCII.GetBytes([string]$PID)
    $lock.Write($bytes, 0, $bytes.Length)
    $lock.Flush()
    if (-not (Test-Path -LiteralPath $Target) -and (Test-Path -LiteralPath $previous)) {
      [IO.Directory]::Move($previous, $Target)
    }
    if (Test-Path -LiteralPath $Target) {
      $installed = Get-Item -LiteralPath $Target -Force
      if (-not $installed.PSIsContainer -or ($installed.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
          (Test-Path -LiteralPath (Join-Path $Target '.git'))) { throw 'Unsafe plugin installation directory' }
      if (Get-ChildItem -LiteralPath $Target -Force | Select-Object -First 1) {
        $old = Get-Content -LiteralPath (Join-Path $Target 'plugin.json') -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($old.name -ne $PluginName) { throw 'Refusing to replace an unrelated directory' }
      }
    }
    if (Test-Path -LiteralPath $previous) {
      [IO.Directory]::Delete($previous, $true)
    }
    if ($SourceDir) {
      $count = Copy-SourceDirectory ([IO.Path]::GetFullPath($SourceDir)) $stage
    } else {
      $archive = $ArchivePath
      if (-not $archive) {
        $ExpectedVersion = Resolve-ReleaseVersion $ExpectedVersion
        $asset = "agy-claude-style-v$ExpectedVersion.zip"
        $release = "https://github.com/$RepoOwner/$RepoName/releases/download/v$ExpectedVersion"
        $resp = Invoke-WebRequest -Uri "$release/SHA256SUMS.txt" -UseBasicParsing -TimeoutSec 30
        $text = if ($resp.Content -is [byte[]]) { [System.Text.Encoding]::UTF8.GetString($resp.Content) } else { [string]$resp.Content }
        $hashes = @([regex]::Matches($text, "(?mi)^([0-9a-f]{64})[ \t]+\*?$([regex]::Escape($asset))\r?$"))
        if ($hashes.Count -ne 1) { throw 'Official release checksum is missing or ambiguous' }
        Invoke-WebRequest -Uri "$release/$asset" -OutFile $download -UseBasicParsing -TimeoutSec 60
        if ((Get-FileHash -LiteralPath $download -Algorithm SHA256).Hash -ine $hashes[0].Groups[1].Value) {
          throw 'Release SHA-256 verification failed'
        }
        $archive = $download
      }
      $count = Expand-PluginZipSafe ([IO.Path]::GetFullPath($archive)) $stage
    }
    $manifest = Get-Content -LiteralPath (Join-Path $stage 'plugin.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($manifest.name -ne $PluginName -or -not $manifest.version -or
      ($ExpectedVersion -and $manifest.version -ne $ExpectedVersion.TrimStart('v'))) {
      throw 'Plugin manifest does not match the selected version'
    }
    foreach ($file in @('mcp_config.json', 'plugin/mcp-host.js', 'cdp.js', 'inject.js', 'ui-runtime.js', 'sidecars/panel/sidecar.json', 'sidecars/panel/main.mjs')) {
      if (-not (Test-Path -LiteralPath (Join-Path $stage $file) -PathType Leaf)) { throw "Missing plugin file $file" }
    }
    foreach ($name in @('config.json', 'wallpapers', 'fonts')) {
      $oldData = Join-Path $Target $name
      if ((Test-Path -LiteralPath $oldData) -and -not (Test-Path -LiteralPath (Join-Path $stage $name))) {
        $item = Get-Item -LiteralPath $oldData -Force
        if (-not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
          Copy-Item -LiteralPath $oldData -Destination (Join-Path $stage $name) -Recurse
        }
      }
    }
    if (Test-Path -LiteralPath $Target) {
      try {
        [IO.Directory]::Move($Target, $previous)
      } catch {
        throw "Failed to replace existing plugin directory '$Target' because files inside it are in use (Access Denied). Please completely exit Antigravity (including the system tray / Task Manager) and re-run this installer. Original error: $($_.Exception.Message)"
      }
    }
    try { [IO.Directory]::Move($stage, $Target) } catch {
      if (Test-Path -LiteralPath $previous) { [IO.Directory]::Move($previous, $Target) }
      throw
    }
    if (Test-Path -LiteralPath $previous) {
      try { [IO.Directory]::Delete($previous, $true) } catch {}
    }
    return $count
  } finally {
    $lock.Dispose()
    try { if (Test-Path -LiteralPath $stage) { [IO.Directory]::Delete($stage, $true) } } catch {}
    try { if (Test-Path -LiteralPath $download) { [IO.File]::Delete($download) } } catch {}
    [IO.File]::Delete($lockPath)
  }
}

$targetDir = if ([string]::IsNullOrWhiteSpace($InstallDir)) { Get-DefaultInstallDir } else { [System.IO.Path]::GetFullPath($InstallDir) }
$dataDir = Get-PluginDataDir
$res = $null

if ($Status) {
  $res = [ordered]@{
    ok               = $true
    mode             = 'status'
    installed        = (Test-Path -LiteralPath (Join-Path $targetDir 'plugin.json'))
    installedVersion = Read-InstalledVersion $targetDir
    pluginEnabled    = Read-PluginEnabledState
    installDir       = $targetDir
    pluginDataDir    = $dataDir
    hasConfig        = (Test-Path -LiteralPath (Join-Path $dataDir 'config.json'))
    hasWallpapersDir = (Test-Path -LiteralPath (Join-Path $dataDir 'wallpapers'))
  }
} elseif ($Uninstall) {
  Set-PluginEnabledInConfig $false
  $legacyCleaned = Clear-LegacyArtifacts $targetDir
  if (Test-Path -LiteralPath $targetDir) {
    Remove-Item -LiteralPath $targetDir -Recurse -Force -ErrorAction SilentlyContinue
  }
  $res = [ordered]@{
    ok            = $true
    mode          = 'uninstall'
    installDir    = $targetDir
    pluginDataDir = $dataDir
    legacyCleaned = $legacyCleaned
    pluginEnabled = Read-PluginEnabledState
    lsHotReloaded = $false
    requiresRestart = $true
  }
} else {
  $fileCount = Install-VerifiedPayload $targetDir $Version
  if (-not (Test-Path -LiteralPath $dataDir)) {
    New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
  }
  $activeCfg = Join-Path $dataDir 'config.json'
  $legacyCfg = Join-Path (Get-LegacyInstallDir) 'config.json'
  $preserved = $false
  $migrated = $false
  if (Test-Path -LiteralPath $activeCfg) {
    $null = Copy-ConfigStrippingDeprecated $activeCfg $activeCfg
    $preserved = $true
  } elseif (Test-Path -LiteralPath $legacyCfg) {
    $migrated = Copy-ConfigStrippingDeprecated $legacyCfg $activeCfg
    if ($migrated) { $preserved = $true }
  }

  $legacyCleaned = Clear-LegacyArtifacts $targetDir

  if (-not (Test-Path -LiteralPath $activeCfg)) {
    $exCfg = Join-Path $targetDir 'config.example.json'
    if (Test-Path -LiteralPath $exCfg) {
      [System.IO.File]::Copy($exCfg, $activeCfg, $false)
    }
  }

  Set-PluginEnabledInConfig $true
  $ver = Read-InstalledVersion $targetDir

  $res = [ordered]@{
    ok                      = $true
    mode                    = 'install'
    version                 = $ver
    installDir              = $targetDir
    pluginDataDir           = $dataDir
    configPath              = $activeCfg
    preservedExistingConfig = $preserved
    migratedLegacyConfig    = $migrated
    legacyCleaned           = $legacyCleaned
    pluginEnabled           = Read-PluginEnabledState
    lsHotReloaded           = $false
    requiresRestart         = $true
    fileCount               = $fileCount
  }
}

if (-not [string]::IsNullOrWhiteSpace($OutFile)) {
  Write-Utf8NoBomAtomic -Path ([System.IO.Path]::GetFullPath($OutFile)) -Content (($res | ConvertTo-Json -Depth 8) + "`n")
}

if (-not $Silent) {
  if ($Json) {
    Write-Output ($res | ConvertTo-Json -Depth 8)
  } elseif ($res.mode -eq 'status') {
    $state = if ($res.installed) { "v$($res.installedVersion) (enabled=$($res.pluginEnabled))" } else { 'not installed' }
    Write-Host "AGY Claude Style: $state"
    Write-Host "  Plugin Dir: $($res.installDir)"
    Write-Host "  Data Dir:   $($res.pluginDataDir)"
  } elseif ($res.mode -eq 'uninstall') {
    Write-Host "[OK] Uninstalled AGY Claude Style from $($res.installDir)"
    Write-Host "     User data preserved at $($res.pluginDataDir)"
    Write-Host "     Restart Antigravity to apply the removal."
  } else {
    Write-Host "[OK] Installed AGY Claude Style v$($res.version) ($($res.fileCount) files) -> $($res.installDir)"
    Write-Host "     Restart Antigravity to load the plugin."
  }
}
