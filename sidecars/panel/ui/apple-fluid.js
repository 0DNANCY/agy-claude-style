// Apple Design Fluid Interface Physics & Gesture Engine for Sidecar Panel.
// Active when uiTheme === 'apple' OR appleFluid === true. Implements WWDC Designing Fluid Interfaces:
// - Critically damped & momentum springs (dampingRatio + response parameterization)
// - Interruptible velocity-preserving re-targeting (no reversal "brick wall")
// - Exponential-decay momentum projection & soft rubber-band edge resistance
// - 1:1 draggable segmented glass thumb on .tab-bar with velocity handoff
// - Pointer-down instant press feedback with 10px drag-cancel hysteresis
// - Origin-anchored glass materialization (scale + Y + opacity + blur convergence)
// - Scroll-depth chrome elevation & smooth theme transition guard
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AGYAppleFluid = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  // Apple Designing Fluid Interfaces exact exponential-decay momentum projection.
  function projectMomentum(initialVelocity, decelerationRate = 0.992) {
    const v = Number(initialVelocity) || 0;
    const d = Math.max(0.5, Math.min(0.9999, Number(decelerationRate) || 0.992));
    return ((v / 1000) * d) / (1 - d);
  }

  // Soft boundary resistance: the further past the edge, the stronger the damping.
  function rubberband(overshoot, dimension, constant = 0.55) {
    const o = Number(overshoot) || 0;
    const dim = Math.max(1, Number(dimension) || 1);
    const c = Math.max(0.05, Number(constant) || 0.55);
    return (o * dim * c) / (dim + c * Math.abs(o));
  }

  // Designer-friendly 1D spring (Apple UIKit/SwiftUI dampingRatio + response in seconds).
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

    isSettled(posEps = 0.08, velEps = 0.6) {
      return Math.abs(this.value - this.target) < posEps && Math.abs(this.velocity) < velEps;
    }
  }

  function createPanelRuntime() {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return {
        syncUiTheme() {},
        refreshIndicators() {},
        destroy() {},
      };
    }

    let enabled = false;
    let lastApple = false;
    let hasSyncedOnce = false;
    let transitionTimer = null;
    let rafId = 0;
    let lastTs = 0;
    const controllers = new Map();
    const activeSprings = new Set();
    let popoverObserver = null;
    let toastObserver = null;
    let scrollHandler = null;
    let resizeHandler = null;
    let pressCleanup = null;

    function prefersReducedMotion() {
      try {
        return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch {
        return false;
      }
    }

    function scheduleTick() {
      if (rafId) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function tick(now) {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      let keepRunning = false;

      for (const ctrl of controllers.values()) {
        if (!ctrl.container.isConnected) {
          controllers.delete(ctrl.container);
          continue;
        }
        if (ctrl.step(dt)) keepRunning = true;
      }
      for (const fn of Array.from(activeSprings)) {
        const stillActive = fn(dt);
        if (stillActive) keepRunning = true;
        else activeSprings.delete(fn);
      }

      if (keepRunning && enabled) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function attachSegmentedThumb(container, { draggable = false, response = 0.32 } = {}) {
      if (!container || !container.isConnected) return null;
      let ctrl = controllers.get(container);
      if (ctrl) {
        ctrl.syncTarget({ immediate: false });
        return ctrl;
      }

      const thumb = document.createElement('div');
      thumb.className = 'apple-seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      container.insertBefore(thumb, container.firstChild);
      container.setAttribute('data-apple-thumb', '1');

      const xSpring = new Spring1D({ dampingRatio: 1.0, response });
      const wSpring = new Spring1D({ dampingRatio: 1.0, response });
      let initialized = false;
      let dragging = false;
      let pointerId = null;
      let grabOffset = 0;
      let startClientX = 0;
      let movedEnough = false;
      let history = [];

      function getButtons() {
        return Array.from(container.children).filter((el) => el.tagName === 'BUTTON' && !el.hidden);
      }

      function measureButton(btn) {
        if (!btn) return null;
        return { x: btn.offsetLeft, w: btn.offsetWidth };
      }

      function applyThumb(x, w) {
        thumb.style.width = `${Math.max(0, w)}px`;
        thumb.style.transform = `translate3d(${x}px, 0, 0)`;
      }

      function syncTarget({ immediate = false, velocityX = null, dampingRatio = 1.0 } = {}) {
        if (dragging) return;
        const buttons = getButtons();
        const active = buttons.find((b) => b.classList.contains('is-active')) || buttons[0];
        const m = measureButton(active);
        if (!m || m.w <= 0) {
          thumb.style.opacity = '0';
          return;
        }
        thumb.style.opacity = '1';
        if (immediate || !initialized || prefersReducedMotion()) {
          xSpring.snap(m.x);
          wSpring.snap(m.w);
          applyThumb(m.x, m.w);
          initialized = true;
          return;
        }
        xSpring.setTarget(m.x, {
          dampingRatio,
          response,
          ...(Number.isFinite(velocityX) ? { velocity: velocityX } : {}),
        });
        wSpring.setTarget(m.w, { dampingRatio: 1.0, response });
        scheduleTick();
      }

      function computeReleaseVelocity() {
        const now = performance.now();
        const recent = history.filter((p) => now - p.t <= 90);
        if (recent.length < 2) return 0;
        const first = recent[0];
        const last = recent[recent.length - 1];
        const dtMs = Math.max(8, last.t - first.t);
        return ((last.x - first.x) / dtMs) * 1000;
      }

      let dragCleanup = null;
      if (draggable) {
        const onPointerDown = (e) => {
          if (!enabled || prefersReducedMotion() || e.button !== 0) return;
          const buttons = getButtons();
          if (buttons.length < 2) return;
          const rect = container.getBoundingClientRect();
          const localX = e.clientX - rect.left;
          pointerId = e.pointerId;
          startClientX = e.clientX;
          movedEnough = false;
          grabOffset = localX - xSpring.value;
          if (grabOffset < 0 || grabOffset > wSpring.value) {
            grabOffset = wSpring.value / 2;
          }
          history = [{ x: xSpring.value, t: performance.now() }];
        };

        const onPointerMove = (e) => {
          if (pointerId === null || e.pointerId !== pointerId) return;
          const dx = e.clientX - startClientX;
          if (!movedEnough && Math.abs(dx) < 8) return;
          if (!movedEnough) {
            movedEnough = true;
            dragging = true;
            container.classList.add('is-dragging');
            try { container.setPointerCapture(pointerId); } catch {}
          }
          const buttons = getButtons();
          const firstM = measureButton(buttons[0]);
          const lastM = measureButton(buttons[buttons.length - 1]);
          if (!firstM || !lastM) return;
          const rect = container.getBoundingClientRect();
          const rawX = e.clientX - rect.left - grabOffset;
          const minX = firstM.x;
          const maxX = lastM.x;
          let clampedX = rawX;
          if (rawX < minX) {
            clampedX = minX + rubberband(rawX - minX, Math.max(40, firstM.w), 0.45);
          } else if (rawX > maxX) {
            clampedX = maxX + rubberband(rawX - maxX, Math.max(40, lastM.w), 0.45);
          }
          xSpring.value = clampedX;
          xSpring.velocity = 0;
          applyThumb(clampedX, wSpring.value);
          const now = performance.now();
          history.push({ x: clampedX, t: now });
          if (history.length > 8) history.shift();
        };

        const finishDrag = (e) => {
          if (pointerId === null || e.pointerId !== pointerId) return;
          const wasDragging = dragging;
          dragging = false;
          pointerId = null;
          container.classList.remove('is-dragging');
          if (!wasDragging) return;
          try { container.releasePointerCapture(e.pointerId); } catch {}

          const buttons = getButtons();
          const vx = computeReleaseVelocity();
          const projectedLeft = xSpring.value + projectMomentum(vx, 0.99);
          const projectedCenter = projectedLeft + wSpring.value / 2;
          let nearest = buttons[0];
          let bestDist = Infinity;
          for (const btn of buttons) {
            const m = measureButton(btn);
            if (!m) continue;
            const dist = Math.abs(m.x + m.w / 2 - projectedCenter);
            if (dist < bestDist) {
              bestDist = dist;
              nearest = btn;
            }
          }
          const carryBounce = Math.abs(vx) > 120 ? 0.82 : 1.0;
          if (nearest && !nearest.classList.contains('is-active')) {
            nearest.click();
          }
          syncTarget({ immediate: false, velocityX: vx, dampingRatio: carryBounce });
          const suppressClick = (ce) => {
            ce.stopPropagation();
            ce.preventDefault();
          };
          container.addEventListener('click', suppressClick, { capture: true, once: true });
          setTimeout(() => container.removeEventListener('click', suppressClick, { capture: true }), 80);
        };

        container.addEventListener('pointerdown', onPointerDown);
        container.addEventListener('pointermove', onPointerMove);
        container.addEventListener('pointerup', finishDrag);
        container.addEventListener('pointercancel', finishDrag);
        dragCleanup = () => {
          container.removeEventListener('pointerdown', onPointerDown);
          container.removeEventListener('pointermove', onPointerMove);
          container.removeEventListener('pointerup', finishDrag);
          container.removeEventListener('pointercancel', finishDrag);
        };
      }

      ctrl = {
        container,
        thumb,
        syncTarget,
        step(dt) {
          if (dragging) return false;
          const xDone = xSpring.step(dt);
          const wDone = wSpring.step(dt);
          applyThumb(xSpring.value, wSpring.value);
          return !(xDone && wDone);
        },
        destroy() {
          if (dragCleanup) dragCleanup();
          container.classList.remove('is-dragging');
          container.removeAttribute('data-apple-thumb');
          if (thumb.parentNode) thumb.remove();
        },
      };

      controllers.set(container, ctrl);
      syncTarget({ immediate: true });
      return ctrl;
    }

    function refreshIndicators({ immediate = false } = {}) {
      if (!enabled) return;
      const tabBar = document.querySelector('.tab-bar');
      if (tabBar) {
        const c = attachSegmentedThumb(tabBar, { draggable: true, response: 0.34 });
        if (c) c.syncTarget({ immediate });
      }
      const catBar = document.getElementById('ctrl-cat-bar');
      if (catBar && !catBar.hidden) {
        const c = attachSegmentedThumb(catBar, { draggable: false, response: 0.30 });
        if (c) c.syncTarget({ immediate });
      }
      const heatSeg = document.getElementById('heat-metric-seg');
      if (heatSeg && heatSeg.offsetParent !== null) {
        const c = attachSegmentedThumb(heatSeg, { draggable: false, response: 0.28 });
        if (c) c.syncTarget({ immediate });
      }
      const statusPills = document.getElementById('req-status-pills');
      if (statusPills && statusPills.offsetParent !== null) {
        const c = attachSegmentedThumb(statusPills, { draggable: false, response: 0.28 });
        if (c) c.syncTarget({ immediate });
      }
    }

    // Materialize glass overlays: blur + scale + Y + opacity converge smoothly together
    function materializeOverlay(el, { fromY = -6, fromScale = 0.92, fromBlur = 5, stopWhen } = {}) {
      if (!enabled || !el || prefersReducedMotion()) return;
      const scaleSpring = new Spring1D({ value: fromScale, target: 1, dampingRatio: 0.92, response: 0.26 });
      const ySpring = new Spring1D({ value: fromY, target: 0, dampingRatio: 0.94, response: 0.26 });
      const opSpring = new Spring1D({ value: 0, target: 1, dampingRatio: 1.0, response: 0.18 });
      const blurSpring = new Spring1D({ value: fromBlur, target: 0, dampingRatio: 1.0, response: 0.22 });
      el.style.opacity = '0';
      el.style.filter = `blur(${fromBlur}px)`;
      el.style.transform = `translate3d(0, ${fromY}px, 0) scale(${fromScale})`;

      const stepper = (dt) => {
        if (!enabled || !el.isConnected || (stopWhen && stopWhen(el))) {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.filter = '';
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
          return false;
        }
        return true;
      };
      activeSprings.add(stepper);
      scheduleTick();
    }

    function mountPressHysteresis() {
      const PRESS_SELECTOR = '.ui-theme-option, .apple-accent-dot, .ctrl-preset-pill, .theme-swatch-btn, .wp-item, .btn-check-pill, .btn-icon-mini, button.primary';
      const HYSTERESIS_PX = 10;
      let activeEl = null;
      let activePointer = null;

      const onDown = (e) => {
        if (!enabled || prefersReducedMotion() || e.button !== 0) return;
        const target = e.target && typeof e.target.closest === 'function' ? e.target.closest(PRESS_SELECTOR) : null;
        if (!target || target.disabled) return;
        activeEl = target;
        activePointer = e.pointerId;
        activeEl.setAttribute('data-apple-pressed', '1');
      };

      const onMove = (e) => {
        if (!activeEl || e.pointerId !== activePointer) return;
        const r = activeEl.getBoundingClientRect();
        const inside =
          e.clientX >= r.left - HYSTERESIS_PX &&
          e.clientX <= r.right + HYSTERESIS_PX &&
          e.clientY >= r.top - HYSTERESIS_PX &&
          e.clientY <= r.bottom + HYSTERESIS_PX;
        if (inside) activeEl.setAttribute('data-apple-pressed', '1');
        else activeEl.removeAttribute('data-apple-pressed');
      };

      const clear = () => {
        if (activeEl) activeEl.removeAttribute('data-apple-pressed');
        activeEl = null;
        activePointer = null;
      };

      document.addEventListener('pointerdown', onDown, true);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', clear, { passive: true });
      window.addEventListener('pointercancel', clear, { passive: true });

      return () => {
        clear();
        document.removeEventListener('pointerdown', onDown, true);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', clear);
        window.removeEventListener('pointercancel', clear);
      };
    }

    function mountListeners() {
      if (!scrollHandler) {
        scrollHandler = () => {
          const y = window.scrollY || document.documentElement.scrollTop || 0;
          document.documentElement.setAttribute('data-scrolled', y > 6 ? '1' : '0');
        };
        window.addEventListener('scroll', scrollHandler, { passive: true });
        scrollHandler();
      }
      if (!resizeHandler) {
        resizeHandler = () => refreshIndicators({ immediate: true });
        window.addEventListener('resize', resizeHandler, { passive: true });
      }
      if (!pressCleanup) {
        pressCleanup = mountPressHysteresis();
      }
      if (!popoverObserver && typeof MutationObserver === 'function') {
        const pop = document.getElementById('header-more-popover');
        if (pop) {
          let wasHidden = pop.hidden;
          popoverObserver = new MutationObserver(() => {
            if (wasHidden && !pop.hidden) {
              materializeOverlay(pop, { fromY: -6, fromScale: 0.92, fromBlur: 5, stopWhen: (n) => n.hidden });
            }
            wasHidden = pop.hidden;
          });
          popoverObserver.observe(pop, { attributes: true, attributeFilter: ['hidden'] });
        }
      }
      if (!toastObserver && typeof MutationObserver === 'function') {
        const toast = document.getElementById('toast');
        if (toast) {
          let wasShown = toast.classList.contains('show');
          toastObserver = new MutationObserver(() => {
            const isShown = toast.classList.contains('show');
            if (!wasShown && isShown) {
              materializeOverlay(toast, { fromY: 10, fromScale: 0.95, fromBlur: 4, stopWhen: (n) => !n.classList.contains('show') });
            }
            wasShown = isShown;
          });
          toastObserver.observe(toast, { attributes: true, attributeFilter: ['class'] });
        }
      }
    }

    function unmountListeners() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      activeSprings.clear();
      for (const ctrl of controllers.values()) ctrl.destroy();
      controllers.clear();
      if (scrollHandler) {
        window.removeEventListener('scroll', scrollHandler);
        scrollHandler = null;
      }
      if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
      if (pressCleanup) {
        pressCleanup();
        pressCleanup = null;
      }
      if (popoverObserver) {
        popoverObserver.disconnect();
        popoverObserver = null;
      }
      if (toastObserver) {
        toastObserver.disconnect();
        toastObserver = null;
      }
      document.documentElement.removeAttribute('data-scrolled');
    }

    function syncUiTheme(isApple, isFluid = isApple) {
      const nextApple = Boolean(isApple);
      const nextEnabled = Boolean(isApple || isFluid);
      const changed = hasSyncedOnce && (nextEnabled !== enabled || nextApple !== lastApple);
      lastApple = nextApple;
      hasSyncedOnce = true;
      if (changed && !prefersReducedMotion()) {
        document.documentElement.setAttribute('data-theme-transitioning', '1');
        clearTimeout(transitionTimer);
        transitionTimer = setTimeout(() => {
          document.documentElement.removeAttribute('data-theme-transitioning');
        }, 300);
      }
      document.documentElement.setAttribute('data-ui-theme', nextApple ? 'apple' : 'classic');
      document.documentElement.setAttribute('data-apple-fluid', nextEnabled ? 'on' : 'off');
      if (nextEnabled && !enabled) {
        enabled = true;
        mountListeners();
        requestAnimationFrame(() => refreshIndicators({ immediate: true }));
      } else if (!nextEnabled && enabled) {
        enabled = false;
        unmountListeners();
      } else if (nextEnabled) {
        requestAnimationFrame(() => refreshIndicators({ immediate: false }));
      }
    }

    return {
      syncUiTheme,
      refreshIndicators,
      destroy: () => {
        enabled = false;
        clearTimeout(transitionTimer);
        document.documentElement.removeAttribute('data-theme-transitioning');
        unmountListeners();
      },
    };
  }

  const runtime = createPanelRuntime();

  return {
    projectMomentum,
    rubberband,
    Spring1D,
    syncUiTheme: runtime.syncUiTheme,
    refreshIndicators: runtime.refreshIndicators,
    destroy: runtime.destroy,
  };
});
