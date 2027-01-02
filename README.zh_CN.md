# AGY Claude Style

<img align="right" src="assets/sticker-logo.png" alt="AGY Claude Style" width="175" />

[English](README.md) | 简体中文

面向 **Google Antigravity** 的界面重塑、Apple Design 流体主题、本地动态壁纸、五语言本地化、Token HUD 遥测与像素小螃蟹 **Clawd** 增强插件。基于原生插件架构与内置 CDP 调试端口实现，**不修改任何原版安装文件**。

<p>
  <a href="https://github.com/0DNANCY/agy-claude-style/releases"><img src="https://img.shields.io/badge/Version-v5.0.4-1D6FE8?style=flat&logo=github" alt="Version: v5.0.4" /></a>
  <a href="docs/INSTALL.md"><img src="https://img.shields.io/badge/Platform-Win%20%7C%20macOS%20%7C%20Linux-4D6BFE?style=flat" alt="Platform: Windows | macOS | Linux" /></a>
  <a href="docs/FEATURES.md#6-5-language-i18n--online-upgrade"><img src="https://img.shields.io/badge/i18n-5%20Languages-D97757?style=flat" alt="i18n: 5 Languages" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-E2844F?style=flat" alt="License: MIT" /></a>
</p>

<br clear="right" />

## 功能特性

1. **双设计语言与流体物理** — 在 Classic Studio（8 套暗/亮双态预设 + 8 令牌自定义色板）与 Apple Design（6 款 macOS 强调色）间零重启切换，支持独立开关 `appleFluid` 弹簧交互。
2. **全局字体工作坊** — 内置 7 套跨平台字体预设，支持本机字体名与 `.ttf`/`.otf`/`.woff2`/`.woff` 本地导入及 6 档层级字重，同时严格保护代码与图标字体。
3. **本地动态壁纸与首页精修** — 支持视频/图片壁纸（`off` / `global` / `home`）、首页字符矩阵波纹、极简胶囊输入框、丝滑光标与侧栏树状导引线。
4. **三风格思考滑块与被动 Token HUD** — 提供 `claude`、`chatgpt`、`liangwufeng` 三种思考强度滑块、右下角上下文/配额圆环与每轮 Token 徽章，直接读取客户端已加载快照。
5. **官方 Lifecycle Hooks 护栏** — Fail-Open 失控重试熔断器、非侵入式 Git 隐式快照（`git stash create`）与测试红转绿检测。
6. **五语言切换与在线热升级** — 支持 `zh-CN`、`zh-TW`、`yue`、`en`、`ja` 实时切换并保护 AI 输出与 Diff 区域，内置更新检查并保留配置、壁纸与字体。
7. **Powertools、控制室与 Clawd** — 时间旅行撤销、对话分叉、原地编辑、文件右键菜单、任务进度浮窗、右侧 3 页签控制室，以及无 CDP 也能互动的像素螃蟹 **Clawd**（19 套动画）。

> **说明：** 配额界面展示 Antigravity 客户端已加载的快照（可在 **设置 → 模型** 中直接核对）。阶段汇报提示词注入（`stagePromptInjection`）**默认关闭**，完整规则文本见 [配置说明](docs/CONFIGURATION.md#stage-prompt-injection)。

## 快速开始

一行命令完成安装或升级，自动从官方 Release 拉取并校验 `SHA256SUMS.txt`，保留现有 `config.json`、`wallpapers/` 与 `fonts/`。安装或卸载后请重启 Antigravity。

**Windows (PowerShell)**

```powershell
# 安装 / 升级
irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex

# 卸载
& ([scriptblock]::Create((irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1))) -Uninstall
```

**macOS / Linux (Bash)**

```bash
# 安装 / 升级
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash

# 卸载
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash -s -- --uninstall
```

Antigravity 2.33.0+ 的 CDP 启用说明、Windows 非 TUN 代理配置、离线 SHA-256 核验与本地开发者 CLI 命令请见 [安装与代理指南](docs/INSTALL.md)。

## 文档导航

技术实现、配置项与详细说明已拆分为独立文档（英文统一维护，避免多处内容不一致）：

| 文档 | 内容 |
| --- | --- |
| [Features](docs/FEATURES.md) | 主题、字体、壁纸、HUD、Hooks、Powertools 与控制室详细说明 |
| [Configuration](docs/CONFIGURATION.md) | 完整 `config.json` 配置参考与 `stagePromptInjection` 透明说明 |
| [Installation & Proxy](docs/INSTALL.md) | 环境要求、CDP 启用、Windows 代理配置、离线安装与 CLI |
| [Clawd Care Guide](docs/CLAWD.md) | 像素表情展示、互动彩蛋、衣橱与全部 19 套动画档案 |
| [Architecture & Dev](docs/ARCHITECTURE.md) | 技术实现、安全边界、项目结构、测试构建与 CI/Release 工作流 |
| [Changelog](CHANGELOG.md) | 版本更新日志 |

## 致谢

- 灵感与部分源码来源：[Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- 思考强度滑杆样式：[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)、[mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- 社区贡献：[@zhyan0603](https://github.com/zhyan0603)（[PR #13](https://github.com/0DNANCY/agy-claude-style/pull/13)）、[@NoFires](https://github.com/NoFires)（[PR #19](https://github.com/0DNANCY/agy-claude-style/pull/19)）、[@liuhaodongliu990-cmyk](https://github.com/liuhaodongliu990-cmyk)（[PR #21](https://github.com/0DNANCY/agy-claude-style/pull/21)）

## 开源协议

基于 [MIT License](LICENSE) 开源。
