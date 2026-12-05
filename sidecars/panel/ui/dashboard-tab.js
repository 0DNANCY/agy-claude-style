// Tab 2: Usage & Request Records Dashboard for AGY Claude Style Aux Pane.
// Features: 8s auto-refresh, 53w interactive heatmap (auto-scroll to today + zero-delay tooltip),
// inline request filters directly above request cards, conversation source title + filter, and pagination.
(function (root) {
  const PAGE_SIZE = 50;
  const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const DASH_I18N = {
    'zh-CN': {
      ranges: { today: '今天', '24h': '24 小时', '7d': '近 7 天', '30d': '近 30 天', all: '全部时间' },
      btnAutoTitle: '切换自动刷新',
      btnRefreshTitle: '立即刷新并同步 SSH',
      kpiReqsLabel: '请求次数',
      kpiTokensLabel: '总 Token',
      kpiCacheLabel: '缓存命中率',
      kpiSrcLabel: '数据源',
      kpiWeeklyLabel: '当日消耗周额度',
      kpiCostInit: '参考费用 $-',
      kpiSrcLocal: '本机',
      kpiLatencyInit: '平均首字 -',
      kpiWeeklySubInit: '采样统计中…',
      secHeatTitle: '用量热力图',
      heatSummaryInit: '自动定位今日',
      metricTokens: 'Token',
      metricCount: '请求',
      metricCost: '费用',
      btnHeatToday: '定位今日',
      heatTodayInit: '今日：加载中…',
      btnFilterToday: '只看今日',
      btnFilterTodaySelected: '已选今日 ×',
      weekdays: ['一', '三', '五'],
      heatFootHint: '悬浮查看明细 · 点击按日筛选',
      heatLegendLess: '少',
      heatLegendMore: '多',
      secSubagentsTitle: '运行任务与 Subagent 树',
      subagentChecking: '检测中',
      secHealthTitle: '模型健康状态',
      healthNoData: '暂无数据',
      secModelsTitle: '按模型统计明细',
      modelsCount: (n) => `${n} 模型`,
      secReqTitle: '单次请求记录',
      reqCountInit: '0 条',
      statusAll: '全部',
      statusAnomaly: '掉缓存',
      statusError: '报错',
      allModels: '全部模型',
      searchPlaceholder: '搜索会话标题 / 模型 / 会话ID / 报错…',
      pricingBtnRef: '$ 单价',
      pricingBtnLive: '$ 官方',
      pricingSyncing: '同步中…',
      pricingBuiltinShort: '内置参考单价',
      pricingTitleErr: (e) => `当前使用内置参考单价（上次同步失败：${e}），点击重试在线同步`,
      pricingTitleDefault: '当前使用内置参考单价，点击在线同步官方 API 参考单价',
      pricingTitleSynced: (src, cnt, time) => `已同步 ${src || '官方单价'}（${cnt} 模型${time ? ` · ${time}` : ''}），点击手动刷新`,
      pricingSyncOkToast: (cnt) => `已同步官方单价（${cnt} 个模型）`,
      pricingSyncFailToast: (e) => `单价同步失败，继续使用内置单价：${e || '网络异常'}`,
      pricingSyncErrToast: (e) => `单价同步异常：${e}`,
      healthEmptyBody: '当前时间范围内无模型请求',
      healthErrSummary: (err, total) => `${err} 异常 · ${total} 模型`,
      healthWarnSummary: (warn, total) => `${warn} 波动 · ${total} 模型`,
      healthOkSummary: (total) => `全部正常 · ${total} 模型`,
      ttftP50: 'P50 首字',
      ttftShort: '首字',
      ttftAvgShort: '平均首字',
      healthErrPill: (cnt, top) => `报错 ${cnt}${top ? ` (${top})` : ''}`,
      healthDropPill: (cnt) => `掉缓存 ${cnt}`,
      slotDetail: (win, cnt, errs, drops, ttft) =>
        `${win} · ${cnt} 次${errs ? ` · 报错 ${errs}` : ''}${drops ? ` · 掉缓存 ${drops}` : ''}${ttft ? ` · 首字 ${ttft}` : ''}`,
      slotEmpty: (win) => `${win} · 无请求`,
      healthModelTitle: '点击按该模型筛选下方请求记录',
      healthRate: (pct, reqs) => `${pct}% · ${reqs}次`,
      modelsEmpty: '当前范围内无模型统计',
      modelRowTip: (m, reqs, inp, cacheRead, out, e2e) =>
        `${m} · 请求 ${reqs} 次 · 输入 ${inp} · 缓存读 ${cacheRead} · 输出 ${out}${e2e ? ` · E2E ${e2e} tok/s` : ''}`,
      tblModel: '模型',
      tblReqs: '次数',
      tblTokens: 'Token',
      tblCache: '缓存率',
      tblTtft: 'P50首字',
      tblCost: '费用',
      weeklyPending: '待面板服务重载',
      weeklyPendingSub: '开关插件或重启 Antigravity 后启用',
      weeklyTitleDate: (d) => `当日消耗周额度 · ${d}`,
      weeklyNoSample: '无采样数据',
      weeklyNoRecord: '该日期暂无周额度记录',
      weeklyHistSub: '按日筛选历史快照',
      weeklyHistTip: (name, d, burned, rem) =>
        `${name}：${d} 消耗 ${burned}% 周额度${rem !== null ? `，当日末次采样剩余 ${rem}%` : ''}`,
      weeklyHistRem: (rem) => `余 ${rem}%`,
      weeklyTitleToday: '当日消耗周额度 · 今日',
      weeklyNoQuota: '暂无周额度数据',
      weeklyQuotaOnly: '仅订阅配额模式可用',
      weeklyResetSub: (resetIn, acct) => `重置 ${resetIn} · 仅统计本机${acct}`,
      weeklyLocalOnlySub: (acct) => `仅统计本机消耗${acct}`,
      weeklyLiveTip: (name, burned, rem, resetIn) =>
        `${name}：今日已消耗 ${burned}% 周额度，当前剩余 ${rem}%${resetIn ? `（${resetIn}后重置）` : ''}`,
      weeklyRem: (rem) => `剩 ${rem}%`,
      ttErr: (cnt) => `报错 ${cnt}`,
      ttDrop: (cnt) => `掉缓存 ${cnt}`,
      ttWeeklyTitle: '周额度消耗',
      ttTodayTag: '今天',
      ttReqs: '请求次数',
      ttReqsVal: (cnt) => `${cnt} 次`,
      ttTokens: '总 Token',
      ttCache: '缓存命中',
      ttCost: '参考费用',
      ttClickToFilter: '点击筛选当日请求记录',
      ttClickToClear: '再次点击取消按日筛选',
      heatMonth: (mNum) => `${mNum}月`,
      heatCellAria: (date, cnt, tok) => `${date}: ${cnt} 次 · ${tok} Token`,
      chipTodaySuffix: '（今日）',
      chipClearDate: '清除日期',
      chipClearConvo: '清除会话',
      autoOn: '自动刷新 8s',
      autoPaused: '已暂停刷新',
      kpiErrsSome: (n) => `报错 ${n}`,
      kpiErrsNone: '无报错',
      kpiCostPrefix: (usd) => `参考费用 $${usd}`,
      kpiAnomSome: (n) => `⚠ 掉缓存异常 ${n} 次`,
      kpiAnomOk: '缓存正常',
      kpiSrcSsh: (cnt) => `本机 + SSH (${cnt})`,
      kpiTtftP50: (dur) => `P50 首字 ${dur}`,
      kpiTtftAvg: (dur) => `平均首字 ${dur}`,
      kpiTtftNone: '首字 -',
      tipTtftP50: (dur) => `首字 P50：${dur}`,
      tipTtftAvg: (dur) => `首字均值：${dur}`,
      tipTpsDecode: (tps) => `加权解码速率：${tps} tok/s`,
      tipTpsE2e: (e2e) => `端到端速率：${e2e} tok/s`,
      todaySummary: (cnt, tok, hit, usd, burnPart) =>
        `今日 <b>${cnt} 次</b> · ${tok} tok · 缓存 ${hit}% · $${usd}${burnPart}`,
      todaySummaryEmpty: (mmdd, burnPart) => `今日 (${mmdd}) <span class="muted">暂无请求</span>${burnPart}`,
      todayBurnPrefix: ' · 周额度 ',
      todayBurnNone: ' · 周额度 -0.0%',
      heatActiveDays: (n) => `活跃 ${n} 天`,
      reqCountPartial: (ret, tot) => `${ret} / 共 ${tot} 条`,
      reqCountTotal: (tot) => `共 ${tot} 条`,
      reqEmpty: '暂无匹配请求记录',
      reqConvoUnknown: '未知会话',
      reqDropBadge: (gapSec, prev, cur) => `⚠ 短间隔掉缓存 (${gapSec}s): ${prev}% → ${cur}%`,
      reqTtftInline: (dur) => `首字 ${dur}`,
      reqConvoTip: (title, id) => `点击按会话筛选 · ${title} (${id})`,
      reqIn: 'In',
      reqCache: 'Cache',
      reqOut: 'Out',
      pagerMore: (step, rem) => `加载更多 (+${step}，剩余 ${rem} 条)`,
      pagerAll: (tot) => `展开全部 (${tot})`,
      pagerCap: '展开前 2000 条',
      dashLoadErr: (msg) => `看板加载失败: ${msg}`,
      subLsOffline: '未连接 LS',
      subLsOfflineDesc: '暂未连接到 Language Server，无法读取实时任务树',
      subSummaryRun: (run, subs) => `${run} 运行中${subs > 0 ? ` · ${subs} 子代理` : ''}`,
      subSummaryIdle: (cnt) => `空闲 · 最近 ${cnt} 个`,
      subSummaryEmpty: '暂无任务',
      subEmptyList: '暂无活跃或近期对话',
      subUntitled: 'Untitled Conversation',
      subBadgeRun: (subs) => `运行中${subs ? ` · ${subs} 子代理` : ''}`,
      subBadgeSubs: (subs) => `${subs} 子代理`,
      subBadgeSteps: (steps) => `${steps} 步`,
      subChildFallback: 'Subagent',
      subStateRun: '运行中',
      subStateCancel: '停止中',
      subStateErr: '异常',
      subStateStop: '已中止',
      subStateDone: (steps) => `已完成 · ${steps}步`,
      resetSoon: '即将重置',
      topErrTimeout: '超时',
      sessionPrefix: '会话 #',
      sessionUntitled: '未命名会话',
      coverageText: (sel, total) => `本地日志覆盖 ${sel} / ${total} 个会话`,
      cacheHot: (ttl) => `🔥 热态 ${ttl}`,
      cacheWarm: (ttl) => `🧊 将冷 ${ttl}`,
      cacheCold: '❄️ 已冷',
      cacheDropSuffix: (n) => ` · ⚠ 掉缓存 ${n}`,
      quotaLabel: '客户端剩余额度',
      quotaSnapshotSub: (ts) => `客户端快照 · ${ts}`,
      quotaNoSnapshot: '客户端暂无额度快照。请在 Antigravity 的模型设置中查看。',
      subLsOfflineDescNew: '客户端的本地会话摘要暂不可用',
      secGuardrailsTitle: '护栏熔断与 Git 隐式快照',
      guardSummary: (trips, cps) => `熔断 ${trips} · 快照 ${cps}`,
      guardPillTrips: (n) => `🛡️ 熔断护航 ${n} 次`,
      guardPillStreak: (n) => `✅ 测试 ${n} 连绿`,
      guardPillR2G: (n) => `🎉 红转绿 ${n} 次`,
      guardNoCps: '暂无 Git 隐式快照（开启「回合前自动 Git 隐式快照」后自动捕获）',
      guardChanges: (n) => `${n} 变更`,
      guardCpTitleCtx: (label) => `输入上下文：${label}`,
      guardCpTitleDefault: '点击查看快照文件变更统计',
      guardCpLoading: '正在读取只读 Git 快照明细…',
      guardCpClean: '(干净工作区，无未提交变更)',
      guardCpUnavailable: (e) => `无法查看: ${e || 'unknown'}`,
      guardCpErr: (e) => `读取失败: ${e}`,
    },
    en: {
      ranges: { today: 'Today', '24h': '24 Hours', '7d': 'Last 7 Days', '30d': 'Last 30 Days', all: 'All Time' },
      btnAutoTitle: 'Toggle 8s auto-refresh',
      btnRefreshTitle: 'Refresh now & sync SSH',
      kpiReqsLabel: 'Requests',
      kpiTokensLabel: 'Total Tokens',
      kpiCacheLabel: 'Cache Hit Rate',
      kpiSrcLabel: 'Source',
      kpiWeeklyLabel: 'Daily Weekly-Quota Burn',
      kpiCostInit: 'Est. cost $-',
      kpiSrcLocal: 'Local',
      kpiLatencyInit: 'Avg TTFT -',
      kpiWeeklySubInit: 'Sampling…',
      secHeatTitle: 'Usage Heatmap',
      heatSummaryInit: 'Auto-scroll to today',
      metricTokens: 'Tokens',
      metricCount: 'Reqs',
      metricCost: 'Cost',
      btnHeatToday: 'Jump to Today',
      heatTodayInit: 'Today: Loading…',
      btnFilterToday: 'Today Only',
      btnFilterTodaySelected: 'Today ×',
      weekdays: ['Mon', 'Wed', 'Fri'],
      heatFootHint: 'Hover for details · Click day to filter',
      heatLegendLess: 'Less',
      heatLegendMore: 'More',
      secSubagentsTitle: 'Running Tasks & Subagent Tree',
      subagentChecking: 'Checking',
      secHealthTitle: 'Model Health',
      healthNoData: 'No data',
      secModelsTitle: 'Model Breakdown',
      modelsCount: (n) => `${n} model${n === 1 ? '' : 's'}`,
      secReqTitle: 'Request Log',
      reqCountInit: '0 items',
      statusAll: 'All',
      statusAnomaly: 'Cache Drop',
      statusError: 'Error',
      allModels: 'All models',
      searchPlaceholder: 'Search conversation / model / ID / error…',
      pricingBtnRef: '$ Ref',
      pricingBtnLive: '$ Live',
      pricingSyncing: 'Syncing…',
      pricingBuiltinShort: 'Built-in reference pricing',
      pricingTitleErr: (e) => `Using built-in reference pricing (last sync failed: ${e}); click to retry`,
      pricingTitleDefault: 'Using built-in reference pricing; click to sync official API prices',
      pricingTitleSynced: (src, cnt, time) => `Synced ${src || 'official pricing'} (${cnt} models${time ? ` · ${time}` : ''}); click to refresh`,
      pricingSyncOkToast: (cnt) => `Synced official pricing (${cnt} models)`,
      pricingSyncFailToast: (e) => `Pricing sync failed; keeping built-in pricing: ${e || 'Network error'}`,
      pricingSyncErrToast: (e) => `Pricing sync error: ${e}`,
      healthEmptyBody: 'No model requests in this time range',
      healthErrSummary: (err, total) => `${err} err · ${total} models`,
      healthWarnSummary: (warn, total) => `${warn} warn · ${total} models`,
      healthOkSummary: (total) => `All healthy · ${total} models`,
      ttftP50: 'P50 TTFT',
      ttftShort: 'TTFT',
      ttftAvgShort: 'Avg TTFT',
      healthErrPill: (cnt, top) => `Err ${cnt}${top ? ` (${top})` : ''}`,
      healthDropPill: (cnt) => `Cache drop ${cnt}`,
      slotDetail: (win, cnt, errs, drops, ttft) =>
        `${win} · ${cnt} req${cnt === 1 ? '' : 's'}${errs ? ` · Err ${errs}` : ''}${drops ? ` · Cache drop ${drops}` : ''}${ttft ? ` · TTFT ${ttft}` : ''}`,
      slotEmpty: (win) => `${win} · No requests`,
      healthModelTitle: 'Click to filter request log by this model',
      healthRate: (pct, reqs) => `${pct}% · ${reqs} req${reqs === 1 ? '' : 's'}`,
      modelsEmpty: 'No model stats in this range',
      modelRowTip: (m, reqs, inp, cacheRead, out, e2e) =>
        `${m} · ${reqs} reqs · In ${inp} · Cache read ${cacheRead} · Out ${out}${e2e ? ` · E2E ${e2e} tok/s` : ''}`,
      tblModel: 'Model',
      tblReqs: 'Reqs',
      tblTokens: 'Tokens',
      tblCache: 'Cache',
      tblTtft: 'P50 TTFT',
      tblCost: 'Cost',
      weeklyPending: 'Awaiting panel service reload',
      weeklyPendingSub: 'Toggle plugin or restart Antigravity to enable',
      weeklyTitleDate: (d) => `Daily Weekly-Quota Burn · ${d}`,
      weeklyNoSample: 'No sample data',
      weeklyNoRecord: 'No weekly quota data for this date',
      weeklyHistSub: 'Historical daily snapshot',
      weeklyHistTip: (name, d, burned, rem) =>
        `${name}: ${d} burned ${burned}% weekly quota${rem !== null ? `, last sample remaining ${rem}%` : ''}`,
      weeklyHistRem: (rem) => `${rem}% left`,
      weeklyTitleToday: 'Daily Weekly-Quota Burn · Today',
      weeklyNoQuota: 'No weekly quota data',
      weeklyQuotaOnly: 'Available in subscription quota mode only',
      weeklyResetSub: (resetIn, acct) => `Resets in ${resetIn} · Local only${acct}`,
      weeklyLocalOnlySub: (acct) => `Local usage only${acct}`,
      weeklyLiveTip: (name, burned, rem, resetIn) =>
        `${name}: burned ${burned}% weekly quota today, ${rem}% remaining${resetIn ? ` (resets in ${resetIn})` : ''}`,
      weeklyRem: (rem) => `${rem}% left`,
      ttErr: (cnt) => `Err ${cnt}`,
      ttDrop: (cnt) => `Cache drop ${cnt}`,
      ttWeeklyTitle: 'Weekly Quota Burn',
      ttTodayTag: 'Today',
      ttReqs: 'Requests',
      ttReqsVal: (cnt) => `${cnt}`,
      ttTokens: 'Total Tokens',
      ttCache: 'Cache Hit',
      ttCost: 'Est. Cost',
      ttClickToFilter: 'Click to filter this day',
      ttClickToClear: 'Click again to clear day filter',
      heatMonth: (mNum) => EN_MONTHS[mNum - 1] || String(mNum),
      heatCellAria: (date, cnt, tok) => `${date}: ${cnt} reqs · ${tok} tokens`,
      chipTodaySuffix: ' (Today)',
      chipClearDate: 'Clear date',
      chipClearConvo: 'Clear conversation',
      autoOn: 'Auto 8s',
      autoPaused: 'Paused',
      kpiErrsSome: (n) => `${n} err${n === 1 ? '' : 's'}`,
      kpiErrsNone: 'No errors',
      kpiCostPrefix: (usd) => `Est. cost $${usd}`,
      kpiAnomSome: (n) => `⚠ ${n} cache drop${n === 1 ? '' : 's'}`,
      kpiAnomOk: 'Cache healthy',
      kpiSrcSsh: (cnt) => `Local + SSH (${cnt})`,
      kpiTtftP50: (dur) => `P50 TTFT ${dur}`,
      kpiTtftAvg: (dur) => `Avg TTFT ${dur}`,
      kpiTtftNone: 'TTFT -',
      tipTtftP50: (dur) => `TTFT P50: ${dur}`,
      tipTtftAvg: (dur) => `TTFT Avg: ${dur}`,
      tipTpsDecode: (tps) => `Weighted decode speed: ${tps} tok/s`,
      tipTpsE2e: (e2e) => `End-to-end speed: ${e2e} tok/s`,
      todaySummary: (cnt, tok, hit, usd, burnPart) =>
        `Today <b>${cnt} req${cnt === 1 ? '' : 's'}</b> · ${tok} tok · Cache ${hit}% · $${usd}${burnPart}`,
      todaySummaryEmpty: (mmdd, burnPart) => `Today (${mmdd}) <span class="muted">no requests</span>${burnPart}`,
      todayBurnPrefix: ' · Weekly ',
      todayBurnNone: ' · Weekly -0.0%',
      heatActiveDays: (n) => `${n} active day${n === 1 ? '' : 's'}`,
      reqCountPartial: (ret, tot) => `${ret} / ${tot}`,
      reqCountTotal: (tot) => `${tot} item${tot === 1 ? '' : 's'}`,
      reqEmpty: 'No matching requests',
      reqConvoUnknown: 'Unknown session',
      reqDropBadge: (gapSec, prev, cur) => `⚠ Short-gap cache drop (${gapSec}s): ${prev}% → ${cur}%`,
      reqTtftInline: (dur) => `TTFT ${dur}`,
      reqConvoTip: (title, id) => `Click to filter conversation · ${title} (${id})`,
      reqIn: 'In',
      reqCache: 'Cache',
      reqOut: 'Out',
      pagerMore: (step, rem) => `Load more (+${step}, ${rem} remaining)`,
      pagerAll: (tot) => `Show all (${tot})`,
      pagerCap: 'Show first 2000',
      dashLoadErr: (msg) => `Dashboard load failed: ${msg}`,
      subLsOffline: 'LS offline',
      subLsOfflineDesc: 'Language Server not connected yet; live task tree unavailable',
      subSummaryRun: (run, subs) => `${run} running${subs > 0 ? ` · ${subs} subagent${subs === 1 ? '' : 's'}` : ''}`,
      subSummaryIdle: (cnt) => `Idle · ${cnt} recent`,
      subSummaryEmpty: 'No tasks',
      subEmptyList: 'No active or recent conversations',
      subUntitled: 'Untitled Conversation',
      subBadgeRun: (subs) => `Running${subs ? ` · ${subs} subagent${subs === 1 ? '' : 's'}` : ''}`,
      subBadgeSubs: (subs) => `${subs} subagent${subs === 1 ? '' : 's'}`,
      subBadgeSteps: (steps) => `${steps} step${steps === 1 ? '' : 's'}`,
      subChildFallback: 'Subagent',
      subStateRun: 'Running',
      subStateCancel: 'Cancelling',
      subStateErr: 'Error',
      subStateStop: 'Stopped',
      subStateDone: (steps) => `Done · ${steps} steps`,
      resetSoon: 'Resetting soon',
      topErrTimeout: 'Timeout',
      sessionPrefix: 'Session #',
      sessionUntitled: 'Untitled session',
      coverageText: (sel, total) => `Local log coverage ${sel} of ${total} conversations`,
      cacheHot: (ttl) => `🔥 Hot ${ttl}`,
      cacheWarm: (ttl) => `🧊 Warming ${ttl}`,
      cacheCold: '❄️ Cold',
      cacheDropSuffix: (n) => ` · ⚠ Cache drop ${n}`,
      quotaLabel: 'Client quota remaining',
      quotaSnapshotSub: (ts) => `Client snapshot · ${ts}`,
      quotaNoSnapshot: 'No snapshot available. Check Models in Antigravity Settings.',
      subLsOfflineDescNew: 'Local conversation summary from client is unavailable',
      secGuardrailsTitle: 'Cockpit Guardrails & Git Shadow Snapshots',
      guardSummary: (trips, cps) => `Trips ${trips} · Snapshots ${cps}`,
      guardPillTrips: (n) => `🛡️ Loop breaker ${n}`,
      guardPillStreak: (n) => `✅ Test streak ${n}`,
      guardPillR2G: (n) => `🎉 Red→Green ${n}`,
      guardNoCps: 'No Git shadow snapshots yet (enable "Pre-turn Git Shadow Checkpoint" to capture)',
      guardChanges: (n) => `${n} changed`,
      guardCpTitleCtx: (label) => `Input context: ${label}`,
      guardCpTitleDefault: 'Click to view snapshot file diff stats',
      guardCpLoading: 'Reading read-only Git snapshot stats…',
      guardCpClean: '(Clean working tree, no uncommitted changes)',
      guardCpUnavailable: (e) => `Unavailable: ${e || 'unknown'}`,
      guardCpErr: (e) => `Read failed: ${e}`,
    },
  };

  root.AGYPanelDashboardI18N = DASH_I18N;

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTokens(n) {
    const v = Number(n) || 0;
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
    return String(v);
  }

  function fmtDuration(ms) {
    if (!Number.isFinite(ms) || ms < 0) return '';
    if (ms === 0) return '<1s';
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.floor(ms / 60_000)}m${Math.floor((ms % 60_000) / 1000)}s`;
  }

  function fmtDateTime(ms) {
    if (!ms) return '--';
    const d = new Date(ms);
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  root.AGYPanelDashboard = function initDashboardTab(app) {
    let lastHeatCells = [];
    let lastTelemetryData = null;
    let lastSubagentTree = null;
    let lastGuardrailsData = null;
    let clientQuotaSnapshot = null;
    let quotaSyncTimer = null;
    let quotaSyncing = false;
    let heatMetric = 'tokens';
    let selectedHeatDate = '';
    let selectedConvoId = '';
    let selectedConvoTitle = '';
    let selectedStatus = 'all';
    let loadedLimit = PAGE_SIZE;
    let lastTodaySummary = null;
    let autoRefresh = true;
    let autoTimer = null;
    let inflight = false;
    let reqSeq = 0;
    let queuedRefresh = null;

    function isEn() {
      return app.getConfig?.()?.language === 'en';
    }

    function getT() {
      return isEn() ? DASH_I18N.en : DASH_I18N['zh-CN'];
    }

    function localizeResetIn(raw, t) {
      const s = String(raw || '').trim();
      if (!s || !isEn()) return s;
      if (s === '即将重置') return t.resetSoon;
      return s
        .replace(/(\d+)天/g, '$1d ')
        .replace(/(\d+)小时/g, '$1h ')
        .replace(/(\d+)分钟?/g, '$1m')
        .trim();
    }

    function localizeSourceName(raw) {
      const s = String(raw || '').trim();
      if (!s || !isEn()) return s;
      if (s === '内置参考单价') return 'Built-in ref pricing';
      if (s === '官方参考单价') return 'Official ref pricing';
      if (s === 'LiteLLM 官方单价') return 'LiteLLM official pricing';
      return s;
    }

    function localizeTopError(raw, t) {
      const s = String(raw || '').trim();
      if (!s || !isEn()) return s;
      if (s === '超时') return t.topErrTimeout;
      return s;
    }

    function localizeConversationTitle(raw, shortCid, t) {
      const s = String(raw || '').trim();
      if (!s) return shortCid || t.reqConvoUnknown;
      if (!isEn()) return s;
      if (s === '未命名会话') return t.sessionUntitled;
      if (s.startsWith('会话 #')) return `${t.sessionPrefix}${s.slice(4)}`;
      return s;
    }

    function scrollHeatmapToToday() {
      const wrap = document.getElementById('heatmap-wrap');
      if (!wrap) return;
      requestAnimationFrame(() => {
        wrap.scrollLeft = wrap.scrollWidth;
      });
    }

    function renderPricingMeta(meta) {
      const t = getT();
      const btn = document.getElementById('btn-dash-pricing');
      const costEl = document.getElementById('kpi-cost');
      if (!btn) return;
      if (!meta || meta.source !== 'online') {
        btn.classList.remove('is-synced');
        btn.textContent = t.pricingBtnRef;
        btn.title = meta?.lastError ? t.pricingTitleErr(meta.lastError) : t.pricingTitleDefault;
        if (costEl) costEl.title = t.pricingBuiltinShort;
        return;
      }
      btn.classList.add('is-synced');
      btn.textContent = t.pricingBtnLive;
      const syncTime = meta.updatedAtMs ? fmtDateTime(meta.updatedAtMs) : '';
      const tip = t.pricingTitleSynced(localizeSourceName(meta.sourceName), meta.modelCount || 0, syncTime);
      btn.title = tip;
      if (costEl) costEl.title = tip;
    }

    function renderModelHealth(health) {
      const t = getT();
      const listEl = document.getElementById('health-list');
      const badgeEl = document.getElementById('health-summary');
      if (!listEl || !badgeEl) return;
      const models = Array.isArray(health?.models) ? health.models : [];
      if (models.length === 0) {
        badgeEl.textContent = t.healthNoData;
        listEl.innerHTML = `<div style="text-align:center;color:var(--muted-fg);padding:10px 0;font-size:11px;">${escapeHtml(t.healthEmptyBody)}</div>`;
        return;
      }
      const errModels = models.filter((m) => m.overallStatus === 'err').length;
      const warnModels = models.filter((m) => m.overallStatus === 'warn').length;
      badgeEl.textContent =
        errModels > 0
          ? t.healthErrSummary(errModels, models.length)
          : warnModels > 0
          ? t.healthWarnSummary(warnModels, models.length)
          : t.healthOkSummary(models.length);

      listEl.innerHTML = '';
      for (const m of models) {
        const row = document.createElement('div');
        row.className = 'health-row';
        const shownTtft = Number.isFinite(m.medianTtftMs) ? m.medianTtftMs : m.avgTtftMs;
        const ttftTxt = Number.isFinite(shownTtft)
          ? `${Number.isFinite(m.medianTtftMs) ? t.ttftP50 : t.ttftShort} ${fmtDuration(shownTtft)}`
          : '';
        const topErr = localizeTopError(m.topError, t);
        const errTag = m.errorCount > 0 ? `<span class="health-pill is-err">${escapeHtml(t.healthErrPill(m.errorCount, topErr))}</span>` : '';
        const dropTag = m.anomalyCount > 0 ? `<span class="health-pill is-warn">${escapeHtml(t.healthDropPill(m.anomalyCount))}</span>` : '';
        const slotsHtml = (m.slots || [])
          .map((s) => {
            const win = `${fmtDateTime(s.startMs).slice(0, 11)} ~ ${fmtDateTime(s.endMs).slice(6, 11)}`;
            const detail =
              s.count > 0
                ? t.slotDetail(win, s.count, s.errors, s.anomalies, Number.isFinite(s.avgTtftMs) ? fmtDuration(s.avgTtftMs) : '')
                : t.slotEmpty(win);
            return `<span class="health-slot is-${escapeHtml(s.status)}" title="${escapeHtml(detail)}"></span>`;
          })
          .join('');
        row.innerHTML = `
          <div class="health-top">
            <button type="button" class="health-model-btn" title="${escapeHtml(t.healthModelTitle)}">
              <span class="health-dot is-${escapeHtml(m.overallStatus)}"></span>
              <span class="health-name">${escapeHtml(m.model)}</span>
            </button>
            <span class="health-rate">${escapeHtml(t.healthRate(m.successRatePct, m.requests))}</span>
          </div>
          <div class="health-slots">${slotsHtml}</div>
          <div class="health-meta">
            ${ttftTxt ? `<span>${escapeHtml(ttftTxt)}</span>` : ''}
            ${errTag}${dropTag}
          </div>
        `;
        row.querySelector('.health-model-btn').addEventListener('click', () => {
          const sel = document.getElementById('dash-model');
          if (!sel) return;
          sel.value = sel.value === m.model ? '' : m.model;
          loadedLimit = PAGE_SIZE;
          void refresh({ syncSsh: false, preserveScroll: false });
        });
        listEl.appendChild(row);
      }
    }

    function renderModelsBreakdown(models = []) {
      const t = getT();
      const wrapEl = document.getElementById('models-table-wrap');
      const badgeEl = document.getElementById('models-summary');
      if (!wrapEl || !badgeEl) return;
      const list = Array.isArray(models) ? models : [];
      badgeEl.textContent = t.modelsCount(list.length);
      if (list.length === 0) {
        wrapEl.innerHTML = `<div style="text-align:center;color:var(--muted-fg);padding:8px 0;font-size:11px;">${escapeHtml(t.modelsEmpty)}</div>`;
        return;
      }
      const activeModel = document.getElementById('dash-model')?.value || '';
      const hasTps = list.some((m) => Number.isFinite(m.decodeTps));
      const rowsHtml = list
        .map((m) => {
          const hit = m.cacheHitPct;
          const hitCls = hit === null || hit === undefined ? '' : hit >= 70 ? ' is-high' : hit >= 30 ? ' is-mid' : ' is-low';
          const hitTxt = hit === null || hit === undefined ? '-' : `${hit}%`;
          const ttftTxt = Number.isFinite(m.medianTtftMs) ? fmtDuration(m.medianTtftMs) : '-';
          const tpsTxt = Number.isFinite(m.decodeTps) ? `${m.decodeTps}` : '-';
          const activeCls = activeModel && activeModel === m.model ? ' class="is-active"' : '';
          const tip = t.modelRowTip(
            m.model,
            m.requests,
            fmtTokens(m.inputTokens),
            fmtTokens(m.cacheReadTokens),
            fmtTokens(m.outputTokens),
            Number.isFinite(m.e2eTps) ? m.e2eTps : null
          );
          return `
            <tr data-model="${escapeHtml(m.model)}"${activeCls} title="${escapeHtml(tip)}">
              <td>${escapeHtml(m.model)}</td>
              <td>${m.requests}</td>
              <td>${fmtTokens(m.totalTokens || (m.inputTokens || 0) + (m.outputTokens || 0))}</td>
              <td><span class="models-cache-pill${hitCls}">${hitTxt}</span></td>
              <td>${ttftTxt}</td>
              ${hasTps ? `<td>${tpsTxt}</td>` : ''}
              <td>$${Number(m.costUsd || 0).toFixed(3)}</td>
            </tr>
          `;
        })
        .join('');
      wrapEl.innerHTML = `
        <table class="models-table">
          <thead>
            <tr>
              <th>${escapeHtml(t.tblModel)}</th>
              <th>${escapeHtml(t.tblReqs)}</th>
              <th>${escapeHtml(t.tblTokens)}</th>
              <th>${escapeHtml(t.tblCache)}</th>
              <th>${escapeHtml(t.tblTtft)}</th>
              ${hasTps ? '<th>tok/s</th>' : ''}
              <th>${escapeHtml(t.tblCost)}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
      wrapEl.querySelectorAll('tbody tr').forEach((tr) => {
        tr.addEventListener('click', () => {
          const mName = tr.getAttribute('data-model') || '';
          const sel = document.getElementById('dash-model');
          if (!sel || !mName) return;
          sel.value = sel.value === mName ? '' : mName;
          loadedLimit = PAGE_SIZE;
          void refresh({ syncSsh: false, preserveScroll: false });
        });
      });
    }

    function quotaPanelVisible() {
      return app.getActiveTab() === 'dashboard' &&
        (app.isPanelVisible?.() ?? (document.visibilityState !== 'hidden'));
    }

    function renderClientQuotaSnapshot(snapshot) {
      const labelEl = document.getElementById('kpi-weekly-label');
      const poolsEl = document.getElementById('kpi-weekly-pools');
      const subEl = document.getElementById('kpi-weekly-sub');
      if (!labelEl || !poolsEl || !subEl) return;
      const t = getT();
      const pools = snapshot?.pools || [];
      labelEl.textContent = t.quotaLabel;
      poolsEl.textContent = pools.length
        ? pools.map((pool) => pool.name + ' ' + pool.remainingPct.toFixed(1) + '%').join(' · ')
        : '—';
      subEl.textContent = pools.length && snapshot.observedAt
        ? t.quotaSnapshotSub(fmtDateTime(snapshot.observedAt))
        : t.quotaNoSnapshot;
    }

    function stopClientQuotaSync() {
      clearTimeout(quotaSyncTimer);
      quotaSyncTimer = null;
    }

    async function syncClientQuota() {
      if (quotaSyncing || quotaSyncTimer || !quotaPanelVisible()) return;
      quotaSyncing = true;
      let snapshot = null;
      try {
        const res = await app.apiFetch('/api/quota/snapshot', {
          method: 'POST',
          body: JSON.stringify({ after: autoRefresh ? clientQuotaSnapshot?.revision || '' : '' }),
        });
        if (res.ok) snapshot = (await res.json()).snapshot || null;
      } catch {}
      quotaSyncing = false;
      if (!quotaPanelVisible()) return;
      clientQuotaSnapshot = snapshot;
      renderClientQuotaSnapshot(snapshot);
      if (autoRefresh) {
        quotaSyncTimer = setTimeout(() => {
          quotaSyncTimer = null;
          void syncClientQuota();
        }, snapshot ? 100 : 2500);
      }
    }

    function showHeatTooltip(cell, targetEl) {
      const t = getT();
      const tip = document.getElementById('heat-tooltip');
      if (!tip || !cell) return;
      const flags = [];
      if (cell.errorCount > 0) {
        flags.push(`<span class="heat-tt-badge is-err">${escapeHtml(t.ttErr(cell.errorCount))}</span>`);
      }
      if (cell.anomalyCount > 0) {
        flags.push(`<span class="heat-tt-badge is-warn">${escapeHtml(t.ttDrop(cell.anomalyCount))}</span>`);
      }
      const flagsHtml = flags.length > 0 ? `<div class="heat-tt-badges">${flags.join('')}</div>` : '';

      tip.innerHTML = `
        <div class="heat-tt-date">
          <span>${cell.date}</span>
          ${cell.isToday ? `<span class="heat-tt-tag">${escapeHtml(t.ttTodayTag)}</span>` : ''}
        </div>
        <div class="heat-tt-rows">
          <div class="heat-tt-row"><span class="heat-tt-k">${escapeHtml(t.ttReqs)}</span><span class="heat-tt-v">${escapeHtml(t.ttReqsVal(cell.count))}</span></div>
          <div class="heat-tt-row"><span class="heat-tt-k">${escapeHtml(t.ttTokens)}</span><span class="heat-tt-v">${fmtTokens(cell.tokens)}</span></div>
          <div class="heat-tt-row"><span class="heat-tt-k">${escapeHtml(t.ttCache)}</span><span class="heat-tt-v">${cell.count > 0 ? cell.cacheHitPct + '%' : '-'}</span></div>
          <div class="heat-tt-row"><span class="heat-tt-k">${escapeHtml(t.ttCost)}</span><span class="heat-tt-v">$${Number(cell.costUsd || 0).toFixed(3)}</span></div>
        </div>
        ${flagsHtml}
        <div class="heat-tt-hint">${escapeHtml(selectedHeatDate === cell.date ? t.ttClickToClear : t.ttClickToFilter)}</div>
      `;
      tip.classList.add('show');
      const rect = targetEl.getBoundingClientRect();
      const tw = tip.offsetWidth || 216;
      const th = tip.offsetHeight || 130;
      let left = rect.left + rect.width / 2 - tw / 2;
      left = Math.max(8, Math.min(window.innerWidth - tw - 8, left));
      let top = rect.top - th - 10;
      if (top < 8) top = rect.bottom + 10;
      if (top + th > window.innerHeight - 8) top = Math.max(8, window.innerHeight - th - 8);
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    }

    function hideHeatTooltip() {
      const tip = document.getElementById('heat-tooltip');
      if (tip) tip.classList.remove('show');
    }

    function renderHeatmap(cells, { autoScroll = false } = {}) {
      const t = getT();
      const grid = document.getElementById('heatmap-grid');
      if (!grid) return;
      grid.innerHTML = '';
      if (!Array.isArray(cells) || cells.length === 0) return;

      const metricVal = (c) => (heatMetric === 'count' ? c.count : heatMetric === 'cost' ? c.costUsd : c.tokens) || 0;
      let maxVal = 0;
      for (const c of cells) maxVal = Math.max(maxVal, metricVal(c));

      const weeks = [];
      for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

      let prevMonth = '';
      for (const colCells of weeks) {
        const col = document.createElement('div');
        col.className = 'heat-col';
        const firstDate = colCells[0]?.date || '';
        const ym = firstDate.slice(0, 7);
        const mLabel = document.createElement('div');
        mLabel.className = 'heat-month';
        if (ym && ym !== prevMonth) {
          mLabel.textContent = t.heatMonth(Number(ym.slice(5)));
          prevMonth = ym;
        }
        col.appendChild(mLabel);

        for (const cell of colCells) {
          const val = metricVal(cell);
          const lvl = val > 0 && maxVal > 0 ? Math.min(4, Math.max(1, Math.ceil(Math.sqrt(val / maxVal) * 4))) : 0;
          const el = document.createElement('button');
          el.type = 'button';
          el.className =
            'heat-cell' +
            (cell.isToday ? ' is-today' : '') +
            (selectedHeatDate === cell.date ? ' is-selected' : '');
          el.setAttribute('data-l', String(lvl));
          el.setAttribute('data-date', cell.date);
          el.setAttribute('aria-label', t.heatCellAria(cell.date, cell.count, fmtTokens(cell.tokens)));
          el.addEventListener('mouseenter', () => showHeatTooltip(cell, el));
          el.addEventListener('focus', () => showHeatTooltip(cell, el));
          el.addEventListener('mouseleave', hideHeatTooltip);
          el.addEventListener('blur', hideHeatTooltip);
          el.addEventListener('click', () => {
            selectedHeatDate = selectedHeatDate === cell.date ? '' : cell.date;
            loadedLimit = PAGE_SIZE;
            void refresh({ syncSsh: false, preserveScroll: false });
          });
          col.appendChild(el);
        }
        grid.appendChild(col);
      }
      if (autoScroll) scrollHeatmapToToday();
    }

    function renderActiveFilterChips() {
      const t = getT();
      const box = document.getElementById('req-active-chips');
      if (!box) return;
      box.innerHTML = '';
      if (selectedHeatDate) {
        const chip = document.createElement('span');
        chip.className = 'filter-chip';
        chip.innerHTML = `<span>📅 ${escapeHtml(selectedHeatDate)}${lastTodaySummary?.date === selectedHeatDate ? escapeHtml(t.chipTodaySuffix) : ''}</span><button type="button" aria-label="${escapeHtml(t.chipClearDate)}">×</button>`;
        chip.querySelector('button').addEventListener('click', () => {
          selectedHeatDate = '';
          loadedLimit = PAGE_SIZE;
          void refresh({ syncSsh: false });
        });
        box.appendChild(chip);
      }
      if (selectedConvoId) {
        const chip = document.createElement('span');
        chip.className = 'filter-chip';
        chip.innerHTML = `<span>💬 ${escapeHtml(selectedConvoTitle || selectedConvoId.slice(0, 8))}</span><button type="button" aria-label="${escapeHtml(t.chipClearConvo)}">×</button>`;
        chip.querySelector('button').addEventListener('click', () => {
          selectedConvoId = '';
          selectedConvoTitle = '';
          loadedLimit = PAGE_SIZE;
          void refresh({ syncSsh: false });
        });
        box.appendChild(chip);
      }
    }

    function syncAutoButton() {
      const t = getT();
      const btn = document.getElementById('btn-dash-auto');
      if (!btn) return;
      btn.classList.toggle('is-on', autoRefresh);
      btn.title = t.btnAutoTitle;
      btn.innerHTML = `<span class="auto-dot"></span><span>${escapeHtml(autoRefresh ? t.autoOn : t.autoPaused)}</span>`;
    }

    function renderSubagentTree(tree) {
      const t = getT();
      const listEl = document.getElementById('subagent-list');
      const sumEl = document.getElementById('subagent-summary');
      if (!listEl || !sumEl) return;
      if (!tree || !tree.available) {
        sumEl.textContent = t.subLsOffline;
        listEl.innerHTML = `<div style="text-align:center;color:var(--muted-fg);padding:8px 0;font-size:11px;">${escapeHtml(t.subLsOfflineDesc)}</div>`;
        return;
      }
      const items = [...(tree.running || []), ...(tree.recent || [])];
      const activeSubs = items.reduce((acc, it) => acc + (Number(it.activeSubagentCount) || 0), 0);
      sumEl.textContent =
        (tree.running?.length || 0) > 0
          ? t.subSummaryRun(tree.running.length, activeSubs)
          : items.length > 0
          ? t.subSummaryIdle(items.length)
          : t.subSummaryEmpty;

      if (items.length === 0) {
        listEl.innerHTML = `<div style="text-align:center;color:var(--muted-fg);padding:8px 0;font-size:11px;">${escapeHtml(t.subEmptyList)}</div>`;
        return;
      }

      listEl.innerHTML = '';
      for (const item of items) {
        const isRun = item.runState === 'RUN_STATE_RUNNING' || item.runState === 'RUN_STATE_CANCELLING';
        const card = document.createElement('div');
        card.className = 'subagent-tree-item';
        const head = document.createElement('div');
        head.className = 'subagent-tree-head';
        const title = document.createElement('span');
        title.className = 'subagent-tree-title';
        title.textContent = item.title || t.subUntitled;
        title.title = `${item.title || ''} (${item.id || ''})`;
        const badge = document.createElement('span');
        badge.className = 'subagent-badge' + (isRun ? ' is-running' : '');
        badge.textContent = isRun
          ? t.subBadgeRun(item.subagentCount)
          : item.subagentCount
          ? t.subBadgeSubs(item.subagentCount)
          : t.subBadgeSteps(item.stepCount || 0);
        head.appendChild(title);
        head.appendChild(badge);
        card.appendChild(head);

        const subs = Array.isArray(item.subagents) ? item.subagents : [];
        if (subs.length > 0) {
          const children = document.createElement('div');
          children.className = 'subagent-tree-children';
          for (const sub of subs) {
            const row = document.createElement('div');
            row.className = 'subagent-child-row';
            const st = document.createElement('span');
            st.className = 'subagent-tree-title';
            st.textContent = `${sub.kind === 'swarm' ? '🐝' : '↳'} ${sub.title || t.subChildFallback}`;
            const sb = document.createElement('span');
            sb.className =
              'subagent-badge' +
              (sub.state === 'running' || sub.state === 'cancelling'
                ? ' is-running'
                : sub.state === 'error'
                ? ' is-error'
                : sub.kind === 'swarm'
                ? ' is-swarm'
                : '');
            sb.textContent =
              sub.state === 'running'
                ? t.subStateRun
                : sub.state === 'cancelling'
                ? t.subStateCancel
                : sub.state === 'error'
                ? t.subStateErr
                : sub.state === 'stopped'
                ? t.subStateStop
                : t.subStateDone(sub.stepCount || 0);
            row.appendChild(st);
            row.appendChild(sb);
            children.appendChild(row);
          }
          card.appendChild(children);
        }
        listEl.appendChild(card);
      }
    }

    function applyTelemetryData(d, { autoScroll = false, preserveScroll = false, prevScrollTop = 0 } = {}) {
      if (!d || !d.ok) return;
      const t = getT();
      const reqListEl = document.getElementById('req-list');

      const coverage = document.getElementById('dash-coverage');
      if (coverage && d.coverage) {
        const { selectedConversations, discoveredConversations } = d.coverage;
        coverage.hidden = selectedConversations >= discoveredConversations;
        coverage.textContent = t.coverageText(selectedConversations, discoveredConversations);
      }

      document.getElementById('kpi-reqs').textContent = String(d.summary.totalRequests);
      document.getElementById('kpi-errs').textContent = d.summary.errorCount > 0 ? t.kpiErrsSome(d.summary.errorCount) : t.kpiErrsNone;
      document.getElementById('kpi-tokens').textContent = fmtTokens(d.summary.totalTokens);
      document.getElementById('kpi-cost').textContent = t.kpiCostPrefix(d.summary.totalCostUsd.toFixed(3));
      document.getElementById('kpi-cache').textContent = `${d.summary.cacheHitPct}%`;
      const anomEl = document.getElementById('kpi-anomaly');
      const ch = d.cacheHealth;
      if (ch && ch.state && ch.state !== 'idle') {
        const ttlSec = Math.max(0, Math.round(Number(ch.remainingTtlMs || 0) / 1000));
        const ttlStr = ttlSec >= 60 ? `${Math.floor(ttlSec / 60)}m${ttlSec % 60 < 10 ? '0' : ''}${ttlSec % 60}s` : `${ttlSec}s`;
        const heatLabel =
          ch.state === 'hot'
            ? t.cacheHot(ttlStr)
            : ch.state === 'warm'
            ? t.cacheWarm(ttlStr)
            : t.cacheCold;
        anomEl.textContent = d.summary.anomalyCount > 0 ? `${heatLabel}${t.cacheDropSuffix(d.summary.anomalyCount)}` : heatLabel;
        anomEl.className = 'kpi-sub' + (d.summary.anomalyCount > 0 || ch.state === 'warm' ? ' warn' : '');
      } else {
        anomEl.textContent = d.summary.anomalyCount > 0 ? t.kpiAnomSome(d.summary.anomalyCount) : t.kpiAnomOk;
        anomEl.className = 'kpi-sub' + (d.summary.anomalyCount > 0 ? ' warn' : '');
      }
      if (typeof app.onTelemetryData === 'function') app.onTelemetryData(d);
      document.getElementById('kpi-src').textContent = d.ssh?.enabled ? t.kpiSrcSsh(d.ssh.count) : t.kpiSrcLocal;
      const latEl = document.getElementById('kpi-latency');
      if (latEl) {
        const p50 = d.summary.medianTtftMs;
        const avg = d.summary.avgTtftMs;
        const tps = d.summary.decodeTps;
        const parts = [];
        if (Number.isFinite(p50)) parts.push(t.kpiTtftP50(fmtDuration(p50)));
        else if (Number.isFinite(avg)) parts.push(t.kpiTtftAvg(fmtDuration(avg)));
        if (Number.isFinite(tps)) parts.push(`${tps} tok/s`);
        latEl.textContent = parts.length ? parts.join(' · ') : t.kpiTtftNone;
        latEl.title = [
          Number.isFinite(p50) ? t.tipTtftP50(fmtDuration(p50)) : '',
          Number.isFinite(avg) ? t.tipTtftAvg(fmtDuration(avg)) : '',
          Number.isFinite(tps) ? t.tipTpsDecode(tps) : '',
          Number.isFinite(d.summary.e2eTps) ? t.tipTpsE2e(d.summary.e2eTps) : '',
        ]
          .filter(Boolean)
          .join(' · ');
      }

      const updEl = document.getElementById('dash-updated');
      if (updEl) {
        const dt = new Date(d.updatedAtMs || Date.now());
        updEl.textContent = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }

      const modelSel = document.getElementById('dash-model');
      const prevModel = modelSel.value;
      const availModels = d.availableModels || [];
      modelSel.innerHTML = `<option value="">${escapeHtml(t.allModels)}</option>`;
      let foundPrevModel = !prevModel;
      for (const m of availModels) {
        const o = document.createElement('option');
        o.value = m;
        o.textContent = m;
        if (m === prevModel) {
          o.selected = true;
          foundPrevModel = true;
        }
        modelSel.appendChild(o);
      }
      if (prevModel && !foundPrevModel) {
        modelSel.value = '';
        if (!queuedRefresh) {
          queuedRefresh = { syncSsh: false, preserveScroll: false, silent: true };
        }
      }

      lastTodaySummary = d.todaySummary || null;
      renderPricingMeta(d.pricing || null);
      renderModelHealth(d.modelHealth || null);
      renderModelsBreakdown(d.modelsBreakdown || []);

      const todayText = document.getElementById('heat-today-text');
      const filterTodayBtn = document.getElementById('btn-filter-today');
      if (lastTodaySummary) {
        const td = lastTodaySummary;
        todayText.innerHTML = td.count > 0
          ? t.todaySummary(td.count, fmtTokens(td.tokens), td.cacheHitPct, Number(td.costUsd || 0).toFixed(2), '')
          : t.todaySummaryEmpty(td.date.slice(5), '');
        filterTodayBtn.textContent = selectedHeatDate === td.date ? t.btnFilterTodaySelected : t.btnFilterToday;
      }

      renderActiveFilterChips();

      lastHeatCells = d.heatmap || [];
      const activeDays = lastHeatCells.filter((c) => c.count > 0).length;
      document.getElementById('heat-summary').textContent = t.heatActiveDays(activeDays);
      renderHeatmap(lastHeatCells, { autoScroll });

      const pag = d.pagination || { totalFiltered: (d.requests || []).length, returned: (d.requests || []).length, hasMore: false };
      document.getElementById('req-count').textContent =
        pag.totalFiltered > pag.returned ? t.reqCountPartial(pag.returned, pag.totalFiltered) : t.reqCountTotal(pag.totalFiltered);

      reqListEl.innerHTML = '';
      if (!d.requests || d.requests.length === 0) {
        reqListEl.innerHTML = `<div style="text-align:center;color:var(--muted-fg);padding:16px 0;">${escapeHtml(t.reqEmpty)}</div>`;
      } else {
        for (const r of d.requests) {
          const card = document.createElement('div');
          card.className = 'req-item' + (r.anomaly ? ' is-anomaly' : r.status === 'error' ? ' is-error' : '');
          const isSsh = r.source && r.source !== 'local';
          const srcName = isSsh ? String(r.source).replace(/^ssh:/i, '') : '';
          const srcLabel = isSsh ? `SSH:${srcName}` : t.kpiSrcLocal;
          const shortCid = r.conversationId ? `#${String(r.conversationId).slice(0, 8)}` : '';
          const convoTitle = localizeConversationTitle(r.conversationTitle, shortCid, t);
          const dropHtml = r.anomaly
            ? `<div class="req-badge-drop">${escapeHtml(t.reqDropBadge(r.anomaly.gapSec, r.anomaly.prevHit, r.anomaly.curHit))}</div>`
            : '';
          const errHtml = r.errorText ? `<div style="color:var(--danger);font-size:11px;">${escapeHtml(r.errorText)}</div>` : '';
          const ttftStr = Number.isFinite(r.ttftMs) ? fmtDuration(r.ttftMs) : '';
          card.innerHTML = `
            <div class="req-top">
              <span class="req-model" title="${escapeHtml(r.model)}">${escapeHtml(r.model)}</span>
              <span class="req-time">${ttftStr ? `${escapeHtml(t.reqTtftInline(ttftStr))} · ` : ''}${fmtDateTime(r.timestampMs)}</span>
            </div>
            <div class="req-source-row">
              <span class="req-src-tag${isSsh ? ' is-ssh' : ''}">${escapeHtml(srcLabel)}</span>
              <button type="button" class="req-convo-btn" title="${escapeHtml(t.reqConvoTip(convoTitle, r.conversationId || ''))}">💬 ${escapeHtml(convoTitle)} <span style="opacity:.65;">${escapeHtml(shortCid)}</span></button>
            </div>
            <div class="req-meta">
              <span>${t.reqIn} ${fmtTokens(r.inputTokens)}</span>
              <span>${t.reqCache} ${r.cacheHitPct}%</span>
              <span>${t.reqOut} ${fmtTokens(r.outputTokens)}</span>
              ${ttftStr ? `<span>${escapeHtml(t.reqTtftInline(ttftStr))}</span>` : ''}
              <span>$${Number(r.costUsd || 0).toFixed(4)}</span>
            </div>
            ${dropHtml}${errHtml}
          `;
          card.querySelector('.req-convo-btn').addEventListener('click', () => {
            if (!r.conversationId) return;
            if (selectedConvoId === r.conversationId) {
              selectedConvoId = '';
              selectedConvoTitle = '';
            } else {
              selectedConvoId = r.conversationId;
              selectedConvoTitle = convoTitle;
            }
            loadedLimit = PAGE_SIZE;
            void refresh({ syncSsh: false, preserveScroll: false });
          });
          reqListEl.appendChild(card);
        }
        if (preserveScroll && prevScrollTop > 0) reqListEl.scrollTop = prevScrollTop;
      }

      const pager = document.getElementById('req-pager');
      pager.innerHTML = '';
      if (pag.hasMore) {
        const remain = Math.max(0, pag.totalFiltered - pag.returned);
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.textContent = t.pagerMore(Math.min(PAGE_SIZE, remain), remain);
        moreBtn.addEventListener('click', () => {
          loadedLimit = Math.min(2000, loadedLimit + PAGE_SIZE);
          void refresh({ syncSsh: false, preserveScroll: true });
        });
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.textContent = pag.totalFiltered <= 2000 ? t.pagerAll(pag.totalFiltered) : t.pagerCap;
        allBtn.addEventListener('click', () => {
          loadedLimit = Math.min(2000, pag.totalFiltered);
          void refresh({ syncSsh: false, preserveScroll: true });
        });
        pager.style.display = 'flex';
        pager.appendChild(moreBtn);
        pager.appendChild(allBtn);
      } else {
        pager.style.display = 'none';
      }
    }

    function syncLocale() {
      const t = getT();
      const paneEl = document.getElementById('pane-dashboard');
      if (!paneEl) return;

      const rangeSel = document.getElementById('dash-range');
      if (rangeSel) {
        for (const opt of rangeSel.querySelectorAll('option')) {
          const val = opt.value;
          if (t.ranges[val]) opt.textContent = t.ranges[val];
        }
      }
      const refreshBtn = document.getElementById('btn-dash-refresh');
      if (refreshBtn) refreshBtn.title = t.btnRefreshTitle;

      const kpiCards = paneEl.querySelectorAll('.kpi-grid .kpi-card');
      const kpiLabelKeys = ['kpiReqsLabel', 'kpiTokensLabel', 'kpiCacheLabel', 'kpiSrcLabel'];
      for (let i = 0; i < kpiLabelKeys.length; i++) {
        const lbl = kpiCards[i]?.querySelector('.kpi-label');
        if (lbl) lbl.textContent = t[kpiLabelKeys[i]];
      }
      const weeklyLbl = document.getElementById('kpi-weekly-label');
      if (weeklyLbl) weeklyLbl.textContent = t.quotaLabel;

      const heatTitle = paneEl.querySelector('#sec-heatmap .section-title');
      if (heatTitle) heatTitle.textContent = t.secHeatTitle;
      const metricBtns = paneEl.querySelectorAll('#heat-metric-seg button');
      metricBtns.forEach((b) => {
        const m = b.getAttribute('data-metric');
        if (m === 'tokens') b.textContent = t.metricTokens;
        else if (m === 'count') b.textContent = t.metricCount;
        else if (m === 'cost') b.textContent = t.metricCost;
      });
      const heatTodayBtn = document.getElementById('btn-heat-today');
      if (heatTodayBtn) heatTodayBtn.textContent = t.btnHeatToday;
      const weekdaySpans = paneEl.querySelectorAll('.heat-weekdays span');
      if (weekdaySpans.length >= 6) {
        weekdaySpans[1].textContent = t.weekdays[0];
        weekdaySpans[3].textContent = t.weekdays[1];
        weekdaySpans[5].textContent = t.weekdays[2];
      }
      const heatFootFirst = paneEl.querySelector('.heat-foot > span:first-child');
      if (heatFootFirst) heatFootFirst.textContent = t.heatFootHint;
      const heatLegend = paneEl.querySelector('.heat-legend');
      if (heatLegend) {
        heatLegend.innerHTML = `${escapeHtml(t.heatLegendLess)}<i data-l="0"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i>${escapeHtml(t.heatLegendMore)}`;
      }

      const subTitle = paneEl.querySelector('#sec-subagents .section-title');
      if (subTitle) subTitle.textContent = t.secSubagentsTitle;
      const guardTitle = paneEl.querySelector('#sec-guardrails .section-title');
      if (guardTitle) guardTitle.textContent = t.secGuardrailsTitle;
      const healthTitle = paneEl.querySelector('#sec-health .section-title');
      if (healthTitle) healthTitle.textContent = t.secHealthTitle;
      const modelsTitle = paneEl.querySelector('#sec-models .section-title');
      if (modelsTitle) modelsTitle.textContent = t.secModelsTitle;
      const reqTitle = paneEl.querySelector('#sec-requests .section-title');
      if (reqTitle) reqTitle.textContent = t.secReqTitle;

      const pillAll = paneEl.querySelector('#req-status-pills button[data-status="all"]');
      const pillAnom = paneEl.querySelector('#req-status-pills button[data-status="anomaly"]');
      const pillErr = paneEl.querySelector('#req-status-pills button[data-status="error"]');
      if (pillAll) pillAll.textContent = t.statusAll;
      if (pillAnom) pillAnom.textContent = t.statusAnomaly;
      if (pillErr) pillErr.textContent = t.statusError;

      const dashSearch = document.getElementById('dash-search');
      if (dashSearch) dashSearch.placeholder = t.searchPlaceholder;

      syncAutoButton();

      if (lastTelemetryData) {
        const reqListEl = document.getElementById('req-list');
        applyTelemetryData(lastTelemetryData, {
          autoScroll: false,
          preserveScroll: true,
          prevScrollTop: reqListEl ? reqListEl.scrollTop : 0,
        });
      } else {
        renderPricingMeta(null);
        const kpiCost = document.getElementById('kpi-cost');
        if (kpiCost) kpiCost.textContent = t.kpiCostInit;
        const kpiSrc = document.getElementById('kpi-src');
        if (kpiSrc) kpiSrc.textContent = t.kpiSrcLocal;
        const kpiLat = document.getElementById('kpi-latency');
        if (kpiLat) kpiLat.textContent = t.kpiLatencyInit;
        const kpiWkSub = document.getElementById('kpi-weekly-sub');
        if (kpiWkSub) kpiWkSub.textContent = t.kpiWeeklySubInit;
        const heatSum = document.getElementById('heat-summary');
        if (heatSum) heatSum.textContent = t.heatSummaryInit;
        const heatToday = document.getElementById('heat-today-text');
        if (heatToday) heatToday.textContent = t.heatTodayInit;
        const filterToday = document.getElementById('btn-filter-today');
        if (filterToday) filterToday.textContent = t.btnFilterToday;
        const subSum = document.getElementById('subagent-summary');
        if (subSum) subSum.textContent = t.subagentChecking;
        const healthSum = document.getElementById('health-summary');
        if (healthSum) healthSum.textContent = t.healthNoData;
        const modelsSum = document.getElementById('models-summary');
        if (modelsSum) modelsSum.textContent = t.modelsCount(0);
        const reqCount = document.getElementById('req-count');
        if (reqCount) reqCount.textContent = t.reqCountInit;
        const allOpt = document.querySelector('#dash-model option[value=""]');
        if (allOpt) allOpt.textContent = t.allModels;
      }

      if (clientQuotaSnapshot) {
        renderClientQuotaSnapshot(clientQuotaSnapshot);
      }
      if (lastSubagentTree) {
        renderSubagentTree(lastSubagentTree);
      }
      if (lastGuardrailsData) {
        renderGuardrails(lastGuardrailsData);
      }
    }

    async function refresh({ syncSsh = false, preserveScroll = true, silent = false } = {}) {
      void syncClientQuota();
      if (inflight) {
        // Coalesce user-triggered refreshes/filters instead of silently dropping them during 8s auto-poll.
        if (!silent) {
          queuedRefresh = {
            syncSsh: Boolean(queuedRefresh?.syncSsh || syncSsh),
            preserveScroll: Boolean(queuedRefresh ? queuedRefresh.preserveScroll && preserveScroll : preserveScroll),
            silent: false,
          };
        }
        return;
      }
      inflight = true;
      const mySeq = ++reqSeq;
      const range = document.getElementById('dash-range').value;
      const model = document.getElementById('dash-model').value;
      const search = document.getElementById('dash-search').value;
      const reqListEl = document.getElementById('req-list');
      const prevScrollTop = preserveScroll && reqListEl ? reqListEl.scrollTop : 0;

      try {
        const res = await app.apiFetch('/api/telemetry', {
          method: 'POST',
          body: JSON.stringify({
            range,
            date: selectedHeatDate,
            conversationId: selectedConvoId,
            status: selectedStatus,
            model,
            search,
            offset: 0,
            limit: loadedLimit,
            syncSsh,
          }),
        });
        const d = await res.json();
        if (mySeq !== reqSeq || !d || !d.ok) return;

        const isFirstHeat = lastHeatCells.length === 0;
        lastTelemetryData = d;
        applyTelemetryData(d, {
          autoScroll: isFirstHeat,
          preserveScroll,
          prevScrollTop,
        });

        const nowSubMs = Date.now();
        if (!silent || nowSubMs - lastSubagentFetchAt >= 8000) {
          lastSubagentFetchAt = nowSubMs;
          void refreshSubagents();
        }
      } catch (err) {
        if (!silent) app.showToast(getT().dashLoadErr(err.message));
      } finally {
        inflight = false;
        if (queuedRefresh) {
          const nextOpts = queuedRefresh;
          queuedRefresh = null;
          void refresh(nextOpts);
        }
      }
    }

    let lastSubagentFetchAt = 0;
    function startAutoPoll() {
      stopAutoPoll();
      if (!autoRefresh) return;
      autoTimer = setInterval(() => {
        const visible = typeof app.isPanelVisible === 'function' ? app.isPanelVisible() : document.visibilityState !== 'hidden';
        if (visible && app.getActiveTab() === 'dashboard') {
          void refresh({ syncSsh: false, preserveScroll: true, silent: true });
        }
      }, 8000);
    }

    function stopAutoPoll() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    // Bind events
    document.getElementById('dash-range').addEventListener('change', () => {
      selectedHeatDate = '';
      loadedLimit = PAGE_SIZE;
      void refresh({ syncSsh: false, preserveScroll: false });
    });
    document.getElementById('dash-model').addEventListener('change', () => {
      loadedLimit = PAGE_SIZE;
      void refresh({ syncSsh: false, preserveScroll: false });
    });
    document.getElementById('req-status-pills').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStatus = btn.getAttribute('data-status') || 'all';
        document.getElementById('req-status-pills').querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
        window.AGYAppleFluid?.refreshIndicators?.();
        loadedLimit = PAGE_SIZE;
        void refresh({ syncSsh: false, preserveScroll: false });
      });
    });
    let searchTimer = null;
    document.getElementById('dash-search').addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        loadedLimit = PAGE_SIZE;
        void refresh({ syncSsh: false, preserveScroll: false });
      }, 220);
    });
    document.getElementById('btn-dash-refresh').addEventListener('click', () => void refresh({ syncSsh: true, preserveScroll: true }));
    document.getElementById('btn-dash-auto').addEventListener('click', () => {
      autoRefresh = !autoRefresh;
      syncAutoButton();
      if (autoRefresh) {
        startAutoPoll();
        void syncClientQuota();
      } else {
        stopAutoPoll();
        stopClientQuotaSync();
      }
    });
    document.getElementById('heat-metric-seg').querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        heatMetric = btn.getAttribute('data-metric') || 'tokens';
        document.getElementById('heat-metric-seg').querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
        window.AGYAppleFluid?.refreshIndicators?.();
        renderHeatmap(lastHeatCells, { autoScroll: false });
      });
    });
    let todayTipTimer = null;
    document.getElementById('btn-heat-today').addEventListener('click', () => {
      if (todayTipTimer) {
        clearTimeout(todayTipTimer);
        todayTipTimer = null;
      }
      scrollHeatmapToToday();
      requestAnimationFrame(() => {
        if (lastTodaySummary) {
          const todayCell = document.querySelector('#heatmap-grid .heat-cell.is-today');
          if (todayCell) {
            showHeatTooltip(lastTodaySummary, todayCell);
            todayTipTimer = setTimeout(() => {
              todayTipTimer = null;
              hideHeatTooltip();
            }, 2600);
          }
        }
      });
    });
    document.getElementById('btn-filter-today').addEventListener('click', () => {
      if (!lastTodaySummary) return;
      selectedHeatDate = selectedHeatDate === lastTodaySummary.date ? '' : lastTodaySummary.date;
      loadedLimit = PAGE_SIZE;
      scrollHeatmapToToday();
      void refresh({ syncSsh: false, preserveScroll: false });
    });
    document.getElementById('heat-head').addEventListener('click', () => {
      document.getElementById('sec-heatmap').classList.toggle('collapsed');
    });
    const healthHead = document.getElementById('health-head');
    if (healthHead) {
      healthHead.addEventListener('click', () => {
        document.getElementById('sec-health').classList.toggle('collapsed');
      });
    }
    const modelsHead = document.getElementById('models-head');
    if (modelsHead) {
      modelsHead.addEventListener('click', () => {
        document.getElementById('sec-models')?.classList.toggle('collapsed');
      });
    }
    const subagentsHead = document.getElementById('subagents-head');
    if (subagentsHead) {
      subagentsHead.addEventListener('click', () => {
        document.getElementById('sec-subagents')?.classList.toggle('collapsed');
      });
    }


    async function refreshSubagents() {
      try {
        const res = await app.apiFetch('/api/subagents', { method: 'GET' });
        const tree = await res.json();
        lastSubagentTree = tree;
        renderSubagentTree(tree);
        const activeSubCount = (Array.isArray(tree?.running) ? tree.running : []).reduce(
          (sum, item) => sum + (Number(item?.activeSubagentCount) || 0),
          0
        );
        if (typeof app.onSubagentsData === 'function') app.onSubagentsData(activeSubCount);
      } catch {}
    }

    function renderGuardrails(data) {
      lastGuardrailsData = data;
      const t = getT();
      const badgeEl = document.getElementById('guardrails-summary');
      const statsEl = document.getElementById('guard-stats-row');
      const listEl = document.getElementById('cp-list');
      const diffEl = document.getElementById('cp-diff-box');
      if (!badgeEl || !statsEl || !listEl) return;
      const g = data?.guard || {};
      const cps = Array.isArray(data?.checkpoints) ? data.checkpoints : [];
      badgeEl.textContent = t.guardSummary(g.totalTrips || 0, cps.length);
      statsEl.innerHTML = `
        <span class="vital-pill">${escapeHtml(t.guardPillTrips(g.totalTrips || 0))}</span>
        <span class="vital-pill">${escapeHtml(t.guardPillStreak(g.greenStreak || 0))}</span>
        <span class="vital-pill">${escapeHtml(t.guardPillR2G(g.totalRedToGreen || 0))}</span>
      `;
      listEl.innerHTML = '';
      if (cps.length === 0) {
        listEl.innerHTML = `<div class="muted" style="font-size:11px;padding:4px 0;">${escapeHtml(t.guardNoCps)}</div>`;
        if (diffEl) diffEl.hidden = true;
        return;
      }
      for (const cp of cps.slice(0, 8)) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'cp-item';
        row.innerHTML = `
          <span class="cp-ref">${escapeHtml(cp.ref || '')}</span>
          <span class="cp-meta">${escapeHtml(cp.repoName || '')} · ${escapeHtml(t.guardChanges(Number(cp.changedCount || 0)))} · ${fmtDateTime(cp.ts)}</span>
        `;
        row.title = cp.label ? t.guardCpTitleCtx(cp.label) : t.guardCpTitleDefault;
        row.addEventListener('click', async () => {
          if (!diffEl) return;
          const curT = getT();
          diffEl.hidden = false;
          diffEl.textContent = curT.guardCpLoading;
          try {
            const res = await app.apiFetch('/api/cockpit/checkpoint/diff', {
              method: 'POST',
              body: JSON.stringify({ id: cp.id }),
            });
            const d = await res.json();
            diffEl.textContent = d.ok ? d.stat || curT.guardCpClean : curT.guardCpUnavailable(d.error);
          } catch (err) {
            diffEl.textContent = getT().guardCpErr(err.message);
          }
        });
        listEl.appendChild(row);
      }
    }

    document.getElementById('guardrails-head')?.addEventListener('click', () => {
      document.getElementById('sec-guardrails')?.classList.toggle('is-collapsed');
    });
    const pricingBtn = document.getElementById('btn-dash-pricing');
    if (pricingBtn) {
      pricingBtn.addEventListener('click', async () => {
        const t = getT();
        const prevText = pricingBtn.textContent;
        pricingBtn.disabled = true;
        pricingBtn.textContent = t.pricingSyncing;
        try {
          const res = await app.apiFetch('/api/pricing/refresh', { method: 'POST', body: '{}' });
          const d = await res.json();
          const curT = getT();
          if (d.ok) {
            app.showToast(curT.pricingSyncOkToast(d.modelCount || 0));
            await refresh({ syncSsh: false, preserveScroll: true });
          } else {
            app.showToast(curT.pricingSyncFailToast(d.error));
            renderPricingMeta(d);
          }
        } catch (err) {
          app.showToast(getT().pricingSyncErrToast(err.message));
          if (pricingBtn.textContent === t.pricingSyncing) pricingBtn.textContent = prevText || getT().pricingBtnRef;
        } finally {
          pricingBtn.disabled = false;
          if (pricingBtn.textContent === t.pricingSyncing) pricingBtn.textContent = prevText || getT().pricingBtnRef;
        }
      });
    }
    document.getElementById('heatmap-wrap').addEventListener('scroll', hideHeatTooltip, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (quotaPanelVisible()) void syncClientQuota();
      else stopClientQuotaSync();
    });

    syncAutoButton();
    startAutoPoll();

    return {
      onActivate() {
        syncLocale();
        void refresh({ syncSsh: false, preserveScroll: true });
        scrollHeatmapToToday();
      },
      onDeactivate() {
        stopClientQuotaSync();
        clientQuotaSnapshot = null;
      },
      syncLocale,
      refresh,
      renderGuardrails,
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
