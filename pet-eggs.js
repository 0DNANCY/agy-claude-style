// Zero-risk Clawd Pet Interaction & Easter Egg Engine (UMD: browser + Sidecar + Node tests).
// 100% local-signal driven: zero upstream traffic, zero credentials, zero model token overhead.
// Follows Calm Technology principles: cooldown-gated, anti-burn positive milestones, 5 languages x 3 personalities.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agCsPetEggs = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const PET_MODES = ['focus', 'companion', 'playground'];
  const PET_PERSONALITIES = ['cozy', 'tsundere', 'zen'];
  const DEFAULT_COOLDOWN_MS = 30 * 60_000;
  const ESPRESSO_BOOST_MS = 10 * 60_000;
  const GRUMPY_WINDOW_MS = 5000;
  const GRUMPY_POKE_THRESHOLD = 10;
  const GRUMPY_DURATION_MS = 15_000;
  const STRETCH_INTERVAL_MS = 90 * 60_000;

  const KONAMI_SEQUENCE = [
    'arrowup', 'arrowup', 'arrowdown', 'arrowdown',
    'arrowleft', 'arrowright', 'arrowleft', 'arrowright',
    'b', 'a',
  ];

  // Lightweight (<1KB each) inline pixel-art SVG accessories layered over Clawd's existing anchor box.
  const ACCESSORIES = {
    'scholar-hat': {
      id: 'scholar-hat',
      emoji: '🎓',
      secret: false,
      label: { 'zh-CN': '书海学者帽', 'zh-TW': '書海學者帽', yue: '書海學者帽', en: 'Scholar Cap', ja: '学者帽' },
      svg: '<svg viewBox="0 0 24 14" aria-hidden="true"><polygon points="12,1 23,6 12,11 1,6" fill="#2b2d42"/><rect x="6" y="8" width="12" height="4" rx="1" fill="#1b1d2e"/><line x1="21" y1="6" x2="21" y2="13" stroke="#f5b841" stroke-width="1.6"/><circle cx="21" cy="13" r="1.4" fill="#f5b841"/></svg>',
    },
    'conductor-bowtie': {
      id: 'conductor-bowtie',
      emoji: '🎻',
      secret: false,
      label: { 'zh-CN': '蜂群指挥结', 'zh-TW': '蜂群指揮結', yue: '蜂群指揮結', en: 'Conductor Bow', ja: '指揮者リボン' },
      svg: '<svg viewBox="0 0 24 14" aria-hidden="true"><polygon points="3,3 11,7 3,11" fill="#e63946"/><polygon points="21,3 13,7 21,11" fill="#e63946"/><rect x="10" y="5" width="4" height="4" rx="1" fill="#ffb703"/></svg>',
    },
    'breaker-shield': {
      id: 'breaker-shield',
      emoji: '🛡️',
      secret: false,
      label: { 'zh-CN': '熔断守护徽', 'zh-TW': '熔斷守護徽', yue: '熔斷守護徽', en: 'Breaker Shield', ja: 'ブレーカー盾' },
      svg: '<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 L18 4 V9 C18 13.5 14 16 10 17 C6 16 2 13.5 2 9 V4 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="1.4"/><path d="M7 9 L9.3 11.4 L13.5 6.8" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/></svg>',
    },
    'tidy-headband': {
      id: 'tidy-headband',
      emoji: '🧹',
      secret: false,
      label: { 'zh-CN': '整理达人带', 'zh-TW': '整理達人帶', yue: '整理達人帶', en: 'Tidy Headband', ja: '整理ハチマキ' },
      svg: '<svg viewBox="0 0 24 12" aria-hidden="true"><rect x="2" y="4" width="20" height="4" rx="2" fill="#f8fafc" stroke="#64748b" stroke-width="1"/><circle cx="12" cy="6" r="2.2" fill="#ef4444"/><path d="M21 5 L24 3 M21 7 L24 9" stroke="#f8fafc" stroke-width="1.5"/></svg>',
    },
    'night-moon': {
      id: 'night-moon',
      emoji: '🌙',
      secret: false,
      label: { 'zh-CN': '守夜星月帽', 'zh-TW': '守夜星月帽', yue: '守夜星月帽', en: 'Night Owl Moon', ja: '夜更かし月' },
      svg: '<svg viewBox="0 0 24 14" aria-hidden="true"><path d="M14 2 A6 6 0 1 0 14 12 A4.5 4.5 0 1 1 14 2 Z" fill="#fde047"/><circle cx="19" cy="4" r="1.2" fill="#fef08a"/><circle cx="5" cy="4" r="0.9" fill="#fef08a"/></svg>',
    },
    'green-crown': {
      id: 'green-crown',
      emoji: '👑',
      secret: false,
      label: { 'zh-CN': '连绿测试冠', 'zh-TW': '連綠測試冠', yue: '連綠測試冠', en: 'Green Streak Crown', ja: '連勝クラウン' },
      svg: '<svg viewBox="0 0 24 14" aria-hidden="true"><polygon points="2,12 4,4 9,8 12,2 15,8 20,4 22,12" fill="#fbbf24" stroke="#b45309" stroke-width="1"/><circle cx="12" cy="8" r="1.4" fill="#22c55e"/></svg>',
    },
    'contra-visor': {
      id: 'contra-visor',
      emoji: '🕶️',
      secret: true,
      label: { 'zh-CN': '秘籍霓虹镜', 'zh-TW': '秘籍霓虹鏡', yue: '秘籍霓虹鏡', en: 'Contra Visor', ja: 'コナミゴーグル' },
      svg: '<svg viewBox="0 0 24 12" aria-hidden="true"><rect x="2" y="3" width="20" height="6" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4"/><line x1="4" y1="6" x2="20" y2="6" stroke="#f43f5e" stroke-width="2"/></svg>',
    },
    'duck-buddy': {
      id: 'duck-buddy',
      emoji: '🦆',
      secret: false,
      label: { 'zh-CN': '小黄鸭搭档', 'zh-TW': '小黃鴨搭檔', yue: '小黃鴨拍檔', en: 'Rubber Duck', ja: 'ラバーダック' },
      svg: '<svg viewBox="0 0 22 16" aria-hidden="true"><circle cx="11" cy="7" r="4.5" fill="#facc15"/><ellipse cx="10" cy="12" rx="6" ry="3.2" fill="#facc15"/><polygon points="15,6 20,7.5 15,9" fill="#f97316"/><circle cx="12.5" cy="6" r="0.9" fill="#111827"/></svg>',
    },
  };

  const ACCESSORY_KEYS = ['auto', 'none', ...Object.keys(ACCESSORIES)];

  const SEASONAL_SVGS = {
    '1024-flag': '<svg viewBox="0 0 26 14" aria-hidden="true"><line x1="4" y1="1" x2="4" y2="14" stroke="#94a3b8" stroke-width="1.6"/><rect x="5" y="1" width="19" height="9" rx="1.5" fill="#4d6bfe"/><text x="14.5" y="8" text-anchor="middle" font-size="6.5" font-family="monospace" font-weight="bold" fill="#fff">1024</text></svg>',
    lantern: '<svg viewBox="0 0 20 16" aria-hidden="true"><line x1="10" y1="0" x2="10" y2="3" stroke="#f59e0b" stroke-width="1.4"/><ellipse cx="10" cy="8" rx="6" ry="5" fill="#dc2626" stroke="#fbbf24" stroke-width="1"/><line x1="10" y1="13" x2="10" y2="16" stroke="#fbbf24" stroke-width="1.6"/></svg>',
    pumpkin: '<svg viewBox="0 0 22 15" aria-hidden="true"><rect x="10" y="1" width="2.2" height="3.2" fill="#16a34a"/><ellipse cx="11" cy="9" rx="7.5" ry="5" fill="#ea580c"/><polygon points="8,8 9.5,6.5 10.5,8" fill="#fef08a"/><polygon points="12.5,8 13.8,6.5 15,8" fill="#fef08a"/></svg>',
    santa: '<svg viewBox="0 0 24 15" aria-hidden="true"><path d="M4 11 C7 3 15 2 20 8 L17 11 Z" fill="#dc2626"/><rect x="3" y="10" width="16" height="3.5" rx="1.7" fill="#ffffff"/><circle cx="20.5" cy="8.5" r="2.1" fill="#ffffff"/></svg>',
  };

  function normLang(lang) {
    const s = String(lang || 'zh-CN');
    if (s === 'zh-TW' || s === 'yue' || s === 'en' || s === 'ja') return s;
    return 'zh-CN';
  }

  function normPersonality(p) {
    return PET_PERSONALITIES.includes(p) ? p : 'cozy';
  }

  const QUOTES = {
    petting: {
      cozy: { 'zh-CN': '呼噜呼噜~ 好舒服 ♥', 'zh-TW': '呼嚕呼嚕~ 好舒服 ♥', yue: '呼嚕呼嚕~ 好舒服 ♥', en: 'Purr~ feels nice ♥', ja: 'ごろごろ〜気持ちいい ♥' },
      tsundere: { 'zh-CN': '哼，才不是喜欢被摸头呢 ♥', 'zh-TW': '哼，才不是喜歡被摸頭呢 ♥', yue: '哼，先唔係鍾意俾你摸頭 ♥', en: 'Hmph, not like I enjoy headpats ♥', ja: 'べ、別に撫でてほしいわけじゃ ♥' },
      zen: { 'zh-CN': '♥ +1', 'zh-TW': '♥ +1', yue: '♥ +1', en: '♥ +1', ja: '♥ +1' },
    },
    espresso: {
      cozy: { 'zh-CN': '冰美式续命成功！1.25× 活力全开 ☕', 'zh-TW': '冰美式續命成功！1.25× 活力全開 ☕', yue: '冰美式續命成功！1.25× 全力衝 ☕', en: 'Espresso boost! 1.25× energy ☕', ja: 'エスプレッソ補給！1.25× 全開 ☕' },
      tsundere: { 'zh-CN': '勉为其难收下咖啡，帮你多盯一会儿 ☕', 'zh-TW': '勉為其難收下咖啡，幫你多盯一會兒 ☕', yue: '勉為其難收低杯啡，幫你睇緊啲 ☕', en: 'Fine, I will take the coffee ☕', ja: '仕方ないから飲んであげる ☕' },
      zen: { 'zh-CN': '☕ 1.25× · 10m', 'zh-TW': '☕ 1.25× · 10m', yue: '☕ 1.25× · 10m', en: '☕ 1.25× · 10m', ja: '☕ 1.25× · 10m' },
    },
    cookieHot: {
      cozy: { 'zh-CN': '缓存香脆饼干，嚼嚼嚼~ 🍪', 'zh-TW': '快取香脆餅乾，嚼嚼嚼~ 🍪', yue: '緩存脆餅乾，咬咬咬~ 🍪', en: 'Crispy cache cookie, nom nom~ 🍪', ja: 'サクサクキャッシュクッキー 🍪' },
      tsundere: { 'zh-CN': '嗯……缓存命中还算合格，饼干不错 🍪', 'zh-TW': '嗯……快取命中還算合格，餅乾不錯 🍪', yue: '嗯……緩存命中算合格啦 🍪', en: 'Cache hit looks acceptable... tasty 🍪', ja: 'キャッシュ率まあまあね…おいしい 🍪' },
      zen: { 'zh-CN': '🍪 命中良好', 'zh-TW': '🍪 命中良好', yue: '🍪 命中良好', en: '🍪 Cache crisp', ja: '🍪 キャッシュ良好' },
    },
    cookieFull: {
      cozy: { 'zh-CN': '吃撑啦！上下文快满，先 /compact 消化一下 🍪', 'zh-TW': '吃撐啦！上下文快滿，先 /compact 消化一下 🍪', yue: '食飽啦！上下文快爆，不如先 /compact 🍪', en: 'So full! Context is high — try /compact 🍪', ja: 'お腹いっぱい！/compact で整理しよう 🍪' },
      tsundere: { 'zh-CN': '笨蛋，上下文都快溢出了还喂饼干！快压缩 🍪', 'zh-TW': '笨蛋，上下文都快溢出了還餵餅乾！快壓縮 🍪', yue: '呆瓜，上下文就快爆仲餵餅乾！快壓縮 🍪', en: 'Context is almost full, compact first! 🍪', ja: 'コンテキスト溢れそうよ！先に圧縮して 🍪' },
      zen: { 'zh-CN': '🍪 上下文高水位', 'zh-TW': '🍪 上下文高水位', yue: '🍪 上下文高水位', en: '🍪 Context high', ja: '🍪 容量注意' },
    },
    fish: {
      cozy: { 'zh-CN': '最爱小鱼干！开跳庆祝舞 🐟✨', 'zh-TW': '最愛小魚乾！開跳慶祝舞 🐟✨', yue: '最愛魚仔乾！跳返隻舞先 🐟✨', en: 'Dried fish! Happy crab dance 🐟✨', ja: '煮干し最高！ハッピーダンス 🐟✨' },
      tsundere: { 'zh-CN': '看在小鱼干的面子上原谅你啦 🐟', 'zh-TW': '看在小魚乾的面子上原諒你啦 🐟', yue: '睇喺魚仔乾份上饒你一次 🐟', en: 'Fine, dried fish wins me over 🐟', ja: '煮干しに免じて許してあげる 🐟' },
      zen: { 'zh-CN': '🐟 +2', 'zh-TW': '🐟 +2', yue: '🐟 +2', en: '🐟 +2', ja: '🐟 +2' },
    },
    grumpy: {
      cozy: { 'zh-CN': '别戳啦钳子要夹人了! (╯°□°)╯', 'zh-TW': '別戳啦鉗子要夾人了! (╯°□°)╯', yue: '咪再篤啦鉗要夾人㗎! (╯°□°)╯', en: 'Hey! Watch the claws! (╯°□°)╯', ja: 'つんつんしすぎ！挟むぞ〜 (╯°□°)╯' },
      tsundere: { 'zh-CN': '再戳我就罢工给你看！摸摸头才行 💢', 'zh-TW': '再戳我就罷工給你看！摸摸頭才行 💢', yue: '再篤我就罷工！摸返頭先得 💢', en: 'Poke again and I strike! Headpat to apologize 💢', ja: 'もう怒った！撫でて謝って 💢' },
      zen: { 'zh-CN': '💢 钳子警告', 'zh-TW': '💢 鉗子警告', yue: '💢 鉗子警告', en: '💢 Claw warning', ja: '💢 ハサミ注意' },
    },
    forgiven: {
      cozy: { 'zh-CN': '好吧好吧，原谅你啦~ ✨', 'zh-TW': '好吧好吧，原諒你啦~ ✨', yue: '好啦好啦，原諒你啦~ ✨', en: 'Okay okay, all forgiven~ ✨', ja: 'しょうがないな、許したよ〜 ✨' },
      tsundere: { 'zh-CN': '仅此一次，下不为例哼 ✨', 'zh-TW': '僅此一次，下不為例哼 ✨', yue: '只此一次，下不為例哼 ✨', en: 'Just this once, hmph ✨', ja: '今回だけだからね ✨' },
      zen: { 'zh-CN': '✨ 和好', 'zh-TW': '✨ 和好', yue: '✨ 和好', en: '✨ Peace', ja: '✨ 和解' },
    },
    konami: {
      cozy: { 'zh-CN': '↑↑↓↓←→←→BA！8-bit 螃蟹迪斯科启动 🕹️🌈', 'zh-TW': '↑↑↓↓←→←→BA！8-bit 螃蟹迪斯可啟動 🕹️🌈', yue: '↑↑↓↓←→←→BA！8-bit 螃蟹 Disco 開波 🕹️🌈', en: 'Konami Code! 8-bit Crab Disco engaged 🕹️🌈', ja: 'コナミコマンド！8-bit カニディスコ発動 🕹️🌈' },
      tsundere: { 'zh-CN': '居然记得科乐美秘籍…算你有点东西 🕶️', 'zh-TW': '居然記得科樂美秘籍…算你有點東西 🕶️', yue: '竟然仲記得秘籍…算你犀利 🕶️', en: 'You remember the Konami Code? Not bad 🕶️', ja: 'コマンド覚えてるなんて…やるじゃん 🕶️' },
      zen: { 'zh-CN': '🕹️ Contra Crab', 'zh-TW': '🕹️ Contra Crab', yue: '🕹️ Contra Crab', en: '🕹️ Contra Crab', ja: '🕹️ Contra Crab' },
    },
    dangerCmd: {
      cozy: { 'zh-CN': '检测到高危命令！大哥三思啊 🦀💦', 'zh-TW': '偵測到高危命令！大哥三思啊 🦀💦', yue: '偵測到高危指令！諗清楚先呀 🦀💦', en: 'Destructive command spotted — double check! 🦀💦', ja: '危険コマンド検知！実行前によく確認して 🦀💦' },
      tsundere: { 'zh-CN': '喂！你确定要这么干？删库我可救不了 🦀💦', 'zh-TW': '喂！你確定要這麼幹？刪庫我可救不了 🦀💦', yue: '喂！你肯定要咁做？出事唔好搵我喊 🦀💦', en: 'Whoa! Sure about that command?! 🦀💦', ja: 'ちょっと待って！本当にそれ撃つの！？ 🦀💦' },
      zen: { 'zh-CN': '⚠️ 高危指令', 'zh-TW': '⚠️ 高危指令', yue: '⚠️ 高危指令', en: '⚠️ Destructive cmd', ja: '⚠️ 危険コマンド' },
    },
    fridayDeploy: {
      cozy: { 'zh-CN': '周五傍晚不上生产！（真的要发吗？🦀）', 'zh-TW': '週五傍晚不上生產！（真的要發嗎？🦀）', yue: '星期五下晝唔上生產！（真係要發？🦀）', en: 'No Friday evening deploys! (Sure about this? 🦀)', ja: '金曜夕方の本番デプロイは危険！（本当に行く？🦀）' },
      tsundere: { 'zh-CN': '周五发生产？周末加班我可不陪你 🦀', 'zh-TW': '週五發生產？週末加班我可不陪你 🦀', yue: '星期五發版？週末加班自己搞掂 🦀', en: 'Friday deploy? Don’t page me on Saturday 🦀', ja: '金曜デプロイ？休日出勤は知らないよ 🦀' },
      zen: { 'zh-CN': '⚠️ 周五发布', 'zh-TW': '⚠️ 週五發布', yue: '⚠️ 週五發佈', en: '⚠️ Friday deploy', ja: '⚠️ 金曜デプロイ' },
    },
    rubberDuck: {
      cozy: { 'zh-CN': '小黄鸭上线！讲讲哪一行卡住了？🦆', 'zh-TW': '小黃鴨上線！講講哪一行卡住了？🦆', yue: '小黃鴨上線！講下邊一行卡住咗？🦆', en: 'Rubber duck ready! Walk me through it 🦆', ja: 'ラバーダック待機中！どこで詰まった？🦆' },
      tsundere: { 'zh-CN': '好吧，借你一只小黄鸭，慢慢说给我听 🦆', 'zh-TW': '好吧，借你一隻小黃鴨，慢慢說給我聽 🦆', yue: '好啦借隻鴨仔俾你，慢慢講嚟聽下 🦆', en: 'Fine, talk to the duck — I am listening 🦆', ja: 'ほらアヒル貸すから、順番に話してみて 🦆' },
      zen: { 'zh-CN': '🦆 倾听中', 'zh-TW': '🦆 傾聽中', yue: '🦆 傾聽中', en: '🦆 Listening', ja: '🦆 傾聴中' },
    },
    shipIt: {
      cozy: { 'zh-CN': 'LGTM！火箭点火准备起飞 🚀✨', 'zh-TW': 'LGTM！火箭點火準備起飛 🚀✨', yue: 'LGTM！火箭點火準備起飛 🚀✨', en: 'Ship it! Clearing launchpad 🚀✨', ja: 'LGTM！発射準備完了 🚀✨' },
      tsundere: { 'zh-CN': '勉强给你个 LGTM 吧，记得跑单测 🚀', 'zh-TW': '勉強給你個 LGTM 吧，記得跑單測 🚀', yue: '勉強俾個 LGTM 你啦，記得跑測試 🚀', en: 'Fine, LGTM — hope tests are green 🚀', ja: 'まあLGTMかな、テスト通ってるよね？ 🚀' },
      zen: { 'zh-CN': '🚀 LGTM', 'zh-TW': '🚀 LGTM', yue: '🚀 LGTM', en: '🚀 Ship it', ja: '🚀 LGTM' },
    },
    coffeeDraft: {
      cozy: { 'zh-CN': '干杯！来一口像素冰美式 ☕', 'zh-TW': '乾杯！來一口像素冰美式 ☕', yue: '乾杯！飲啖像素冰美式 ☕', en: 'Cheers! Virtual espresso break ☕', ja: '乾杯！バーチャルコーヒー休憩 ☕' },
      tsundere: { 'zh-CN': '就知道靠咖啡续命，也给我倒一杯 ☕', 'zh-TW': '就知道靠咖啡續命，也給我倒一杯 ☕', yue: '成日靠咖啡續命，倒杯俾我先 ☕', en: 'Running on coffee again? Pour me one too ☕', ja: 'コーヒーばっかり…私にも一杯ちょうだい ☕' },
      zen: { 'zh-CN': '☕ 续命', 'zh-TW': '☕ 續命', yue: '☕ 續命', en: '☕ Coffee', ja: '☕ 休憩' },
    },
    nightOwl: {
      cozy: { 'zh-CN': '夜深啦，记得 commit 完早点睡 🌙', 'zh-TW': '夜深啦，記得 commit 完早點睡 🌙', yue: '夜深啦，記得 commit 完早啲瞓 🌙', en: 'Late night! Commit cleanly and get some rest 🌙', ja: '夜更かし注意！commit して早めに休もう 🌙' },
      tsundere: { 'zh-CN': '凌晨还在敲代码，不许熬坏了 🌙', 'zh-TW': '凌晨還在敲程式碼，不許熬壞了 🌙', yue: '凌晨仲喺度寫 code，唔准熬壞身體 🌙', en: 'Still coding past midnight? Don’t burn out 🌙', ja: '深夜までコーディング禁止！早く寝なさい 🌙' },
      zen: { 'zh-CN': '🌙 深夜守护', 'zh-TW': '🌙 深夜守護', yue: '🌙 深夜守護', en: '🌙 Night mode', ja: '🌙 深夜モード' },
    },
    stretch90m: {
      cozy: { 'zh-CN': '连续专注 90 分钟啦，伸个懒腰喝口水 💧', 'zh-TW': '連續專注 90 分鐘啦，伸個懶腰喝口水 💧', yue: '連續專注 90 分鐘啦，伸個懶腰飲啖水 💧', en: '90 min coding streak! Time to stretch & hydrate 💧', ja: '90分集中おつかれ！ストレッチ＆水分補給 💧' },
      tsundere: { 'zh-CN': '敲了 90 分钟了，快站起来活动肩膀 💧', 'zh-TW': '敲了 90 分鐘了，快站起來活動肩膀 💧', yue: '寫咗 90 分鐘啦，快啲企起身鬆一鬆 💧', en: '90 minutes already — go stretch right now 💧', ja: '90分経ったよ、今すぐ伸びして水飲んで 💧' },
      zen: { 'zh-CN': '💧 90m 护眼', 'zh-TW': '💧 90m 護眼', yue: '💧 90m 護眼', en: '💧 90m break', ja: '💧 90分休憩' },
    },
    cacheWarm: {
      cozy: { 'zh-CN': '🧊 缓存即将变冷，续写可省 Token', 'zh-TW': '🧊 快取即將變冷，續寫可省 Token', yue: '🧊 緩存就快凍，續寫慳 Token', en: '🧊 Prompt cache cooling soon', ja: '🧊 キャッシュまもなく冷却' },
      tsundere: { 'zh-CN': '🧊 缓存快凉了，要继续就抓紧哦', 'zh-TW': '🧊 快取快涼了，要繼續就抓緊哦', yue: '🧊 緩存快凍啦，仲做就快手', en: '🧊 Cache is cooling — hurry if continuing', ja: '🧊 キャッシュ冷めるよ、続けるなら今のうち' },
      zen: { 'zh-CN': '🧊 缓存将冷', 'zh-TW': '🧊 快取將冷', yue: '🧊 緩存將冷', en: '🧊 Cache warm', ja: '🧊 TTL注意' },
    },
    heavyContext: {
      cozy: { 'zh-CN': '行囊有点重，点我可预填 /compact 🧹', 'zh-TW': '行囊有點重，點我可預填 /compact 🧹', yue: '背囊有啲重，撳我預填 /compact 🧹', en: 'Context getting heavy — click for /compact 🧹', ja: 'コンテキスト重め — クリックで /compact 🧹' },
      tsundere: { 'zh-CN': '上下文这么满也不清理？点我用 /compact 🧹', 'zh-TW': '上下文這麼滿也不清理？點我用 /compact 🧹', yue: '上下文咁滿都唔清？撳我用 /compact 🧹', en: 'Too much context! Click to /compact 🧹', ja: 'コンテキストパンパン！/compact しよ 🧹' },
      zen: { 'zh-CN': '🧹 建议 /compact', 'zh-TW': '🧹 建議 /compact', yue: '🧹 建議 /compact', en: '🧹 Try /compact', ja: '🧹 /compact推奨' },
    },
    breakerTrip: {
      cozy: { 'zh-CN': '熔断刹车成功！帮你保住一波额度 🛡️', 'zh-TW': '熔斷煞車成功！幫你保住一波額度 🛡️', yue: '熔斷煞車成功！幫你保住一波額度 🛡️', en: 'Loop breaker engaged! Saved your quota 🛡️', ja: 'ループ遮断成功！クォータを守ったよ 🛡️' },
      tsundere: { 'zh-CN': '又想死循环烧额度？幸好我及时踩刹车 🛡️', 'zh-TW': '又想死迴圈燒額度？幸好我及時踩煞車 🛡️', yue: '又想死循環燒額度？好彩我幫你煞車 🛡️', en: 'Stopped a retry loop — thank me later 🛡️', ja: 'リトライ地獄止めてあげたんだからね 🛡️' },
      zen: { 'zh-CN': '🛡️ 已熔断护航', 'zh-TW': '🛡️ 已熔斷護航', yue: '🛡️ 已熔斷護航', en: '🛡️ Loop halted', ja: '🛡️ 遮断済み' },
    },
    redToGreen: {
      cozy: { 'zh-CN': '测试红转绿！太漂亮了 🎉', 'zh-TW': '測試紅轉綠！太漂亮了 🎉', yue: '測試紅轉綠！好靚仔 🎉', en: 'Tests turned green! Nicely done 🎉', ja: 'テストがレッド→グリーン！最高 🎉' },
      tsundere: { 'zh-CN': '哼，这次红转绿算你干得漂亮 🎉', 'zh-TW': '哼，這次紅轉綠算你幹得漂亮 🎉', yue: '哼，今次紅轉綠算你叻仔 🎉', en: 'Red to green — okay, that was smooth 🎉', ja: 'レッドからグリーン…まあお見事 🎉' },
      zen: { 'zh-CN': '🎉 红转绿', 'zh-TW': '🎉 紅轉綠', yue: '🎉 紅轉綠', en: '🎉 Red→Green', ja: '🎉 テスト通過' },
    },
    surfWave: {
      cozy: { 'zh-CN': '冲浪啦~ 字符浪花真好玩 🌊', 'zh-TW': '衝浪啦~ 字元浪花真好玩 🌊', yue: '衝浪啦~ 字符浪花好好玩 🌊', en: 'Catching a ripple wave! 🌊', ja: '波乗り楽しい〜 🌊' },
      tsundere: { 'zh-CN': '哇别掀这么大浪，钳子要湿啦 🌊', 'zh-TW': '哇別掀這麼大浪，鉗子要濕啦 🌊', yue: '嘩咪整咁大浪啦 🌊', en: 'Hey, big wave! Watch my claws 🌊', ja: 'ちょっと波大きすぎ！ 🌊' },
      zen: { 'zh-CN': '🌊 冲浪', 'zh-TW': '🌊 衝浪', yue: '🌊 衝浪', en: '🌊 Surf', ja: '🌊 波乗り' },
    },
    waking: {
      cozy: { 'zh-CN': '哈欠~ 伸个懒腰继续干活 ☀️', 'zh-TW': '哈欠~ 伸個懶腰繼續幹活 ☀️', yue: '打呵欠~ 伸個懶腰繼續開工 ☀️', en: 'Yawn~ stretching and ready ☀️', ja: 'ふわぁ〜伸びして再開 ☀️' },
      tsundere: { 'zh-CN': '我、我才没有打盹，只是在闭目思考！', 'zh-TW': '我、我才沒有打盹，只是在閉目思考！', yue: '我冇蝦眼瞓，淨係合埋眼諗嘢！', en: 'I wasn’t sleeping, I was meditating!', ja: 'ね、寝てないもん！目を閉じてただけ！' },
      zen: { 'zh-CN': '☀️ 苏醒', 'zh-TW': '☀️ 甦醒', yue: '☀️ 甦醒', en: '☀️ Awake', ja: '☀️ 起床' },
    },
  };

  function getQuote(eventKey, { language = 'zh-CN', personality = 'cozy' } = {}) {
    const table = QUOTES[eventKey];
    if (!table) return '';
    const p = table[normPersonality(personality)] || table.cozy;
    return p[normLang(language)] || p['zh-CN'] || p.en || '';
  }

  function createDefaultProfile() {
    return {
      version: 1,
      affinity: 0,
      snacksFed: 0,
      pokes: 0,
      pets: 0,
      unlocked: [],
      highScoreBugCatcher: 0,
      updatedAtMs: 0,
    };
  }

  function normalizeProfile(raw) {
    const base = createDefaultProfile();
    if (!raw || typeof raw !== 'object') return base;
    return {
      version: 1,
      affinity: Math.max(0, Math.floor(Number(raw.affinity) || 0)),
      snacksFed: Math.max(0, Math.floor(Number(raw.snacksFed) || 0)),
      pokes: Math.max(0, Math.floor(Number(raw.pokes) || 0)),
      pets: Math.max(0, Math.floor(Number(raw.pets) || 0)),
      unlocked: Array.isArray(raw.unlocked)
        ? [...new Set(raw.unlocked.filter((k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(ACCESSORIES, k)))]
        : [],
      highScoreBugCatcher: Math.max(0, Math.floor(Number(raw.highScoreBugCatcher) || 0)),
      updatedAtMs: Number(raw.updatedAtMs) || 0,
    };
  }

  function unlockMilestone(profile, accessoryId, nowMs = Date.now()) {
    const p = normalizeProfile(profile);
    if (!Object.prototype.hasOwnProperty.call(ACCESSORIES, accessoryId)) {
      return { profile: p, newlyUnlocked: false };
    }
    if (p.unlocked.includes(accessoryId)) {
      return { profile: p, newlyUnlocked: false };
    }
    p.unlocked.push(accessoryId);
    p.affinity += 5;
    p.updatedAtMs = nowMs;
    return { profile: p, newlyUnlocked: true, accessory: ACCESSORIES[accessoryId] };
  }

  function resolveSeasonalOverlay(dateInput = new Date()) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const hour = d.getHours();
    if (m === 4 && day === 1) {
      return { id: 'april-fools', upsideDown: true, svg: '' };
    }
    if (m === 10 && day === 24) {
      return { id: '1024-flag', upsideDown: false, svg: SEASONAL_SVGS['1024-flag'] };
    }
    if ((m === 10 && day >= 29) || (m === 11 && day <= 1)) {
      return { id: 'halloween', upsideDown: false, svg: SEASONAL_SVGS.pumpkin };
    }
    if (m === 12 && day >= 23 && day <= 26) {
      return { id: 'christmas', upsideDown: false, svg: SEASONAL_SVGS.santa };
    }
    if ((m === 1 && day >= 25) || (m === 2 && day <= 12)) {
      return { id: 'lunar-new-year', upsideDown: false, svg: SEASONAL_SVGS.lantern };
    }
    if (hour >= 0 && hour < 5) {
      return { id: 'night-owl', upsideDown: false, svg: ACCESSORIES['night-moon'].svg };
    }
    return null;
  }

  function resolveActiveAccessory({ profile, pref = 'auto', date = new Date(), transientId = '' } = {}) {
    if (transientId && ACCESSORIES[transientId]) {
      return { id: transientId, svg: ACCESSORIES[transientId].svg, upsideDown: false, source: 'transient' };
    }
    if (pref === 'none') return null;
    if (pref && pref !== 'auto' && ACCESSORIES[pref]) {
      return { id: pref, svg: ACCESSORIES[pref].svg, upsideDown: false, source: 'user' };
    }
    const seasonal = resolveSeasonalOverlay(date);
    if (seasonal) return { ...seasonal, source: 'seasonal' };
    const norm = normalizeProfile(profile);
    if (norm.unlocked.length > 0) {
      const latest = norm.unlocked[norm.unlocked.length - 1];
      if (ACCESSORIES[latest]) {
        return { id: latest, svg: ACCESSORIES[latest].svg, upsideDown: false, source: 'unlocked' };
      }
    }
    return null;
  }

  function createPettingTracker() {
    let lastX = null;
    let lastDir = 0;
    let reversals = 0;
    let travel = 0;
    let startAt = 0;
    let cooldownUntil = 0;

    return {
      move(x, nowMs = Date.now()) {
        if (nowMs < cooldownUntil) {
          lastX = x;
          return false;
        }
        if (lastX === null || nowMs - startAt > 1400) {
          lastX = x;
          lastDir = 0;
          reversals = 0;
          travel = 0;
          startAt = nowMs;
          return false;
        }
        const dx = x - lastX;
        if (Math.abs(dx) < 3) return false;
        const dir = dx > 0 ? 1 : -1;
        travel += Math.abs(dx);
        if (lastDir !== 0 && dir !== lastDir) {
          reversals += 1;
        }
        lastDir = dir;
        lastX = x;
        if (reversals >= 3 && travel >= 24) {
          reversals = 0;
          travel = 0;
          lastDir = 0;
          cooldownUntil = nowMs + 3500;
          return true;
        }
        return false;
      },
      reset() {
        lastX = null;
        lastDir = 0;
        reversals = 0;
        travel = 0;
        startAt = 0;
      },
    };
  }

  function createKonamiTracker() {
    const buf = [];
    return {
      push(key) {
        const k = String(key || '').toLowerCase();
        if (!k) return false;
        buf.push(k);
        if (buf.length > KONAMI_SEQUENCE.length) buf.shift();
        if (buf.length !== KONAMI_SEQUENCE.length) return false;
        for (let i = 0; i < KONAMI_SEQUENCE.length; i++) {
          if (buf[i] !== KONAMI_SEQUENCE[i]) return false;
        }
        buf.length = 0;
        return true;
      },
      reset() {
        buf.length = 0;
      },
    };
  }

  function computeDragTilt(vx) {
    const n = Number(vx) || 0;
    return Math.max(-18, Math.min(18, Math.round(n * 0.6 * 10) / 10));
  }

  function createGrumpyTracker() {
    let pokes = [];
    let grumpyUntil = 0;
    return {
      poke(nowMs = Date.now()) {
        pokes = pokes.filter((t) => nowMs - t <= GRUMPY_WINDOW_MS);
        pokes.push(nowMs);
        if (pokes.length >= GRUMPY_POKE_THRESHOLD) {
          pokes = [];
          grumpyUntil = nowMs + GRUMPY_DURATION_MS;
          return true;
        }
        return false;
      },
      isGrumpy(nowMs = Date.now()) {
        return grumpyUntil > nowMs;
      },
      forgive(nowMs = Date.now()) {
        const wasGrumpy = grumpyUntil > nowMs;
        grumpyUntil = 0;
        pokes = [];
        return wasGrumpy;
      },
    };
  }

  function feedSnack(profile, snackId, ctx = {}, nowMs = Date.now()) {
    const p = normalizeProfile(profile);
    p.snacksFed += 1;
    p.updatedAtMs = nowMs;
    const opts = { language: ctx.language || 'zh-CN', personality: ctx.personality || 'cozy' };

    if (snackId === 'espresso') {
      p.affinity += 2;
      return {
        profile: p,
        snackId,
        animation: 'happy',
        particle: '☕',
        boostUntil: nowMs + ESPRESSO_BOOST_MS,
        wakes: true,
        forgives: true,
        bubble: getQuote('espresso', opts),
      };
    }
    if (snackId === 'cookie') {
      p.affinity += 1;
      const highContext = Number(ctx.contextPct || 0) >= 78;
      return {
        profile: p,
        snackId,
        animation: highContext ? 'compacting' : 'happy',
        particle: '🍪',
        boostUntil: 0,
        wakes: true,
        forgives: false,
        suggestCompact: highContext,
        bubble: getQuote(highContext ? 'cookieFull' : 'cookieHot', opts),
      };
    }
    if (snackId === 'fish') {
      p.affinity += 3;
      return {
        profile: p,
        snackId,
        animation: 'happy',
        particle: '🐟',
        confetti: true,
        boostUntil: 0,
        wakes: true,
        forgives: true,
        bubble: getQuote('fish', opts),
      };
    }
    return null;
  }

  const DANGER_CMD_RE = /(?:git\s+push\s+(?:--force|-f)\b|rm\s+-rf\b|drop\s+(?:table|database)\b|format\s+c:)/i;
  const DEPLOY_RE = /\b(?:deploy|release|prod|production)\b|发版|上线|生产环境/i;
  const RUBBER_DUCK_RE = /\brubber\s*duck\b|小黄鸭|小黃鴨/i;
  const SHIP_IT_RE = /\b(?:ship\s+it|lgtm)\b/i;
  const COFFEE_RE = /\b(?:coffee|espresso|latte)\b|咖啡|冰美式|续命|續命/i;

  function evaluateDraftEasterEgg(draftText, {
    petMode = 'companion',
    language = 'zh-CN',
    personality = 'cozy',
    date = new Date(),
    nowMs = Date.now(),
    cooldownMap = null,
    cooldownMs = DEFAULT_COOLDOWN_MS,
  } = {}) {
    if (petMode === 'focus') return null;
    const txt = String(draftText || '').trim();
    if (!txt) return null;
    const d = date instanceof Date ? date : new Date(date);

    const canFire = (key) => {
      if (!cooldownMap) return true;
      const last = Number(cooldownMap.get(key) || 0);
      if (last > 0 && nowMs - last < cooldownMs) return false;
      cooldownMap.set(key, nowMs);
      return true;
    };

    const opts = { language, personality };
    if (DANGER_CMD_RE.test(txt) && canFire('dangerCmd')) {
      return { key: 'dangerCmd', animation: 'error', particle: '💦', bubble: getQuote('dangerCmd', opts) };
    }
    if (d.getDay() === 5 && d.getHours() >= 16 && DEPLOY_RE.test(txt) && canFire('fridayDeploy')) {
      return { key: 'fridayDeploy', animation: 'notification', particle: '⚠️', bubble: getQuote('fridayDeploy', opts) };
    }
    if (RUBBER_DUCK_RE.test(txt) && canFire('rubberDuck')) {
      return { key: 'rubberDuck', animation: 'thinking', particle: '🦆', accessoryId: 'duck-buddy', bubble: getQuote('rubberDuck', opts) };
    }
    if (SHIP_IT_RE.test(txt) && canFire('shipIt')) {
      return { key: 'shipIt', animation: 'happy', particle: '🚀', confetti: true, bubble: getQuote('shipIt', opts) };
    }
    if (petMode === 'playground' && COFFEE_RE.test(txt) && canFire('coffeeDraft')) {
      return { key: 'coffeeDraft', animation: 'happy', particle: '☕', bubble: getQuote('coffeeDraft', opts) };
    }
    return null;
  }

  function evaluateAmbientEgg(telemetry = {}, {
    petMode = 'companion',
    language = 'zh-CN',
    personality = 'cozy',
    date = new Date(),
    nowMs = Date.now(),
    sessionStartMs = 0,
    cooldownMap = null,
    cooldownMs = DEFAULT_COOLDOWN_MS,
  } = {}) {
    const opts = { language, personality };
    const canFire = (key, customCd = cooldownMs) => {
      if (!cooldownMap) return true;
      const last = Number(cooldownMap.get(key) || 0);
      if (last > 0 && nowMs - last < customCd) return false;
      cooldownMap.set(key, nowMs);
      return true;
    };

    // High-value dark-cockpit alerts fire in all modes including 'focus'
    if (telemetry.breakerTripped && canFire('breakerTrip', 60_000)) {
      return { key: 'breakerTrip', animation: 'notification', particle: '🛡️', unlockId: 'breaker-shield', bubble: getQuote('breakerTrip', opts) };
    }
    if (Number(telemetry.contextPct || 0) >= 80 && canFire('heavyContext', 15 * 60_000)) {
      return { key: 'heavyContext', animation: 'compacting', particle: '🧹', action: 'prefill-compact', bubble: getQuote('heavyContext', opts) };
    }
    if (petMode === 'focus') return null;

    if (telemetry.cacheState === 'warm' && Number(telemetry.remainingTtlMs || 0) > 0 && Number(telemetry.remainingTtlMs) <= 90_000 && canFire('cacheWarm', 5 * 60_000)) {
      const sec = Math.max(1, Math.round(Number(telemetry.remainingTtlMs) / 1000));
      const mm = Math.floor(sec / 60);
      const ss = sec % 60;
      const ttlStr = mm > 0 ? `${mm}m${ss < 10 ? '0' : ''}${ss}s` : `${ss}s`;
      return { key: 'cacheWarm', animation: 'idle-look', particle: '🧊', bubble: `${getQuote('cacheWarm', opts)} (${ttlStr})` };
    }

    const d = date instanceof Date ? date : new Date(date);
    if (d.getHours() >= 0 && d.getHours() < 5 && canFire('nightOwl', 6 * 60 * 60_000)) {
      return { key: 'nightOwl', animation: 'music', particle: '🌙', unlockId: 'night-moon', bubble: getQuote('nightOwl', opts) };
    }

    if (sessionStartMs > 0 && nowMs - sessionStartMs >= STRETCH_INTERVAL_MS && canFire('stretch90m', STRETCH_INTERVAL_MS)) {
      return { key: 'stretch90m', animation: 'waking', particle: '💧', bubble: getQuote('stretch90m', opts) };
    }

    return null;
  }

  return {
    PET_MODES,
    PET_PERSONALITIES,
    ACCESSORIES,
    ACCESSORY_KEYS,
    KONAMI_SEQUENCE,
    ESPRESSO_BOOST_MS,
    GRUMPY_POKE_THRESHOLD,
    STRETCH_INTERVAL_MS,
    getQuote,
    createDefaultProfile,
    normalizeProfile,
    unlockMilestone,
    resolveSeasonalOverlay,
    resolveActiveAccessory,
    createPettingTracker,
    createKonamiTracker,
    createGrumpyTracker,
    computeDragTilt,
    feedSnack,
    evaluateDraftEasterEgg,
    evaluateAmbientEgg,
  };
});
