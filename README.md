<p align="right">
  <strong>简体中文</strong> · <a href="README.en_US.md">English (US)</a>
</p>

> [!NOTE]
> 圆环、配额浮窗和控制室显示 Antigravity 客户端已加载的额度。客户端状态变化时，可见界面会自动更新。浮窗和控制室显示插件观察到快照的本地时间。需要核对额度时，可打开 Antigravity 的「设置 → 模型」。
>
> 配额和账号状态请求由 Antigravity 客户端负责。用量看板的历史 Token 统计来自本地对话记录，额度卡显示当前快照。安装、升级或卸载后，重启 Antigravity 以应用插件变更。

<div align="center">

<img src="assets/clawd-banner.svg" alt="AGY Claude Style — Clawd Mascot Banner" width="880" />

# 🦀✨ AGY Claude Style (`agy-claude-style`)

**让会眨眼、会摸鱼、还能被挠痒痒的像素小螃蟹 `Clawd` 陪你在 Google Antigravity 里写代码** `(๑•̀ㅂ•́)و✧`

为 **Google Antigravity**（Windows / macOS / Linux）打造的一体化界面重塑、**Apple Design 流体主题**、**全局字体工作坊**、**本地动态壁纸**、**零风控 Hooks 护栏**、多语言本地化与 Token HUD 遥测增强插件。<br/>
基于 Antigravity 原生插件架构与内置 **Chrome DevTools Protocol（CDP）** 调试端口实现无损动态注入——**不改动任何原版安装文件**，支持 `<2KB` 轻量热更新、在线一键升级与无痕退潮还原 🌊

<p>
  <a href="#版本亮点"><img src="https://img.shields.io/badge/Version-v5.0.2-1D6FE8?style=flat-square" alt="Version: v5.0.2" /></a>
  <a href="#apple-design-与主题工作坊"><img src="https://img.shields.io/badge/Theme-Apple_Design_%2B_Classic_Studio-0A84FF?style=flat-square" alt="Theme: Apple Design + Classic Studio" /></a>
  <a href="#clawd-饲养指南"><img src="https://img.shields.io/badge/Clawd_Mascot-19_Animations-D97757?style=flat-square" alt="Clawd Mascot: 19 Animations" /></a>
  <a href="#快速开始"><img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-4D6BFE?style=flat-square" alt="Platform: Windows | macOS | Linux" /></a>
  <a href="#核心特性"><img src="https://img.shields.io/badge/i18n-5_Languages-E2A45F?style=flat-square" alt="i18n: 5 Languages" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-8FA4FF?style=flat-square" alt="License: MIT" /></a>
</p>

