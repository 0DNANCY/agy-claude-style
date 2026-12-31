import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cdp = require('../cdp.js');

function createCaretHarness(styleOverrides = {}) {
  const listeners = new Map();

  function matchesSingleSelector(el, sel) {
    if (!el || el.nodeType !== 1) return false;
    const raw = sel.trim();
    if (!raw) return false;
    const tagMatch = raw.match(/^[a-zA-Z0-9_-]+/);
    if (tagMatch && el.tagName.toLowerCase() !== tagMatch[0].toLowerCase()) return false;
    for (const m of raw.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
      if (!el.classList.contains(m[1])) return false;
    }
    for (const m of raw.matchAll(/#([a-zA-Z0-9_-]+)/g)) {
      if (el.id !== m[1]) return false;
    }
    for (const m of raw.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)) {
      const attrName = m[1].trim();
      if (!el.hasAttribute(attrName)) return false;
      if (m[2] !== undefined && el.getAttribute(attrName) !== m[2]) return false;
    }
    return true;
  }

  function matchesSelector(el, selector) {
    return selector
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .some((branch) => {
        const parts = branch.split(/\s+/).filter(Boolean);
        if (parts.length === 0) return false;
        if (!matchesSingleSelector(el, parts[parts.length - 1])) return false;
        let cur = el.parentElement;
        for (let i = parts.length - 2; i >= 0; i -= 1) {
          let matched = false;
          while (cur) {
            if (matchesSingleSelector(cur, parts[i])) {
              matched = true;
              cur = cur.parentElement;
              break;
            }
            cur = cur.parentElement;
          }
          if (!matched) return false;
        }
        return true;
      });
  }

  function makeText(value, rect) {
    return {
      nodeType: 3,
      nodeName: '#text',
      nodeValue: value,
      textContent: value,
      parentNode: null,
      parentElement: null,
      previousSibling: null,
      nextSibling: null,
      _rect: rect || null,
    };
  }

  function makeEl(tag, opts = {}) {
    const attrs = new Map();
    const classes = new Set();
    const styleMap = new Map();
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      nodeName: tag.toUpperCase(),
      id: '',
      childNodes: [],
      children: [],
      parentNode: null,
      parentElement: null,
      previousSibling: null,
      nextSibling: null,
      isConnected: true,
      clientLeft: 0,
      clientTop: 0,
      scrollLeft: 0,
      scrollTop: 0,
      scrollHeight: opts.scrollHeight ?? 32,
      clientHeight: opts.clientHeight ?? 32,
      offsetWidth: opts.width ?? 400,
      _rect: opts.rect || { left: 20, top: 20, width: 400, height: 32, right: 420, bottom: 52 },
      _clientRects: opts.clientRects || null,
      isContentEditable: opts.isContentEditable,
      style: {
        transform: '',
        height: '',
        transition: '',
        setProperty(k, v) { styleMap.set(k, String(v)); },
        getPropertyValue(k) { return styleMap.get(k) || ''; },
        removeProperty(k) { styleMap.delete(k); },
      },
      classList: {
        add(...xs) { xs.forEach((x) => classes.add(x)); },
        remove(...xs) { xs.forEach((x) => classes.delete(x)); },
        contains(x) { return classes.has(x); },
      },
      get className() { return Array.from(classes).join(' '); },
      set className(v) {
        classes.clear();
        String(v || '').split(/\s+/).filter(Boolean).forEach((x) => classes.add(x));
      },
      get textContent() {
        return el.childNodes.map((c) => c.textContent ?? c.nodeValue ?? '').join('');
      },
      set textContent(v) {
        el.childNodes = v ? [makeText(String(v))] : [];
        el.children = [];
        syncSiblings(el);
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
        if (k === 'id') el.id = String(v);
        if (k === 'class') el.className = String(v);
      },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      appendChild(child) {
        child.parentNode = el;
        child.parentElement = el;
        el.childNodes.push(child);
        if (child.nodeType === 1) el.children.push(child);
        syncSiblings(el);
        return child;
      },
      remove() {
        if (!el.parentNode) return;
        const p = el.parentNode;
        p.childNodes = p.childNodes.filter((c) => c !== el);
        p.children = p.children.filter((c) => c !== el);
        syncSiblings(p);
        el.parentNode = null;
        el.parentElement = null;
        el.isConnected = false;
      },
      contains(target) {
        let cur = target;
        while (cur) {
          if (cur === el) return true;
          cur = cur.parentNode || cur.parentElement;
        }
        return false;
      },
      closest(sel) {
        let cur = el;
        while (cur && cur.nodeType === 1) {
          if (matchesSelector(cur, sel)) return cur;
          cur = cur.parentElement;
        }
        return null;
      },
      querySelectorAll(sel) {
        const out = [];
        const walk = (node) => {
          for (const ch of node.children || []) {
            if (matchesSelector(ch, sel)) out.push(ch);
            walk(ch);
          }
        };
        walk(el);
        return out;
      },
      querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
      getBoundingClientRect() { return el._rect; },
      getClientRects() { return el._clientRects || (el._rect ? [el._rect] : []); },
      addEventListener() {},
      removeEventListener() {},
      getAnimations() { return []; },
    };
    if (opts.attrs) {
      for (const [k, v] of Object.entries(opts.attrs)) el.setAttribute(k, v);
    }
    return el;
  }

  function syncSiblings(parent) {
    for (let i = 0; i < parent.childNodes.length; i += 1) {
      const node = parent.childNodes[i];
      node.parentNode = parent;
      node.parentElement = parent;
      node.previousSibling = i > 0 ? parent.childNodes[i - 1] : null;
      node.nextSibling = i + 1 < parent.childNodes.length ? parent.childNodes[i + 1] : null;
    }
  }

  const html = makeEl('html');
  const head = makeEl('head');
  const body = makeEl('body');
  html.appendChild(head);
  html.appendChild(body);

  const inputBox = makeEl('div', { attrs: { 'data-testid': 'agent-input-box' } });
  const editorWrap = makeEl('div', { rect: { left: 20, top: 100, width: 500, height: 40, right: 520, bottom: 140 } });
  const editor = makeEl('div', {
    attrs: { contenteditable: 'true', 'data-lexical-editor': 'true' },
    isContentEditable: true,
    rect: { left: 20, top: 100, width: 500, height: 40, right: 520, bottom: 140 },
  });
  editorWrap.appendChild(editor);
  inputBox.appendChild(editorWrap);
  body.appendChild(inputBox);

  let selection = { rangeCount: 0, isCollapsed: true, getRangeAt() { return null; } };
  const doc = {
    documentElement: html,
    head,
    body,
    hidden: false,
    activeElement: editor,
    createElement: (t) => makeEl(t),
    createRange() {
      let target = null;
      return {
        selectNodeContents(node) { target = node; },
        getClientRects() { return target?._rect ? [target._rect] : []; },
        getBoundingClientRect() { return target?._rect || { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; },
      };
    },
    getSelection: () => selection,
    getElementById: (id) => html.querySelector('#' + id),
    querySelector: (s) => html.querySelector(s),
    querySelectorAll: (s) => html.querySelectorAll(s),
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
  };

  const timers = new Set();
  const sandbox = {
    window: null,
    globalThis: null,
    document: doc,
    navigator: { language: 'zh-CN' },
    location: { pathname: '/' },
    localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); } },
    getComputedStyle: (el) => {
      const dirAttr = typeof el?.getAttribute === 'function' ? el.getAttribute('dir') : null;
      return {
        paddingLeft: '10px',
        paddingRight: '10px',
        paddingTop: '8px',
        fontSize: '14px',
        lineHeight: '22px',
        ...(dirAttr ? { direction: dirAttr } : {}),
        ...styleOverrides,
        getPropertyValue: () => '',
      };
    },
    matchMedia: () => ({ matches: false }),
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame: () => {},
    setTimeout: (fn, ms) => { const id = setTimeout(fn, ms); timers.add(id); return id; },
    clearTimeout: (id) => { timers.delete(id); clearTimeout(id); },
    setInterval: () => 1,
    clearInterval: () => {},
    performance: { now: () => Date.now() },
    Math,
    Date,
    JSON,
    Map,
    Set,
    WeakMap,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    Uint8Array,
    Float32Array,
    Intl,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const res = vm.runInNewContext(cdp.buildInjectExpression({ ...cdp.DEFAULT_CONFIG, smoothCaret: true }), sandbox);
  assert.equal(res.status, 'ok');

  function triggerSelectionChange() {
    for (const fn of listeners.get('selectionchange') || []) {
      fn({ type: 'selectionchange', target: doc });
    }
  }

  function setEditorChildren(children) {
    editor.childNodes = [];
    editor.children = [];
    for (const ch of children) editor.appendChild(ch);
  }

  function setSelection(next) {
    selection = next;
  }

  function cleanup() {
    sandbox.window.__agClaudeStyle?.destroy?.();
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  return {
    doc,
    editor,
    editorWrap,
    makeEl,
    makeText,
    setEditorChildren,
    setSelection,
    triggerSelectionChange,
    getCaret: () => editorWrap.querySelector('.ag-cs-smooth-caret'),
    cleanup,
  };
}

