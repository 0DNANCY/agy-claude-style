import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { collectPluginPayloadFiles } from '../scripts/build-common.mjs';

const require = createRequire(import.meta.url);
const cdp = require('../cdp.js');
const themeEngine = require('../features/theme-engine.js');
const mainAppleFluid = require('../features/apple-fluid.js');
const panelFluidSrc = fs.readFileSync(new URL('../sidecars/panel/ui/apple-fluid.js', import.meta.url), 'utf8');
const panelFluidBox = { window: {} };
panelFluidBox.globalThis = panelFluidBox.window;
vm.runInNewContext(panelFluidSrc, panelFluidBox);
const panelAppleFluid = panelFluidBox.window.AGYAppleFluid;

test('cdp.js validates uiTheme, appleAccent & appleFluid, removes legacy micro-toggles, keeps refresh < 2048 chars, and packages assets', () => {
  assert.equal(cdp.DEFAULT_CONFIG.uiTheme, 'classic');
  assert.equal(cdp.DEFAULT_CONFIG.appleAccent, 'blue');
  assert.equal(cdp.DEFAULT_CONFIG.appleFluid, false);
  assert.equal('fluidMotion' in cdp.DEFAULT_CONFIG, false, 'Legacy fluidMotion toggle must be removed');
  assert.equal('cornerStyle' in cdp.DEFAULT_CONFIG, false, 'Legacy cornerStyle toggle must be removed');

  assert.equal(cdp.validateConfigSetting('uiTheme', 'classic'), true);
  assert.equal(cdp.validateConfigSetting('uiTheme', 'apple'), true);
  assert.equal(cdp.validateConfigSetting('uiTheme', 'material'), false);
  assert.equal(cdp.validateConfigSetting('appleFluid', true), true);
  assert.equal(cdp.validateConfigSetting('appleFluid', false), true);
  assert.equal(cdp.validateConfigSetting('appleFluid', 'yes'), false);

  for (const acc of ['blue', 'purple', 'pink', 'orange', 'green', 'graphite']) {
    assert.equal(cdp.validateConfigSetting('appleAccent', acc), true, `Expected valid appleAccent ${acc}`);
  }
  assert.equal(cdp.validateConfigSetting('appleAccent', 'neon'), false);

  assert.ok(cdp.RUNTIME_PARTS.includes('features/apple-fluid.js'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-cs-ui'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-cs-apple-accent'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-cs-apple-fluid'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-apple-scrolled'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('.ag-cs-apple-seg-thumb'));

  const hash = cdp.computeHash(cdp.readRuntimeBundle());
  const refreshExpr = cdp.buildRefreshExpression(
    { ...cdp.DEFAULT_CONFIG, uiTheme: 'classic', appleFluid: true, appleAccent: 'purple' },
    hash
  );
  assert.ok(refreshExpr.includes('"uiTheme":"classic"'));
  assert.ok(refreshExpr.includes('"appleFluid":true'));
  assert.ok(refreshExpr.includes('"appleAccent":"purple"'));
  assert.ok(refreshExpr.length < 2048, `Refresh payload too large: ${refreshExpr.length}`);

  const payloadNames = new Set(collectPluginPayloadFiles().map((e) => e.name));
  assert.ok(payloadNames.has('features/apple-fluid.js'));
  assert.ok(payloadNames.has('sidecars/panel/ui/apple-theme.css'));
  assert.ok(payloadNames.has('sidecars/panel/ui/apple-fluid.js'));
  assert.equal(payloadNames.has('sidecars/panel/ui/apple-fluid.css'), false, 'Legacy apple-fluid.css must be removed');
});

test('theme-engine builds Apple Native Light/Dark Material tokens for all 6 macOS accents and restores Classic palette losslessly', () => {
  for (const acc of themeEngine.APPLE_ACCENT_IDS) {
    const darkCss = themeEngine.buildAppleThemeCss(acc, true);
    const lightCss = themeEngine.buildAppleThemeCss(acc, false);
    assert.ok(darkCss.includes('html[data-ag-cs-style][data-ag-cs-ui="apple"][data-ag-cs-theme="dark"]'));
    assert.ok(darkCss.includes(`--ag-apple-accent: ${themeEngine.APPLE_ACCENTS[acc].dark};`));
    assert.ok(darkCss.includes('--ag-apple-sidebar-mat:'));
    assert.ok(darkCss.includes('--ag-apple-popover-mat:'));
    assert.ok(darkCss.includes('--ag-apple-rim-highlight:'));
    assert.ok(darkCss.includes('--ag-cs-canvas-rgb: 22 22 24;'));
    assert.equal(/--body-background\s*:/.test(darkCss), false);

    assert.ok(lightCss.includes('html[data-ag-cs-style][data-ag-cs-ui="apple"][data-ag-cs-theme="light"]'));
    assert.ok(lightCss.includes(`--ag-apple-accent: ${themeEngine.APPLE_ACCENTS[acc].light};`));
    assert.ok(lightCss.includes('--background: #f5f5f7 !important;'));
    assert.ok(lightCss.includes('--ag-cs-canvas-rgb: 245 245 247;'));
    assert.equal(/--body-background\s*:/.test(lightCss), false);
  }

  // resolveEffectiveDark follows host dark mode under Apple Design even if customTheme has forced mode
  assert.equal(
    themeEngine.resolveEffectiveDark({ uiTheme: 'apple', palette: 'custom', customTheme: { mode: 'light' } }, true),
    true
  );
  assert.equal(
    themeEngine.resolveEffectiveDark({ uiTheme: 'apple', palette: 'custom', customTheme: { mode: 'dark' } }, false),
    false
  );
});

test('Apple Fluid physics primitives implement exact projection, rubber-banding, and interruptible springs', () => {
  for (const mod of [mainAppleFluid, panelAppleFluid]) {
    const projected = mod.projectMomentum(1000, 0.99);
    assert.ok(Math.abs(projected - 99) < 0.01, `Unexpected momentum projection: ${projected}`);
    assert.equal(mod.projectMomentum(0, 0.998), 0);

    const rb1 = mod.rubberband(50, 200, 0.55);
    const rb2 = mod.rubberband(200, 200, 0.55);
    assert.ok(rb1 > 0 && rb1 < 50, `Expected damped positive rubber-band, got ${rb1}`);
    assert.ok(rb2 > rb1 && rb2 < 200, `Expected diminishing resistance, got ${rb2}`);
    assert.ok(Math.abs(mod.rubberband(-50, 200, 0.55) + rb1) < 1e-6, 'Rubber-band should be symmetric');

    const crit = new mod.Spring1D({ value: 0, target: 100, dampingRatio: 1.0, response: 0.34 });
    let maxVal = 0;
    let settled = false;
    for (let i = 0; i < 200; i++) {
      settled = crit.step(1 / 60);
      if (crit.value > maxVal) maxVal = crit.value;
      if (settled) break;
    }
    assert.equal(settled, true, 'Critically damped spring should settle');
    assert.equal(crit.value, 100);
    assert.ok(maxVal <= 100.1, `Critically damped spring should not overshoot: max=${maxVal}`);

    const bouncy = new mod.Spring1D({ value: 0, target: 100, velocity: 900, dampingRatio: 0.8, response: 0.34 });
    let peak = 0;
    for (let i = 0; i < 240; i++) {
      const done = bouncy.step(1 / 60);
      if (bouncy.value > peak) peak = bouncy.value;
      if (done) break;
    }
    assert.ok(peak > 100.5, `Expected gentle momentum overshoot, got peak=${peak}`);

    const live = new mod.Spring1D({ value: 0, target: 200, dampingRatio: 1.0, response: 0.36 });
    for (let i = 0; i < 6; i++) live.step(1 / 60);
    const valBeforeInterrupt = live.value;
    const velBeforeInterrupt = live.velocity;
    assert.ok(valBeforeInterrupt > 0 && valBeforeInterrupt < 200);
    assert.ok(velBeforeInterrupt > 0);
    live.setTarget(0);
    assert.equal(live.value, valBeforeInterrupt, 'Re-targeting must start from live presentation value');
    assert.equal(live.velocity, velBeforeInterrupt, 'Re-targeting must preserve current velocity');
  }
});

test('panel server, HTML, control tab, and CSS sheets wire full Apple Design Theme with accessibility & zero legacy rules', () => {
  const mainSrc = fs.readFileSync(new URL('../sidecars/panel/main.mjs', import.meta.url), 'utf8');
  const htmlSrc = fs.readFileSync(new URL('../sidecars/panel/index.html', import.meta.url), 'utf8');
  const controlSrc = fs.readFileSync(new URL('../sidecars/panel/ui/control-tab.js', import.meta.url), 'utf8');
  const panelAppleCss = fs.readFileSync(new URL('../sidecars/panel/ui/apple-theme.css', import.meta.url), 'utf8');
  const mainStyleCss = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');

  assert.ok(mainSrc.includes("'/ui/apple-theme.css'"));
  assert.ok(mainSrc.includes("'/ui/apple-fluid.js'"));
  assert.ok(htmlSrc.includes('/ui/apple-theme.css'));
  assert.ok(htmlSrc.includes('/ui/apple-fluid.js'));
  assert.ok(htmlSrc.includes('syncUiTheme'));
  assert.ok(htmlSrc.includes('data-ui-theme'));
  assert.ok(htmlSrc.includes('data-apple-fluid'));
  assert.ok(htmlSrc.includes('data-apple-accent'));

  assert.ok(controlSrc.includes('card-ui-theme'));
  assert.ok(controlSrc.includes('buildUiThemeCard'));
  assert.ok(controlSrc.includes('APPLE_ACCENT_DOTS'));
  assert.ok(controlSrc.includes('sw-apple-fluid'));
  assert.equal(controlSrc.includes('fluidMotion'), false);
  assert.equal(controlSrc.includes('cornerStyle'), false);

  assert.ok(panelAppleCss.includes(':root[data-ui-theme="apple"]'));
  assert.ok(panelAppleCss.includes(':root[data-ui-theme="apple"][data-theme="light"]'));
  assert.ok(panelAppleCss.includes(':root[data-ui-theme="classic"][data-apple-fluid="on"]'));
  assert.ok(panelAppleCss.includes(':root[data-apple-fluid="on"] .tab-bar'));
  assert.ok(panelAppleCss.includes('--brand-accent: #0a84ff'));
  assert.ok(panelAppleCss.includes('--brand-accent: #007aff'));
  assert.ok(panelAppleCss.includes('prefers-reduced-motion: reduce'));
  assert.ok(panelAppleCss.includes('prefers-reduced-transparency: reduce'));
  assert.ok(panelAppleCss.includes('prefers-contrast: more'));
  for (const acc of ['purple', 'pink', 'orange', 'green', 'graphite']) {
    assert.ok(panelAppleCss.includes(`[data-apple-accent="${acc}"]`), `Missing accent CSS for ${acc}`);
  }

  assert.ok(mainStyleCss.includes('html[data-ag-cs-style][data-ag-cs-ui="apple"]'));
  assert.ok(mainStyleCss.includes('html[data-ag-cs-style][data-ag-cs-ui="classic"][data-ag-cs-apple-fluid="on"]'));
  assert.ok(mainStyleCss.includes('html[data-ag-cs-style][data-ag-cs-apple-fluid="on"] .surface-composer-card'));
  assert.ok(mainStyleCss.includes('prefers-reduced-motion: reduce'));
  assert.ok(mainStyleCss.includes('prefers-reduced-transparency: reduce'));
  assert.ok(mainStyleCss.includes('prefers-contrast: more'));
  assert.equal(mainStyleCss.includes('data-ag-cs-fluid="on"'), false, 'Legacy fluid selector must be removed from style.css');
  assert.equal(mainStyleCss.includes('data-ag-cs-radius="rounded"'), false, 'Legacy radius selector must be removed from style.css');
});

test('ui-runtime live-switches Classic <-> Apple Design + accents, restores Classic palette losslessly, and cleans up on REMOVE_EXPRESSION', () => {
  function makeEl(tag) {
    const attrs = new Map();
    const classes = new Set();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      textContent: '',
      children,
      parentElement: null,
      parentNode: null,
      isConnected: true,
      style: {
        _p: {},
        setProperty(k, v) { this._p[k] = String(v); },
        getPropertyValue(k) { return this._p[k] || ''; },
        removeProperty(k) { delete this._p[k]; },
      },
      classList: {
        contains: (c) => classes.has(c),
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
      },
      appendChild(ch) { ch.parentElement = this; ch.parentNode = this; children.push(ch); return ch; },
      removeChild(ch) { const i = children.indexOf(ch); if (i >= 0) children.splice(i, 1); ch.parentElement = null; ch.parentNode = null; return ch; },
      remove() { if (this.parentElement) this.parentElement.removeChild(this); },
      get lastElementChild() { return children[children.length - 1] || null; },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') this.id = String(v); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      addEventListener() {},
      removeEventListener() {},
      querySelectorAll() { return []; },
      querySelector() { return null; },
      closest() { return null; },
    };
    return el;
  }

  const html = makeEl('html');
  const head = makeEl('head');
  const body = makeEl('body');
  body.classList.add('theme-dark');
  html.appendChild(head);
  html.appendChild(body);

  const storage = new Map();
  const doc = {
    documentElement: html,
    head,
    body,
    hidden: false,
    title: 'Antigravity',
    createElement: (t) => makeEl(t),
    getElementById: (id) => [...head.children, ...body.children].find((n) => n.id === id) || null,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener() {},
    removeEventListener() {},
  };

  const sandbox = {
    document: doc,
    location: { protocol: 'http:', href: 'http://127.0.0.1:3000/' },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    console,
    URL,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Map,
    Set,
    WeakSet,
    WeakMap,
    Promise,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isFinite,
    isNaN,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.addEventListener = () => {};
  sandbox.removeEventListener = () => {};

  // Mount in Apple Design theme while preserving Nord classic palette
  vm.runInNewContext(
    cdp.buildInjectExpression({ ...cdp.DEFAULT_CONFIG, palette: 'nord', uiTheme: 'apple', appleAccent: 'pink', appleFluid: false }),
    sandbox
  );
  assert.equal(html.getAttribute('data-ag-cs-ui'), 'apple');
  assert.equal(html.getAttribute('data-ag-cs-apple-fluid'), 'on');
  assert.equal(html.getAttribute('data-ag-cs-apple-accent'), 'pink');
  assert.equal(html.getAttribute('data-ag-cs-palette'), 'nord');
  const appleStyle = doc.getElementById(themeEngine.THEME_STYLE_ID);
  assert.ok(appleStyle && appleStyle.textContent.includes('--ag-apple-accent: #ff375f;'));

  // Switch back to Classic Studio with standalone appleFluid=true: Nord palette restores and fluid layer stays on
  sandbox.window.__agClaudeStyle.refreshConfig({ ...cdp.DEFAULT_CONFIG, palette: 'nord', uiTheme: 'classic', appleAccent: 'pink', appleFluid: true });
  assert.equal(html.getAttribute('data-ag-cs-ui'), 'classic');
  assert.equal(html.getAttribute('data-ag-cs-apple-fluid'), 'on');
  const restoredStyle = doc.getElementById(themeEngine.THEME_STYLE_ID);
  assert.ok(restoredStyle && restoredStyle.textContent.includes('--primary: #88c0d0 !important;'));
  assert.equal(restoredStyle.textContent.includes('--ag-apple-accent:'), false);

  // Turning off appleFluid in Classic Studio sets data-ag-cs-apple-fluid="off"
  sandbox.window.__agClaudeStyle.refreshConfig({ ...cdp.DEFAULT_CONFIG, palette: 'nord', uiTheme: 'classic', appleAccent: 'pink', appleFluid: false });
  assert.equal(html.getAttribute('data-ag-cs-ui'), 'classic');
  assert.equal(html.getAttribute('data-ag-cs-apple-fluid'), 'off');

  // Full removal cleans all Apple attributes cleanly
  vm.runInNewContext(cdp.REMOVE_EXPRESSION, sandbox);
  assert.equal(html.hasAttribute('data-ag-cs-ui'), false);
  assert.equal(html.hasAttribute('data-ag-cs-apple-fluid'), false);
  assert.equal(html.hasAttribute('data-ag-cs-apple-accent'), false);
  assert.equal(html.hasAttribute('data-ag-apple-scrolled'), false);
});

test('features/apple-fluid.js activates in Classic Studio when appleFluid=true and tears down when false', () => {
  const docListeners = new Map();
  const winListeners = new Map();
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;

  const htmlAttrs = new Map();
  const mockDoc = {
    documentElement: {
      setAttribute: (k, v) => htmlAttrs.set(k, String(v)),
      getAttribute: (k) => (htmlAttrs.has(k) ? htmlAttrs.get(k) : null),
      removeAttribute: (k) => htmlAttrs.delete(k),
    },
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, new Set());
      docListeners.get(ev).add(fn);
    },
    removeEventListener: (ev, fn) => docListeners.get(ev)?.delete(fn),
    querySelectorAll: () => [],
  };
  const mockWin = {
    addEventListener: (ev, fn) => {
      if (!winListeners.has(ev)) winListeners.set(ev, new Set());
      winListeners.get(ev).add(fn);
    },
    removeEventListener: (ev, fn) => winListeners.get(ev)?.delete(fn),
  };

  try {
    globalThis.document = mockDoc;
    globalThis.window = mockWin;
    let curCfg = { uiTheme: 'classic', appleFluid: false };
    const instance = mainAppleFluid.create({ getCfg: () => curCfg });

    instance.sync();
    assert.equal(docListeners.get('pointerdown')?.size || 0, 0);
    assert.equal(docListeners.get('scroll')?.size || 0, 0);

    // Enable standalone appleFluid under Classic Studio
    curCfg = { uiTheme: 'classic', appleFluid: true };
    instance.sync();
    assert.equal(docListeners.get('pointerdown')?.size, 1);
    assert.equal(docListeners.get('scroll')?.size, 1);

    // Simulate scroll depth tracking
    const [scrollHandler] = Array.from(docListeners.get('scroll'));
    scrollHandler({ target: { scrollTop: 42, clientHeight: 600 } });
    assert.equal(htmlAttrs.get('data-ag-apple-scrolled'), '1');

    // Disable appleFluid under Classic Studio: listeners and scroll attr clean up
    curCfg = { uiTheme: 'classic', appleFluid: false };
    instance.sync();
    assert.equal(docListeners.get('pointerdown')?.size, 0);
    assert.equal(docListeners.get('scroll')?.size, 0);
    assert.equal(htmlAttrs.has('data-ag-apple-scrolled'), false);
    instance.destroy();
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});