[✨ 核心特性](#核心特性) · [ Apple Design](#apple-design-与主题工作坊) · [🔤 字体工作坊](#全局字体工作坊) · [🧰 Powertools & 控制室](#powertools-控制室) · [🦀 Clawd 饲养指南](#clawd-饲养指南) · [🚀 快速开始](#快速开始) · [⚙️ 配置调教](#配置说明)

</div>

> [!NOTE]
> **来源与贡献致谢**：本项目灵感及部分源码来源于 [Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)；Codex 思考强度滑杆样式来源于 [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)；梁武峰思考强度滑杆样式来源于 [mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)。原生插件宿主、三页签控制室与 Powertools 效率套件源自 [@NoFires](https://github.com/0DNANCY/agy-claude-style/pull/19)，长对话布局性能优化源自 [@liuhaodongliu990-cmyk](https://github.com/0DNANCY/agy-claude-style/pull/21)。详见 [来源声明](#来源声明)。

---

<a id="目录"></a>
## 🗺️ 目录

- [✨ 核心特性](#核心特性)
  - [ 1. Apple Design 主题、独立流体物理引擎与主题工作坊](#apple-design-与主题工作坊)
  - [🔤 2. 全局字体与 6 档层级字重工作坊（Typography Studio）](#全局字体工作坊)
  - [🎬 3. 本地视频/图片动态壁纸、Studio 首页与侧栏精修](#动态壁纸与-studio-首页)
  - [🎚️ 4. 三风格思考强度滑块与贴心 Token HUD](#思考滑块与-token-hud)
  - [🛡️ 5. 零风控官方 Lifecycle Hooks 护栏与隐式快照](#lifecycle-hooks-护栏)
  - [🌐 6. 5 语言全局切换、翻译保护与在线热升级](#多语言与在线升级)
  - [🧰 7. Powertools 效率套件 & 右侧 3 页签控制室](#powertools-控制室)
  - [📢 阶段汇报提示词注入说明 (`stagePromptInjection`)](#阶段汇报提示词注入说明)
- [🦀 小螃蟹 Clawd 饲养指南](#clawd-饲养指南)
- [🎒 环境要求](#环境要求)
- [🚀 快速开始（一行命令零依赖安装）](#快速开始)
- [⚙️ 配置说明 (`config.json`)](#配置说明)
- [🗂️ 项目结构](#项目结构)
- [🧪 开发、测试与构建](#开发测试与构建)
- [💌 来源声明](#来源声明)
- [📜 开源协议](#开源协议)

---

<a id="核心特性"></a>
<a id="版本亮点"></a>
## ✨ 核心特性

<a id="apple-design-与主题工作坊"></a>
###  1. Apple Design 主题、独立流体物理引擎与主题工作坊

- **双设计语言零重启切换（`uiTheme`: `classic` / `apple`）**：
  - 在控制室与原生 **「设置 → 外观」** 顶部提供可视化 **「界面主题」** 卡片选择器，支持在 **Classic Studio** 经典工作台与完整 **Apple Design** 之间零重启切换；切入 Apple Design 时安全保留原有经典色板并在切回时无损恢复。
  - **6 款 macOS 原生系统强调色（`appleAccent`）**：系统蓝（`blue`）、优雅紫（`purple`）、活力粉（`pink`）、暖日橙（`orange`）、清新绿（`green`）与石墨灰（`graphite`），自动适配宿主深浅色模式。
- **独立 `appleFluid` 流体交互开关（`v5.0.1` 新增）**：
  - 支持在 Classic / Claude / Nord / Custom 等全部经典色板下**独立开启或关闭** Apple Design 的 **WWDC 流体弹簧交互引擎、分层毛玻璃材质桥接、光学排印与滚动深度阴影**（控制室 `#sw-apple-fluid` 与原生外观设置同步联动；Apple Design 模式下自动内置启用）。
  - **1D 阻尼弹簧与手势物理（`features/apple-fluid.js`、`sidecars/panel/ui/apple-fluid.js`）**：实现速度保持的**可打断重定向**弹簧求解器（`Spring1D`）、指数衰减动量投影（`projectMomentum`）与橡皮筋边界阻尼（`rubberband`），提供可拖拽弹簧分段滑块、10px 滞后按压压缩反馈、原点锚定浮层模糊收敛动画与滚动深度阴影。
  - 全面兼容 `prefers-reduced-motion`、`prefers-reduced-transparency` 与 `prefers-contrast: more` 无障碍降级。
- **Classic Studio 8 套双态预设 + 8 令牌自定义调色工作坊**：
  - **8 套精选暗/亮双态预设（`palette`）**：`obsidian`（黑曜石蓝）、`claude`、`nord`、`catppuccin`、`rosepine`（Rosé Pine）、`tokyo`（Tokyo Night）、`dracula`、`emerald`（翠影暗绿），外加 `host`（跟随宿主）与 `custom`（自定义）。
  - **实时调色工作坊（`customTheme`）**：支持定制 `accent`、`canvas`、`sidebar`、`composer`、`bubble`、`fg`、`mutedFg`、`border` 共 8 项核心色值（`#RRGGBB` 严格校验防注入），自动推导 40+ 衍生变量、首页波纹水波色与 4 档思考强度色阶。

<a id="全局字体工作坊"></a>
### 🔤 2. 全局字体与 6 档层级字重工作坊（Typography Studio）

- **跨主窗口 / Sidecar Iframe / 控制室全局字体引擎（`features/font-engine.js`）**：
  - **7 套跨平台字体预设 + 本机字体 + 本地导入（`fontPreset`）**：支持跟随默认（`default`）、系统无衬线（`system`）、苹方 / SF Pro（`pingfang`）、思源黑体（`noto-sans`）、霞鹜文楷（`lxgw`）、鸿蒙黑体（`harmony`）、优雅衬线（`serif`）、本机字体族名（`custom-name`，带注入字符清洗）以及本地导入字体（`imported`）。
  - **6 档层级字重调节（`fontWeight`）**：支持极细（`thin` 200）、细体（`light` 300）、常规（`normal` 400）、中等（`medium` 500）、半粗（`semibold` 600）至粗体（`bold` 700），自动映射正文/中等/半粗/加粗四级字重阶梯与可变字体 `wght` 轴，细字重下自动启用抗锯齿平滑，且**严格保护代码/等宽/图标字体不被覆盖**。
- **本地自定义字体服务与持久化管理（`font-server.js`、`sidecars/panel/lib/font-store.mjs`）**：
  - 支持在控制室点击、拖拽（512KB 分片上传，单文件上限 32MB）或粘贴本机路径导入 `.ttf` / `.otf` / `.woff2` / `.woff` 字体，执行扩展名 + 文件头 Magic Bytes 双重校验，并在纯 Node 中解析 SFNT/WOFF2 字体名称、字重及可变字体（`fvar`）元数据。
  - 前端通过 `FontFace` API 配合回环 HTTP 与 CDP 分片回退双通道加载（免疫 `font-src` CSP 限制）；字体持久化于独立 `fonts/` 目录，升级/更新时自动保留。

<a id="动态壁纸与-studio-首页"></a>
### 🎬 3. 本地视频/图片动态壁纸、Studio 首页与侧栏精修

- **本地动态壁纸系统（`wallpaper-server.js` + `features/wallpaper.js`）**：
  - 支持 `.mp4`、`.webm`、`.gif`、`.webp`、`.png`、`.jpg`/`.jpeg`（单文件上限 128MB），支持点击选文件、512KB 分片拖拽上传或本机路径秒级导入；扩展名 + Magic Bytes 双重校验，持久化至 `plugin_data/agy-claude-style/wallpapers/`，零占用 `config.json` 热更新预算。
  - 支持 `wpMode` 切换 `off`（关闭）、`global`（全局窗口透出，面板以 `wpSurfaceAlpha` 半透明穿透）与 `home`（仅欢迎首页），可调 `wpOpacity`、`wpBlur`、`wpDim`、`wpRate`（倍速）、`wpPauseBlur`（失焦/隐藏自动暂停省电）以及 **`wpRippleOpacity`**（动态壁纸下首页字符波纹透明度，设为 `0%` 时彻底卸载波纹画布）。
  - 集成绑定 `127.0.0.1:0` 的随机 128-bit Token HTTP `206 Partial Content` `Range` 流媒体服务，实现 `vscode-file:` / 回环 Range HTTP / CDP 分片三重弹性加载。
- **Studio 首页、丝滑光标与左侧栏精细打磨**：
  - **字符矩阵波纹海（`homeRipple`）**：在首页铺设等宽字母数字二维波动网格，轻点空白处触发柔和阻尼水波纹扩散 `~(˘▾˘~)`。
  - **极简重排输入框（`composerRestyle`） & 丝滑光标（`smoothCaret`）**：`28px` 极简胶囊控件，平滑插值光标支持多行与中文 IME 候选输入态，未聚焦时跳过布局测量（零强制同步重排）。
  - **左侧选项卡体验重构（`features/sidebar-polish.js`）**：绘制 `1px` 树状缩进导引线，当前选中会话呈现强调色胶囊与 `2.5px` 指示条并联动高亮父项目文件夹；`sidebarFoldEmpty` 默认收起无会话项目的「还没有对话」占位行（单击可按需展开）；支持 `sidebarCompact` 与 `compactChatLayout`。

<a id="思考滑块与-token-hud"></a>
### 🎚️ 4. 三风格思考强度滑块与贴心 Token HUD

- **三风格交互式思考强度滑块（`effortSliderStyle`）**：点击模型名旁的思考强度徽章（精准匹配 `200k` / `1M` 等上下文窗口档位并保留 `Extra` 标识）弹出调节器：
  - **Claude Code (`claude`)**：5 行动态矩阵噪声点阵、发光竖向胶囊滑块与 `effortAccent` 蓝紫梯度。
  - **ChatGPT Codex (`chatgpt`)**：蓝→紫渐变进度条、高档位星云扫光、星空粒子与阻尼刻度手感。
  - **梁武峰 (`liangwufeng`)**：内置 31 帧 320×320 WebP 抠像人像，支持 `performanceBackdrop`（`card` / `page` / `off`）。
- **被动配额快照 & 贴心 Token HUD**：
  - **零主动轮询**：不发起主动配额 RPC 或凭据探测，完全消费 Antigravity 客户端已加载快照，并在后台遥测线程（`telemetry-worker.mjs`）聚合本地历史轨迹。
  - **右下角剩余用量圆环（`ringMode` / `quotaCycleMode`）**：支持在**上下文剩余 (`context`)** 与**模型配额剩余 (`quota`: `auto` / `5h` / `weekly`)** 间切换；当上下文余量 `≤20%` 或 `≤10%` 时支持一键向当前对话填入 `/compact`。
  - **每轮 Token 徽章（`turnBadges`） & 4 标签页遥测浮窗**：按检查点边界隔离压缩（Compact）后的旧 `tokenBreakdown` 快照，展示上下文拆分、轮次、工具与子代理统计、模型配额池与重置倒计时；可选开启 `hudTopBar`、`hudBottomBar`、`hudRimProgress`（`hudRimSource`）、`hudFooterChip`、`hudCompact`。

<a id="lifecycle-hooks-护栏"></a>
### 🛡️ 5. 零风控官方 Lifecycle Hooks 护栏与隐式快照

内置于 [hooks.json](hooks.json) 与 [hooks/cockpit-hook.mjs](hooks/cockpit-hook.mjs)，全程严格 **Fail-Open**、零外部依赖、零主动探测：
- **失控重试熔断器（`loopBreakerEnabled` / `loopBreakerThreshold`）**：`PostToolUse` 追踪同会话连续同类报错，达到阈值（默认 `3` 次）后在 `PreInvocation` 自动注入提示并暂停重试，防止死循环烧额度。
- **非侵入式 Git 隐式快照（`gitShadowCheckpoint`）**：回合前通过 `git stash create` 生成悬空树快照并去重，**绝不污染 `git status` 或 `refs/stash`**，支持在控制室看板只读查看 `git show --stat` 变更摘要。
- **测试红转绿检测 & 0-Token 内联状态条（`hookInlineStatus`）**：捕捉测试从失败转为通过的时刻，联动 Clawd 撒花庆祝。

<a id="多语言与在线升级"></a>
### 🌐 6. 5 语言全局切换、翻译保护与在线热升级

- **5 语言全局本地化（`language`）**：支持 **简体中文 (`zh-CN`) / 繁體中文 (`zh-TW`) / 粵語 (`yue`) / English (`en`) / 日本語 (`ja`)** 实时切换，作用于主界面、Plan / Orchestrator 编排模式、控制室 3 个页签以及 **Swarm 蜂群侧栏 (`plugin://swarm--` OOPIF)**。
- **AI 输出与审阅 Diff 翻译保护（`i18n-core.js`）**：严格保护流式思考块（`.cursor-edit`）、`[data-markdown-root]`、Shiki Diff 行（`.code-line`、`[data-diff-type]`）、代码编辑器、终端与审阅评论不被自动翻译误替换，同时保留嵌套 UI 按钮翻译；卸载时无损还原。
- **插件内在线检查更新与热重载升级（`sidecars/panel/lib/updater.mjs`）**：
  - 控制室顶部、原生外观设置及 CLI（`npm run check-update` / `npm run update`）均支持版本检测与一键更新，内置 6 小时静默缓存（`autoCheckUpdate`）与多源竞速探测（4.5s 内超时收敛，兼容 TUN 与系统代理）。
  - 纯 Node PKZIP 安全解压（CRC32 / Zip-Slip / 解压炸弹拦截），自动保留 `config.json`、`wallpapers/` 与 `fonts/`，支持 Windows 目录句柄占用时安全原地写入回退，升级后自动触发热重载。

<a id="powertools-控制室"></a>
### 🧰 7. Powertools 效率套件 & 右侧 3 页签控制室

- **3 档控制室场景预设**：在控制室顶部提供 `🎯 Focus 极简` / `🎛 驾驶舱` / `✨ Studio 氛围` 一键切换，支持二次确认 **`↺ 恢复默认`** 及从原生 **「设置 → 外观」** 一键定位跳转至控制室对应模块。
- **效率增强套件（`features/*.js`）**：
  - **⏳ 时间旅行撤销（`rewindPanel` / `doubleEscRewind`）**：双击 `Esc` 或点击原生 `Undo` 打开「对话 + 代码 / 仅恢复对话 / 仅恢复代码 / 取消」面板（`undoConfirmMode`: `picker` / `auto-conversation` / `auto-both`），异步加载 Diff 预览并无损保留 Lexical 换行与 `@引用`。
  - **🌿 对话分叉与原地编辑（`branchSession` / `messageEdit`）**：从任意助手回复一键分叉新会话（保留工作区），或双击用户消息原地编辑重发。
  - **📎 文件链接右键菜单（`fileContextMenu`）**：点击对话中的文件引用直接「本地打开 / 资源管理器定位 / 复制路径 / 外部编辑器或终端带行列号跳转 / 插入 `@引用`」，拦截 UNC 与 `.cmd` 危险字符。
  - **📋 任务进度浮动卡片（`taskProgressCard`）**：汇总工具步骤、`- [x]` 清单、重试原因与等待计时，支持自由拖拽或停靠顶部。
  - **📌 扩展坞快捷固定（`headerExtensionsBar` / `sidebarExtensionsSection`）**、**🔔 后台未读角标（`windowUnreadTitle`）**、**🫥 关闭隐藏窗口（`hideOnClose`）**、**📂 阶段自动折叠（`stageCollapse` / `stagePromptInjection`）**。
- **右侧 3 页签控制室（`sidecars/panel/`）**：
  - **仪表盘 (Dashboard)**：后台线程流式 JSONL 遥测聚合、53 周贡献热力图、Prompt Cache 热度与 TTL 展示、缓存骤降异常检测、模型健康度时间线与 TTFT / Streaming TPS 分离分析、60+ 本经典著作 Token 折算标尺、LiteLLM 定价同步、Git 隐式快照摘要与 5h / 周配额追踪。
  - **控制室 (Control)**：一站式调节主题、字体、壁纸、HUD、Powertools、Hooks 护栏与场景预设，内置 **Clawd 副驾舞台与 48px 抓 Bug 小游戏**。
  - **远程与代理 (Remote & Proxy)**：SSH 多主机发现（`~/.ssh/config`）与远端 `.jsonl` 遥测拉取，以及面向 Windows 非 TUN 代理环境的独立进程代理与冷启动告警。

<a id="阶段汇报提示词注入说明"></a>
> [!WARNING]
> **透明机制说明：关于「阶段汇报提示词注入（`stagePromptInjection`）」**
>
> 为了配合 **阶段自动折叠（`stageCollapse`）** 让模型在长任务执行期间输出结构化中间进度，本插件内置了可选的 `agy_cs_stage_updates` 系统提示词附加机制。**UI 折叠与提示词注入已严格解耦：**
> - **`stageCollapse`（默认 `true` 开启）**：仅负责前端渲染层——实时内联展示阶段日志并在回合完成后自动折叠归档工具与阶段分组，**不会改动任何发送给模型的提示词**。
> - **`stagePromptInjection`（默认 `false` 关闭）**：只有当你**主动开启**此开关时，插件才会 Hook Antigravity 发送管线并将 `noToolExplanation`/`noToolSummary` 设为 `false`，同时在 `CascadeConfig.plannerConfig.promptSectionCustomizationConfig.appendPromptSections` 末尾追加如下英文提示段（标题为 `agy_cs_stage_updates`）：
>   ```text
>   During this task, communicate brief visible progress updates in the user-facing response alongside tool calls. Before the first substantial tool action, write one concise sentence explaining the immediate next action and its purpose. After a meaningful finding, change of direction, or a few execution steps, write one or two concise sentences stating the result and next action. These are intermediate updates, not final answers: continue executing the task after each update. Do not narrate every command. Do not put updates only in private thinking, tool summaries, task artifacts, or notify_user. Use the user language. Never invent progress or expose private reasoning.
>   ```
> - **Token 与缓存提示**：注入上述约 100 词规则会略微增加每次请求的输入上下文与输出阶段文本；仅建议在希望模型按阶段汇报长任务进展时开启，平时保持默认关闭即可获得零额外 Token 开销。你可以在 **`设置 → 外观`** 或 **侧栏「控制室」** 中随时开关，也可直接从 `config.json` 移除。

---

<a id="clawd-饲养指南"></a>
## 🦀 小螃蟹 Clawd 饲养指南

Clawd 是由 [crab-assets.js](crab-assets.js)、[mascot-core.js](mascot-core.js) 与 [pet-eggs.js](pet-eggs.js) 驱动的双层像素小生命，住在你的输入框右上角 🏡：

<div align="center">
  <img src="assets/clawd-moods.svg" alt="Clawd 5 Iconic Pixel Moods" width="880" />
</div>

### 🎮 怎么和 Clawd 互动？（19 套动画全唤醒 & 零风控彩蛋全收录）

> [!TIP]
> **零 CDP 也能玩**：即使不开启 CDP 调试端口，右侧「Claude Style」原生控制室顶部也内置了同款 **Clawd 副驾舞台 + 暗黑驾驶舱体征条 + 48px 抓 Bug 解压小游戏**，所有状态与彩蛋均 100% 由本地信号驱动，**零额外上游请求、零模型 Token 消耗**。

| 互动 / 彩蛋 | 触发方法 | Clawd 的反应 |
| --- | --- | --- |
| 👉 **轻戳与挠痒痒** | 单击左右身体 / `450ms` 内连点 **4 下** / 5 秒连戳 **10 下** | `poke-left`/`poke-right` 扭头 → `tickle` 爆笑 → 触发「钳子警告」小脾气（摸头或喂冰美式立刻和好！） |
| 💆 **摸头顺毛** | 鼠标不按键在 Clawd 头顶左右来回轻划 ≥ 3 次 | 触发舒服呼噜 + 飘起像素爱心 `♥`，累积本地默契度 |
| 🤏 **物理拎抛与横爬安家** | 按住左键拖拽 Clawd 沿输入框顶边移动 | 随拖拽速度惯性倾斜 (`drag`)，松手停靠在新位置（右键点 `↺` 回原位） |
| ☕ **投喂与快捷右键菜单** | 在输入框右键 Clawd 或点击侧栏小按钮 | ☕ 冰美式（10 分钟 `1.25×` 活力加速）/ 🍪 缓存饼干（高上下文提醒 `/compact`）/ 🐟 小鱼干撒花 / 🦆 小黄鸭调试 / 🎵 Lo-Fi 听歌 |
| 🕹️ **Konami 秘籍迪斯科** | 非输入态下敲入 `↑ ↑ ↓ ↓ ← → ← → B A` | 8 秒 8-bit 霓虹迪斯科模式 + 解锁隐藏配饰「🕶️ 秘籍霓虹镜」 |
| 🛡️ **暗黑驾驶舱联动** | 官方 `hooks.json` 护栏 & 本地只读遥测 | 施工 (`building`) / 多代理指挥 (`conducting`) / 压缩 (`compacting`) / 审批与熔断举牌 (`notification`) / 测试红转绿礼花 🎉 / 缓存将冷提示 🧊 |
| 📅 **程序员文化与节日彩蛋** | 本地草稿关键字 / 系统时钟 / 首页字符波纹 | 高危命令冒冷汗 (`git push --force` / `rm -rf`) · 周五 16:00+ 发布梗 · 深夜小睡帽 🌙 · 连续编码 90m 伸懒腰 💧 · 1024/春节/万圣/圣诞头饰 · 愚人节倒立走 · 首页波纹冲浪 🌊 · 侧栏 48px 抓 Bug 小游戏 |
| 👒 **零肝度 SVG 像素衣橱** | 达成正向工程习惯自动解锁（绝不诱导刷额度） | 🎓 书海学者帽 · 🎻 蜂群指挥结 · 🛡️ 熔断守护徽 · 🧹 整理达人带 · 🌙 守夜星月帽 · 👑 连绿测试冠 · 🦆 小黄鸭 · 🕶️ 秘籍霓虹镜，支持 **5 语言 × 3 套性格语录**（`cozy` 暖心 / `tsundere` 傲娇 / `zen` 禅师） |

<details>
<summary>🎀 <b>点此展开：偷看 Clawd 的全部 19 套双层精灵图档案</b></summary>

- **日常发呆 & 随机彩蛋**：`idle`（待机呼吸）、`idle-look`（左顾右盼）、`idle-wave`（举钳打招呼）、`idle-laptop`（抱着迷你笔记本敲代码）
- **认真营业中**：`thinking`（托腮冒气泡思考）、`typing`（哒哒哒飞速打字）、`building`（敲敲打打搞建设）、`compacting`（打包整理上下文）、`music`（戴上小耳机听歌）、`conducting`（挥舞指挥棒）
- **心情与睡眠**：`happy`（撒花蹦跶）、`notification`（来新消息啦）、`error`（哎呀报错了）、`sleeping`（冒着 `Zzz` 睡觉）、`waking`（睡醒伸懒腰）
- **玩家互动专属**：`poke-left`（被戳左边）、`poke-right`（被戳右边）、`tickle`（怕痒爆笑）、`drag`（被拎起来晃）

</details>

---

<a id="环境要求"></a>
## 🎒 环境要求

- **Google Antigravity Desktop**：开启原生插件后，插件宿主会在内部自动连接 Antigravity 内置 **CDP 调试端口**（读取用户目录下的 `Antigravity/DevToolsActivePort` 文件，也可通过 `AG_CDP_PORT` 显式指定端口）：
  - Windows：`%APPDATA%\Antigravity\DevToolsActivePort`
  - macOS：`~/Library/Application Support/Antigravity/DevToolsActivePort`
  - Linux：`${XDG_CONFIG_HOME:-~/.config}/Antigravity/DevToolsActivePort`

> [!IMPORTANT]
> **Antigravity 2.33.0+ 的 CDP 启用方式**
> - Antigravity 默认关闭 CDP。等当前任务完成并保存编辑后，可从 Claude Style 控制室确认重启，也可自行带调试参数启动。
> - `autoRelaunchWithCdp` 默认关闭（`false`）。主动启用后，插件只有在本地状态能确认当前没有任务时才会自动重启。

> [!TIP]
> **Windows 非 TUN / 进程级代理环境使用提示**（对 TUN 或直连用户零影响）：
> - **方式 A（推荐 · 控制室内置独立代理）**：直接在右侧 `Claude Style` 控制室面板开启「独立代理」，插件重启时会自动注入 `--proxy-server`、`HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY`、`GODEBUG=http2client=0` 与 `NODE_USE_ENV_PROXY=1`。
> - **方式 B（外部进程级代理启动器，如 `antigravity-proxy-fix` / `Antigravity-Proxy.cmd`）**：
>   - 建议在启动脚本中添加 `set NODE_USE_ENV_PROXY=1` 与 `set NO_PROXY=localhost,127.0.0.1,::1`（让 Node 原生 `fetch()` 同样走代理且本地 CDP 直连），并在启动 `Antigravity.exe` 时附带 `%*` 以透传 `--remote-debugging-port=0`；
>   - 插件执行带调试端口重启时会自动保留现有进程上的 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` / `NODE_USE_ENV_PROXY` 等变量；
>   - 如希望「带调试端口重启」始终通过你的自定义代理脚本拉起，可设置环境变量 `AGY_CLAUDE_STYLE_LAUNCH_CMD` 指向该脚本路径（支持 `.exe` / `.cmd` / `.bat` / `.ps1`）。
- **零外部 Node.js 运行时依赖（桌面原生插件用户）**：安装后，控制室侧栏 (`sidecars/panel/main.mjs`) 与内部 CDP 注入引擎直接运行于 Antigravity Desktop 内置的 Electron Node 运行时，**目标机器无需安装外部 Node.js 或 Git**，也没有任何外部 Watcher 常驻进程。
- **Node.js >= 22**（仅运行自动化测试、本地开发者 CLI 或打包发布包时需要）：项目零第三方 npm 依赖，直接使用 Node.js 内置的 `fetch`、`WebSocket` 与 `node:test`。

---

<a id="快速开始"></a>
## 🚀 快速开始

一行命令即可完成安装或升级（自动从官方 Release 拉取并校验 `SHA256SUMS.txt`，保留现有 `config.json`、`wallpapers/` 与 `fonts/`）。安装或卸载后，重启 Antigravity 生效。

### 🪟 Windows (PowerShell)

**安装 / 升级**

```powershell
irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1 | iex
```

**卸载**

```powershell
& ([scriptblock]::Create((irm https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.ps1))) -Uninstall
```

### 🍎 macOS / 🐧 Linux (Bash)

**安装 / 升级**

```bash
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash
```

**卸载**

```bash
curl -fsSL https://github.com/0DNANCY/agy-claude-style/releases/latest/download/install.sh | bash -s -- --uninstall
```

> [!NOTE]
> **为什么一行命令依然安全？**
> - **不可变 Release 来源**：直接从 GitHub Releases 正式产物下载，而非易变的 `main` 分支。
> - **防流截断保护**：`install.sh` 将全部逻辑封装在末行 `main "$@"` 中，网络中途断开不会执行半截脚本。
> - **自动 SHA-256 与清单校验**：脚本内部强制 HTTPS/TLS 1.2+，自动下载并核对 `SHA256SUMS.txt`、校验 `plugin.json`、拦截 Zip-Slip / 符号链接 / 异常体积包，并采用原子暂存切换目录。

<details>
<summary>🔐 <b>离线安装 / 先下载后手动核验 SHA-256</b></summary>

如需完全离线或手动审计脚本与压缩包，可从 [GitHub Releases](https://github.com/0DNANCY/agy-claude-style/releases) 下载对应版本的 `agy-claude-style-vX.Y.Z.zip`、`install.sh` / `install.ps1` 与 `SHA256SUMS.txt`，核对哈希后执行：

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

使用 macOS 或 Linux 安装脚本时，系统需要 Bash、Python 3 或 Node.js 提供的 JSON 读取能力，以及 `unzip` 或 Python 3 的 ZIP 解包能力。

### 🧑‍💻 开发者本地 CLI / 手动克隆

```bash
git clone https://github.com/0DNANCY/agy-claude-style.git
cd agy-claude-style
npm run setup      # 部署并启用原生插件（status / check-update / update / uninstall）
```

- 控制室侧栏清单：[sidecars/panel/sidecar.json](sidecars/panel/sidecar.json)（挂载于右侧 Aux Pane，监听本地随机端口，Fail-Closed 校验 Host 与 Origin）
- MCP 生命周期宿主：[plugin/mcp-host.js](plugin/mcp-host.js)（0 工具定义，0 上下文 Token 占用，与侧栏共享 `.watch.pid` 协同锁）

---

<a id="配置说明"></a>
## ⚙️ 配置说明 (`config.json`)

所有配置均可在 Antigravity **`设置 → 外观`** 底部与 **右侧栏「控制室」页签** 中实时可视化调整并双向同步，也可以直接编辑 `config.json`（监听进程会自动执行 `<2KB` 轻量配置热更新）。默认完整键值定义见 [cdp.js](cdp.js) 中的 `DEFAULT_CONFIG`，常用配置模板见 [config.example.json](config.example.json)。

### 🎨 主题、Apple Design、字体与壁纸配置

| 配置键 | 可选值 / 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `language` | `'zh-CN'` \| `'zh-TW'` \| `'yue'` \| `'en'` \| `'ja'` | `'zh-CN'` | 🌐 全局界面与控制室面板语言（简中/繁中/粤语/英文/日语） |
| `uiTheme` | `'classic'` \| `'apple'` | `'classic'` |  全局界面设计语言（Classic Studio 工作台 / Apple Design 完整主题） |
| `appleAccent` | `'blue'` \| `'purple'` \| `'pink'` \| `'orange'` \| `'green'` \| `'graphite'` | `'blue'` | 🎨 Apple Design 模式下的 6 款 macOS 原生系统强调色 |
| `appleFluid` | `boolean` | `false` | 🫧 在 Classic Studio 全部色板下独立开启 Apple 流体弹簧物理、分层毛玻璃与滚动深度阴影（Apple 模式下自动内置启用） |
| `palette` | `'obsidian'` \| `'claude'` \| `'nord'` \| `'catppuccin'` \| `'rosepine'` \| `'tokyo'` \| `'dracula'` \| `'emerald'` \| `'custom'` \| `'host'` | `'obsidian'` | 🎨 Classic Studio 主题配色方案（8 套内置双态预设 / 自定义色板 / 跟随宿主） |
| `customTheme` | `object` (`{ base, mode, accent, canvas, sidebar, composer, bubble, fg, mutedFg, border }`) | `{}` | 🖌️ 自定义色板令牌（仅接受 `#RRGGBB` 十六进制色值，自动推导全套衍生变量） |
| `fontPreset` | `'default'` \| `'system'` \| `'pingfang'` \| `'noto-sans'` \| `'lxgw'` \| `'harmony'` \| `'serif'` \| `'custom-name'` \| `'imported'` | `'default'` | 🔤 全局界面字体预设（含 7 套跨平台预设、本机字体名与本地导入字体） |
| `fontCustomName` | `string` | `''` | ✏️ `fontPreset = 'custom-name'` 时使用的本机字体族名（自动清洗注入字符） |
| `fontFile` | `string` | `''` | 📁 `fontPreset = 'imported'` 时选中的本地字体文件名（位于 `plugin_data/agy-claude-style/fonts/`） |
| `fontWeight` | `'thin'` \| `'light'` \| `'normal'` \| `'medium'` \| `'semibold'` \| `'bold'` | `'normal'` | ⚖️ 6 档层级字重调节（200–700，自动映射四级阶梯并保护代码/图标字体） |
| `glassEffect` | `boolean` | `true` | 🫧 为浮窗、卡片、输入胶囊与弹出菜单启用液态玻璃磨砂质感 |
| `wpMode` | `'off'` \| `'global'` \| `'home'` | `'off'` | 🎬 动态壁纸渲染范围（关闭 / 全局窗口透出 / 仅欢迎首页） |
| `wpFile` | `string` | `''` | 🖼️ 当前选中的本地壁纸文件名（位于 `plugin_data/agy-claude-style/wallpapers/`） |
| `wpRippleOpacity` | `integer` (`0`–`100`) | `35` | 🌊 动态壁纸开启时首页字符矩阵波纹不透明度（`0` 时彻底卸载波纹画布） |
| `wpOpacity` | `integer` (`5`–`100`) | `35` | 🌫️ 壁纸不透明度（%） |
| `wpBlur` | `integer` (`0`–`48`) | `0` | 🌀 壁纸背景高斯模糊半径（px） |
| `wpDim` | `integer` (`-50`–`85`) | `25` | 🌗 可读性遮罩（正值为压暗遮罩，负值为柔亮雾化） |
| `wpSurfaceAlpha` | `integer` (`15`–`100`) | `76` | 🪟 全局壁纸模式下对话画布与侧栏底色不透明度（%） |
| `wpRate` | `integer` (`25`–`200`) | `100` | ⏩ MP4 / WebM 视频壁纸播放倍速（%） |
| `wpPauseBlur` | `boolean` | `true` | 🔋 窗口失焦或隐藏时自动暂停视频壁纸解码以节省功耗 |

### 🏠 首页、HUD、Clawd 宠物与推理配置

| 配置键 | 可选值 / 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `homeLayout` | `'studio'` \| `'classic'` \| `'off'` | `'studio'` | 🏠 新会话首页布局模式 |
| `homeRipple` | `boolean` | `true` | 🌊 首页交互式字符矩阵波纹背景 |
| `composerRestyle` | `boolean` | `true` | 💊 极简胶囊工作区栏与输入框重排 |
| `logoInk` | `'accent'` \| `'foreground'` | `'accent'` | ✒️ 首页 Antigravity Logo 线条色调 |
| `mascot` | `'crab'` \| `'off'` | `'crab'` | 🦀 输入框右上角像素螃蟹挂件 `Clawd` |
| `petMode` | `'companion'` \| `'quiet'` | `'companion'` | 🐾 Clawd 互动模式（活泼陪伴 / 安静少打扰） |
| `petPersonality` | `'cozy'` \| `'tsundere'` \| `'zen'` | `'cozy'` | 💬 Clawd 语录性格（暖心 / 傲娇 / 禅师） |
| `petAccessory` | `string` (`'auto'` / `'none'` / 解锁配饰 ID) | `'auto'` | 👒 Clawd SVG 像素衣橱当前佩戴头饰 |
| `inlineStats` | `boolean` | `true` | 🍩 启用内嵌会话统计与右下角剩余用量圆环 |
| `ringMode` | `'context'` \| `'quota'` | `'context'` | 🔋 右下角圆环显示上下文剩余或模型配额剩余 |
| `quotaCycleMode` | `'auto'` \| `'5h'` \| `'weekly'` | `'auto'` | ⏳ 配额展示周期切换（自动择低 / 5 小时配额 / 周配额） |
| `turnBadges` | `boolean` | `true` | 🏷️ 对话流每轮 AI 回复底部显示 Token 徽章 |
| `hudTopBar` | `boolean` | `false` | 📏 输入框顶部上下文进度条 |
| `hudBottomBar` | `boolean` | `false` | 📊 输入框底部详细 HUD 遥测栏（同步展示客户端配额余量） |
| `hudRimProgress` | `boolean` | `false` | 🌈 输入框边框环绕进度条 |
| `hudRimSource` | `'auto'` \| `'context'` \| `'quota'` | `'auto'` | 🎯 边框进度条数据源（跟随圆环 / 上下文 / 配额） |
| `hudFooterChip` | `boolean` | `false` | 💠 底栏剩余容量标签胶囊 |
| `hudCompact` | `boolean` | `false` | 🧩 Token HUD 紧凑排版模式 |
| `effortSliderStyle` | `'claude'` \| `'chatgpt'` \| `'liangwufeng'` | `'claude'` | 🎚️ 思考强度滑块浮窗风格 |
| `effortAccent` | `boolean` | `true` | 💜 Claude 模式下启用蓝紫思考强度色阶 |
| `performanceBackdrop` | `'card'` \| `'page'` \| `'off'` | `'card'` | 🖼️ 梁武峰模式下 31 帧人像背景渲染范围 |
| `smoothCaret` | `boolean` | `true` | ✨ 输入框丝滑插值打字光标（未获焦时零布局读取） |
| `sidebarRestyle` | `boolean` | `true` | 📑 侧边栏 Claude 风格树状层级、导引线与选中态胶囊 |
| `sidebarCompact` | `boolean` | `false` | 📏 侧边栏紧凑间距模式 |
| `sidebarFoldEmpty` | `boolean` | `true` | 📁 默认收起空项目「还没有对话」占位行（点击项目可按需展开） |
| `compactChatLayout` | `boolean` | `false` | 🗜️ 对话消息、卡片与标题行紧凑排版 |
| `placeholderStyle` | `'studio'` \| `'host'` | `'studio'` | 💬 输入框占位提示文本风格 |

### 🧰 Powertools、Hooks 护栏、代理与守护配置

| 配置键 | 可选值 / 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `stageCollapse` | `boolean` | `true` | 📂 渲染层自动内联阶段进度并在回合结束后默认折叠收纳 |
| `stagePromptInjection` | `boolean` | `false` | 📢 是否向发送请求追加 `agy_cs_stage_updates` 阶段汇报提示词规则（默认关闭；详见 [透明说明](#阶段汇报提示词注入说明)） |
| `windowUnreadTitle` | `boolean` | `true` | 🔔 后台会话待审批或新回复完成时更新窗口标题未读计数角标 |
| `rewindPanel` | `boolean` | `true` | ⏳ 开启时间旅行回退条与原生 Undo 确认拦截（含 `双击 Esc` 回退） |
| `undoConfirmMode` | `'picker'` \| `'auto-conversation'` \| `'auto-both'` | `'picker'` | 🧭 Undo 确认交互策略（弹窗选择 / 自动仅恢复对话 / 自动恢复对话+代码） |
| `branchSession` | `boolean` | `true` | 🌿 在助手回复工具栏显示「从此处分叉对话」按钮 |
| `messageEdit` | `boolean` | `true` | ✏️ 支持双击或点击按钮就地编辑历史用户消息并分叉重发 |
| `fileContextMenu` | `boolean` | `true` | 📎 点击对话中的文件/路径引用弹出快捷操作与外部应用打开菜单 |
| `taskProgressCard` | `boolean` | `true` | 📋 在会话中展示可拖拽/停靠的浮动任务步骤与清单进度卡片 |
| `headerExtensionsBar` | `boolean` | `true` | 📌 在顶部标题栏固定展示常用扩展侧栏快捷按钮 |
| `sidebarExtensionsSection` | `boolean` | `true` | 🧭 在左侧导航栏展示「已安装扩展」折叠分组 |
| `pinnedHeaderExtensions` | `string[]` | `[]` | 📍 固定到顶栏的扩展 ID 列表 |
| `pinnedSidebarExtensions` | `string[]` | `[]` | 📂 固定到侧栏扩展区的扩展 ID 列表 |
| `sidebarExtensionsExpanded` | `boolean` | `false` | 🔽 左侧栏扩展分组是否默认展开 |
| `hideOnClose` | `boolean` | `true` | 🫥 点击窗口关闭按钮时隐藏窗口而非直接退出应用 |
| `loopBreakerEnabled` | `boolean` | `true` | 🛡️ 启用官方 Hooks 失控重试熔断器 |
| `loopBreakerThreshold` | `integer` (`2`–`10`) | `3` | 🔁 同会话连续同类报错触发熔断暂停的次数阈值 |
| `gitShadowCheckpoint` | `boolean` | `true` | 📸 回合前通过 `git stash create` 生成非侵入式隐式树快照 |
| `hookInlineStatus` | `boolean` | `false` | 🧪 在输入框显示 0-Token Hooks 内联状态与测试红转绿提示条 |
| `sshRemoteStats` | `boolean` | `false` | 🖥️ 在侧栏仪表盘聚合远端 SSH 工作站的 JSONL 遥测统计 |
| `sshHost` | `string` | `''` | 🌐 `~/.ssh/config` 主机别名或安全格式主机名 |
| `proxyEnabled` | `boolean` | `false` | 🛡️ 为 Antigravity 启动/重启链路启用独立非 TUN 进程代理环境变量 |
| `proxyUrl` | `string` | `''` | 🔗 本地代理地址（如 `http://127.0.0.1:7890`） |
| `proxyBypass` | `string` | `'localhost,127.0.0.1,::1'` | 🚦 不走代理的地址列表（始终保留本机回环地址以保护 CDP 连通） |
| `proxyForceHttp1` | `boolean` | `true` | 🔌 注入 `GODEBUG=http2client=0` 避免部分代理链路下的 HTTP/2 断流 |
| `proxyColdStartAlert` | `boolean` | `true` | 🚨 代理未就绪导致连接异常时给出冷启动提醒 |
| `autoRelaunchWithCdp` | `boolean` | `false` | 🔄 Antigravity 2.33.0+ 运行中未开 CDP 且本地无任务时自动温和重启并附加 `--remote-debugging-port=0` |
| `autoCheckUpdate` | `boolean` | `true` | 🆕 打开控制室或外观设置时按 6 小时周期静默检查 GitHub 最新 Release |
| `pollIntervalMs` | `integer`（`250`–`60000`，UI 下限 `1000`） | `2500` | ⏱️ UI 遥测轮询间隔（毫秒） |

### 🛡️ 热更新、配置合并与宿主协同安全机制
- **轻量 `<2KB` 配置热更新**：仅 `config.json` 变动且 `style.css` 与运行时脚本哈希未变时，仅下发不足 `2KB` 的配置刷新脚本，避免重复注入整包运行时与样式表。
- **原子写入、宿主机配置隔离与 3-Way 合并**：先校验字段合法性再原子写入 `config.json`；`sanitizeConfigForPage` 彻底剥离 `sshHost`、`proxyUrl`、`fontFile` 等宿主机私有配置防止暴露给页面上下文；前端加载时执行 3-way 合并保留本地 UI 偏好。
- **Fail-Closed PID 归属校验**：`sidecars/panel/main.mjs` 与 `plugin/mcp-host.js` 通过 `STATE_DIR/.watch.pid` 协同抢锁并校验命令行与插件目录归属，绝不误杀其他进程。

---

<a id="项目结构"></a>
## 🗂️ 项目结构

```text
agy-claude-style/
├── .github/workflows/                 # GitHub Actions CI 测试与纯源码 Release 发布工作流
│   ├── ci.yml                         # PR / main 分支自动化测试与打包校验
│   └── release.yml                    # 推送 v* 标签或手动触发发布 ZIP + install.sh/ps1 + SHA256SUMS.txt
├── CHANGELOG.md                       # 版本变更日志（Release 工作流自动抽取对应版本说明）
├── plugin.json                        # Antigravity 原生插件清单（MCP 宿主 + sidecars/panel 控制室）
├── mcp_config.json                    # MCP stdio 宿主配置
├── hooks.json                         # Antigravity 官方 Lifecycle Hooks 声明清单
├── hooks/
│   └── cockpit-hook.mjs               # 零风控护栏（失控重试熔断、Git 隐式快照、测试红转绿检测）
├── assets/                            # README 与插件插图 SVG 资源
├── install.ps1                        # Windows PowerShell 零依赖一键安装/更新/卸载脚本
├── install.sh                         # macOS / Linux Shell 零依赖一键安装/更新/卸载脚本
├── wallpaper-server.js                # 回环 Range 流媒体壁纸服务与 Magic Bytes 媒体校验器
├── font-server.js                     # 本地自定义字体分片服务、SFNT/WOFF2 解析与 Magic Bytes 校验
├── cdp.js                             # CDP 客户端、配置校验/原子写入、PID 归属校验与注入/轻量刷新表达式
├── inject.js                          # 插件内部 CDP 注入、热更新控制器、壁纸/字体流托管与代理重启协同
├── config.example.json                # 默认配置文件模板（与 DEFAULT_CONFIG 同步）
├── style.css                          # 全套主题调色板、Apple Design 分层毛玻璃、流体交互、壁纸、HUD 与滑块样式
├── ui-runtime.js                      # 主运行时：Store/Fiber 桥接、首页仪表盘、HUD 浮窗、设置面板与 features 编排
├── ui-rewind.js                       # 时间旅行撤销控制器（两步安全回退、异步 Diff 预览、Lexical 无损恢复）
├── features/                          # 模块化增强引擎与 Powertools 套件
│   ├── apple-fluid.js                 # WWDC 流体弹簧物理引擎（Spring1D / 动量 / 橡皮筋 / 滚动阴影）
│   ├── font-engine.js                 # 全局字体与 6 档层级字重引擎（含 FontFace API 双通道加载）
│   ├── theme-engine.js                # Apple 强调色、8 套双态预设与 8 令牌自定义色板实时推导引擎
│   ├── wallpaper.js                   # 本地视频/图片壁纸渲染器（全局/首页双模式 + 三重弹性加载 + 失焦省电）
│   ├── branch-edit.js                 # 对话分叉（forkConversation）与历史消息双击原地编辑
│   ├── extensions-dock.js             # 顶部/侧栏扩展坞快捷固定与弹出菜单
│   ├── file-menu.js                   # 对话文件引用操作菜单、外部应用跳转与 @引用插入
│   ├── hide-on-close.js               # 关闭窗口拦截最小化隐藏（Win / macOS / Linux）
│   ├── sidebar-polish.js              # 左侧栏树状导引线、父项目激活联动与空项目按需折叠
│   ├── stage-collapse.js              # 阶段汇报内联/完成折叠与可选 agy_cs_stage_updates 提示词注入
│   ├── task-progress.js               # 浮动/停靠任务进度卡片、清单进度与等待计时
│   └── unread-title.js                # 窗口后台未读徽章与多标签状态分类
├── plugin/                            # Antigravity 原生插件 MCP 生命周期宿主
│   ├── mcp-host.js                    # 零工具轻量 MCP stdio 宿主（跟随 IDE 生命周期，协调 .watch.pid）
│   └── host-lifecycle.js              # 插件启停校验、LS 状态感知、孤儿防泄漏与无痕还原
├── sidecars/panel/                    # 原生 Aux Pane 3 页签控制室与内建 Electron CDP 监督宿主
│   ├── sidecar.json                   # 侧栏 Aux Pane 注册清单（restart_policy: always）
│   ├── main.mjs                       # 回环 HTTP/API 服务、壁纸/字体上传接口、在线升级与内置 CDP 监督器
│   ├── index.html                     # 3 页签控制室前端框架（仪表盘 / 控制室 / 远程与代理）
│   ├── lib/                           # telemetry-worker、telemetry-db、font-store、wallpaper-store、updater、pricing、ssh-remote、proxy
│   └── ui/                            # control-tab、dashboard-tab、remote-tab、pet-stage、apple-fluid、apple-theme.css、panel.css
├── i18n-core.js                       # 5 语言 DOM 翻译引擎（含 AI 输出/Diff 保护区与无损还原）
├── i18n-locales.js                    # 简中 / 繁中 / 粤语 / 英文 / 日语多语言词典
├── sidecar-core.js                    # Swarm 侧栏精简翻译运行时
├── usage-core.js                      # 会话轨迹解析、Token 拆分、压缩边界隔离、配额池、热力图与书籍标尺计算
├── effort-core.js                     # 推理档位与上下文窗口后缀解析、阻尼刻度数学模型与 3 套滑块逻辑
├── mascot-core.js                     # 像素螃蟹 Clawd 状态机（19 套动画、休眠、唤醒、反应、状态优先级）
├── pet-eggs.js                        # Clawd 零风控彩蛋引擎、SVG 衣橱、语录与 48px 抓 Bug 小游戏
├── ripple-core.js                     # 首页字符矩阵噪声与二维水波方程求解器
├── crab-assets.js                     # 内置 19 套像素螃蟹双层精灵图（body + ink PNG Data URI）
├── perf-assets.js                     # 内置 31 帧 320×320 WebP 人像序列
├── scripts/
│   ├── cli.mjs                        # 跨平台零依赖 Node CLI（install / uninstall / status / check-update / update）
│   ├── build-common.mjs               # 共享构建工具（原生插件 payload 收集、ZIP 打包）
│   └── build-package.mjs              # 打包生成跨平台 agy-claude-style-v<version>.zip 发布归档
└── test/                              # 基于 node:test 的单元测试与 E2E 测试套件（181 项全量校验）
```

---

<a id="开发测试与构建"></a>
## 🧪 开发、测试与构建

```bash
# 运行全部单元测试与一键命令沙盒 E2E 测试（Node.js >= 22，零依赖，无需 npm install）
npm test

# 安装开发期依赖（仅 ESLint，不会打进插件包）并做静态检查
npm ci
npm run lint
npm run lint:fix

# 版本号以 package.json 为唯一来源：校验 / 一键同步到 plugin.json、cdp.js 与 README 徽章
npm run version:check
npm run version:sync -- 5.0.3

# 打包跨平台轻量插件归档 dist/agy-claude-style-v<version>.zip
npm run build:package

# 本地一键部署 / 状态查看 / 检查更新 / 在线更新 / 卸载
npm run setup
npm run status
npm run check-update
npm run update
npm run uninstall
```

### 🚀 自动构建与发布 Release

仓库已配置纯源码 GitHub Actions 工作流（[ci.yml](.github/workflows/ci.yml) 与 [release.yml](.github/workflows/release.yml)）：
- **PR / 主分支 CI**：在 Windows / macOS / Linux 三平台运行全量 `npm test` 并校验源码包 `npm run build:package` 打包通过；独立的 `lint` 任务运行 `npm run lint` 与 `npm run version:check`。
- **发版前版本校验**：发布工作流会先执行 `version:check`，版本号不一致时直接失败。
- **推送版本标签自动发布**：推送形如 `v5.0.1` 的标签（`git tag v5.0.1 && git push origin v5.0.1`），在 `ubuntu-latest` 上跑通测试后直接打包纯源码归档 `agy-claude-style-v5.0.1.zip`、独立脚本 `install.sh` / `install.ps1` 与 `SHA256SUMS.txt`，并自动创建 GitHub Release（同时抽取 [CHANGELOG.md](CHANGELOG.md) 对应版本日志）。

---

<a id="来源声明"></a>
## 💌 来源声明

本项目在设计与实现过程中参考、借鉴或整合了以下开源项目与社区贡献者代码，特此声明并致谢 🌸：

- **项目灵感来源及部分源码来源**：[https://github.com/Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)
- **Codex 思考强度滑杆样式**：[https://github.com/Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)
- **梁武峰思考强度滑杆样式**：[https://github.com/mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)
- **社区 PR 贡献致谢**：
  - [@zhyan0603](https://github.com/zhyan0603)（[PR #13](https://github.com/0DNANCY/agy-claude-style/pull/13)：PID 归属校验与 `<2KB` 配置热更新）
  - [@NoFires](https://github.com/NoFires)（[PR #19](https://github.com/0DNANCY/agy-claude-style/pull/19)：原生插件宿主、三页签控制室与 Powertools 效率套件初始实现）
  - [@liuhaodongliu990-cmyk](https://github.com/liuhaodongliu990-cmyk)（[PR #21](https://github.com/0DNANCY/agy-claude-style/pull/21)：消除打开长对话时的强制布局读取性能瓶颈）

---

<a id="开源协议"></a>
## 📜 开源协议

本项目中由项目维护者与开源贡献者编写的代码均基于 [MIT License](LICENSE) 开源。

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

<sub>愿每一行代码都有小螃蟹默默陪你加油 `(っ˘ω˘ς ) ☕️` · 喜欢的话欢迎点亮右上角 ⭐ Star！</sub>

</div>