test('smooth caret hides on Lexical NodeSelection (rangeCount === 0) for non-empty editors and quote pills', () => {
  const h = createCaretHarness();
  try {
    // 1. Text + inline quote decorator pill; selecting pill clears DOM ranges while editor stays focused
    const p = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 22, right: 490, bottom: 130 } });
    const textBefore = h.makeText('dfasdfas', { left: 30, top: 108, width: 64, height: 22, right: 94, bottom: 130 });
    const quoteChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 98, top: 106, width: 180, height: 24, right: 278, bottom: 130 },
    });
    quoteChip.appendChild(h.makeText('t have been a test'));
    const textAfter = h.makeText(' dafsdf', { left: 282, top: 108, width: 52, height: 22, right: 334, bottom: 130 });
    p.appendChild(textBefore);
    p.appendChild(quoteChip);
    p.appendChild(textAfter);
    h.setEditorChildren([p]);

    // First show caret normally inside trailing text
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: textAfter,
        startOffset: 3,
        getClientRects: () => [{ left: 305, top: 110, width: 0, height: 18, right: 305, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    const caret = h.getCaret();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(h.editor.getAttribute('data-ag-cs-smooth-caret'), '1');
    assert.equal(caret.style.transform, 'translate3d(285px, 10px, 0)');

    // Now Lexical switches to NodeSelection on quoteChip: activeElement stays on editor, rangeCount becomes 0
    h.setSelection({ rangeCount: 0, isCollapsed: true, getRangeAt: () => null });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null, 'Smooth caret must hide instead of jumping to left origin');
    assert.equal(h.editor.getAttribute('data-ag-cs-smooth-caret'), null);

    // 2. Editor containing ONLY a decorator chip (no surrounding text) with rangeCount === 0
    const pOnlyChip = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 24, right: 490, bottom: 132 } });
    const emptyTextChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 30, top: 106, width: 160, height: 24, right: 190, bottom: 130 },
    });
    pOnlyChip.appendChild(emptyTextChip);
    h.setEditorChildren([pOnlyChip]);
    h.setSelection({ rangeCount: 0, isCollapsed: true, getRangeAt: () => null });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);

    // 3. Collapsed selection inside a non-editable / decorator subtree hides caret
    const innerSpan = h.makeEl('span', { isContentEditable: false });
    emptyTextChip.appendChild(innerSpan);
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: innerSpan,
        startOffset: 0,
        getClientRects: () => [{ left: 50, top: 110, width: 0, height: 18, right: 50, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);

    // 4. Focus moved to non-editable descendant inside editor hides caret
    h.doc.activeElement = emptyTextChip;
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: pOnlyChip,
        startOffset: 0,
        getClientRects: () => [{ left: 30, top: 110, width: 0, height: 18, right: 30, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);

    // Focusable SVG descendants lack isContentEditable and may leave a valid range in the editor.
    h.doc.activeElement = emptyTextChip.appendChild(h.makeEl('svg', { attrs: { tabindex: '0' } }));
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);
    assert.equal(h.editor.getAttribute('data-ag-cs-smooth-caret'), null);
    h.doc.activeElement = h.editor;

    // 5. Selection outside editor hides caret
    const outside = h.makeEl('div');
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: outside,
        startOffset: 0,
        getClientRects: () => [{ left: 10, top: 10, width: 0, height: 18, right: 10, bottom: 28 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);
  } finally {
    h.cleanup();
  }
});

