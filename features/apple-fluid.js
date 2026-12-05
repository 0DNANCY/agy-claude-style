// Apple Design Fluid Physics & Interaction Runtime for Antigravity Main Window.
// Active when cfg.uiTheme === 'apple' OR cfg.appleFluid === true (compatible with Classic/Claude Studio).
// Implements WWDC Designing Fluid Interfaces:
// - Critically damped & momentum 1D spring solver (dampingRatio + response)
// - Exact exponential-decay momentum projection & progressive rubber-band resistance
// - Instant pointer-down tactile compression with 10px drag-cancel hysteresis
// - Interruptible spring segmented thumbs on Home Dashboard tabs & range switches
// - Glass materialization (scale + Y + opacity + blur convergence) for floating popovers/cards
// - Passive scroll-depth tracking for context-aware floating titlebar shadows
// Registers on globalThis.__agCsFeatures.appleFluid (and exports for Node tests).
(function (root, factory) {
  const feature = factory();
  if (typeof module === 'object' && module.exports) module.exports = feature;
  else {
    root.__agCsFeatures = root.__agCsFeatures || {};
    root.__agCsFeatures.appleFluid = feature;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  function projectMomentum(initialVelocity, decelerationRate = 0.998) {
    const v = Number(initialVelocity) || 0;
    const d = Math.max(0.5, Math.min(0.9999, Number(decelerationRate) || 0.998));
    return ((v / 1000) * d) / (1 - d);
  }

  function rubberband(overshoot, dimension, constant = 0.55) {
    const o = Number(overshoot) || 0;
    const dim = Math.max(1, Number(dimension) || 1);
    const c = Math.max(0.05, Number(constant) || 0.55);
    return (o * dim * c) / (dim + c * Math.abs(o));
  }

  class Spring1D {
    constructor({ value = 0, target = value, velocity = 0, dampingRatio = 1.0, response = 0.34 } = {}) {
      this.value = value;
      this.target = target;
      this.velocity = velocity;
      this.dampingRatio = dampingRatio;
      this.response = Math.max(0.08, response);
    }

    setTarget(nextTarget, opts = {}) {
      this.target = nextTarget;
      if (Number.isFinite(opts.dampingRatio)) this.dampingRatio = opts.dampingRatio;
      if (Number.isFinite(opts.response)) this.response = Math.max(0.08, opts.response);
      if (Number.isFinite(opts.velocity)) this.velocity = opts.velocity;
    }

    snap(nextValue) {
      this.value = nextValue;
      this.target = nextValue;
      this.velocity = 0;
    }

    step(dtSec) {
      const clampedDt = Math.min(0.05, Math.max(0, Number(dtSec) || 0));
      if (clampedDt <= 0) return this.isSettled();
      const omega = (2 * Math.PI) / this.response;
      const stiffness = omega * omega;
      const damping = 2 * this.dampingRatio * omega;
      const subSteps = clampedDt > 0.012 ? Math.ceil(clampedDt / 0.008) : 1;
      const h = clampedDt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        const displacement = this.value - this.target;
        const accel = -stiffness * displacement - damping * this.velocity;
        this.velocity += accel * h;
        this.value += this.velocity * h;
      }
      if (this.isSettled()) {
        this.value = this.target;
        this.velocity = 0;
        return true;
      }
      return false;
    }

    isSettled(posEps = 0.004, velEps = 0.02) {
      return Math.abs(this.value - this.target) < posEps && Math.abs(this.velocity) < velEps;
    }
  }

  const PRESS_SELECTORS = [
    '[data-testid="conversation-row-sidebar"]',
    '[data-testid="new-conversation-button"]',
    '[data-testid="automations-button"]',
    '[data-testid="send-button"]',
    '[data-testid="input-box-bottom-toolbar"] button',
    '.ag-cs-home-stat',
    '.ag-cs-home-tab',
    '.ag-cs-home-range',
    '.ag-cs-ext-pill',
    '.ag-cs-branch-btn',
    '.ag-cs-edit-btn',
    '#ag-cs-settings-sec button',
    '.ag-cs-hud-footer-chip',
    '.ag-cs-ctx-tab',
  ].join(', ');

  const POPOVER_SELECTORS = [
    '.ag-cs-ctx-popover',
    '.ag-cs-effort-popover',
    '.ag-cs-file-menu',
    '.ag-cs-file-submenu',
    '.ag-cs-ext-popover',
    '.ag-cs-progress-card',
    '.ag-cs-rewind-bar',
  ].join(', ');

  function create(ctx) {
    let active = false;
    let rafId = 0;
    let lastTs = 0;
    const animatedNodes = new WeakSet();
    const activeSprings = new Set();
    const segControllers = new Map();
    let activePressEl = null;
    let activePressPointer = null;
    let scrollBound = false;
    let pressBound = false;
    let resizeBound = false;

    function prefersReducedMotion() {
      try {
        return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch {
        return false;
      }
    }

    function scheduleTick() {
      if (rafId || typeof requestAnimationFrame !== 'function') return;
      lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      rafId = requestAnimationFrame(tick);
    }

    function tick(now) {
      rafId = 0;
      const curNow = Number.isFinite(now) ? now : Date.now();
      const dt = Math.min(0.05, Math.max(0.001, (curNow - lastTs) / 1000));
      lastTs = curNow;
      let keepRunning = false;

      for (const [container, ctrl] of Array.from(segControllers.entries())) {
        if (!container.isConnected) {
          ctrl.destroy();
          segControllers.delete(container);
          continue;
        }
        if (ctrl.step(dt)) keepRunning = true;
      }

      for (const stepper of Array.from(activeSprings)) {
        if (stepper(dt)) keepRunning = true;
        else activeSprings.delete(stepper);
      }

      if (keepRunning && active) {
        rafId = requestAnimationFrame(tick);
      }
    }

    // Materialize glass surfaces: blur radius + scale + translate + opacity converge together
    function materializeElement(el) {
      if (!active || !el || animatedNodes.has(el) || prefersReducedMotion()) return;
      if (typeof requestAnimationFrame !== 'function') return;
      animatedNodes.add(el);
      const scaleSpring = new Spring1D({ value: 0.935, target: 1, dampingRatio: 0.94, response: 0.28 });
      const ySpring = new Spring1D({ value: 8, target: 0, dampingRatio: 0.96, response: 0.28 });
      const opSpring = new Spring1D({ value: 0, target: 1, dampingRatio: 1.0, response: 0.18 });
      const blurSpring = new Spring1D({ value: 5, target: 0, dampingRatio: 1.0, response: 0.24 });
      const prevWillChange = el.style.willChange;
      el.style.willChange = 'transform, opacity, filter';
      el.style.opacity = '0';
      el.style.filter = 'blur(5px)';
      el.style.transform = 'translate3d(0, 8px, 0) scale(0.935)';

      const stepper = (dt) => {
        if (!active || !el.isConnected) {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.filter = '';
          el.style.willChange = prevWillChange;
          return false;
        }
        const sDone = scaleSpring.step(dt);
        const yDone = ySpring.step(dt);
        const oDone = opSpring.step(dt);
        const bDone = blurSpring.step(dt);
        const blurPx = Math.max(0, blurSpring.value);
        el.style.opacity = String(Math.max(0, Math.min(1, opSpring.value)));
        el.style.transform = `translate3d(0, ${ySpring.value.toFixed(2)}px, 0) scale(${scaleSpring.value.toFixed(4)})`;
        el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : '';
        if (sDone && yDone && oDone && bDone) {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.filter = '';
          el.style.willChange = prevWillChange;
          return false;
        }
        return true;
      };
      activeSprings.add(stepper);
      scheduleTick();
    }

    function attachSegmentedThumb(container) {
      if (!active || !container || !container.isConnected || typeof document === 'undefined') return null;
      let ctrl = segControllers.get(container);
      if (ctrl) {
        ctrl.syncTarget(false);
        return ctrl;
      }

      const thumb = document.createElement('span');
      thumb.className = 'ag-cs-apple-seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      if (typeof container.insertBefore === 'function') {
        container.insertBefore(thumb, container.firstChild || null);
      } else {
        container.appendChild(thumb);
      }
      container.setAttribute('data-ag-apple-thumb', '1');

      const xSpring = new Spring1D({ dampingRatio: 1.0, response: 0.30 });
      const wSpring = new Spring1D({ dampingRatio: 1.0, response: 0.30 });
      let initialized = false;

      function getButtons() {
        return Array.from(container.children || []).filter((n) => n && n.tagName === 'BUTTON');
      }

      function applyThumb(x, w) {
        thumb.style.width = `${Math.max(0, w)}px`;
        thumb.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }

      function syncTarget(immediate = false) {
        const btns = getButtons();
        const activeBtn = btns.find((b) => b.hasAttribute('data-active') || b.getAttribute('aria-pressed') === 'true') || btns[0];
        if (!activeBtn) {
          thumb.style.opacity = '0';
          return;
        }
        const x = Number(activeBtn.offsetLeft) || 0;
        const w = Number(activeBtn.offsetWidth) || 0;
        if (w <= 0) {
          thumb.style.opacity = '0';
          return;
        }
        thumb.style.opacity = '1';
        if (immediate || !initialized || prefersReducedMotion()) {
          xSpring.snap(x);
          wSpring.snap(w);
          applyThumb(x, w);
          initialized = true;
          return;
        }
        xSpring.setTarget(x, { dampingRatio: 1.0, response: 0.30 });
        wSpring.setTarget(w, { dampingRatio: 1.0, response: 0.30 });
        scheduleTick();
      }

      ctrl = {
        syncTarget,
        step(dt) {
          const xDone = xSpring.step(dt);
          const wDone = wSpring.step(dt);
          applyThumb(xSpring.value, wSpring.value);
          return !(xDone && wDone);
        },
        destroy() {
          container.removeAttribute('data-ag-apple-thumb');
          if (thumb.parentNode) thumb.remove();
        },
      };
      segControllers.set(container, ctrl);
      syncTarget(true);
      return ctrl;
    }

    function refreshSegmentedControls(immediate = false) {
      if (!active || typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
      document.querySelectorAll('.ag-cs-home-tabs, .ag-cs-home-ranges').forEach((el) => {
        const ctrl = attachSegmentedThumb(el);
        if (ctrl && immediate) ctrl.syncTarget(true);
      });
    }

    function safeClosest(el, sel) {
      if (!el || typeof el.closest !== 'function') return null;
      try {
        return el.closest(sel);
      } catch {
        return null;
      }
    }

    const HYSTERESIS_PX = 10;

    function onPointerDown(e) {
      if (!active || prefersReducedMotion() || (e && e.button !== undefined && e.button !== 0)) return;
      const target = safeClosest(e?.target, PRESS_SELECTORS);
      if (!target || target.disabled) return;
      if (activePressEl && activePressEl !== target) {
        activePressEl.removeAttribute('data-ag-apple-pressed');
      }
      activePressEl = target;
      activePressPointer = e.pointerId;
      activePressEl.setAttribute('data-ag-apple-pressed', '1');
    }

    function onPointerMove(e) {
      if (!activePressEl || (activePressPointer !== undefined && e.pointerId !== activePressPointer)) return;
      if (typeof activePressEl.getBoundingClientRect !== 'function') return;
      const r = activePressEl.getBoundingClientRect();
      const inside =
        e.clientX >= r.left - HYSTERESIS_PX &&
        e.clientX <= r.right + HYSTERESIS_PX &&
        e.clientY >= r.top - HYSTERESIS_PX &&
        e.clientY <= r.bottom + HYSTERESIS_PX;
      if (inside) activePressEl.setAttribute('data-ag-apple-pressed', '1');
      else activePressEl.removeAttribute('data-ag-apple-pressed');
    }

    function clearPress() {
      if (activePressEl) {
        activePressEl.removeAttribute('data-ag-apple-pressed');
        activePressEl = null;
      }
      activePressPointer = null;
    }

    function onCaptureScroll(e) {
      if (!active || typeof document === 'undefined' || !document.documentElement) return;
      const t = e && e.target;
      if (!t || typeof t.scrollTop !== 'number') return;
      if (t.clientHeight && t.clientHeight < 220) return;
      const nextVal = t.scrollTop > 8 ? '1' : '0';
      if (document.documentElement.getAttribute('data-ag-apple-scrolled') !== nextVal) {
        document.documentElement.setAttribute('data-ag-apple-scrolled', nextVal);
      }
    }

    function onResize() {
      refreshSegmentedControls(true);
    }

    function mountListeners() {
      if (typeof document === 'undefined' || typeof window === 'undefined') return;
      if (!pressBound && typeof document.addEventListener === 'function') {
        document.addEventListener('pointerdown', onPointerDown, true);
        if (typeof window.addEventListener === 'function') {
          window.addEventListener('pointermove', onPointerMove, { passive: true });
          window.addEventListener('pointerup', clearPress, { passive: true });
          window.addEventListener('pointercancel', clearPress, { passive: true });
        }
        pressBound = true;
      }
      if (!scrollBound && typeof document.addEventListener === 'function') {
        document.addEventListener('scroll', onCaptureScroll, { capture: true, passive: true });
        scrollBound = true;
      }
      if (!resizeBound && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', onResize, { passive: true });
        resizeBound = true;
      }
    }

    function unmountListeners() {
      if (rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      activeSprings.clear();
      for (const ctrl of segControllers.values()) ctrl.destroy();
      segControllers.clear();
      clearPress();
      if (typeof document !== 'undefined') {
        if (pressBound && typeof document.removeEventListener === 'function') {
          document.removeEventListener('pointerdown', onPointerDown, true);
          if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', clearPress);
            window.removeEventListener('pointercancel', clearPress);
          }
          pressBound = false;
        }
        if (scrollBound && typeof document.removeEventListener === 'function') {
          document.removeEventListener('scroll', onCaptureScroll, true);
          scrollBound = false;
        }
        if (resizeBound && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('resize', onResize);
          resizeBound = false;
        }
        if (typeof document.querySelectorAll === 'function') {
          document.querySelectorAll('[data-ag-apple-pressed]').forEach((el) => el.removeAttribute('data-ag-apple-pressed'));
        }
        if (document.documentElement) {
          document.documentElement.removeAttribute('data-ag-apple-scrolled');
        }
      }
    }

    function sync() {
      const cfg = ctx && typeof ctx.getCfg === 'function' ? ctx.getCfg() : null;
      const shouldEnable = Boolean(cfg && (cfg.uiTheme === 'apple' || cfg.appleFluid === true));
      if (shouldEnable && !active) {
        active = true;
        mountListeners();
      } else if (!shouldEnable && active) {
        active = false;
        unmountListeners();
        return;
      }
      if (!active || typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
      refreshSegmentedControls(false);
      document.querySelectorAll(POPOVER_SELECTORS).forEach((el) => {
        if (el.isConnected && !animatedNodes.has(el)) {
          materializeElement(el);
        }
      });
    }

    function onClick() {
      if (!active) return;
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => refreshSegmentedControls(false));
      } else {
        refreshSegmentedControls(false);
      }
    }

    function destroy() {
      active = false;
      unmountListeners();
    }

    return { sync, onClick, destroy };
  }

  return {
    create,
    Spring1D,
    projectMomentum,
    rubberband,
  };
});
