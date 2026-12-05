// Zero-CDP Clawd Co-Pilot Stage, Dark Cockpit Vital Strip & 48px Bug-Catcher Mini-Game
// Runs natively inside the Antigravity Aux Pane Sidecar using shared mascot-core.js, pet-eggs.js & crab-assets.js.
(function (root) {
  function fmtTtl(ms) {
    const sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
    if (sec <= 0) return '0s';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m${s < 10 ? '0' : ''}${s}s` : `${s}s`;
  }

  root.AGYPanelPetStage = function initPetStage(app) {
    const mascotCore = root.__agCsMascotCore;
    const petEggs = root.__agCsPetEggs;
    const crabAssets = root.__agCsCrabAssets;
    const container = document.getElementById('pet-copilot-bar');
    if (!container || !mascotCore || !petEggs || !crabAssets) {
      return {
        syncConfig() {},
        updateTelemetry() {},
        updateGuard() {},
        setSubagentState() {},
      };
    }

    const stage = mascotCore.freshStage(Date.now());
    const petting = petEggs.createPettingTracker();
    const grumpy = petEggs.createGrumpyTracker();
    const konami = petEggs.createKonamiTracker();
    const cooldowns = new Map();
    const sessionStartMs = Date.now();

    let profile = petEggs.createDefaultProfile();
    let cfg = { language: 'zh-CN', petMode: 'companion', petPersonality: 'cozy', petAccessory: 'auto', mascot: 'crab' };
    let musicMode = false;
    let duckMode = false;
    let discoUntil = 0;
    let lastEventSeq = 0;
    let bubbleTimer = null;
    let discoTimer = null;
    let guardPollTimer = null;
    let lastCacheHealth = null;
    let lastGuard = { totalTrips: 0, totalRedToGreen: 0, greenStreak: 0, lastTool: null };
    let lastCheckpointsCount = 0;
    let activeSubagents = 0;
    let gameActive = false;
    let gameRaf = null;
    let saveProfileTimer = null;

    const motionReduced = () =>
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    container.innerHTML = `
      <div class="pet-stage-main">
        <div class="pet-stage-crab-wrap" id="pet-stage-wrap" role="img" aria-label="Clawd co-pilot" title="点戳 / 顺毛 / 拖拽 / Konami秘籍">
          <span class="pet-crab-acc" id="pet-crab-acc"></span>
          <span class="pet-crab-sprite" id="pet-crab-sprite"><span class="pet-crab-strip" id="pet-crab-strip"></span></span>
          <span class="pet-crab-particles" id="pet-crab-particles"></span>
        </div>
        <div class="pet-stage-info">
          <div class="pet-stage-top">
            <span class="pet-bubble" id="pet-bubble">Clawd 副驾待命中</span>
            <span class="pet-affinity" id="pet-affinity" title="互动默契度">♥ 0</span>
          </div>
          <div class="pet-vitals" id="pet-vitals">
            <span class="vital-pill is-idle" id="vital-cache">缓存 待机</span>
            <span class="vital-pill" id="vital-guard">护栏 0 · 快照 0</span>
          </div>
        </div>
        <div class="pet-actions" id="pet-actions">
          <button type="button" class="pet-mini-btn" data-snack="espresso" title="投喂冰美式 (1.25x 活力)" aria-label="投喂冰美式">☕</button>
          <button type="button" class="pet-mini-btn" data-snack="cookie" title="投喂缓存小饼干" aria-label="投喂缓存小饼干">🍪</button>
          <button type="button" class="pet-mini-btn" data-snack="fish" title="投喂小鱼干" aria-label="投喂小鱼干">🐟</button>
          <button type="button" class="pet-mini-btn" data-toggle="duck" id="pet-btn-duck" title="小黄鸭调试模式" aria-label="小黄鸭调试模式" aria-pressed="false">🦆</button>
          <button type="button" class="pet-mini-btn" data-toggle="music" id="pet-btn-music" title="切换 Lo-Fi 听歌" aria-label="切换 Lo-Fi 听歌" aria-pressed="false">🎵</button>
          <button type="button" class="pet-mini-btn" data-toggle="game" id="pet-btn-game" title="48px 抓 Bug 解压小游戏" aria-label="抓 Bug 解压小游戏" aria-pressed="false">🕹️</button>
        </div>
      </div>
      <div class="pet-game-bar" id="pet-game-bar" hidden>
        <canvas id="pet-game-canvas" width="280" height="48"></canvas>
        <div class="pet-game-hud">
          <span id="pet-game-score">🪲 0</span>
          <span class="muted">← / → 移动 · 接🪲躲🔥</span>
          <button type="button" class="pet-mini-btn" id="pet-game-close" title="关闭小游戏">✕</button>
        </div>
      </div>
    `;

    const wrapEl = document.getElementById('pet-stage-wrap');
    const spriteEl = document.getElementById('pet-crab-sprite');
    const stripEl = document.getElementById('pet-crab-strip');
    const accEl = document.getElementById('pet-crab-acc');
    const particlesEl = document.getElementById('pet-crab-particles');
    const bubbleEl = document.getElementById('pet-bubble');
    const affinityEl = document.getElementById('pet-affinity');
    const vitalCacheEl = document.getElementById('vital-cache');
    const vitalGuardEl = document.getElementById('vital-guard');
    const duckBtn = document.getElementById('pet-btn-duck');
    const musicBtn = document.getElementById('pet-btn-music');
    const gameBtn = document.getElementById('pet-btn-game');
    const gameBar = document.getElementById('pet-game-bar');
    const gameCanvas = document.getElementById('pet-game-canvas');
    const gameScoreEl = document.getElementById('pet-game-score');

    function scheduleProfileSave() {
      clearTimeout(saveProfileTimer);
      saveProfileTimer = setTimeout(() => {
        void app.apiFetch('/api/pet/profile', {
          method: 'POST',
          body: JSON.stringify({ profile }),
        }).catch(() => {});
      }, 600);
    }

    function updateProfileUi() {
      if (affinityEl) affinityEl.textContent = `♥ ${profile.affinity || 0}`;
      renderAccessory();
    }

    function renderAccessory() {
      if (!accEl || !wrapEl) return;
      const active = petEggs.resolveActiveAccessory({
        profile,
        pref: cfg.petAccessory || 'auto',
        date: new Date(),
        transientId: duckMode ? 'duck-buddy' : discoUntil > Date.now() ? 'contra-visor' : '',
      });
      wrapEl.classList.toggle('is-upside-down', Boolean(active?.upsideDown));
      if (active && active.svg) {
        accEl.innerHTML = active.svg;
        accEl.hidden = false;
      } else {
        accEl.innerHTML = '';
        accEl.hidden = true;
      }
    }

    function showBubble(text, holdMs = 4500) {
      if (!bubbleEl || !text) return;
      bubbleEl.textContent = text;
      bubbleEl.classList.add('is-flash');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => {
        bubbleEl.classList.remove('is-flash');
      }, holdMs);
    }

    function spawnParticle(glyph, count = 1) {
      if (!particlesEl || motionReduced()) return;
      for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.className = 'pet-particle';
        span.textContent = glyph;
        const dx = Math.round((Math.random() - 0.5) * 34);
        span.style.setProperty('--pet-dx', `${dx}px`);
        span.style.animationDelay = `${i * 75}ms`;
        particlesEl.appendChild(span);
        setTimeout(() => span.remove(), 950 + i * 75);
      }
    }

    function playAnim(key, mode) {
      if (stage.animation) {
        stage.animation.cancel();
        stage.animation = null;
      }
      const sheet = crabAssets.CRAB_SHEETS[key];
      const urls = crabAssets.CRAB_SHEET_URLS[key];
      if (!sheet || !urls) return;
      const [cw, ch] = mascotCore.cellSize(sheet, crabAssets.CRAB_GUTTER);
      spriteEl.style.setProperty('--ag-cs-mascot-sheet', `url("${urls.body}")`);
      spriteEl.style.setProperty('--ag-cs-crab-ink', `url("${urls.ink}")`);
      spriteEl.style.setProperty('--ag-cs-mascot-x', String(sheet.box[0]));
      spriteEl.style.setProperty('--ag-cs-mascot-y', String(sheet.box[1]));
      spriteEl.style.setProperty('--ag-cs-mascot-w', String(sheet.box[2]));
      spriteEl.style.setProperty('--ag-cs-mascot-h', String(sheet.box[3]));
      spriteEl.style.setProperty('--ag-cs-mascot-cell-w', String(cw));
      spriteEl.style.setProperty('--ag-cs-mascot-strip-h', String(ch * Math.ceil(sheet.frames / 8)));

      if (motionReduced() && !stage.reaction) {
        stripEl.style.transform = mascotCore.frameOffset(sheet, sheet.still, crabAssets.CRAB_GUTTER);
        return;
      }
      const rate = mascotCore.playbackRateForStage(stage, Date.now());
      const duration = Math.max(120, Math.round((sheet.frames * crabAssets.CRAB_FRAME_MS) / rate));
      const frames = [];
      for (let f = 0; f < sheet.frames; f++) {
        frames.push({ offset: f / sheet.frames, transform: mascotCore.frameOffset(sheet, f, crabAssets.CRAB_GUTTER) });
      }
      frames.push({
        offset: 1,
        transform: mascotCore.frameOffset(sheet, mode === 'loop' ? 0 : sheet.frames - 1, crabAssets.CRAB_GUTTER),
      });
      if (typeof stripEl.animate !== 'function') {
        stripEl.style.transform = frames[0].transform;
        return;
      }
      const anim = stripEl.animate(frames, {
        duration,
        easing: 'steps(1, end)',
        iterations: mode === 'loop' ? Infinity : 1,
        fill: 'forwards',
      });
      stage.animation = anim;
      if (mode === 'once') {
        anim.onfinish = () => {
          if (stage.animation !== anim || !stage.current || stage.current.key !== key) return;
          stage.current.done = true;
          mascotCore.finishStage(stage, key, Date.now(), Math.random);
          stepStage();
        };
      }
    }

    function stepStage() {
      const now = Date.now();
      if (
        stage.current &&
        stage.current.mode === 'once' &&
        !stage.current.done &&
        now - stage.current.start >= (crabAssets.CRAB_SHEETS[stage.current.key]?.frames || 1) * crabAssets.CRAB_FRAME_MS
      ) {
        stage.current.done = true;
        mascotCore.finishStage(stage, stage.current.key, now, Math.random);
      }
      const isNight = new Date(now).getHours() < 5;
      const buildingFresh = Boolean(
        lastGuard?.lastTool &&
        now - Number(lastGuard.lastTool.ts || 0) < 9000 &&
        /write_file|edit_file|run_command|replace_file/i.test(String(lastGuard.lastTool.name || ''))
      );
      stage.level = mascotCore.levelFromActiveInfo({
        isConducting: activeSubagents > 0,
        activeSubagents,
        isThinking: duckMode,
        isBuilding: buildingFresh,
        isMusicMode: musicMode || discoUntil > now,
        isNightLofi: isNight && cfg.petMode !== 'focus',
      });
      const extras = cfg.petMode === 'playground' ? mascotCore.CRAB_EXTRAS_PLAYGROUND : mascotCore.CRAB_EXTRAS;
      const next = mascotCore.decideStage(stage, now, stage.level, {
        extras,
        extrasAllowed: !motionReduced() && !document.hidden && cfg.petMode !== 'focus',
        random: Math.random,
      });
      const switching = !stage.current || next.key !== stage.current.key || (stage.reaction && stage.reaction.fresh);
      const settled = mascotCore.switchSettles(stage, next, now);
      if (switching && settled) {
        stage.current = { key: next.key, mode: next.mode, priority: next.priority, start: now };
        if (stage.reaction && stage.reaction.key === next.key) stage.reaction.fresh = false;
        playAnim(next.key, next.mode);
      }
      clearTimeout(stage.timer);
      const at = mascotCore.nextDecisionAt(
        stage,
        now,
        switching && !settled,
        (k) => (crabAssets.CRAB_SHEETS[k]?.frames || 1) * crabAssets.CRAB_FRAME_MS
      );
      if (at !== Infinity) {
        stage.timer = setTimeout(stepStage, Math.max(40, at - now));
      }
    }

    function quoteOpts() {
      return { language: cfg.language || 'zh-CN', personality: cfg.petPersonality || 'cozy' };
    }

    function maybeUnlock(id) {
      const res = petEggs.unlockMilestone(profile, id, Date.now());
      if (res.newlyUnlocked) {
        profile = res.profile;
        updateProfileUi();
        scheduleProfileSave();
        const label = res.accessory?.label?.[cfg.language] || res.accessory?.label?.['zh-CN'] || id;
        showBubble(`✨ 解锁配饰：${res.accessory?.emoji || ''} ${label}`, 5200);
        spawnParticle('✨', 3);
      }
    }

    function triggerDisco() {
      const now = Date.now();
      discoUntil = now + 8000;
      wrapEl.classList.add('is-disco');
      mascotCore.wakeFromSleep(stage, now);
      mascotCore.takeMoment(stage, 'music', now);
      maybeUnlock('contra-visor');
      showBubble(petEggs.getQuote('konami', quoteOpts()), 6000);
      spawnParticle('🌈', 3);
      renderAccessory();
      stepStage();
      clearTimeout(discoTimer);
      discoTimer = setTimeout(() => {
        wrapEl.classList.remove('is-disco');
        renderAccessory();
        stepStage();
      }, 8100);
    }

    // Tactile interactions on Aux Pane Clawd
    let dragInfo = null;
    wrapEl.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      const now = Date.now();
      if (mascotCore.wakeFromSleep(stage, now)) {
        showBubble(petEggs.getQuote('waking', quoteOpts()));
      }
      dragInfo = { id: ev.pointerId, x: ev.clientX, lastX: ev.clientX, lifted: false };
      try { wrapEl.setPointerCapture(ev.pointerId); } catch {}
    });
    wrapEl.addEventListener('pointermove', (ev) => {
      const now = Date.now();
      if (dragInfo && ev.pointerId === dragInfo.id) {
        const dx = ev.clientX - dragInfo.lastX;
        dragInfo.lastX = ev.clientX;
        if (!dragInfo.lifted && Math.abs(ev.clientX - dragInfo.x) >= 5) {
          dragInfo.lifted = true;
          stage.clicks = [];
          stage.reaction = { key: 'drag', mode: 'loop', fresh: true };
          stepStage();
        }
        if (dragInfo.lifted) {
          wrapEl.style.setProperty('--pet-tilt', `${petEggs.computeDragTilt(dx)}deg`);
        }
        return;
      }
      // Hover-rub petting without pressing mouse button
      if (ev.buttons === 0 && petting.move(ev.clientX, now)) {
        const woke = mascotCore.wakeFromSleep(stage, now);
        const forgave = grumpy.forgive(now);
        profile.pets += 1;
        profile.affinity += 1;
        updateProfileUi();
        scheduleProfileSave();
        stage.reaction = { key: 'happy', mode: 'once', fresh: true };
        spawnParticle('♥', 3);
        showBubble(petEggs.getQuote(forgave ? 'forgiven' : woke ? 'waking' : 'petting', quoteOpts()));
        stepStage();
      }
    });
    const finishPointer = (ev, allowPoke) => {
      if (!dragInfo || ev.pointerId !== dragInfo.id) return;
      const lifted = dragInfo.lifted;
      dragInfo = null;
      wrapEl.style.setProperty('--pet-tilt', '0deg');
      if (lifted) {
        stage.reaction = null;
        stepStage();
        return;
      }
      if (!allowPoke) return;
      const now = Date.now();
      profile.pokes += 1;
      if (grumpy.poke(now)) {
        stage.reaction = { key: 'error', mode: 'once', fresh: true };
        showBubble(petEggs.getQuote('grumpy', quoteOpts()));
        spawnParticle('💢', 2);
        stepStage();
        return;
      }
      if (stage.clicks.length > 0 && now - stage.clicks[stage.clicks.length - 1] > 450) {
        stage.clicks = [];
      }
      stage.clicks.push(now);
      if (stage.clicks.length >= 4) {
        stage.clicks = [];
        profile.affinity += 1;
        updateProfileUi();
        scheduleProfileSave();
        stage.reaction = { key: 'tickle', mode: 'once', fresh: true };
        spawnParticle('✨', 2);
        stepStage();
        return;
      }
      const rect = wrapEl.getBoundingClientRect();
      const key = ev.clientX - rect.left < rect.width / 2 ? 'poke-left' : 'poke-right';
      stage.reaction = { key, mode: 'once', fresh: true };
      stepStage();
    };
    wrapEl.addEventListener('pointerup', (ev) => finishPointer(ev, true));
    wrapEl.addEventListener('pointercancel', (ev) => finishPointer(ev, false));

    // Snack & toggle mini-buttons
    document.getElementById('pet-actions')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button');
      if (!btn) return;
      const snack = btn.getAttribute('data-snack');
      const toggle = btn.getAttribute('data-toggle');
      const now = Date.now();

      if (snack) {
        const res = petEggs.feedSnack(profile, snack, {
          ...quoteOpts(),
          cacheState: lastCacheHealth?.state,
        }, now);
        if (!res) return;
        profile = res.profile;
        if (res.wakes) mascotCore.wakeFromSleep(stage, now);
        if (res.forgives) grumpy.forgive(now);
        if (res.boostUntil > now) stage.boostUntil = res.boostUntil;
        stage.reaction = { key: res.animation, mode: 'once', fresh: true };
        spawnParticle(res.particle, res.confetti ? 4 : 2);
        showBubble(res.bubble);
        updateProfileUi();
        scheduleProfileSave();
        stepStage();
        return;
      }

      if (toggle === 'duck') {
        duckMode = !duckMode;
        duckBtn?.classList.toggle('is-active', duckMode);
        duckBtn?.setAttribute('aria-pressed', String(duckMode));
        if (duckMode) {
          maybeUnlock('duck-buddy');
          showBubble(petEggs.getQuote('rubberDuck', quoteOpts()));
          spawnParticle('🦆', 1);
        }
        renderAccessory();
        stepStage();
      } else if (toggle === 'music') {
        musicMode = !musicMode;
        musicBtn?.classList.toggle('is-active', musicMode);
        musicBtn?.setAttribute('aria-pressed', String(musicMode));
        if (musicMode) mascotCore.wakeFromSleep(stage, now);
        stepStage();
      } else if (toggle === 'game') {
        toggleMiniGame(!gameActive);
      }
    });

    // Global Konami Code listener inside Aux Pane
    document.addEventListener('keydown', (ev) => {
      const tag = String(ev.target?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (konami.push(ev.key)) triggerDisco();
    });

    // 48px Bug-Catcher Mini-Game (auto-pauses when Agent finishes!)
    let gCrabX = 140;
    let gScore = 0;
    let gItems = [];
    let gKeys = { left: false, right: false };
    let gLastSpawn = 0;
    let gLastFrame = 0;

    function toggleMiniGame(open) {
      gameActive = Boolean(open);
      if (gameBar) gameBar.hidden = !gameActive;
      gameBtn?.classList.toggle('is-active', gameActive);
      gameBtn?.setAttribute('aria-pressed', String(gameActive));
      if (!gameActive) {
        if (gameRaf) cancelAnimationFrame(gameRaf);
        gameRaf = null;
        return;
      }
      gCrabX = 140;
      gScore = 0;
      gItems = [];
      gLastSpawn = performance.now();
      gLastFrame = performance.now();
      if (gameScoreEl) gameScoreEl.textContent = `🪲 0 (最高 ${profile.highScoreBugCatcher || 0})`;
      const loop = (ts) => {
        if (!gameActive) return;
        const dt = Math.min(0.05, (ts - gLastFrame) / 1000);
        gLastFrame = ts;
        if (gKeys.left) gCrabX = Math.max(14, gCrabX - 150 * dt);
        if (gKeys.right) gCrabX = Math.min(266, gCrabX + 150 * dt);
        if (ts - gLastSpawn > 750) {
          gLastSpawn = ts;
          gItems.push({ x: 14 + Math.random() * 252, y: 0, bad: Math.random() < 0.28, vy: 28 + Math.random() * 22 });
        }
        const ctx = gameCanvas?.getContext?.('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 280, 48);
          ctx.fillStyle = 'rgba(217,119,87,0.92)';
          ctx.fillRect(gCrabX - 10, 36, 20, 9);
          ctx.fillStyle = '#1b1918';
          ctx.fillRect(gCrabX - 5, 38, 3, 3);
          ctx.fillRect(gCrabX + 2, 38, 3, 3);
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          const nextItems = [];
          for (const it of gItems) {
            it.y += it.vy * dt;
            if (it.y >= 32 && it.y <= 46 && Math.abs(it.x - gCrabX) <= 14) {
              if (it.bad) {
                gScore = Math.max(0, gScore - 1);
                spawnParticle('🔥', 1);
              } else {
                gScore += 1;
                if (gScore > (profile.highScoreBugCatcher || 0)) {
                  profile.highScoreBugCatcher = gScore;
                  scheduleProfileSave();
                }
              }
              if (gameScoreEl) gameScoreEl.textContent = `🪲 ${gScore} (最高 ${profile.highScoreBugCatcher || 0})`;
              continue;
            }
            if (it.y < 52) {
              ctx.fillText(it.bad ? '🔥' : '🪲', it.x, it.y + 8);
              nextItems.push(it);
            }
          }
          gItems = nextItems;
        }
        gameRaf = requestAnimationFrame(loop);
      };
      gameRaf = requestAnimationFrame(loop);
    }

    document.getElementById('pet-game-close')?.addEventListener('click', () => toggleMiniGame(false));
    document.addEventListener('keydown', (ev) => {
      if (!gameActive) return;
      if (ev.key === 'ArrowLeft') gKeys.left = true;
      if (ev.key === 'ArrowRight') gKeys.right = true;
    });
    document.addEventListener('keyup', (ev) => {
      if (ev.key === 'ArrowLeft') gKeys.left = false;
      if (ev.key === 'ArrowRight') gKeys.right = false;
    });

    function renderVitals() {
      if (vitalCacheEl) {
        const ch = lastCacheHealth;
        if (!ch || ch.state === 'idle') {
          vitalCacheEl.className = 'vital-pill is-idle';
          vitalCacheEl.textContent = '缓存 待机';
        } else if (ch.state === 'hot') {
          vitalCacheEl.className = 'vital-pill is-hot';
          vitalCacheEl.textContent = `🔥 热态 ${fmtTtl(ch.remainingTtlMs)} · ${ch.lastHitPct}%`;
        } else if (ch.state === 'warm') {
          vitalCacheEl.className = 'vital-pill is-warm';
          vitalCacheEl.textContent = `🧊 将冷 ${fmtTtl(ch.remainingTtlMs)}`;
        } else {
          vitalCacheEl.className = 'vital-pill is-cold';
          vitalCacheEl.textContent = '❄️ 缓存已冷';
        }
      }
      if (vitalGuardEl) {
        vitalGuardEl.textContent = `🛡️ ${lastGuard.totalTrips || 0} · 📸 ${lastCheckpointsCount}`;
        vitalGuardEl.title = `熔断护航 ${lastGuard.totalTrips || 0} 次 · 测试 ${lastGuard.greenStreak || 0} 连绿 · Git 隐式快照 ${lastCheckpointsCount} 个`;
      }
    }

    function consumePetEvents(events, seq) {
      if (!Array.isArray(events) || seq <= lastEventSeq) return;
      const fresh = lastEventSeq === 0 ? events.slice(-1) : events.filter((e) => Number(e.seq) > lastEventSeq);
      lastEventSeq = seq;
      const now = Date.now();
      for (const evt of fresh) {
        if (evt.kind === 'loop-breaker-trip') {
          mascotCore.takeMoment(stage, 'notification', now);
          maybeUnlock('breaker-shield');
          showBubble(petEggs.getQuote('breakerTrip', quoteOpts()), 6500);
          spawnParticle('🛡️', 3);
        } else if (evt.kind === 'test-red-to-green') {
          mascotCore.takeMoment(stage, 'celebrate', now);
          if (Number(evt.greenStreak || 0) >= 3) maybeUnlock('green-crown');
          showBubble(petEggs.getQuote('redToGreen', quoteOpts()), 5500);
          spawnParticle('🎉', 4);
        } else if (evt.kind === 'turn-complete') {
          if (gameActive) {
            toggleMiniGame(false);
            showBubble('任务完成啦！已暂停小游戏 🦀✨', 4500);
          }
          mascotCore.takeMoment(stage, evt.hasError ? 'error' : 'attention', now);
          if (new Date(now).getHours() < 5 && !evt.hasError) maybeUnlock('night-moon');
        }
      }
      stepStage();
    }

    async function pollGuardAndEvents() {
      if (typeof app.isPanelVisible === 'function' && !app.isPanelVisible()) return;
      try {
        const res = await app.apiFetch('/api/cockpit/guard', { method: 'GET' });
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !data.ok) return;
        lastGuard = data.guard || lastGuard;
        lastCheckpointsCount = Array.isArray(data.checkpoints) ? data.checkpoints.length : 0;
        renderVitals();
        consumePetEvents(data.petEvents || [], Number(data.petEventsSeq) || 0);
        if (typeof app.onGuardData === 'function') app.onGuardData(data);
      } catch {}
    }

    // Boot load profile + initial animation
    void app
      .apiFetch('/api/pet/profile', { method: 'GET' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) {
          profile = petEggs.normalizeProfile(d.profile);
          updateProfileUi();
        }
      })
      .catch(() => {});

    renderVitals();
    updateProfileUi();
    stepStage();
    void pollGuardAndEvents();
    guardPollTimer = setInterval(() => void pollGuardAndEvents(), 5000);

    return {
      syncConfig(nextCfg) {
        if (!nextCfg || typeof nextCfg !== 'object') return;
        cfg = { ...cfg, ...nextCfg };
        container.hidden = cfg.mascot === 'off';
        renderAccessory();
        stepStage();
      },
      updateTelemetry(dash) {
        if (!dash) return;
        lastCacheHealth = dash.cacheHealth || null;
        renderVitals();
        if (Number(dash.summary?.totalTokens || 0) >= 100_000) {
          maybeUnlock('scholar-hat');
        }
        const egg = petEggs.evaluateAmbientEgg(
          {
            cacheState: lastCacheHealth?.state,
            remainingTtlMs: lastCacheHealth?.remainingTtlMs,
          },
          {
            petMode: cfg.petMode || 'companion',
            ...quoteOpts(),
            sessionStartMs,
            cooldownMap: cooldowns,
          }
        );
        if (egg) {
          if (egg.unlockId) maybeUnlock(egg.unlockId);
          showBubble(egg.bubble, 5500);
          spawnParticle(egg.particle || '✨', 2);
          stepStage();
        }
      },
      setSubagentState(count) {
        const nextCount = Math.max(0, Number(count) || 0);
        if (nextCount >= 2) maybeUnlock('conductor-bowtie');
        if (nextCount !== activeSubagents) {
          activeSubagents = nextCount;
          stepStage();
        }
      },
      pollGuardNow: pollGuardAndEvents,
    };
  };
})(window);