test('smooth caret anchors cleanly to decorator boundaries and preserves empty-editor fallback', () => {
  const h = createCaretHarness();
  try {
    const p = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 22, right: 490, bottom: 130 } });
    const textBefore = h.makeText('dfasdfas', { left: 30, top: 108, width: 64, height: 22, right: 94, bottom: 130 });
    const quoteChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 98, top: 106, width: 180, height: 24, right: 278, bottom: 130 },
    });
    const zwAfter = h.makeText('\u200b', null);
    p.appendChild(textBefore);
    p.appendChild(quoteChip);
    p.appendChild(zwAfter);
    h.setEditorChildren([p]);

    // State 1: boundary between prefix text and quote chip with empty getClientRects() -> anchors to prefix text right (94 - 20 = 74)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: p,
        startOffset: 1,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    const caret = h.getCaret();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(74px, 10px, 0)');

    // State 3a: boundary right after quote chip with empty getClientRects() -> anchors to chip right (278 - 20 = 258)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: p,
        startOffset: 2,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(258px, 9px, 0)');

    // State 3b: stale rect left of chip at (p, 2) on same line -> trusts chip right edge (258)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: p,
        startOffset: 2,
        getClientRects: () => [{ left: 30, top: 110, width: 0, height: 18, right: 30, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(258px, 9px, 0)');

    // A wrapped caret overlaps the chip's end caret by 1px but belongs on the next line.
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: p,
        startOffset: 2,
        getClientRects: () => [{ left: 30, top: 126, width: 0, height: 18, right: 30, bottom: 144 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(10px, 26px, 0)');

    // State 3c: zero-width text node right after chip with empty rects -> anchors to chip right (258)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: zwAfter,
        startOffset: 1,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(258px, 9px, 0)');

    // State 1 without prefix text: (pLeadChip, 0) anchors to chip left edge (54 - 20 = 34)
    const pLeadChip = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 24, right: 490, bottom: 132 } });
    const leadChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 54, top: 106, width: 140, height: 24, right: 194, bottom: 130 },
    });
    pLeadChip.appendChild(leadChip);
    h.setEditorChildren([pLeadChip]);
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: pLeadChip,
        startOffset: 0,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(34px, 9px, 0)');

    // Non-empty plain text with unmeasurable range hides caret instead of snapping to origin
    const pText = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 22, right: 490, bottom: 130 } });
    const plain = h.makeText('hello world', null);
    pText.appendChild(plain);
    h.setEditorChildren([pText]);
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: plain,
        startOffset: 5,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null);

    // Truly empty editor with rangeCount === 0 still shows smooth caret at empty origin (padL = 10)
    const pEmpty = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 22, right: 490, bottom: 130 } });
    h.setEditorChildren([pEmpty]);
    h.setSelection({ rangeCount: 0, isCollapsed: true, getRangeAt: () => null });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(10px, 10px, 0)');

    // Trailing collapsed Spacebar rect past editor right edge is clamped inside content box (520 - 10 - 2 - 20 = 488)
    const pSpaces = h.makeEl('p', { rect: { left: 30, top: 108, width: 460, height: 22, right: 490, bottom: 130 } });
    const spacesText = h.makeText('a                              ', null);
    pSpaces.appendChild(spacesText);
    h.setEditorChildren([pSpaces]);
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: spacesText,
        startOffset: spacesText.nodeValue.length,
        getClientRects: () => [{ left: 565, top: 110, width: 0, height: 18, right: 565, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(488px, 10px, 0)');
  } finally {
    h.cleanup();
  }
});

