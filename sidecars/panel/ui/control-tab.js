// Tab 1: Control Room module for AGY Claude Style Aux Pane (v4.0.0).
// Preserves AGYPanelControlSchema 4-group structure while adding Theme Studio & Dynamic Wallpaper Studio.
(function (root) {
  const I18N = {
    'zh-CN': {
      tabControl: '控制室', tabDashboard: '用量看板', tabRemote: '代理与远程',
      connected: (p, n) => `CDP :${p} · ${n} 目标`,
      waitingPort: '等待 CDP', disconnected: '未连接',
      btnReinject: '立即应用并刷新', btnRemove: '还原原生界面', btnReset: '恢复全部默认设置', btnResetConfirm: '确认还原全部设置？', btnRefresh: '刷新连接状态', btnMoreTitle: '更多操作',
      btnRelaunch: '立即重启启用', relaunching: '正在重启 Antigravity…', confirmRelaunch: '确认任务已完成、编辑已保存，再重启 Antigravity。', statusChecking: '检查中', metaLoading: '加载中…', statusErr: '错误',
      savedConfigToast: '已保存配置', saveRejectToast: (d) => `配置校验失败: ${d}`,
      proxyReasonNoArg: '当前 Antigravity 进程冷启动未携带独立代理参数',
      proxyReasonMismatch: (active, cfg) => `当前生效代理 (${active}) 与配置 (${cfg}) 不一致`,
      proxyReasonHttp1: '已勾选强制 HTTP/1.1，但当前进程尚未注入 GODEBUG=http2client=0',
      catTheme: '主题', catWallpaper: '壁纸', catInteraction: '交互', catTelemetry: 'HUD', catPowertools: '效率',
      wpParamsTitle: '壁纸与波纹参数',
      wpOffHint: '开启「全局窗口背景」或「仅欢迎首页」并选择媒体后，即可精细调节壁纸与波纹透明度。',
      wpRippleOff: '关闭 0%', wpRippleRec: '推荐 35%',
      subBlockRewind: '会话回退与编辑', subBlockProgress: '阶段折叠与提醒', subBlockGuardrails: '官方 Hooks 护栏与隐式快照（零风控）', subBlockSystem: '扩展坞与系统守护',
      presetFocus: 'Focus 极简', presetCockpit: '驾驶舱', presetStudio: 'Studio 氛围',
      presetApplied: (name) => `已一键切换「${name}」场景预设`,
      clearSearch: '清除',
      cdpTitle: '未检测到 Antigravity 调试端口',
      cdpDesc: '正常打开原版 Antigravity 时可开启「冷启动自动重启启用」，或点击下方按钮立即带参安全重启。',
      cdpTrippedDesc: '冷启动自动重启连续 2 次未能连上调试端口，已触发熔断保护。请点击下方按钮手动重启启用。',
      cdpCooldownDesc: (sec) => `冷启动自动重启冷却保护中（约 ${sec}s），也可随时点击下方按钮立即手动重启启用。`,
      proxyColdTitle: '独立代理本次冷启动未生效',
      proxyColdRelaunch: '✦ 一键带代理与 CDP 重启',
      studioConflictTitle: '检测到与 agy-claude-studio 插件冲突',
      studioConflictDesc: '同时启用 agy-claude-studio 会移除本插件样式表导致任务进度、配额环与扩展栏排版错乱，请在插件管理中停用或卸载 agy-claude-studio。',
      searchPlaceholder: '搜索设置项…',
      expandAll: '展开全部', collapseAll: '收起全部',
      emptySearch: '没有找到匹配的设置项',
      hudDetailsLabel: '环绕 HUD 细节开关',
      badgeClaude: '仅 Claude Code',
      badgeLwf: '仅 梁武峰',
      grpAppearance: '外观、主题与动态壁纸',
      grpInteraction: '交互与思考滑块',
      grpTelemetry: 'Token 用量与环绕 HUD',
      grpPowertools: '效率增强与扩展',
      metaLine: (v, alive) => `v${v} · 宿主${alive ? '运行中' : '未就绪'}`,
      chipTargets: (w, s) => `窗口 ${w}${s ? ` · Swarm ${s}` : ''}`,
      savedToast: (k) => `已更新 ${k} 并实时同步`,
      saveErrToast: (e) => `保存失败: ${e}`,
      actionOk: (a) => `${a} 完成`, actionFail: (a, e) => `${a} 失败: ${e}`,
      btnCheckUpdate: '检查更新',
      checkingUpdate: '检查中…',
      upToDate: '已是最新',
      updateFoundChip: (v) => `发现 v${v}`,
      updateBannerTitle: (cur, next) => `发现新版本 v${next}（当前 v${cur}）`,
      updateBannerNoNotes: '已准备好官方 Release 压缩包，升级过程会完整保留你的配置与本地壁纸。',
      updateBannerGitHint: '检测到当前目录为 Git 仓库，建议点击复制命令或在仓库内执行 git pull && npm run setup。',
      btnUpdateApply: '✦ 安装更新',
      updatingNow: '正在下载并覆盖更新…',
      btnCopyCmd: '复制升级命令',
      copiedCmdToast: '已复制一键升级命令到剪贴板',
      btnOpenRelease: '查看 Release',
      btnUpdateDismiss: '稍后',
      updateSuccessToast: (v) => `已安装 v${v}，重启 Antigravity 后加载`,
      updateUpToDateToast: (v) => `当前 v${v} 已是最新版本`,
      updateErrToast: (e) => `更新检查/升级失败: ${e}`,
      uiThemeCardTitle: '界面主题',
      uiThemeCardHint: '一键切换整套视觉材质、排印与交互语言',
      uiThemeActiveBadge: '使用中',
      uiThemeClassicName: 'Classic Studio',
      uiThemeClassicDesc: 'Claude 工作台美学 · 支持 8 套色板与自定义调色',
      uiThemeAppleName: 'Apple Design',
      uiThemeAppleDesc: '原生深浅毛玻璃材质 · 光学排印 · 物理弹簧与手势',
      appleAccentTitle: 'Apple 系统强调色',
      appleFluidTitle: '流体弹簧与分层毛玻璃引擎',
      appleFluidDesc: '在 Classic Studio 下独立开启 Spring1D 物理交互、分层磨砂、光学排印、滚动深度阴影与无障碍适配',
      appleFluidIncludedBadge: '已随主题内置',
      appleClassicPausedHint: '当前由 Apple 原生深浅材质体系接管，你的经典色板已安全保留。',
      appleBackToClassicBtn: '切回经典主题',
      themeStudioTitle: '经典调色工作坊',
      themeStudioHint: '速选预设或切换至「自定义色板」精细调色',
      themeModeAuto: '跟随宿主明暗', themeModeDark: '强制暗色底色', themeModeLight: '强制亮色底色',
      themeCloneBtn: '从预设吸色', themeResetBtn: '重置色板',
      themeTokens: {
        accent: '主强调色', canvas: '主画布', sidebar: '侧边栏', composer: '输入框',
        bubble: '消息气泡', fg: '主文字', mutedFg: '次文字', border: '边框线',
      },
      fontStudioTitle: '字体与字重工作坊',
      fontStudioHint: '全局生效 · 主窗口与控制室',
      fontWeightTitle: '字重 / 粗细体',
      fontPresetTitle: '字体来源与预设',
      fontPreviewSample: 'Aa 字体粗细预览 · Typography 123',
      fontPreviewRegular: (w) => `正文 ${w}`,
      fontPreviewBold: (w) => `加粗 ${w}`,
      fontCustomPlaceholder: '输入本机字体族名，如 LXGW WenKai 或 Microsoft YaHei UI…',
      fontCustomApply: '应用',
      fontCustomSavedToast: '已应用自定义本机字体',
      fontLibraryTitle: '本地自定义字体库',
      fontDropTitle: '点击选择或拖拽本地字体文件',
      fontDropSub: '支持 TTF / OTF / WOFF2 / WOFF（最大 32MB）',
      fontPathPlaceholder: '或粘贴本机字体绝对路径（如 C:\\Fonts\\xxx.ttf）…',
      fontImportBtn: '导入路径',
      fontEmpty: '尚未导入本地字体，拖拽文件或粘贴路径即可开始',
      fontDelBtn: '删除',
      fontImportedToast: '字体导入成功并已全局应用',
      fontBadgeVariable: '可变字重',
      fontBadgeStatic: (w) => `静态 ${w}`,
      fontWeightShort: {
        thin: '极细', light: '细体', normal: '常规', medium: '中等', semibold: '半粗', bold: '粗体',
      },
      wpStudioTitle: '动态壁纸媒体库',
      wpDropTitle: '点击选择或拖拽视频 / 图片到此处',
      wpDropSub: '支持 MP4 / WebM / GIF / WebP / PNG / JPG（最大 128MB）',
      wpPathPlaceholder: '或粘贴本机视频/图片绝对路径…',
      wpImportBtn: '导入路径',
      wpEmpty: '尚未导入本地壁纸，拖拽或选择文件即可开始',
      wpDelBtn: '删除',
      wpUploading: (pct) => `正在导入壁纸 ${pct}%…`,
      wpImportedToast: '壁纸导入成功并已应用',
      labels: {
        uiTheme: ['界面主题', '在 Classic Studio 经典工作台与完整 Apple Design（材质、排印与物理弹簧）之间切换'],
        appleAccent: ['Apple 系统强调色', '为 Apple Design 主题选择 macOS 原生风格强调色'],
        appleFluid: ['流体弹簧与分层毛玻璃引擎', '与 Claude Studio / 经典色板共用：开启 Spring1D 物理交互、分层磨砂材质、光学排印、滚动深度阴影与无障碍适配'],
        language: ['界面语言', '切换 Antigravity 界面与插件面板语言（简繁粤英日）'],
        homeLayout: ['首页版面', '切换新对话首页布局（仪表盘、居中或原生关闭）'],
        palette: ['经典配色方案', 'Classic Studio 主题下选择内置精选色板、自定义色板或跟随宿主主题'],
        fontPreset: ['全局字体预设', '选择内置跨平台字体、输入本机字体族名或应用本地导入的 TTF/OTF/WOFF2 字体'],
        fontWeight: ['全局字体粗细', '在极细 (200) 至粗体 (700) 之间调节全局字重，自动保持正文与加粗层级'],
        glassEffect: ['全局毛玻璃材质', '为顶栏、输入框、弹层与侧栏启用细腻磨砂玻璃效果'],
        wpMode: ['动态壁纸范围', '关闭、作为全局窗口背景（对话区+侧栏透出）或仅欢迎首页'],
        wpRippleOpacity: ['壁纸下字符波纹透明度', '开启壁纸后调节首页字符矩阵波纹强度（推荐 35%，设为 0% 直接关闭省电）'],
        wpOpacity: ['壁纸不透明度', '调节动态壁纸本身的不透明程度'],
        wpBlur: ['壁纸背景模糊', '为动态壁纸叠加高斯模糊，减少画面杂讯'],
        wpDim: ['壁纸可读性遮罩', '正值为暗色压暗遮罩，负值为柔亮雾化遮罩'],
        wpSurfaceAlpha: ['全局面板透光度', '仅全局壁纸模式生效：调节对话画布与侧栏底色覆盖比例（越低透出越多）'],
        wpRate: ['视频播放倍速', '调节 MP4 / WebM 动态壁纸的播放速率'],
        wpPauseBlur: ['失焦自动暂停省电', '切出或最小化 Antigravity 窗口时自动暂停视频解码'],
        logoInk: ['Antigravity Logo 着色', '首页问候图标使用主题强调色或前景色'],
        sidebarRestyle: ['侧栏 Claude 风格', '统一侧边栏行高、图标与悬停高亮样式'],
        sidebarCompact: ['紧凑侧边栏', '压缩对话行高，同屏展示更多会话'],
        sidebarFoldEmpty: ['默认收起空项目', '默认隐藏「还没有对话」占位行节省空间，点击项目可按需展开'],
        composerRestyle: ['极简输入框重排', '极简圆角输入框卡片与画布底栏样式'],
        placeholderStyle: ['输入框占位提示', '使用工作台提示文案或跟随宿主原生'],
        compactChatLayout: ['紧凑对话正文排版', '保持字号不变，收紧正文行高与段落间距提高单屏信息密度'],
        effortSliderStyle: ['思考强度滑块风格', '选择推理强度滑块样式（Claude Code / ChatGPT Codex / 梁武峰）'],
        effortAccent: ['Claude 推理色阶强调', '在 Claude 滑块与像素矩阵上启用蓝紫色阶高亮'],
        performanceBackdrop: ['梁武峰 性能人像背景', '选择梁武峰模式下 31 帧人像剪影的渲染区域'],
        smoothCaret: ['平滑输入光标', '输入框启用流畅过渡光标动画'],
        mascot: ['输入框像素螃蟹挂件', '在输入框/首页/侧栏展示像素风小螃蟹 Clawd 动态陪伴'],
        petMode: ['Clawd 互动与彩蛋浓度', '极简（仅熔断/高水位提醒）、轻陪伴（默认）或满彩蛋（含冲浪/全套彩蛋）'],
        petPersonality: ['Clawd 语录性格', '切换 5 语言内置气泡性格：暖心搭子、傲娇钳子或极简禅师'],
        petAccessory: ['Clawd 像素衣橱配饰', '自动佩戴节日/已解锁 SVG 配饰，或手动指定配饰/关闭'],
        homeRipple: ['首页字符矩阵波纹', '在欢迎页呈现柔和字符矩阵水波背景'],
        inlineStats: ['对话内嵌统计与剩余用量环', '在输入框底栏展示 Token 统计与剩余用量圆环'],
        ringMode: ['右下角圆环显示模式', '切换上下文剩余、模型配额剩余或双圆环模式'],
        quotaCycleMode: ['配额周期显示来源', '配额圆环与流光边框使用自动（较低项）、周限额或 5 小时限额'],
        turnBadges: ['对话轮次 Token 徽章', '在每轮 AI 回复旁展示耗时与 Token 徽章'],
        hudTopBar: ['输入框顶部 HUD 进度条', '在输入框顶部显示轻量上下文占用分段条'],
        hudBottomBar: ['输入框底部 HUD 统计栏', '在输入框外下方显示详细上下文与配额统计条'],
        hudRimProgress: ['输入框流光边框进度', '沿输入框边线渲染实时占比进度光带'],
        hudRimSource: ['流光边框数据源', '选择流光边框跟随圆环模式、固定显示上下文或固定显示所选配额周期'],
        hudFooterChip: ['底栏剩余容量胶囊', '在输入框工具栏显示剩余可用容量与配额胶囊'],
        hudCompact: ['HUD 紧凑显示模式', '缩小环绕 HUD 与底栏胶囊内边距，节省垂直空间'],
        taskProgressCard: ['任务进度浮窗', '实时阶段环、等待计时、工具时间轴与子智能体展开'],
        stageCollapse: ['阶段汇报与自动折叠', '在原生对话中开启阶段自动折叠，整轮结束后自动收拢进原生用时栏并内联展示步骤计数'],
        stagePromptInjection: ['阶段汇报提示词注入', '向模型追加英文阶段汇报指令（仅当开启「阶段自动折叠」时生效，默认关闭，开启会微幅增加系统提示词上下文）'],
        windowUnreadTitle: ['窗口标题未读数提醒', '后台会话完成回复或等待权限审批时在窗口标题显示未读角标'],
        branchSession: ['原生分支会话', '在 AI 回复操作栏添加分支按钮，保留上下文分叉'],
        messageEdit: ['原位消息编辑', '在已发消息操作栏添加编辑按钮，原位修改重发'],
        fileContextMenu: ['文件右键菜单', '右键文件链接或文件树可引用、打开、定位与复制'],
        rewindPanel: ['Rewind 回退面板', '侧边回退目录与一键撤销到历史节点'],
        undoConfirmMode: ['撤销确认方式', '回退前弹出模式选择器、二次确认或直接执行'],
        headerExtensionsBar: ['顶栏扩展菜单与收藏', '工具栏扩展菜单（右键关闭侧栏），★ 收藏固定至顶栏'],
        sidebarExtensionsSection: ['左侧栏「扩展」收藏区', '默认收起，已收藏扩展常驻显示并可直达主面板'],
        hideOnClose: ['关闭窗口挂后台', '仅拦截关闭窗口行为并隐藏至后台免重载，绝不劫持 Cmd+W/Ctrl+W 关闭标签页（Cmd+Q / Alt+F4 正常退出）'],
        loopBreakerEnabled: ['失控重试防烧额度熔断器', '官方 Hook 检测到连续同类工具报错时自动暂停本轮重试，保护配额'],
        loopBreakerThreshold: ['熔断连续报错阈值', '同一工具连续出现相同报错达到此次数后触发熔断刹车'],
        gitShadowCheckpoint: ['回合前自动 Git 隐式快照', '通过 git stash create 记录可回溯树对象，绝不污染 git status 或 stash 列表'],
        hookInlineStatus: ['零 Token 内联状态条（实验）', '通过官方 user_markdown 在对话流渲染轻量护栏状态，0 Token 发给模型'],
        autoRelaunchWithCdp: ['冷启动自动重启启用', '直接打开原版 Antigravity 未检测到 CDP 时，自动带调试端口与代理重启一次（120s 冷却 + 2 次失败熔断）'],
        autoCheckUpdate: ['自动检查插件更新', '打开面板时按 6 小时周期静默检查 GitHub 最新 Release 版本，发现更新时给出温和提示'],
      },
      options: {
        uiTheme: [['classic', 'Classic Studio'], ['apple', 'Apple Design']],
        appleAccent: [
          ['blue', '系统蓝'], ['purple', '优雅紫'], ['pink', '活力粉'],
          ['orange', '暖日橙'], ['green', '清新绿'], ['graphite', '石墨灰'],
        ],
        language: [['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['yue', '粵語'], ['en', 'English'], ['ja', '日本語']],
        homeLayout: [['studio', '仪表盘'], ['classic', '居中'], ['off', '关闭']],
        palette: [
          ['obsidian', '深邃蓝黑'], ['claude', 'Claude'], ['nord', 'Nord 极夜'],
          ['catppuccin', 'Catppuccin'], ['rosepine', 'Rosé Pine'], ['tokyo', 'Tokyo Night'],
          ['dracula', 'Dracula'], ['emerald', '翠影暗绿'], ['custom', '自定义色板'], ['host', '跟随宿主'],
        ],
        fontPreset: [
          ['default', '跟随默认'], ['system', '系统无衬线'], ['pingfang', '苹方 / SF Pro'],
          ['noto-sans', '思源黑体'], ['lxgw', '霞鹜文楷'], ['harmony', '鸿蒙黑体'],
          ['serif', '优雅衬线'], ['custom-name', '本机字体名'], ['imported', '本地导入'],
        ],
        fontWeight: [
          ['thin', '极细 (200)'], ['light', '细体 (300)'], ['normal', '常规 (400)'],
          ['medium', '中等 (500)'], ['semibold', '半粗 (600)'], ['bold', '粗体 (700)'],
        ],
        wpMode: [['off', '关闭'], ['global', '全局窗口背景'], ['home', '仅欢迎首页']],
        logoInk: [['accent', '主题色'], ['foreground', '前景色']],
        placeholderStyle: [['studio', '工作台'], ['host', '跟随原生']],
        effortSliderStyle: [['claude', 'Claude Code'], ['chatgpt', 'ChatGPT Codex'], ['liangwufeng', '梁武峰']],
        performanceBackdrop: [['card', '仅滑块卡片'], ['page', '全窗口背景'], ['off', '关闭']],
        ringMode: [['context', '上下文剩余'], ['quota', '配额剩余'], ['both', '双圆环']],
        quotaCycleMode: [['auto', '自动（较低项）'], ['weekly', '仅周限额'], ['5h', '仅 5 小时限额']],
        hudRimSource: [['auto', '跟随圆环'], ['context', '上下文进度'], ['quota', '配额周期进度']],
        undoConfirmMode: [['picker', '模式选择弹窗'], ['prompt', '二次确认'], ['auto_both', '直接撤回全部'], ['auto_chat', '仅撤回对话']],
        petMode: [['focus', '极简静默'], ['companion', '轻陪伴（推荐）'], ['playground', '满彩蛋乐园']],
        petPersonality: [['cozy', '暖心搭子'], ['tsundere', '傲娇钳子'], ['zen', '极简禅师']],
        petAccessory: [
          ['auto', '自动（节日/已解锁）'], ['none', '无配饰'],
          ['scholar-hat', '🎓 书海学者帽'], ['conductor-bowtie', '🎻 蜂群指挥结'],
          ['breaker-shield', '🛡️ 熔断守护徽'], ['tidy-headband', '🧹 整理达人带'],
          ['night-moon', '🌙 守夜星月帽'], ['green-crown', '👑 连绿测试冠'],
          ['contra-visor', '🕶️ 秘籍霓虹镜'], ['duck-buddy', '🦆 小黄鸭搭档'],
        ],
      },
    },
    en: {
      tabControl: 'Studio', tabDashboard: 'Dashboard', tabRemote: 'Proxy & SSH',
      connected: (p, n) => `CDP :${p} · ${n} targets`,
      waitingPort: 'Waiting for CDP', disconnected: 'Disconnected',
      btnReinject: 'Apply & Refresh Now', btnRemove: 'Restore Native UI', btnReset: 'Reset All Settings', btnResetConfirm: 'Click Again to Reset All', btnRefresh: 'Refresh Connection', btnMoreTitle: 'More actions',
      btnRelaunch: 'Relaunch Now', relaunching: 'Relaunching Antigravity…', confirmRelaunch: 'Restart Antigravity after tasks finish and edits are saved?', statusChecking: 'Checking', metaLoading: 'Loading…', statusErr: 'Error',
      savedConfigToast: 'Settings saved', saveRejectToast: (d) => `Validation failed: ${d}`,
      proxyReasonNoArg: 'Cold-started Antigravity process does not have standalone proxy env flags',
      proxyReasonMismatch: (active, cfg) => `Active process proxy (${active}) differs from configured (${cfg})`,
      proxyReasonHttp1: 'Force HTTP/1.1 is enabled, but GODEBUG=http2client=0 is not injected in this process yet',
      catTheme: 'Theme', catWallpaper: 'Wallpaper', catInteraction: 'Input', catTelemetry: 'HUD', catPowertools: 'Tools',
      wpParamsTitle: 'Wallpaper & Ripple Tuning',
      wpOffHint: 'Select Global Window or Home Only above to fine-tune wallpaper opacity, blur, and ripple strength.',
      wpRippleOff: 'Off 0%', wpRippleRec: 'Rec 35%',
      subBlockRewind: 'Rewind & Editing', subBlockProgress: 'Stages & Alerts', subBlockGuardrails: 'Official Hooks & Shadow Snapshots (Zero-Risk)', subBlockSystem: 'Extensions & System',
      presetFocus: 'Focus', presetCockpit: 'Cockpit', presetStudio: 'Studio',
      presetApplied: (name) => `Applied "${name}" preset`,
      clearSearch: 'Clear',
      cdpTitle: 'Antigravity Debug Port Not Detected',
      cdpDesc: 'Enable Cold-Start Auto-Relaunch below or click to relaunch Antigravity with CDP safely.',
      cdpTrippedDesc: 'Cold-start auto-relaunch hit 2 consecutive failures (circuit breaker active). Click below to relaunch manually.',
      cdpCooldownDesc: (sec) => `Auto-relaunch cooldown active (~${sec}s remaining). You can still relaunch manually below.`,
      proxyColdTitle: 'Standalone Proxy Not Active on Cold Start',
      proxyColdRelaunch: '✦ Relaunch with Proxy & CDP',
      studioConflictTitle: 'Conflict with agy-claude-studio Detected',
      studioConflictDesc: 'Running agy-claude-studio alongside agy-claude-style deletes this plugin stylesheet and breaks UI layout. Please disable or uninstall agy-claude-studio.',
      searchPlaceholder: 'Search settings…',
      expandAll: 'Expand all', collapseAll: 'Collapse all',
      emptySearch: 'No matching settings',
      hudDetailsLabel: 'Surround HUD Details',
      badgeClaude: 'Claude Code',
      badgeLwf: 'Liang Wufeng',
      grpAppearance: 'Appearance, Theme & Wallpaper',
      grpInteraction: 'Slider, Caret & Mascot',
      grpTelemetry: 'Usage Ring & HUD',
      grpPowertools: 'Productivity & Extensions',
      metaLine: (v, alive) => `v${v} · Host ${alive ? 'Running' : 'Idle'}`,
      chipTargets: (w, s) => `Win ${w}${s ? ` · Swarm ${s}` : ''}`,
      savedToast: (k) => `Updated ${k}`, saveErrToast: (e) => `Save failed: ${e}`,
      actionOk: (a) => `${a} succeeded`, actionFail: (a, e) => `${a} failed: ${e}`,
      btnCheckUpdate: 'Check Updates',
      checkingUpdate: 'Checking…',
      upToDate: 'Up to Date',
      updateFoundChip: (v) => `v${v} available`,
      updateBannerTitle: (cur, next) => `Update Available: v${next} (current v${cur})`,
      updateBannerNoNotes: 'Official Release archive ready. Your config.json and local wallpapers will be preserved.',
      updateBannerGitHint: 'Git checkout detected. Copy the command or run git pull && npm run setup in your repository.',
      btnUpdateApply: '✦ Install Update',
      updatingNow: 'Downloading & applying update…',
      btnCopyCmd: 'Copy Command',
      copiedCmdToast: 'Upgrade command copied to clipboard',
      btnOpenRelease: 'View Release',
      btnUpdateDismiss: 'Later',
      updateSuccessToast: (v) => `Installed v${v}. Restart Antigravity to load it.`,
      updateUpToDateToast: (v) => `v${v} is already up to date`,
      updateErrToast: (e) => `Update error: ${e}`,
      uiThemeCardTitle: 'Interface Theme',
      uiThemeCardHint: 'Switch complete material system, typography & fluid motion',
      uiThemeActiveBadge: 'Active',
      uiThemeClassicName: 'Classic Studio',
      uiThemeClassicDesc: 'Claude desk aesthetic · 8 palettes & custom token editor',
      uiThemeAppleName: 'Apple Design',
      uiThemeAppleDesc: 'Native glass materials · Optical type · Spring physics & gestures',
      appleAccentTitle: 'Apple System Accent',
      appleFluidTitle: 'Fluid Spring & Layered Glass Engine',
      appleFluidDesc: 'Enable Spring1D physics, layered glass, optical typography, scroll shadows & accessibility alongside Classic Studio palettes',
      appleFluidIncludedBadge: 'Included',
      appleClassicPausedHint: 'Apple Design native materials are active. Your classic palette is safely preserved.',
      appleBackToClassicBtn: 'Switch to Classic',
      themeStudioTitle: 'Classic Palette Studio',
      themeStudioHint: 'Quick-pick a preset or switch to Custom to fine-tune tokens',
      themeModeAuto: 'Follow Host Mode', themeModeDark: 'Force Dark', themeModeLight: 'Force Light',
      themeCloneBtn: 'Load Preset', themeResetBtn: 'Reset',
      themeTokens: {
        accent: 'Accent', canvas: 'Canvas', sidebar: 'Sidebar', composer: 'Composer',
        bubble: 'Bubble', fg: 'Text', mutedFg: 'Muted', border: 'Border',
      },
      fontStudioTitle: 'Typography Studio',
      fontStudioHint: 'Global · Main Window & Panel',
      fontWeightTitle: 'Font Weight',
      fontPresetTitle: 'Font Family & Source',
      fontPreviewSample: 'Aa Typography Weight Preview · 123',
      fontPreviewRegular: (w) => `Body ${w}`,
      fontPreviewBold: (w) => `Bold ${w}`,
      fontCustomPlaceholder: 'Enter local font family, e.g. Inter or SF Pro Text…',
      fontCustomApply: 'Apply',
      fontCustomSavedToast: 'Custom system font applied',
      fontLibraryTitle: 'Local Custom Font Library',
      fontDropTitle: 'Click or drag & drop local font files here',
      fontDropSub: 'Supports TTF / OTF / WOFF2 / WOFF (up to 32 MB)',
      fontPathPlaceholder: 'Or paste a local font file path…',
      fontImportBtn: 'Import Path',
      fontEmpty: 'No custom fonts imported yet — drop a file or paste a path to begin',
      fontDelBtn: 'Delete',
      fontImportedToast: 'Font imported & applied globally',
      fontBadgeVariable: 'Variable',
      fontBadgeStatic: (w) => `Static ${w}`,
      fontWeightShort: {
        thin: 'Thin', light: 'Light', normal: 'Regular', medium: 'Medium', semibold: 'Semibold', bold: 'Bold',
      },
      wpStudioTitle: 'Dynamic Wallpaper Library',
      wpDropTitle: 'Click or drag & drop video / image here',
      wpDropSub: 'MP4 / WebM / GIF / WebP / PNG / JPG (up to 128 MB)',
      wpPathPlaceholder: 'Or paste a local video/image path…',
      wpImportBtn: 'Import Path',
      wpEmpty: 'No local wallpapers yet — drop or pick a file to start',
      wpDelBtn: 'Delete',
      wpUploading: (pct) => `Importing wallpaper ${pct}%…`,
      wpImportedToast: 'Wallpaper imported & activated',
      labels: {
        uiTheme: ['Interface Theme', 'Switch between Classic Studio and full Apple Design (materials, optical typography & spring physics)'],
        appleAccent: ['Apple System Accent', 'Choose a macOS-style accent tint for the Apple Design theme'],
        appleFluid: ['Fluid Spring & Layered Glass Engine', 'Shareable with Claude Studio palettes: enables Spring1D physics, layered frosted glass, optical typography, scroll-depth shadows & accessibility'],
        language: ['Interface Language', 'Switch display language for Antigravity UI and plugin panels'],
        homeLayout: ['Home Layout', 'Switch new-conversation home layout'],
        palette: ['Classic Color Palette', 'Pick a built-in palette or custom tokens when using Classic Studio'],
        fontPreset: ['Global Interface Font', 'Choose a curated font stack, type a local font family, or apply an imported TTF/OTF/WOFF2 font'],
        fontWeight: ['Global Font Weight', 'Tune global text thickness from Thin (200) to Bold (700) with automatic heading & bold hierarchy'],
        glassEffect: ['Frosted Glass Material', 'Subtle frosted glass blur for bars, composer and menus'],
        wpMode: ['Dynamic Wallpaper Scope', 'Off, full-window translucent backdrop, or welcome home view only'],
        wpRippleOpacity: ['Home Ripple Opacity (Wallpaper)', 'Control home matrix ripple opacity over wallpaper (35% recommended; 0% turns it off)'],
        wpOpacity: ['Wallpaper Opacity', 'Opacity of the rendered background video or image'],
        wpBlur: ['Wallpaper Blur', 'Gaussian blur radius applied to the wallpaper media'],
        wpDim: ['Readability Scrim', 'Positive dims dark overlay; negative adds soft light mist'],
        wpSurfaceAlpha: ['Global Surface Opacity', 'Global mode only: background opacity of chat canvas and sidebar'],
        wpRate: ['Playback Speed', 'Playback speed multiplier for MP4 / WebM wallpapers'],
        wpPauseBlur: ['Pause on Blur / Hidden', 'Automatically pause video decoding when window loses focus'],
        logoInk: ['Logo Color', 'Tint of the Antigravity greeting mark'],
        sidebarRestyle: ['Sidebar Restyle', 'Apply Claude-style row height and hover plates to sidebar'],
        sidebarCompact: ['Compact Sidebar', 'Tighter row height for more sessions'],
        sidebarFoldEmpty: ['Collapse Empty Projects', 'Hide "No conversations yet" rows by default; click a project to peek'],
        composerRestyle: ['Composer Restyle', 'Minimalist rounded input box and canvas footer'],
        placeholderStyle: ['Input Placeholder', 'Studio workspace copy or host native'],
        compactChatLayout: ['Compact Chat Prose', 'Tighten line-height and paragraph gaps without shrinking font size'],
        effortSliderStyle: ['Thinking Effort Slider Style', 'Effort slider popover style (Claude Code, ChatGPT Codex, Liang Wufeng)'],
        effortAccent: ['Claude Effort Color Accent', 'Use blue-violet effort tint ramp on Claude slider & pixel matrix'],
        performanceBackdrop: ['Liang Wufeng Portrait Backdrop', 'Where the 31-frame cutout portrait renders in Liang Wufeng mode'],
        smoothCaret: ['Smooth Caret', 'Animated caret transitions in composer'],
        mascot: ['Pixel Crab Mascot', 'Show pixel crab Clawd companion in composer/home/sidecar'],
        petMode: ['Clawd Interaction Density', 'Focus (critical alerts only), Companion (balanced), or Playground (all easter eggs)'],
        petPersonality: ['Clawd Quote Personality', '5-language bubble voice: Cozy buddy, Tsundere crab, or Zen minimalist'],
        petAccessory: ['Clawd SVG Wardrobe', 'Auto-equip seasonal/unlocked SVG accessories or pick a specific item'],
        homeRipple: ['Home Matrix Ripple', 'Subtle ambient matrix ripple on welcome canvas'],
        inlineStats: ['Inline Stats & Remaining Ring', 'Show token stats and remaining usage ring in footer'],
        ringMode: ['Bottom-Right Ring Mode', 'Context remaining, model quota remaining, or dual rings'],
        quotaCycleMode: ['Quota Cycle Window', 'Use lowest window (auto), weekly quota, or 5h quota for rings & rim'],
        turnBadges: ['Per-Turn Token Badges', 'Show duration and token badges next to each turn'],
        hudTopBar: ['Composer Top HUD Bar', 'Show context progress bar above composer'],
        hudBottomBar: ['Composer Bottom HUD Bar', 'Show detailed HUD telemetry bar below composer'],
        hudRimProgress: ['Composer Rim Progress', 'Render usage rim progress around composer'],
        hudRimSource: ['Rim Progress Source', 'Follow active ring, lock to context, or lock to quota cycle'],
        hudFooterChip: ['Footer Remaining Chip', 'Show remaining context/quota chip in composer footer'],
        hudCompact: ['Compact HUD Mode', 'Use compact padding and condensed typography for Token HUD'],
        taskProgressCard: ['Task Progress Panel', 'Live phase ring, wait timer, tool timeline & subagents'],
        stageCollapse: ['Stage Updates & Auto-Collapse', 'Auto-fold completed execution steps into the native duration header with inline step counts'],
        stagePromptInjection: ['Stage Update Prompt Injection', 'Append concise agy_cs_stage_updates prompt instructions when Stage Collapse is enabled (default OFF)'],
        windowUnreadTitle: ['Window Title Unread Badge', 'Show unread count in window title when background chats finish or await approval'],
        branchSession: ['Session Branching', 'Add Branch icon in native action bar to fork conversation'],
        messageEdit: ['In-Place Message Edit', 'Add Edit icon on sent prompts to edit inline & resend'],
        fileContextMenu: ['File Context Menu', 'Right-click file links or tree to attach, open, reveal or copy'],
        rewindPanel: ['Rewind Panel', 'Sidebar turn directory with one-click rewind'],
        undoConfirmMode: ['Undo Confirm Mode', 'Mode picker, prompt, or instant revert'],
        headerExtensionsBar: ['Header Extensions Menu & Pins', 'Extensions menu (right-click closes side pane); ★ pins stay on bar'],
        sidebarExtensionsSection: ['Sidebar Extensions & Favorites', 'Collapsed by default; ★ favorites stay visible for main panel'],
        hideOnClose: ['Hide to Background on Close', 'Intercepts window close only (never hijacks Cmd+W/Ctrl+W tab closing; Cmd+Q / Alt+F4 quits)'],
        loopBreakerEnabled: ['Runaway Loop Breaker (Hook)', 'Pause automated retry loops after consecutive identical tool errors to protect quota'],
        loopBreakerThreshold: ['Loop Breaker Threshold', 'Consecutive identical tool failures before pausing the turn'],
        gitShadowCheckpoint: ['Git Shadow Checkpoints (Hook)', 'Capture turn-start workspace snapshot via `git stash create` without dirtying status or stash'],
        hookInlineStatus: ['Zero-Token Inline Status (Hook)', 'Render compact local guard badge via official user_markdown (0 tokens sent to model)'],
        autoRelaunchWithCdp: ['Cold-Start Auto-Relaunch', 'Auto-relaunch stock Antigravity once with CDP (+ proxy) if debug port is missing (120s cooldown & 2-fail breaker)'],
        autoCheckUpdate: ['Auto-Check for Updates', 'Silently check GitHub Releases every 6 hours and show an upgrade banner when a newer release is available'],
      },
      options: {
        uiTheme: [['classic', 'Classic Studio'], ['apple', 'Apple Design']],
        appleAccent: [
          ['blue', 'Blue'], ['purple', 'Purple'], ['pink', 'Pink'],
          ['orange', 'Orange'], ['green', 'Green'], ['graphite', 'Graphite'],
        ],
        language: [['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['yue', '粵語'], ['en', 'English'], ['ja', '日本語']],
        homeLayout: [['studio', 'Studio'], ['classic', 'Classic'], ['off', 'Off']],
        palette: [
          ['obsidian', 'Obsidian'], ['claude', 'Claude'], ['nord', 'Nord'],
          ['catppuccin', 'Catppuccin'], ['rosepine', 'Rosé Pine'], ['tokyo', 'Tokyo Night'],
          ['dracula', 'Dracula'], ['emerald', 'Emerald'], ['custom', 'Custom'], ['host', 'Host'],
        ],
        fontPreset: [
          ['default', 'Default'], ['system', 'System Sans'], ['pingfang', 'PingFang / SF'],
          ['noto-sans', 'Noto Sans'], ['lxgw', 'LXGW WenKai'], ['harmony', 'HarmonyOS'],
          ['serif', 'Serif'], ['custom-name', 'Local Name'], ['imported', 'Imported'],
        ],
        fontWeight: [
          ['thin', 'Thin (200)'], ['light', 'Light (300)'], ['normal', 'Regular (400)'],
          ['medium', 'Medium (500)'], ['semibold', 'Semibold (600)'], ['bold', 'Bold (700)'],
        ],
        wpMode: [['off', 'Off'], ['global', 'Global Window'], ['home', 'Home Only']],
        logoInk: [['accent', 'Accent'], ['foreground', 'Ink']],
        placeholderStyle: [['studio', 'Studio'], ['host', 'Native']],
        effortSliderStyle: [['claude', 'Claude Code'], ['chatgpt', 'ChatGPT Codex'], ['liangwufeng', 'Liang Wufeng']],
        performanceBackdrop: [['card', 'Card'], ['page', 'Window'], ['off', 'Off']],
        ringMode: [['context', 'Context'], ['quota', 'Quota'], ['both', 'Dual Rings']],
        quotaCycleMode: [['auto', 'Auto (Lowest)'], ['weekly', 'Weekly Only'], ['5h', '5h Window Only']],
        hudRimSource: [['auto', 'Follow Ring'], ['context', 'Context'], ['quota', 'Quota Cycle']],
        undoConfirmMode: [['picker', 'Mode Picker'], ['prompt', 'Prompt'], ['auto_both', 'Instant (All)'], ['auto_chat', 'Instant (Chat)']],
        petMode: [['focus', 'Focus (Quiet)'], ['companion', 'Companion (Rec)'], ['playground', 'Playground (All Eggs)']],
        petPersonality: [['cozy', 'Cozy'], ['tsundere', 'Tsundere'], ['zen', 'Zen']],
        petAccessory: [
          ['auto', 'Auto (Seasonal/Unlocked)'], ['none', 'None'],
          ['scholar-hat', '🎓 Scholar Cap'], ['conductor-bowtie', '🎻 Conductor Bow'],
          ['breaker-shield', '🛡️ Breaker Shield'], ['tidy-headband', '🧹 Tidy Headband'],
          ['night-moon', '🌙 Night Owl Moon'], ['green-crown', '👑 Green Crown'],
          ['contra-visor', '🕶️ Contra Visor'], ['duck-buddy', '🦆 Rubber Duck'],
        ],
      },
    },
  };

  const GROUPS = [
    {
      id: 'appearance',
      icon: '🎨',
      titleKey: 'grpAppearance',
      defaultOpen: true,
      keys: [
        'uiTheme', 'appleAccent', 'appleFluid', 'language', 'homeLayout', 'palette', 'fontPreset', 'fontWeight', 'glassEffect',
        'wpMode', 'wpRippleOpacity', 'wpOpacity', 'wpBlur', 'wpDim', 'wpSurfaceAlpha', 'wpRate', 'wpPauseBlur',
        'logoInk', 'sidebarRestyle', 'sidebarCompact', 'sidebarFoldEmpty',
        'composerRestyle', 'placeholderStyle', 'compactChatLayout',
      ],
    },
    {
      id: 'interaction',
      icon: '🎛',
      titleKey: 'grpInteraction',
      defaultOpen: true,
      keys: ['effortSliderStyle', 'effortAccent', 'performanceBackdrop', 'smoothCaret', 'mascot', 'petMode', 'petPersonality', 'petAccessory', 'homeRipple'],
    },
    {
      id: 'telemetry',
      icon: '📊',
      titleKey: 'grpTelemetry',
      defaultOpen: true,
      keys: ['inlineStats', 'ringMode', 'quotaCycleMode', 'turnBadges'],
      hudKeys: ['hudTopBar', 'hudBottomBar', 'hudRimProgress', 'hudRimSource', 'hudFooterChip', 'hudCompact'],
    },
    {
      id: 'powertools',
      icon: '⚡',
      titleKey: 'grpPowertools',
      defaultOpen: true,
      keys: ['taskProgressCard', 'stageCollapse', 'stagePromptInjection', 'windowUnreadTitle', 'branchSession', 'messageEdit', 'fileContextMenu', 'rewindPanel', 'undoConfirmMode', 'loopBreakerEnabled', 'loopBreakerThreshold', 'gitShadowCheckpoint', 'hookInlineStatus', 'headerExtensionsBar', 'sidebarExtensionsSection', 'hideOnClose', 'autoRelaunchWithCdp', 'autoCheckUpdate'],
    },
  ];

  const SLIDER_SPECS = {
    wpRippleOpacity: { min: 0, max: 100, step: 5, unit: '%', def: 35, presets: [[0, 'wpRippleOff'], [35, 'wpRippleRec']] },
    wpOpacity: { min: 5, max: 100, step: 1, unit: '%', def: 35 },
    wpBlur: { min: 0, max: 48, step: 1, unit: 'px', def: 0 },
    wpDim: { min: -50, max: 85, step: 1, unit: '%', def: 25 },
    wpSurfaceAlpha: { min: 15, max: 100, step: 1, unit: '%', def: 76 },
    wpRate: { min: 25, max: 200, step: 5, unit: '%', def: 100 },
    loopBreakerThreshold: { min: 2, max: 10, step: 1, unit: 'x', def: 3 },
  };

  const SUBROW_RULES = {
    appleAccent: { dim: (cfg) => cfg.uiTheme !== 'apple' },
    palette: { dim: (cfg) => cfg.uiTheme === 'apple' },
    wpRippleOpacity: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    wpOpacity: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    wpBlur: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    wpDim: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    wpSurfaceAlpha: { dim: (cfg) => cfg.wpMode !== 'global' },
    wpRate: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    wpPauseBlur: { dim: (cfg) => !cfg.wpMode || cfg.wpMode === 'off' },
    sidebarCompact: { dim: (cfg) => cfg.sidebarRestyle === false },
    sidebarFoldEmpty: { dim: (cfg) => cfg.sidebarRestyle === false },
    placeholderStyle: { dim: (cfg) => !cfg.composerRestyle },
    effortAccent: { badgeKey: 'badgeClaude', dim: (cfg) => (cfg.effortSliderStyle || 'claude') !== 'claude' },
    performanceBackdrop: { badgeKey: 'badgeLwf', dim: (cfg) => cfg.effortSliderStyle !== 'liangwufeng' },
    petMode: { dim: (cfg) => cfg.mascot === 'off' },
    petPersonality: { dim: (cfg) => cfg.mascot === 'off' },
    petAccessory: { dim: (cfg) => cfg.mascot === 'off' },
    loopBreakerThreshold: { dim: (cfg) => cfg.loopBreakerEnabled === false },
    stagePromptInjection: { dim: (cfg) => cfg.stageCollapse === false },
    undoConfirmMode: { dim: (cfg) => cfg.rewindPanel === false },
    quotaCycleMode: { dim: (cfg) => (cfg.ringMode || 'context') === 'context' && !(cfg.hudRimProgress === true && cfg.hudRimSource === 'quota') },
    hudRimSource: { dim: (cfg) => !cfg.hudRimProgress },
    hudCompact: { dim: (cfg) => !cfg.hudTopBar && !cfg.hudBottomBar && !cfg.hudRimProgress && !cfg.hudFooterChip },
  };

  const APPLE_ACCENT_DOTS = [
    { id: 'blue', color: '#0a84ff' },
    { id: 'purple', color: '#bf5af2' },
    { id: 'pink', color: '#ff375f' },
    { id: 'orange', color: '#ff9f0a' },
    { id: 'green', color: '#30d158' },
    { id: 'graphite', color: '#8e8e93' },
  ];

  const PRESET_SWATCHES = [
    { id: 'obsidian', accent: '#4d6bfe', bg: '#13161d' },
    { id: 'claude', accent: '#d97757', bg: '#191919' },
    { id: 'nord', accent: '#88c0d0', bg: '#242933' },
    { id: 'catppuccin', accent: '#cba6f7', bg: '#1e1e2e' },
    { id: 'rosepine', accent: '#ebbcba', bg: '#191724' },
    { id: 'tokyo', accent: '#7aa2f7', bg: '#1a1b26' },
    { id: 'dracula', accent: '#bd93f9', bg: '#1e1f29' },
    { id: 'emerald', accent: '#34d399', bg: '#0f1715' },
  ];

  const PRESET_DEFAULTS = {
    obsidian: { accent: '#4d6bfe', canvas: '#13161d', sidebar: '#13161d', composer: '#0e1117', bubble: '#262b36', fg: '#f4f9ff', mutedFg: '#88929f', border: '#23262e' },
    claude: { accent: '#d97757', canvas: '#191919', sidebar: '#1f1f1f', composer: '#141414', bubble: '#292929', fg: '#fdfdfd', mutedFg: '#9c9395', border: '#2c2c2c' },
    nord: { accent: '#88c0d0', canvas: '#242933', sidebar: '#20242e', composer: '#2e3440', bubble: '#3b4252', fg: '#eceff4', mutedFg: '#9aa5b8', border: '#3b4252' },
    catppuccin: { accent: '#cba6f7', canvas: '#1e1e2e', sidebar: '#181825', composer: '#11111b', bubble: '#313244', fg: '#cdd6f4', mutedFg: '#a6adc8', border: '#313244' },
    rosepine: { accent: '#ebbcba', canvas: '#191724', sidebar: '#15131f', composer: '#1f1d2e', bubble: '#26233a', fg: '#e0def4', mutedFg: '#908caa', border: '#2a273f' },
    tokyo: { accent: '#7aa2f7', canvas: '#1a1b26', sidebar: '#16161e', composer: '#13141c', bubble: '#24283b', fg: '#c0caf5', mutedFg: '#787c99', border: '#292e42' },
    dracula: { accent: '#bd93f9', canvas: '#1e1f29', sidebar: '#191a23', composer: '#15161e', bubble: '#2d303f', fg: '#f8f8f2', mutedFg: '#9da5c4', border: '#343746' },
    emerald: { accent: '#34d399', canvas: '#0f1715', sidebar: '#0b1210', composer: '#131d1a', bubble: '#1a2a25', fg: '#ecfdf5', mutedFg: '#86a399', border: '#1f332c' },
  };

  const DEFAULT_TRUE_KEYS = new Set([
    'glassEffect',
    'wpPauseBlur',
    'sidebarRestyle',
    'sidebarFoldEmpty',
    'stageCollapse',
    'windowUnreadTitle',
    'branchSession',
    'messageEdit',
    'fileContextMenu',
    'taskProgressCard',
    'headerExtensionsBar',
    'sidebarExtensionsSection',
    'hideOnClose',
    'loopBreakerEnabled',
    'gitShadowCheckpoint',
    'autoCheckUpdate',
    'rewindPanel',
  ]);

  const SCENE_PRESETS = [
    {
      id: 'focus',
      labelKey: 'presetFocus',
      updates: {
        wpMode: 'off',
        homeRipple: false,
        glassEffect: false,
        sidebarCompact: true,
        compactChatLayout: true,
        hudTopBar: false,
        hudBottomBar: false,
        hudRimProgress: false,
        hudFooterChip: false,
        stageCollapse: true,
        loopBreakerEnabled: true,
        gitShadowCheckpoint: true,
        petMode: 'focus',
      },
    },
    {
      id: 'cockpit',
      labelKey: 'presetCockpit',
      updates: {
        wpMode: 'off',
        homeRipple: false,
        glassEffect: true,
        sidebarCompact: true,
        compactChatLayout: true,
        inlineStats: true,
        ringMode: 'context',
        turnBadges: true,
        hudTopBar: true,
        hudBottomBar: false,
        hudRimProgress: false,
        hudFooterChip: true,
        hudCompact: true,
        taskProgressCard: true,
        stageCollapse: true,
        loopBreakerEnabled: true,
        gitShadowCheckpoint: true,
        petMode: 'companion',
      },
    },
    {
      id: 'studio',
      labelKey: 'presetStudio',
      updates: {
        homeLayout: 'studio',
        homeRipple: true,
        glassEffect: true,
        composerRestyle: true,
        smoothCaret: true,
        sidebarCompact: false,
        compactChatLayout: false,
        mascot: 'crab',
        petMode: 'playground',
        loopBreakerEnabled: true,
        gitShadowCheckpoint: true,
      },
    },
  ];

  function allKeysOfGroup(group) {
    return [...(group.keys || []), ...(group.hudKeys || [])];
  }

  function isSwitchChecked(key, cfg) {
    if (key === 'mascot') return cfg[key] === 'crab';
    if (DEFAULT_TRUE_KEYS.has(key)) return cfg[key] !== false;
    return Boolean(cfg[key]);
  }

  function countEnabledInGroup(group, cfg, optionsMap) {
    let switches = 0;
    let enabled = 0;
    for (const k of allKeysOfGroup(group)) {
      if (optionsMap[k] || SLIDER_SPECS[k]) continue;
      switches++;
      if (isSwitchChecked(k, cfg)) enabled++;
    }
    return switches > 0 ? `${enabled}/${switches}` : `${allKeysOfGroup(group).length}`;
  }

  root.AGYPanelControlSchema = { I18N, GROUPS, allKeysOfGroup };

  root.AGYPanelControl = function initControlTab(app) {
    const collapsedGroups = new Set(GROUPS.filter((g) => !g.defaultOpen).map((g) => g.id));
    let activeCategory = 'theme';
    let hudDetailsOpen = false;
    let searchQuery = '';
    let wallpaperItems = [];
    let wallpaperLoaded = false;
    let wpUploading = false;
    let fontItems = [];
    let fontLoaded = false;
    let fontUploading = false;
    let fontLibraryOpen = false;
    let updateCheckBusy = false;
    let updateApplyBusy = false;
    let dismissedUpdateVer = '';
    let latestUpdateState = null;
    let resetConfirmTimer = null;
    let resetArmed = false;

    const CATEGORIES = [
      { id: 'theme', labelKey: 'catTheme' },
      { id: 'wallpaper', labelKey: 'catWallpaper' },
      { id: 'interaction', labelKey: 'catInteraction' },
      { id: 'telemetry', labelKey: 'catTelemetry' },
      { id: 'powertools', labelKey: 'catPowertools' },
    ];
    const WALLPAPER_PARAM_KEYS = ['wpRippleOpacity', 'wpOpacity', 'wpBlur', 'wpDim', 'wpSurfaceAlpha', 'wpRate', 'wpPauseBlur'];
    const THEME_KEYS = ['palette', 'language', 'homeLayout', 'glassEffect', 'logoInk', 'sidebarRestyle', 'sidebarCompact', 'sidebarFoldEmpty', 'composerRestyle', 'placeholderStyle', 'compactChatLayout'];

    function getT() {
      const lang = app.getConfig().language || 'zh-CN';
      return lang === 'en' ? I18N.en : I18N['zh-CN'];
    }

    function fmtSize(bytes) {
      const n = Number(bytes) || 0;
      if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
      if (n >= 1024) return `${Math.round(n / 1024)} KB`;
      return `${n} B`;
    }

    async function refreshWallpapers(rerender = true) {
      try {
        const res = await app.apiFetch('/api/wallpaper/list', { method: 'GET' });
        if (!res.ok) return;
        const data = await res.json();
        wallpaperItems = Array.isArray(data.items) ? data.items : [];
        wallpaperLoaded = true;
        if (rerender) renderForm(app.getConfig());
      } catch {}
    }

    async function refreshFonts(rerender = true) {
      try {
        const res = await app.apiFetch('/api/font/list', { method: 'GET' });
        if (!res.ok) return;
        const data = await res.json();
        fontItems = Array.isArray(data.items) ? data.items : [];
        fontLoaded = true;
        if (data.activeFontMeta && typeof app.syncPanelTypography === 'function') {
          app.syncPanelTypography(app.getConfig(), data.activeFontMeta);
        }
        if (typeof app.ensurePanelFontLoaded === 'function') {
          for (const it of fontItems) {
            void app.ensurePanelFontLoaded({
              file: it.name,
              family: it.family,
              format: it.format,
              isVariable: it.isVariable,
              mtimeMs: it.mtimeMs,
              httpUrl: it.previewUrl || '',
            });
          }
        }
        if (rerender) renderForm(app.getConfig());
      } catch {}
    }

    async function uploadFontFile(file, progressEl, barEl, t) {
      if (!file || fontUploading) return;
      fontUploading = true;
      fontLibraryOpen = true;
      if (progressEl) progressEl.classList.add('show');
      if (barEl) barEl.style.width = '5%';
      try {
        const chunkSize = 524288;
        const total = Math.max(1, Math.ceil(file.size / chunkSize));
        const uploadId = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        let lastData = null;
        for (let index = 0; index < total; index++) {
          const slice = file.slice(index * chunkSize, Math.min(file.size, (index + 1) * chunkSize));
          const buf = await slice.arrayBuffer();
          const chunkBase64 = arrayBufferToBase64(buf);
          const res = await app.apiFetch('/api/font/upload-chunk', {
            method: 'POST',
            body: JSON.stringify({ uploadId, index, total, fileName: file.name, chunkBase64 }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
          lastData = data;
          const pct = Math.round(((index + 1) / total) * 100);
          if (barEl) barEl.style.width = `${pct}%`;
        }
        if (lastData?.items) fontItems = lastData.items;
        fontLoaded = true;
        if (lastData?.activeFontMeta && typeof app.syncPanelTypography === 'function') {
          app.syncPanelTypography(lastData.config || app.getConfig(), lastData.activeFontMeta);
        }
        app.showToast(t.fontImportedToast);
        await app.refreshStatus();
        void refreshFonts(true);
      } catch (err) {
        app.showToast(t.saveErrToast(err?.message || String(err)));
      } finally {
        fontUploading = false;
        if (progressEl) progressEl.classList.remove('show');
        if (barEl) barEl.style.width = '0%';
      }
    }

    function arrayBufferToBase64(buf) {
      const bytes = new Uint8Array(buf);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return btoa(bin);
    }

    async function uploadWallpaperFile(file, progressEl, barEl, t) {
      if (!file || wpUploading) return;
      wpUploading = true;
      if (progressEl) progressEl.classList.add('show');
      if (barEl) barEl.style.width = '5%';
      try {
        const chunkSize = 524288;
        const total = Math.max(1, Math.ceil(file.size / chunkSize));
        const uploadId = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        let lastData = null;
        for (let index = 0; index < total; index++) {
          const slice = file.slice(index * chunkSize, Math.min(file.size, (index + 1) * chunkSize));
          const buf = await slice.arrayBuffer();
          const chunkBase64 = arrayBufferToBase64(buf);
          const res = await app.apiFetch('/api/wallpaper/upload-chunk', {
            method: 'POST',
            body: JSON.stringify({ uploadId, index, total, fileName: file.name, chunkBase64 }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
          lastData = data;
          const pct = Math.round(((index + 1) / total) * 100);
          if (barEl) barEl.style.width = `${pct}%`;
        }
        if (lastData?.items) wallpaperItems = lastData.items;
        wallpaperLoaded = true;
        app.showToast(t.wpImportedToast);
        await app.refreshStatus();
      } catch (err) {
        app.showToast(t.saveErrToast(err?.message || String(err)));
      } finally {
        wpUploading = false;
        if (progressEl) progressEl.classList.remove('show');
        if (barEl) barEl.style.width = '0%';
      }
    }

    function syncFoldButton() {
      const btn = document.getElementById('btn-ctrl-fold');
      if (!btn) return;
      const t = getT();
      const hasSearch = Boolean(searchQuery.trim());
      btn.hidden = !hasSearch;
      btn.title = t.clearSearch;
      btn.setAttribute('aria-label', t.clearSearch);
    }

    function renderCategoryBar(t) {
      const bar = document.getElementById('ctrl-cat-bar');
      if (!bar) return;
      const hasSearch = Boolean(searchQuery.trim());
      bar.hidden = hasSearch;
      if (hasSearch) return;
      bar.innerHTML = '';
      for (const cat of CATEGORIES) {
        const isActive = activeCategory === cat.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctrl-cat-pill' + (isActive ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(isActive));
        btn.setAttribute('data-cat', cat.id);
        btn.textContent = t[cat.labelKey];
        btn.addEventListener('click', () => {
          activeCategory = cat.id;
          renderCategoryBar(getT());
          renderForm(app.getConfig());
          window.AGYAppleFluid?.refreshIndicators?.();
        });
        bar.appendChild(btn);
      }
      window.AGYAppleFluid?.refreshIndicators?.();
    }

    function renderCompanions(lastStatus, t) {
      const strip = document.getElementById('header-companions');
      if (!strip) return;
      if (!lastStatus) {
        strip.style.display = 'none';
        return;
      }
      const pages = lastStatus.cdp?.pages || [];
      const w = pages.filter((p) => p.kind === 'window').length;
      const s = pages.filter((p) => p.kind === 'swarm').length;
      const cap = lastStatus.companions?.capsule;
      const br = lastStatus.companions?.bridge;
      const chips = [
        { text: t.chipTargets(w, s), on: w + s > 0 },
        ...(cap?.installed ? [{ text: `agy-capsule${cap.version ? ' v' + cap.version : ''}`, on: cap.enabled }] : []),
        ...(br?.installed ? [{ text: `bridge${br.version ? ' v' + br.version : ''}`, on: br.enabled }] : []),
      ];
      strip.innerHTML = '';
      for (const c of chips) {
        const el = document.createElement('span');
        el.className = 'chip' + (c.on ? ' on' : '');
        el.textContent = c.text;
        strip.appendChild(el);
      }
      strip.style.display = chips.length > 0 ? 'flex' : 'none';
    }

    function formatProxyReason(raw, t) {
      const s = String(raw || '');
      if (!s) return '';
      if (s === I18N['zh-CN'].proxyReasonNoArg) return t.proxyReasonNoArg;
      if (s === I18N['zh-CN'].proxyReasonHttp1) return t.proxyReasonHttp1;
      const m = /^当前生效代理 \(([^)]+)\) 与配置 \(([^)]+)\) 不一致$/.exec(s);
      if (m) return t.proxyReasonMismatch(m[1], m[2]);
      return s;
    }

    function renderStaticChrome() {
      const t = getT();
      const lastStatus = app.getLastStatus();
      document.documentElement.lang = (app.getConfig().language === 'en' ? 'en' : 'zh-CN');
      document.getElementById('tab-control').textContent = t.tabControl;
      document.getElementById('tab-dashboard').textContent = t.tabDashboard;
      document.getElementById('tab-remote').textContent = t.tabRemote;
      const reinjectBtn = document.getElementById('btn-reinject');
      if (reinjectBtn) {
        reinjectBtn.title = t.btnReinject;
        reinjectBtn.setAttribute('aria-label', t.btnReinject);
      }
      const moreMenuBtn = document.getElementById('btn-more-menu');
      if (moreMenuBtn) {
        moreMenuBtn.title = t.btnMoreTitle;
        moreMenuBtn.setAttribute('aria-label', t.btnMoreTitle);
      }
      document.getElementById('btn-remove').textContent = t.btnRemove;
      const resetBtn = document.getElementById('btn-reset');
      if (resetBtn) {
        resetBtn.textContent = resetArmed ? t.btnResetConfirm : t.btnReset;
        resetBtn.classList.toggle('is-confirming', resetArmed);
      }
      document.getElementById('btn-refresh').textContent = t.btnRefresh;
      document.getElementById('cdp-banner-title').textContent = t.cdpTitle;
      document.getElementById('cdp-banner-desc').textContent = t.cdpDesc;
      document.getElementById('btn-relaunch').textContent = t.btnRelaunch;
      const searchEl = document.getElementById('ctrl-search');
      if (searchEl) searchEl.placeholder = t.searchPlaceholder;
      syncFoldButton();
      renderCategoryBar(t);

      if (lastStatus) {
        const pill = document.getElementById('status-pill');
        const stText = document.getElementById('status-text');
        const cdp = lastStatus.cdp || {};
        const isConnected = Boolean(cdp.connected || (cdp.port && !cdp.needsCdpRestart));
        const targetCount = cdp.pagesCount ?? cdp.pageCount ?? (Array.isArray(cdp.pages) ? cdp.pages.length : 0);
        pill.className = 'status-pill ' + (isConnected ? 'ok' : 'warn');
        stText.textContent = isConnected
          ? t.connected(cdp.port, targetCount)
          : cdp.port
          ? t.waitingPort
          : t.disconnected;
        document.getElementById('meta-line').textContent = t.metaLine(lastStatus.version || '4.0.0', Boolean(lastStatus.watcher?.alive));
        document.getElementById('cdp-banner').classList.toggle('show', !isConnected);
        if (!isConnected) {
          const guard = lastStatus.relaunchGuard || null;
          const descEl = document.getElementById('cdp-banner-desc');
          if (descEl) {
            if (guard?.tripped) {
              descEl.textContent = t.cdpTrippedDesc;
            } else if (guard?.lastAttemptAt && Date.now() - guard.lastAttemptAt < 120000) {
              const remSec = Math.max(1, Math.ceil((120000 - (Date.now() - guard.lastAttemptAt)) / 1000));
              descEl.textContent = t.cdpCooldownDesc(remSec);
            } else {
              descEl.textContent = t.cdpDesc;
            }
          }
        }
        const proxyBanner = document.getElementById('proxy-cold-banner');
        const pr = lastStatus.proxyRuntime || null;
        const cfg = app.getConfig();
        const showProxyCold = Boolean(cfg.proxyColdStartAlert !== false && pr?.coldStartMismatch);
        if (proxyBanner) {
          proxyBanner.classList.toggle('show', showProxyCold);
          if (showProxyCold) {
            document.getElementById('proxy-cold-title').textContent = t.proxyColdTitle;
            document.getElementById('proxy-cold-desc').textContent = formatProxyReason(pr.reason, t);
            document.getElementById('btn-proxy-cold-relaunch').textContent = t.proxyColdRelaunch;
          }
        }
        const studioBanner = document.getElementById('studio-conflict-banner');
        const studioConflict = Boolean(lastStatus.conflicts?.studio?.installed && lastStatus.conflicts?.studio?.enabled);
        if (studioBanner) {
          studioBanner.classList.toggle('show', studioConflict);
          if (studioConflict) {
            document.getElementById('studio-conflict-title').textContent = t.studioConflictTitle;
            document.getElementById('studio-conflict-desc').textContent = t.studioConflictDesc;
          }
        }
        renderCompanions(lastStatus, t);
        renderUpdateSection(lastStatus.update || latestUpdateState, t);
      } else {
        const stText = document.getElementById('status-text');
        const metaEl = document.getElementById('meta-line');
        if (stText && (stText.textContent === I18N['zh-CN'].statusChecking || stText.textContent === I18N.en.statusChecking)) {
          stText.textContent = t.statusChecking;
        }
        if (metaEl && (metaEl.textContent === I18N['zh-CN'].metaLoading || metaEl.textContent === I18N.en.metaLoading)) {
          metaEl.textContent = t.metaLoading;
        }
        renderUpdateSection(latestUpdateState, t);
      }
    }

    function renderUpdateSection(upd, t) {
      if (upd) latestUpdateState = upd;
      const state = upd || latestUpdateState;
      const checkBtn = document.getElementById('btn-check-update');
      if (checkBtn) {
        checkBtn.disabled = updateCheckBusy || updateApplyBusy;
        checkBtn.classList.toggle('is-has-update', Boolean(state?.hasUpdate));
        if (updateCheckBusy) {
          checkBtn.textContent = t.checkingUpdate;
        } else if (state?.hasUpdate && state.latestVersion) {
          checkBtn.textContent = t.updateFoundChip(state.latestVersion);
        } else if (state?.checkedAtMs && state?.ok !== false) {
          checkBtn.textContent = t.upToDate;
        } else {
          checkBtn.textContent = t.btnCheckUpdate;
        }
      }

      const banner = document.getElementById('update-banner');
      if (!banner) return;
      const showBanner = Boolean(state?.hasUpdate && state?.latestVersion && dismissedUpdateVer !== state.latestVersion);
      banner.classList.toggle('show', showBanner);
      if (!showBanner) return;

      const titleEl = document.getElementById('update-banner-title');
      if (titleEl) {
        titleEl.textContent = t.updateBannerTitle(state.currentVersion || '4.0.0', state.latestVersion);
      }
      const notesEl = document.getElementById('update-banner-notes');
      if (notesEl) {
        if (state.isGitRepo) {
          notesEl.textContent = t.updateBannerGitHint;
        } else {
          notesEl.textContent = state.releaseNotes || t.updateBannerNoNotes;
        }
      }
      const applyBtn = document.getElementById('btn-update-apply');
      if (applyBtn) {
        applyBtn.style.display = state.isGitRepo ? 'none' : '';
        applyBtn.disabled = updateApplyBusy || updateCheckBusy;
        applyBtn.textContent = updateApplyBusy ? t.updatingNow : t.btnUpdateApply;
      }
      const copyBtn = document.getElementById('btn-update-copy');
      if (copyBtn) copyBtn.textContent = t.btnCopyCmd;
      const openBtn = document.getElementById('btn-update-open');
      if (openBtn) openBtn.textContent = t.btnOpenRelease;
      const dismissBtn = document.getElementById('btn-update-dismiss');
      if (dismissBtn) dismissBtn.textContent = t.btnUpdateDismiss;
    }

    async function copyTextSafe(text) {
      if (!text) return false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch {
        return false;
      }
    }

    async function handleCheckUpdates() {
      if (updateCheckBusy || updateApplyBusy) return;
      const t = getT();
      updateCheckBusy = true;
      renderUpdateSection(latestUpdateState, t);
      try {
        const res = await app.apiFetch('/api/update/check', {
          method: 'POST',
          body: JSON.stringify({ force: true }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        dismissedUpdateVer = '';
        latestUpdateState = data;
        renderUpdateSection(data, getT());
        if (data.hasUpdate) {
          app.showToast(getT().updateBannerTitle(data.currentVersion, data.latestVersion));
        } else {
          app.showToast(getT().updateUpToDateToast(data.currentVersion));
        }
      } catch (err) {
        app.showToast(getT().updateErrToast(err?.message || String(err)));
      } finally {
        updateCheckBusy = false;
        renderUpdateSection(latestUpdateState, getT());
      }
    }

    async function handleApplyUpdate() {
      if (updateApplyBusy || updateCheckBusy) return;
      const t = getT();
      updateApplyBusy = true;
      renderUpdateSection(latestUpdateState, t);
      try {
        const targetVersion = latestUpdateState?.latestVersion || '';
        const res = await app.apiFetch('/api/update/apply', {
          method: 'POST',
          body: JSON.stringify({ targetVersion }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        if (data.alreadyLatest) {
          app.showToast(getT().updateUpToDateToast(data.updatedVersion || targetVersion));
          await app.refreshStatus();
          return;
        }
        const upgradedVer = data.updatedVersion || targetVersion;
        latestUpdateState = {
          ...(latestUpdateState || {}),
          currentVersion: upgradedVer,
          latestVersion: upgradedVer,
          hasUpdate: false,
        };
        app.showToast(getT().updateSuccessToast(upgradedVer));
        renderUpdateSection(latestUpdateState, getT());
      } catch (err) {
        app.showToast(getT().updateErrToast(err?.message || String(err)));
      } finally {
        updateApplyBusy = false;
        renderUpdateSection(latestUpdateState, getT());
      }
    }

    function buildUiThemeCard(cfg, t) {
      const isApple = cfg.uiTheme === 'apple';
      const curAccent = APPLE_ACCENT_DOTS.some((d) => d.id === cfg.appleAccent) ? cfg.appleAccent : 'blue';
      const accentLabelMap = new Map(t.options.appleAccent || []);

      const card = document.createElement('div');
      card.className = 'studio-subcard';
      card.id = 'card-ui-theme';

      const head = document.createElement('div');
      head.className = 'studio-subcard-head';
      head.innerHTML = `<span>${t.uiThemeCardTitle}</span><span class="studio-subcard-hint">${t.uiThemeCardHint}</span>`;
      card.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'ui-theme-grid';
      grid.setAttribute('role', 'radiogroup');
      grid.setAttribute('aria-label', t.uiThemeCardTitle);

      const items = [
        {
          id: 'classic',
          cls: 'is-classic',
          name: t.uiThemeClassicName,
          desc: t.uiThemeClassicDesc,
          active: !isApple,
        },
        {
          id: 'apple',
          cls: 'is-apple',
          name: t.uiThemeAppleName,
          desc: t.uiThemeAppleDesc,
          active: isApple,
        },
      ];

      for (const it of items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ui-theme-option' + (it.active ? ' is-active' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(it.active));
        btn.setAttribute('data-ui-theme-opt', it.id);
        btn.innerHTML = `
          <div class="ui-theme-preview ${it.cls}" aria-hidden="true">
            <div class="utp-side">
              <div class="utp-row is-sel"></div>
              <div class="utp-row"></div>
              <div class="utp-row"></div>
            </div>
            <div class="utp-main">
              <div class="utp-bubble"></div>
              <div class="utp-composer"><span class="utp-send"></span></div>
            </div>
          </div>
          <div class="ui-theme-meta">
            <div class="ui-theme-name-row">
              <span class="ui-theme-name">${it.name}</span>
              <span class="ui-theme-check">${t.uiThemeActiveBadge}</span>
            </div>
            <div class="ui-theme-desc">${it.desc}</div>
          </div>`;
        btn.addEventListener('click', () => {
          if ((it.id === 'apple') === isApple) return;
          void app.saveOne('uiTheme', it.id);
        });
        grid.appendChild(btn);
      }
      card.appendChild(grid);

      if (isApple) {
        const accentBar = document.createElement('div');
        accentBar.className = 'apple-accent-bar';
        const lbl = document.createElement('div');
        lbl.className = 'apple-accent-label';
        lbl.innerHTML = `<span class="apple-accent-title">${t.appleAccentTitle}</span><span class="apple-accent-current">${accentLabelMap.get(curAccent) || curAccent}</span>`;
        accentBar.appendChild(lbl);

        const dots = document.createElement('div');
        dots.className = 'apple-accent-dots';
        dots.setAttribute('role', 'radiogroup');
        dots.setAttribute('aria-label', t.appleAccentTitle);
        for (const d of APPLE_ACCENT_DOTS) {
          const dotBtn = document.createElement('button');
          dotBtn.type = 'button';
          dotBtn.className = 'apple-accent-dot' + (curAccent === d.id ? ' is-active' : '');
          dotBtn.style.setProperty('--dot-col', d.color);
          const dLabel = accentLabelMap.get(d.id) || d.id;
          dotBtn.title = dLabel;
          dotBtn.setAttribute('aria-label', dLabel);
          dotBtn.setAttribute('role', 'radio');
          dotBtn.setAttribute('aria-checked', String(curAccent === d.id));
          dotBtn.setAttribute('data-apple-accent-opt', d.id);
          dotBtn.addEventListener('click', () => {
            if (curAccent === d.id) return;
            void app.saveOne('appleAccent', d.id);
          });
          dots.appendChild(dotBtn);
        }
        accentBar.appendChild(dots);
        card.appendChild(accentBar);
      }

      const fluidBar = document.createElement('div');
      fluidBar.className = 'apple-fluid-bar';
      fluidBar.id = 'apple-fluid-bar';
      const fluidCopy = document.createElement('div');
      fluidCopy.className = 'apple-fluid-copy';
      const fluidTitle = document.createElement('span');
      fluidTitle.className = 'apple-fluid-title';
      fluidTitle.textContent = t.appleFluidTitle;
      const fluidDesc = document.createElement('span');
      fluidDesc.className = 'apple-fluid-desc';
      fluidDesc.textContent = t.appleFluidDesc;
      fluidCopy.appendChild(fluidTitle);
      fluidCopy.appendChild(fluidDesc);
      fluidBar.appendChild(fluidCopy);

      if (isApple) {
        const badge = document.createElement('span');
        badge.className = 'apple-fluid-badge';
        badge.textContent = t.appleFluidIncludedBadge;
        fluidBar.appendChild(badge);
      } else {
        const sw = document.createElement('label');
        sw.className = 'switch';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = 'sw-apple-fluid';
        cb.checked = cfg.appleFluid === true;
        cb.setAttribute('aria-label', t.appleFluidTitle);
        cb.addEventListener('change', () => {
          void app.saveOne('appleFluid', cb.checked);
        });
        const track = document.createElement('span');
        track.className = 'switch-track';
        sw.appendChild(cb);
        sw.appendChild(track);
        fluidBar.appendChild(sw);
      }
      card.appendChild(fluidBar);

      return card;
    }

    function buildThemeStudioCard(cfg, t) {
      const card = document.createElement('div');
      card.className = 'studio-subcard';
      card.id = 'card-theme-studio';
      const head = document.createElement('div');
      head.className = 'studio-subcard-head';
      head.innerHTML = `<span>${t.themeStudioTitle}</span><span class="studio-subcard-hint">${t.themeStudioHint}</span>`;
      card.appendChild(head);

      if (cfg.uiTheme === 'apple') {
        const note = document.createElement('div');
        note.className = 'theme-classic-paused-note';
        const txt = document.createElement('span');
        txt.textContent = t.appleClassicPausedHint;
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.textContent = t.appleBackToClassicBtn;
        backBtn.addEventListener('click', () => void app.saveOne('uiTheme', 'classic'));
        note.appendChild(txt);
        note.appendChild(backBtn);
        card.appendChild(note);
        return card;
      }

      const swatches = document.createElement('div');
      swatches.className = 'theme-swatches';
      const optLabelMap = new Map(t.options.palette || []);
      for (const sw of PRESET_SWATCHES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-swatch-btn' + (cfg.palette === sw.id ? ' is-active' : '');
        btn.innerHTML = `<span class="theme-swatch-dot" style="background:linear-gradient(135deg,${sw.bg} 45%,${sw.accent} 55%);"></span><span>${optLabelMap.get(sw.id) || sw.id}</span>`;
        btn.addEventListener('click', () => app.saveOne('palette', sw.id));
        swatches.appendChild(btn);
      }
      const customBtn = document.createElement('button');
      customBtn.type = 'button';
      customBtn.className = 'theme-swatch-btn' + (cfg.palette === 'custom' ? ' is-active' : '');
      const curCt = cfg.customTheme && typeof cfg.customTheme === 'object' ? cfg.customTheme : {};
      customBtn.innerHTML = `<span class="theme-swatch-dot" style="background:${curCt.accent || '#4d6bfe'};"></span><span>${optLabelMap.get('custom') || 'Custom'}</span>`;
      customBtn.addEventListener('click', () => app.saveOne('palette', 'custom'));
      swatches.appendChild(customBtn);
      card.appendChild(swatches);

      if (cfg.palette === 'custom') {
        const panel = document.createElement('div');
        panel.className = 'theme-custom-controls';

        const baseId = PRESET_DEFAULTS[curCt.base] ? curCt.base : 'obsidian';
        const baseColors = PRESET_DEFAULTS[baseId];

        const toolbar = document.createElement('div');
        toolbar.className = 'theme-custom-toolbar';

        const modeSel = document.createElement('select');
        for (const [mVal, mLbl] of [['auto', t.themeModeAuto], ['dark', t.themeModeDark], ['light', t.themeModeLight]]) {
          const o = document.createElement('option');
          o.value = mVal;
          o.textContent = mLbl;
          if ((curCt.mode || 'auto') === mVal) o.selected = true;
          modeSel.appendChild(o);
        }
        modeSel.addEventListener('change', () => {
          app.saveOne('customTheme', { ...curCt, mode: modeSel.value });
        });
        toolbar.appendChild(modeSel);

        const cloneSel = document.createElement('select');
        const defOpt = document.createElement('option');
        defOpt.value = '';
        defOpt.textContent = t.themeCloneBtn + '…';
        cloneSel.appendChild(defOpt);
        for (const sw of PRESET_SWATCHES) {
          const o = document.createElement('option');
          o.value = sw.id;
          o.textContent = optLabelMap.get(sw.id) || sw.id;
          cloneSel.appendChild(o);
        }
        cloneSel.addEventListener('change', () => {
          const pick = cloneSel.value;
          if (!pick || !PRESET_DEFAULTS[pick]) return;
          app.saveOne('customTheme', { base: pick, mode: curCt.mode || 'auto', ...PRESET_DEFAULTS[pick] });
        });
        toolbar.appendChild(cloneSel);

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.textContent = t.themeResetBtn;
        resetBtn.style.minHeight = '26px';
        resetBtn.style.fontSize = '11px';
        resetBtn.addEventListener('click', () => app.saveOne('customTheme', {}));
        toolbar.appendChild(resetBtn);
        panel.appendChild(toolbar);

        const grid = document.createElement('div');
        grid.className = 'theme-color-grid';
        for (const tokenKey of Object.keys(t.themeTokens)) {
          const curVal = /^#[0-9a-fA-F]{6}$/.test(String(curCt[tokenKey] || ''))
            ? curCt[tokenKey]
            : baseColors[tokenKey];
          const item = document.createElement('label');
          item.className = 'theme-color-item';
          const colorIn = document.createElement('input');
          colorIn.type = 'color';
          colorIn.value = curVal;

          const meta = document.createElement('div');
          meta.className = 'theme-color-meta';
          const lbl = document.createElement('span');
          lbl.className = 'theme-color-name';
          lbl.textContent = t.themeTokens[tokenKey];
          const hexIn = document.createElement('input');
          hexIn.type = 'text';
          hexIn.className = 'theme-color-hex';
          hexIn.value = curVal;
          hexIn.maxLength = 7;

          colorIn.addEventListener('input', () => {
            hexIn.value = colorIn.value;
          });
          colorIn.addEventListener('change', () => {
            app.saveOne('customTheme', { ...curCt, base: baseId, [tokenKey]: colorIn.value });
          });
          hexIn.addEventListener('change', () => {
            const v = hexIn.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(v)) {
              colorIn.value = v;
              app.saveOne('customTheme', { ...curCt, base: baseId, [tokenKey]: v.toLowerCase() });
            } else {
              hexIn.value = colorIn.value;
            }
          });

          meta.appendChild(lbl);
          meta.appendChild(hexIn);
          item.appendChild(colorIn);
          item.appendChild(meta);
          grid.appendChild(item);
        }
        panel.appendChild(grid);
        card.appendChild(panel);
      }
      return card;
    }

    function buildFontStudioCard(cfg, t) {
      if (!fontLoaded) {
        fontLoaded = true;
        void refreshFonts(true);
      }
      const fe = window.__agCsFontEngine || null;
      const curPreset = (cfg.fontPreset && typeof cfg.fontPreset === 'string') ? cfg.fontPreset : 'default';
      const curWeight = (cfg.fontWeight && typeof cfg.fontWeight === 'string') ? cfg.fontWeight : 'normal';
      const ladder = fe?.FONT_WEIGHT_LADDER?.[curWeight] || { base: 400, medium: 500, semibold: 600, bold: 700 };
      const activeMeta = typeof app.getActiveFontMeta === 'function' ? app.getActiveFontMeta() : null;
      const activeItem = fontItems.find((it) => it.name === cfg.fontFile) || null;
      const resolvedStack = fe ? fe.resolveFontStack(cfg, activeMeta || (activeItem ? { file: activeItem.name, family: activeItem.family, isVariable: activeItem.isVariable } : null)) : '';
      const isVariableActive = Boolean(curPreset === 'imported' && (activeMeta?.isVariable || activeItem?.isVariable));

      const card = document.createElement('div');
      card.className = 'studio-subcard';
      card.id = 'card-font-studio';

      const head = document.createElement('div');
      head.className = 'studio-subcard-head';
      head.innerHTML = `<span>${t.fontStudioTitle}</span><span class="studio-subcard-hint">${t.fontStudioHint}</span>`;
      card.appendChild(head);

      // Live Typography Preview Box
      const previewBox = document.createElement('div');
      previewBox.className = 'font-preview-box';
      if (resolvedStack) previewBox.style.fontFamily = resolvedStack;

      const sampleEl = document.createElement('div');
      sampleEl.className = 'font-preview-sample';
      sampleEl.textContent = t.fontPreviewSample;
      sampleEl.style.fontWeight = String(ladder.base);
      if (isVariableActive) sampleEl.style.fontVariationSettings = `"wght" ${ladder.base}`;

      const contrastRow = document.createElement('div');
      contrastRow.className = 'font-preview-contrast';
      const regSpan = document.createElement('span');
      regSpan.className = 'font-preview-tag';
      regSpan.style.fontWeight = String(ladder.base);
      if (isVariableActive) regSpan.style.fontVariationSettings = `"wght" ${ladder.base}`;
      regSpan.textContent = t.fontPreviewRegular(ladder.base);
      const boldSpan = document.createElement('span');
      boldSpan.className = 'font-preview-tag is-strong';
      boldSpan.style.fontWeight = String(ladder.bold);
      if (isVariableActive) boldSpan.style.fontVariationSettings = `"wght" ${ladder.bold}`;
      boldSpan.textContent = t.fontPreviewBold(ladder.bold);

      const activeBadge = document.createElement('span');
      activeBadge.className = 'font-preview-active-badge';
      const presetOptMap = new Map(t.options.fontPreset || []);
      activeBadge.textContent =
        curPreset === 'imported' && (activeItem?.displayName || activeMeta?.displayName)
          ? (activeItem?.displayName || activeMeta?.displayName)
          : curPreset === 'custom-name' && cfg.fontCustomName
          ? cfg.fontCustomName
          : (presetOptMap.get(curPreset) || curPreset);

      contrastRow.appendChild(regSpan);
      contrastRow.appendChild(boldSpan);
      contrastRow.appendChild(activeBadge);
      previewBox.appendChild(sampleEl);
      previewBox.appendChild(contrastRow);
      card.appendChild(previewBox);

      // Weight Selector (6 hierarchical weights)
      const weightLabel = document.createElement('div');
      weightLabel.className = 'font-block-label';
      weightLabel.textContent = t.fontWeightTitle;
      card.appendChild(weightLabel);

      const weightGrid = document.createElement('div');
      weightGrid.className = 'font-weight-grid';
      weightGrid.setAttribute('role', 'radiogroup');
      weightGrid.setAttribute('aria-label', t.fontWeightTitle);
      const weightSpecs = [
        ['thin', 200],
        ['light', 300],
        ['normal', 400],
        ['medium', 500],
        ['semibold', 600],
        ['bold', 700],
      ];
      for (const [wId, wNum] of weightSpecs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = curWeight === wId;
        btn.className = 'font-weight-btn' + (isActive ? ' is-active' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(isActive));
        btn.setAttribute('data-font-weight-opt', wId);
        const wName = t.fontWeightShort?.[wId] || wId;
        btn.innerHTML = `<span class="fw-label" style="font-weight:${wNum};">${wName}</span><span class="fw-num">${wNum}</span>`;
        btn.addEventListener('click', () => {
          if (curWeight === wId) return;
          void app.saveOne('fontWeight', wId);
        });
        weightGrid.appendChild(btn);
      }
      card.appendChild(weightGrid);

      // Font Presets & Source Picker
      const presetLabel = document.createElement('div');
      presetLabel.className = 'font-block-label';
      presetLabel.textContent = t.fontPresetTitle;
      card.appendChild(presetLabel);

      const presetsWrap = document.createElement('div');
      presetsWrap.className = 'font-presets-wrap';
      for (const [pVal, pLbl] of (t.options.fontPreset || [])) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = curPreset === pVal;
        btn.className = 'theme-swatch-btn font-preset-btn' + (isActive ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(isActive));
        btn.setAttribute('data-font-preset-opt', pVal);
        btn.textContent = pLbl;
        btn.addEventListener('click', () => {
          if (pVal === 'imported') {
            fontLibraryOpen = true;
            if (!cfg.fontFile && fontItems.length > 0) {
              void app.saveUpdates({ fontPreset: 'imported', fontFile: fontItems[0].name });
            } else {
              void app.saveOne('fontPreset', 'imported');
            }
            return;
          }
          void app.saveOne('fontPreset', pVal);
        });
        presetsWrap.appendChild(btn);
      }
      card.appendChild(presetsWrap);

      // Custom local font family input
      if (curPreset === 'custom-name') {
        const customRow = document.createElement('div');
        customRow.className = 'wp-path-row font-custom-row';
        const customIn = document.createElement('input');
        customIn.type = 'text';
        customIn.value = String(cfg.fontCustomName || '');
        customIn.maxLength = 120;
        customIn.placeholder = t.fontCustomPlaceholder;
        customIn.setAttribute('aria-label', t.fontCustomPlaceholder);
        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'primary';
        applyBtn.textContent = t.fontCustomApply;
        const submitCustom = async () => {
          const val = customIn.value.trim();
          const ok = await app.saveUpdates({ fontPreset: 'custom-name', fontCustomName: val });
          if (ok && val) app.showToast(t.fontCustomSavedToast);
        };
        applyBtn.addEventListener('click', () => void submitCustom());
        customIn.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            void submitCustom();
          }
        });
        customRow.appendChild(customIn);
        customRow.appendChild(applyBtn);
        card.appendChild(customRow);
      }

      // Local Custom Font Library & Importer
      const libDetails = document.createElement('details');
      libDetails.className = 'font-library-details';
      libDetails.open = fontLibraryOpen || curPreset === 'imported' || fontItems.length > 0;
      libDetails.addEventListener('toggle', () => {
        fontLibraryOpen = libDetails.open;
      });
      const libSummary = document.createElement('summary');
      libSummary.innerHTML = `<span>${t.fontLibraryTitle}</span><span class="studio-subcard-count">${fontItems.length}</span>`;
      libDetails.appendChild(libSummary);

      const libBody = document.createElement('div');
      libBody.className = 'font-library-body';

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.ttf,.otf,.woff2,.woff,font/ttf,font/otf,font/woff2,font/woff';
      fileInput.style.display = 'none';

      const progressWrap = document.createElement('div');
      progressWrap.className = 'wp-progress';
      const progressBar = document.createElement('div');
      progressBar.className = 'wp-progress-bar';
      progressWrap.appendChild(progressBar);

      const dropzone = document.createElement('div');
      dropzone.className = 'wp-dropzone font-dropzone';
      dropzone.setAttribute('role', 'button');
      dropzone.setAttribute('tabindex', '0');
      dropzone.setAttribute('aria-label', t.fontDropTitle);
      dropzone.innerHTML = `<div class="wp-drop-title">${t.fontDropTitle}</div><div class="wp-drop-sub">${t.fontDropSub}</div>`;
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
      dropzone.addEventListener('drop', (ev) => {
        ev.preventDefault();
        dropzone.classList.remove('is-dragover');
        const f = ev.dataTransfer?.files?.[0];
        if (f) void uploadFontFile(f, progressWrap, progressBar, t);
      });
      fileInput.addEventListener('change', () => {
        const f = fileInput.files?.[0];
        fileInput.value = '';
        if (f) void uploadFontFile(f, progressWrap, progressBar, t);
      });

      libBody.appendChild(fileInput);
      libBody.appendChild(dropzone);
      libBody.appendChild(progressWrap);

      const pathRow = document.createElement('div');
      pathRow.className = 'wp-path-row';
      const pathInput = document.createElement('input');
      pathInput.type = 'text';
      pathInput.placeholder = t.fontPathPlaceholder;
      const importBtn = document.createElement('button');
      importBtn.type = 'button';
      importBtn.textContent = t.fontImportBtn;
      importBtn.addEventListener('click', async () => {
        const fp = pathInput.value.trim();
        if (!fp) return;
        importBtn.disabled = true;
        fontLibraryOpen = true;
        try {
          const res = await app.apiFetch('/api/font/import-path', {
            method: 'POST',
            body: JSON.stringify({ filePath: fp }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
          pathInput.value = '';
          if (data.items) fontItems = data.items;
          if (data.activeFontMeta && typeof app.syncPanelTypography === 'function') {
            app.syncPanelTypography(data.config || app.getConfig(), data.activeFontMeta);
          }
          app.showToast(t.fontImportedToast);
          await app.refreshStatus();
          void refreshFonts(true);
        } catch (err) {
          app.showToast(t.saveErrToast(err?.message || String(err)));
        } finally {
          importBtn.disabled = false;
        }
      });
      pathRow.appendChild(pathInput);
      pathRow.appendChild(importBtn);
      libBody.appendChild(pathRow);

      const gallery = document.createElement('div');
      gallery.className = 'wp-gallery font-gallery';
      if (fontItems.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:11px;color:var(--muted-fg);text-align:center;padding:6px 0;';
        empty.textContent = t.fontEmpty;
        gallery.appendChild(empty);
      } else {
        for (const it of fontItems) {
          const isActive = curPreset === 'imported' && cfg.fontFile === it.name;
          const row = document.createElement('div');
          row.className = 'wp-item font-item' + (isActive ? ' is-active' : '');
          row.setAttribute('role', 'button');
          row.setAttribute('tabindex', '0');
          row.setAttribute('aria-pressed', String(isActive));

          const glyph = document.createElement('div');
          glyph.className = 'font-item-glyph';
          glyph.textContent = 'Aa';
          if (it.family) glyph.style.fontFamily = `"${it.family}", sans-serif`;
          row.appendChild(glyph);

          const meta = document.createElement('div');
          meta.className = 'wp-item-meta';
          const nameEl = document.createElement('div');
          nameEl.className = 'wp-item-name';
          nameEl.textContent = it.displayName || it.name;
          if (it.family) nameEl.style.fontFamily = `"${it.family}", sans-serif`;
          const subEl = document.createElement('div');
          subEl.className = 'wp-item-sub';
          const extTag = String(it.name || '').split('.').pop().toUpperCase();
          const kindTag = it.isVariable ? t.fontBadgeVariable : t.fontBadgeStatic(it.weightClass || 400);
          subEl.textContent = `${extTag} · ${kindTag} · ${fmtSize(it.size)}`;
          meta.appendChild(nameEl);
          meta.appendChild(subEl);
          row.appendChild(meta);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'wp-item-del';
          delBtn.textContent = t.fontDelBtn;
          delBtn.addEventListener('click', async (ev) => {
            ev.stopPropagation();
            const res = await app.apiFetch('/api/font/delete', {
              method: 'POST',
              body: JSON.stringify({ name: it.name }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
              fontItems = data.items || [];
              if (typeof app.syncPanelTypography === 'function') {
                app.syncPanelTypography(data.config || app.getConfig(), data.activeFontMeta || null);
              }
              await app.refreshStatus();
            }
          });
          row.appendChild(delBtn);

          const activateFont = () => {
            void app.saveUpdates({ fontPreset: 'imported', fontFile: it.name });
          };
          row.addEventListener('click', activateFont);
          row.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              activateFont();
            }
          });
          gallery.appendChild(row);
        }
      }
      libBody.appendChild(gallery);
      libDetails.appendChild(libBody);
      card.appendChild(libDetails);
      return card;
    }

    function buildWallpaperStudioCard(cfg, t) {
      if (!wallpaperLoaded) {
        wallpaperLoaded = true;
        void refreshWallpapers(true);
      }
      const card = document.createElement('div');
      card.className = 'studio-subcard';
      card.id = 'card-wallpaper-studio';

      const head = document.createElement('div');
      head.className = 'studio-subcard-head';
      head.innerHTML = `<span>${t.wpStudioTitle}</span><span class="studio-subcard-count">${wallpaperItems.length}</span>`;
      card.appendChild(head);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.mp4,.webm,.gif,.webp,.png,.jpg,.jpeg,video/mp4,video/webm,image/*';
      fileInput.style.display = 'none';

      const progressWrap = document.createElement('div');
      progressWrap.className = 'wp-progress';
      const progressBar = document.createElement('div');
      progressBar.className = 'wp-progress-bar';
      progressWrap.appendChild(progressBar);

      const dropzone = document.createElement('div');
      dropzone.className = 'wp-dropzone';
      dropzone.setAttribute('role', 'button');
      dropzone.setAttribute('tabindex', '0');
      dropzone.setAttribute('aria-label', t.wpDropTitle);
      dropzone.innerHTML = `<div class="wp-drop-title">${t.wpDropTitle}</div><div class="wp-drop-sub">${t.wpDropSub}</div>`;
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
      dropzone.addEventListener('drop', (ev) => {
        ev.preventDefault();
        dropzone.classList.remove('is-dragover');
        const f = ev.dataTransfer?.files?.[0];
        if (f) void uploadWallpaperFile(f, progressWrap, progressBar, t);
      });
      fileInput.addEventListener('change', () => {
        const f = fileInput.files?.[0];
        fileInput.value = '';
        if (f) void uploadWallpaperFile(f, progressWrap, progressBar, t);
      });

      card.appendChild(fileInput);
      card.appendChild(dropzone);
      card.appendChild(progressWrap);

      const pathRow = document.createElement('div');
      pathRow.className = 'wp-path-row';
      const pathInput = document.createElement('input');
      pathInput.type = 'text';
      pathInput.placeholder = t.wpPathPlaceholder;
      const importBtn = document.createElement('button');
      importBtn.type = 'button';
      importBtn.textContent = t.wpImportBtn;
      importBtn.addEventListener('click', async () => {
        const fp = pathInput.value.trim();
        if (!fp) return;
        importBtn.disabled = true;
        try {
          const res = await app.apiFetch('/api/wallpaper/import-path', {
            method: 'POST',
            body: JSON.stringify({ filePath: fp }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
          pathInput.value = '';
          if (data.items) wallpaperItems = data.items;
          app.showToast(t.wpImportedToast);
          await app.refreshStatus();
        } catch (err) {
          app.showToast(t.saveErrToast(err?.message || String(err)));
        } finally {
          importBtn.disabled = false;
        }
      });
      pathRow.appendChild(pathInput);
      pathRow.appendChild(importBtn);
      card.appendChild(pathRow);

      const gallery = document.createElement('div');
      gallery.className = 'wp-gallery';
      if (wallpaperItems.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:11px;color:var(--muted-fg);text-align:center;padding:6px 0;';
        empty.textContent = t.wpEmpty;
        gallery.appendChild(empty);
      } else {
        for (const it of wallpaperItems) {
          const row = document.createElement('div');
          row.className = 'wp-item' + (cfg.wpFile === it.name ? ' is-active' : '');
          row.setAttribute('role', 'button');
          row.setAttribute('tabindex', '0');
          row.setAttribute('aria-pressed', String(cfg.wpFile === it.name));
          if (it.previewUrl && it.kind === 'video') {
            const v = document.createElement('video');
            v.className = 'wp-thumb';
            v.src = it.previewUrl;
            v.muted = true;
            v.playsInline = true;
            v.preload = 'metadata';
            row.appendChild(v);
          } else if (it.previewUrl) {
            const img = document.createElement('img');
            img.className = 'wp-thumb';
            img.src = it.previewUrl;
            img.alt = '';
            row.appendChild(img);
          }
          const meta = document.createElement('div');
          meta.className = 'wp-item-meta';
          const nameEl = document.createElement('div');
          nameEl.className = 'wp-item-name';
          nameEl.textContent = it.name;
          const subEl = document.createElement('div');
          subEl.className = 'wp-item-sub';
          subEl.textContent = `${it.kind === 'video' ? 'VIDEO' : 'IMAGE'} · ${fmtSize(it.size)}`;
          meta.appendChild(nameEl);
          meta.appendChild(subEl);
          row.appendChild(meta);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'wp-item-del';
          delBtn.textContent = t.wpDelBtn;
          delBtn.addEventListener('click', async (ev) => {
            ev.stopPropagation();
            const res = await app.apiFetch('/api/wallpaper/delete', {
              method: 'POST',
              body: JSON.stringify({ name: it.name }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.ok) {
              wallpaperItems = data.items || [];
              await app.refreshStatus();
            }
          });
          row.appendChild(delBtn);

          const activateWallpaper = () => {
            const updates = { wpFile: it.name };
            if (!cfg.wpMode || cfg.wpMode === 'off') updates.wpMode = 'global';
            void app.saveUpdates(updates);
          };
          row.addEventListener('click', activateWallpaper);
          row.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              activateWallpaper();
            }
          });
          gallery.appendChild(row);
        }
      }
      card.appendChild(gallery);
      return card;
    }

    function buildSettingRow(key, cfg, t) {
      const [name, desc] = t.labels[key] || [key, ''];
      const options = t.options[key];
      const sliderSpec = SLIDER_SPECS[key] || null;
      const rule = SUBROW_RULES[key] || null;
      const isSubrow = Boolean(rule);
      const dimmed = rule && typeof rule.dim === 'function' ? Boolean(rule.dim(cfg)) : false;
      const badgeText = rule?.badgeKey ? t[rule.badgeKey] : '';

      const row = document.createElement('div');
      row.className = 'row' + (isSubrow ? ' is-subrow' : '') + (dimmed ? ' is-dimmed' : '');
      const labelDiv = document.createElement('div');
      labelDiv.className = 'row-label';
      const badgeHtml = badgeText ? `<span class="row-badge">${badgeText}</span>` : '';
      labelDiv.innerHTML = `<div class="row-name">${name}${badgeHtml}</div>${desc ? `<div class="row-desc">${desc}</div>` : ''}`;
      row.appendChild(labelDiv);

      if (sliderSpec) {
        const wrap = document.createElement('div');
        wrap.className = 'range-ctl';
        if (Array.isArray(sliderSpec.presets)) {
          wrap.style.width = 'auto';
          const presetsDiv = document.createElement('div');
          presetsDiv.className = 'range-presets';
          for (const [pVal, pKey] of sliderSpec.presets) {
            const curNum = Number.isFinite(Number(cfg[key])) ? Number(cfg[key]) : sliderSpec.def;
            const pb = document.createElement('button');
            pb.type = 'button';
            pb.className = 'range-preset-btn' + (curNum === pVal ? ' is-active' : '');
            pb.textContent = t[pKey] || `${pVal}${sliderSpec.unit}`;
            pb.disabled = dimmed;
            pb.addEventListener('click', () => app.saveOne(key, pVal));
            presetsDiv.appendChild(pb);
          }
          wrap.appendChild(presetsDiv);
        }
        const range = document.createElement('input');
        range.type = 'range';
        range.min = String(sliderSpec.min);
        range.max = String(sliderSpec.max);
        range.step = String(sliderSpec.step);
        range.setAttribute('aria-label', name);
        const curVal = Number.isFinite(Number(cfg[key])) ? Number(cfg[key]) : sliderSpec.def;
        range.value = String(curVal);
        range.disabled = dimmed;
        const valSpan = document.createElement('span');
        valSpan.className = 'range-val';
        valSpan.textContent = `${curVal}${sliderSpec.unit}`;
        range.addEventListener('input', () => {
          valSpan.textContent = `${range.value}${sliderSpec.unit}`;
        });
        range.addEventListener('change', () => {
          app.saveOne(key, parseInt(range.value, 10));
        });
        wrap.appendChild(range);
        wrap.appendChild(valSpan);
        row.appendChild(wrap);
      } else if (!options) {
        const sw = document.createElement('label');
        sw.className = 'switch' + (isSubrow ? ' is-sub-switch' : '');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.setAttribute('aria-label', name);
        cb.checked = isSwitchChecked(key, cfg);
        cb.disabled = dimmed;
        cb.addEventListener('change', () => app.saveOne(key, key === 'mascot' ? (cb.checked ? 'crab' : 'off') : cb.checked));
        const track = document.createElement('span');
        track.className = 'switch-track';
        sw.appendChild(cb);
        sw.appendChild(track);
        row.appendChild(sw);
      } else {
        const sel = document.createElement('select');
        sel.disabled = dimmed;
        sel.setAttribute('aria-label', name);
        for (const [val, text] of options) {
          const opt = document.createElement('option');
          opt.value = val;
          opt.textContent = text;
          if (cfg[key] === val) opt.selected = true;
          sel.appendChild(opt);
        }
        sel.addEventListener('change', () => app.saveOne(key, sel.value));
        row.appendChild(sel);
      }
      return row;
    }

    function renderPowertoolsBlocks(body, keys, cfg, t) {
      const blocks = [
        { titleKey: 'subBlockGuardrails', keys: ['loopBreakerEnabled', 'loopBreakerThreshold', 'gitShadowCheckpoint', 'hookInlineStatus'] },
        { titleKey: 'subBlockRewind', keys: ['rewindPanel', 'undoConfirmMode', 'branchSession', 'messageEdit', 'fileContextMenu'] },
        { titleKey: 'subBlockProgress', keys: ['taskProgressCard', 'stageCollapse', 'stagePromptInjection', 'windowUnreadTitle'] },
        { titleKey: 'subBlockSystem', keys: ['headerExtensionsBar', 'sidebarExtensionsSection', 'hideOnClose', 'autoRelaunchWithCdp', 'autoCheckUpdate'] },
      ];
      const keySet = new Set(keys);
      for (const blk of blocks) {
        const matching = blk.keys.filter((k) => keySet.has(k));
        if (matching.length === 0) continue;
        const subTitle = document.createElement('div');
        subTitle.className = 'ctrl-subblock-title';
        subTitle.textContent = t[blk.titleKey] || blk.titleKey;
        body.appendChild(subTitle);
        for (const k of matching) {
          body.appendChild(buildSettingRow(k, cfg, t));
        }
      }
    }

    function renderScenePresetsBar(cfg, t) {
      const bar = document.getElementById('ctrl-presets-bar');
      if (!bar) return;
      bar.innerHTML = '';
      for (const preset of SCENE_PRESETS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isMatch =
          (preset.id === 'focus' && cfg.petMode === 'focus' && cfg.homeRipple === false && cfg.compactChatLayout === true) ||
          (preset.id === 'cockpit' && cfg.petMode === 'companion' && cfg.hudTopBar === true && cfg.compactChatLayout === true) ||
          (preset.id === 'studio' && cfg.petMode === 'playground' && cfg.homeRipple === true);
        btn.className = 'ctrl-preset-pill' + (isMatch ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(isMatch));
        const label = t[preset.labelKey] || preset.id;
        const dot = document.createElement('span');
        dot.className = 'ctrl-preset-dot';
        dot.setAttribute('aria-hidden', 'true');
        const txt = document.createElement('span');
        txt.textContent = label;
        btn.appendChild(dot);
        btn.appendChild(txt);
        btn.addEventListener('click', async () => {
          const ok = await app.saveUpdates(preset.updates);
          if (ok) app.showToast(t.presetApplied(label));
        });
        bar.appendChild(btn);
      }
    }

    function renderForm(cfg) {
      const t = getT();
      const container = document.getElementById('sections');
      const q = searchQuery.trim().toLowerCase();
      container.innerHTML = '';
      renderScenePresetsBar(cfg, t);
      renderCategoryBar(t);
      syncFoldButton();

      const matchesKey = (key) => {
        const [name, desc] = t.labels[key] || [key, ''];
        return `${key} ${name} ${desc}`.toLowerCase().includes(q);
      };

      if (q) {
        let matchedGroups = 0;
        for (const group of GROUPS) {
          const groupTitle = String(t[group.titleKey] || '');
          const groupMatches = groupTitle.toLowerCase().includes(q);
          const visibleMainKeys = group.keys.filter((key) => groupMatches || matchesKey(key));
          const visibleHudKeys = Array.isArray(group.hudKeys)
            ? group.hudKeys.filter((key) => groupMatches || matchesKey(key))
            : [];
          if (visibleMainKeys.length === 0 && visibleHudKeys.length === 0) continue;
          matchedGroups++;
          const sec = document.createElement('div');
          sec.className = 'section';
          const head = document.createElement('div');
          head.className = 'section-head';
          head.innerHTML = `<span class="section-title"><span>${group.icon}</span><span>${groupTitle}</span></span><span class="section-badge">${visibleMainKeys.length + visibleHudKeys.length}</span>`;
          sec.appendChild(head);
          const body = document.createElement('div');
          body.className = 'section-body';
          for (const key of visibleMainKeys) body.appendChild(buildSettingRow(key, cfg, t));
          for (const key of visibleHudKeys) body.appendChild(buildSettingRow(key, cfg, t));
          sec.appendChild(body);
          container.appendChild(sec);
        }
        if (matchedGroups === 0) {
          const empty = document.createElement('div');
          empty.className = 'ctrl-empty';
          empty.textContent = t.emptySearch;
          container.appendChild(empty);
        }
        return;
      }

      if (activeCategory === 'theme') {
        const sec = document.createElement('div');
        sec.className = 'section';
        const body = document.createElement('div');
        body.className = 'section-body';
        body.appendChild(buildUiThemeCard(cfg, t));
        for (const key of THEME_KEYS) {
          if (key === 'palette' && cfg.uiTheme === 'apple') {
            body.appendChild(buildThemeStudioCard(cfg, t));
            body.appendChild(buildFontStudioCard(cfg, t));
            continue;
          }
          if (key === 'sidebarCompact' || key === 'sidebarFoldEmpty') {
            if (cfg.sidebarRestyle === false) continue;
          }
          if (key === 'placeholderStyle' && !cfg.composerRestyle) continue;
          body.appendChild(buildSettingRow(key, cfg, t));
          if (key === 'palette') {
            body.appendChild(buildThemeStudioCard(cfg, t));
            body.appendChild(buildFontStudioCard(cfg, t));
          }
        }
        sec.appendChild(body);
        container.appendChild(sec);
        return;
      }

      if (activeCategory === 'wallpaper') {
        const sec = document.createElement('div');
        sec.className = 'section';
        const body = document.createElement('div');
        body.className = 'section-body';
        body.appendChild(buildSettingRow('wpMode', cfg, t));
        body.appendChild(buildWallpaperStudioCard(cfg, t));
        const wpActive = cfg.wpMode === 'global' || cfg.wpMode === 'home';
        if (!wpActive) {
          const hint = document.createElement('div');
          hint.className = 'wp-off-hint';
          hint.textContent = t.wpOffHint;
          body.appendChild(hint);
        } else {
          const paramsTitle = document.createElement('div');
          paramsTitle.className = 'ctrl-subblock-title';
          paramsTitle.textContent = t.wpParamsTitle;
          body.appendChild(paramsTitle);
          for (const key of WALLPAPER_PARAM_KEYS) {
            if (key === 'wpSurfaceAlpha' && cfg.wpMode !== 'global') continue;
            body.appendChild(buildSettingRow(key, cfg, t));
          }
        }
        sec.appendChild(body);
        container.appendChild(sec);
        return;
      }

      const targetGroupId = activeCategory;
      const group = GROUPS.find((g) => g.id === targetGroupId) || GROUPS[0];
      const sec = document.createElement('div');
      sec.className = 'section';
      const body = document.createElement('div');
      body.className = 'section-body';

      if (group.id === 'powertools') {
        renderPowertoolsBlocks(body, group.keys, cfg, t);
      } else {
        for (const key of group.keys) {
          if (key === 'effortAccent' && (cfg.effortSliderStyle || 'claude') !== 'claude') continue;
          if (key === 'performanceBackdrop' && cfg.effortSliderStyle !== 'liangwufeng') continue;
          body.appendChild(buildSettingRow(key, cfg, t));
        }
      }

      if (Array.isArray(group.hudKeys) && group.hudKeys.length > 0) {
        const details = document.createElement('details');
        details.className = 'ctrl-subdetails';
        details.open = hudDetailsOpen || group.hudKeys.some((k) => cfg[k] === true);
        details.addEventListener('toggle', () => {
          hudDetailsOpen = details.open;
        });
        const toggleHudKeys = group.hudKeys.filter((k) => !t.options[k]);
        const enabledHud = toggleHudKeys.filter((k) => isSwitchChecked(k, cfg)).length;
        const summary = document.createElement('summary');
        summary.innerHTML = `<span>${t.hudDetailsLabel}</span><span class="section-badge">${enabledHud}/${toggleHudKeys.length}</span>`;
        details.appendChild(summary);
        const subList = document.createElement('div');
        subList.className = 'ctrl-subdetails-body';
        for (const key of group.hudKeys) {
          subList.appendChild(buildSettingRow(key, cfg, t));
        }
        details.appendChild(subList);
        body.appendChild(details);
      }

      sec.appendChild(body);
      container.appendChild(sec);
    }

    function navigateToSection(section) {
      const rawSec = String(section || '').toLowerCase();
      const map = {
        appearance: 'theme',
        theme: 'theme',
        font: 'theme',
        wallpaper: 'wallpaper',
        interaction: 'interaction',
        telemetry: 'telemetry',
        powertools: 'powertools',
      };
      activeCategory = map[rawSec] || 'theme';
      if (rawSec === 'font') fontLibraryOpen = true;
      searchQuery = '';
      const searchEl = document.getElementById('ctrl-search');
      if (searchEl) searchEl.value = '';
      renderCategoryBar(getT());
      renderForm(app.getConfig());
      const focusTarget =
        rawSec === 'font'
          ? document.getElementById('card-font-studio')
          : activeCategory === 'theme'
          ? document.getElementById('card-theme-studio')
          : activeCategory === 'wallpaper'
          ? document.getElementById('card-wallpaper-studio')
          : document.querySelector('#sections .section');
      if (focusTarget) {
        focusTarget.classList.remove('is-nav-highlight');
        void focusTarget.offsetWidth;
        focusTarget.classList.add('is-nav-highlight');
        if (typeof focusTarget.scrollIntoView === 'function') {
          focusTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }

    const searchInput = document.getElementById('ctrl-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value || '';
        renderForm(app.getConfig());
      });
    }
    const foldBtn = document.getElementById('btn-ctrl-fold');
    if (foldBtn) {
      foldBtn.addEventListener('click', () => {
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderForm(app.getConfig());
      });
    }

    const moreBtn = document.getElementById('btn-more-menu');
    const morePop = document.getElementById('header-more-popover');
    const closeMoreMenu = () => {
      if (morePop) morePop.hidden = true;
      if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
    };
    if (moreBtn && morePop) {
      moreBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const nextOpen = morePop.hidden;
        morePop.hidden = !nextOpen;
        moreBtn.setAttribute('aria-expanded', String(nextOpen));
      });
      document.addEventListener('click', (ev) => {
        if (!morePop.hidden && !morePop.contains(ev.target) && ev.target !== moreBtn) {
          closeMoreMenu();
        }
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && !morePop.hidden) {
          closeMoreMenu();
          moreBtn.focus();
        }
      });
    }

    document.getElementById('btn-reinject').addEventListener('click', () => app.postAction('/api/reinject', 'btnReinject'));
    document.getElementById('btn-remove').addEventListener('click', () => {
      closeMoreMenu();
      void app.postAction('/api/remove', 'btnRemove');
    });
    document.getElementById('btn-reset').addEventListener('click', async () => {
      if (!resetArmed) {
        resetArmed = true;
        renderStaticChrome();
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
          resetArmed = false;
          renderStaticChrome();
        }, 3500);
        return;
      }
      clearTimeout(resetConfirmTimer);
      resetArmed = false;
      closeMoreMenu();
      await app.postAction('/api/reset', 'btnReset');
    });
    document.getElementById('btn-refresh').addEventListener('click', () => {
      closeMoreMenu();
      wallpaperLoaded = false;
      fontLoaded = false;
      void app.refreshStatus();
    });
    document.getElementById('btn-relaunch').addEventListener('click', () => app.postAction('/api/relaunch', 'btnRelaunch'));
    const proxyColdBtn = document.getElementById('btn-proxy-cold-relaunch');
    if (proxyColdBtn) {
      proxyColdBtn.addEventListener('click', () => app.postAction('/api/relaunch', 'btnRelaunch'));
    }
    const checkUpdBtn = document.getElementById('btn-check-update');
    if (checkUpdBtn) {
      checkUpdBtn.addEventListener('click', () => void handleCheckUpdates());
    }
    const applyUpdBtn = document.getElementById('btn-update-apply');
    if (applyUpdBtn) {
      applyUpdBtn.addEventListener('click', () => void handleApplyUpdate());
    }
    const copyUpdBtn = document.getElementById('btn-update-copy');
    if (copyUpdBtn) {
      copyUpdBtn.addEventListener('click', async () => {
        const cmd = latestUpdateState?.installCommand || '';
        const ok = await copyTextSafe(cmd);
        app.showToast(ok ? getT().copiedCmdToast : getT().updateErrToast('clipboard unavailable'));
      });
    }
    const openUpdBtn = document.getElementById('btn-update-open');
    if (openUpdBtn) {
      openUpdBtn.addEventListener('click', async () => {
        try {
          const res = await app.apiFetch('/api/update/open-url', {
            method: 'POST',
            body: JSON.stringify({ url: latestUpdateState?.releaseUrl || '' }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        } catch (err) {
          app.showToast(getT().updateErrToast(err?.message || String(err)));
        }
      });
    }
    const dismissUpdBtn = document.getElementById('btn-update-dismiss');
    if (dismissUpdBtn) {
      dismissUpdBtn.addEventListener('click', () => {
        if (latestUpdateState?.latestVersion) {
          dismissedUpdateVer = latestUpdateState.latestVersion;
        }
        renderUpdateSection(latestUpdateState, getT());
      });
    }

    return { getT, renderStaticChrome, renderForm, navigateToSection };
  };
})(typeof window !== 'undefined' ? window : globalThis);