test('smooth caret uses the preceding quote only at the start of Lexical text', (t) => {
  const h = createCaretHarness();
  t.after(h.cleanup);
  const p = h.makeEl('p');
  p.appendChild(h.makeEl('span', {
    attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
    isContentEditable: false,
    rect: { left: 98, top: 106, width: 180, height: 24, right: 278, bottom: 130 },
  }));
  const span = p.appendChild(h.makeEl('span', { attrs: { 'data-lexical-text': 'true' } }));
  span.textContent = 'hello world';
  h.setEditorChildren([p]);

  function select(offset, rects = []) {
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: span.childNodes[0],
        startOffset: offset,
        getClientRects: () => rects,
      }),
    });
    h.triggerSelectionChange();
  }

  select(5);
  const caret = h.getCaret();
  assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null, 'Missing mid-word rect must not snap back to the quote');
  assert.equal(h.editor.getAttribute('data-ag-cs-smooth-caret'), null);

  // A rect on the other side of the quote is stale only at the boundary.
  const leftRects = [{ left: 30, top: 110, width: 0, height: 18, right: 30, bottom: 128 }];
  select(0, leftRects);
  assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
  assert.equal(caret.style.transform, 'translate3d(258px, 9px, 0)');
  select(5, leftRects);
  assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
  assert.equal(caret.style.transform, 'translate3d(10px, 10px, 0)');

  span.textContent = '\u200b\ufeff hello';
  select(2);
  assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
  assert.equal(caret.style.transform, 'translate3d(258px, 9px, 0)');
  select(3);
  assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), null, 'A space separates the caret from the quote');
});

test('smooth caret preserves 0px horizontal padding during clamping', () => {
  const h = createCaretHarness({ paddingLeft: '0px', paddingRight: '0px', paddingTop: '0px' });
  try {
    const p = h.makeEl('p', { rect: { left: 20, top: 100, width: 500, height: 22, right: 520, bottom: 122 } });
    const text = h.makeText('hello', { left: 20, top: 100, width: 40, height: 22, right: 60, bottom: 122 });
    p.appendChild(text);
    h.setEditorChildren([p]);

    // Line-start measurement at edRect.left (20) must stay at x=0, not be pushed to x=6
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: text,
        startOffset: 0,
        getClientRects: () => [{ left: 20, top: 102, width: 0, height: 18, right: 20, bottom: 120 }],
      }),
    });
    h.triggerSelectionChange();
    const caret = h.getCaret();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(0px, 2px, 0)');

    // Valid position near right edge (516 -> x=496) must not be clamped prematurely to 510 (x=490)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: text,
        startOffset: 5,
        getClientRects: () => [{ left: 516, top: 102, width: 0, height: 18, right: 516, bottom: 120 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(496px, 2px, 0)');

    // Overflow past edRect.right (565) still clamps to edRect.right - 2 (518 -> x=498)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: text,
        startOffset: 5,
        getClientRects: () => [{ left: 565, top: 102, width: 0, height: 18, right: 565, bottom: 120 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(498px, 2px, 0)');
  } finally {
    h.cleanup();
  }
});

test('smooth caret respects RTL direction around inline quote decorator boundaries', () => {
  const h = createCaretHarness();
  try {
    const pRtl = h.makeEl('p', {
      attrs: { dir: 'rtl' },
      rect: { left: 30, top: 108, width: 460, height: 24, right: 490, bottom: 132 },
    });
    const rtlBefore = h.makeText('مرحبا', { left: 410, top: 108, width: 80, height: 22, right: 490, bottom: 130 });
    const quoteChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 230, top: 106, width: 176, height: 24, right: 406, bottom: 130 },
    });
    const zwAfter = h.makeText('\u200b', null);
    pRtl.appendChild(rtlBefore);
    pRtl.appendChild(quoteChip);
    pRtl.appendChild(zwAfter);
    h.setEditorChildren([pRtl]);

    // Valid browser measurement on the physical LEFT edge (logical end in RTL) must be preserved (230 - 20 = 210)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: pRtl,
        startOffset: 2,
        getClientRects: () => [{ left: 230, top: 110, width: 0, height: 18, right: 230, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    const caret = h.getCaret();
    assert.equal(caret.getAttribute('data-ag-cs-caret-visible'), '1');
    assert.equal(caret.style.transform, 'translate3d(210px, 10px, 0)');

    // Stale leading rect on physical RIGHT (490) in RTL is corrected to physical LEFT edge of quote (230 -> x=210)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: pRtl,
        startOffset: 2,
        getClientRects: () => [{ left: 490, top: 110, width: 0, height: 18, right: 490, bottom: 128 }],
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(210px, 9px, 0)');

    // Empty rects inside trailing ZWSP node in RTL anchor to physical LEFT edge (210)
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: zwAfter,
        startOffset: 1,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(210px, 9px, 0)');

    // Empty rects logically BEFORE a leading quote in RTL anchor to physical RIGHT edge (406 - 20 = 386)
    const pLeadRtl = h.makeEl('p', {
      attrs: { dir: 'rtl' },
      rect: { left: 30, top: 108, width: 460, height: 24, right: 490, bottom: 132 },
    });
    const leadChip = h.makeEl('span', {
      attrs: { 'data-lexical-decorator': 'true', contenteditable: 'false' },
      isContentEditable: false,
      rect: { left: 230, top: 106, width: 176, height: 24, right: 406, bottom: 130 },
    });
    pLeadRtl.appendChild(leadChip);
    h.setEditorChildren([pLeadRtl]);
    h.setSelection({
      rangeCount: 1,
      isCollapsed: true,
      getRangeAt: () => ({
        startContainer: pLeadRtl,
        startOffset: 0,
        getClientRects: () => [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
      }),
    });
    h.triggerSelectionChange();
    assert.equal(caret.style.transform, 'translate3d(386px, 9px, 0)');
  } finally {
    h.cleanup();
  }
});
