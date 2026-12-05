// Shared Global Typography & Custom Imported Font Engine for AGY Claude Style.
// Supports 6 hierarchical weight levels (Thin 200 -> Bold 700), curated cross-platform font presets,
// custom system font names, and local imported fonts (.ttf/.otf/.woff2/.woff) via FontFace API
// with automatic HTTP -> CDP ArrayBuffer fallback (immune to font-src CSP restrictions).
// Registers on globalThis.__agCsFontEngine and globalThis.__agCsFeatures.fontEngine (and exports for Node).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.__agCsFontEngine = api;
    root.__agCsFeatures = root.__agCsFeatures || {};
    root.__agCsFeatures.fontEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const FONT_STYLE_ID = 'ag-claude-style-font-vars';
  const PANEL_FONT_STYLE_ID = 'ag-panel-font-vars';
  const CHUNK_SIZE = 524288;

  const FALLBACK_SANS = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", Roboto, sans-serif';

  const FONT_PRESETS = {
    default: '',
    system: FALLBACK_SANS,
    pingfang: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", sans-serif',
    'noto-sans': '"Noto Sans SC", "Source Han Sans SC", "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei UI", sans-serif',
    lxgw: '"LXGW WenKai", "LXGW WenKai Screen", "LXGW WenKai Lite", "Kaiti SC", "STKaiti", "KaiTi", serif',
    harmony: '"HarmonyOS Sans SC", "HarmonyOS Sans", "MiSans", "PingFang SC", "Microsoft YaHei UI", sans-serif',
    serif: '"Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", Georgia, "Times New Roman", serif',
  };

  const FONT_PRESET_IDS = ['default', 'system', 'pingfang', 'noto-sans', 'lxgw', 'harmony', 'serif', 'custom-name', 'imported'];
  const FONT_WEIGHT_IDS = ['thin', 'light', 'normal', 'medium', 'semibold', 'bold'];

  const FONT_WEIGHT_LADDER = {
    thin:     { base: 200, medium: 300, semibold: 400, bold: 500 },
    light:    { base: 300, medium: 400, semibold: 500, bold: 600 },
    normal:   { base: 400, medium: 500, semibold: 600, bold: 700 },
    medium:   { base: 500, medium: 600, semibold: 700, bold: 800 },
    semibold: { base: 600, medium: 700, semibold: 800, bold: 900 },
    bold:     { base: 700, medium: 750, semibold: 800, bold: 900 },
  };

  const GENERIC_FAMILIES = new Set([
    'sans-serif',
    'serif',
    'monospace',
    'system-ui',
    'ui-sans-serif',
    'ui-serif',
    'ui-monospace',
    'ui-rounded',
    'cursive',
    'fantasy',
    '-apple-system',
    'blinkmacsystemfont',
  ]);

  const SAFE_FAMILY_ID_RE = /^[A-Za-z0-9_-]{3,64}$/;

  function normalizeFontPreset(raw) {
    const s = String(raw || '').trim();
    return FONT_PRESET_IDS.includes(s) ? s : 'default';
  }

  function normalizeFontWeight(raw) {
    const s = String(raw || '').trim();
    return FONT_WEIGHT_IDS.includes(s) ? s : 'normal';
  }

  function sanitizeFontFamilyInput(raw) {
    const str = String(raw || '').trim();
    if (!str) return '';
    const parts = str.split(',');
    const cleaned = [];
    for (const part of parts) {
      if (cleaned.length >= 6) break;
      const item = part
        .replace(/[\x00-\x1f\x7f;{}<>\\()@`"']/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 64);
      if (!item) continue;
      if (GENERIC_FAMILIES.has(item.toLowerCase())) {
        cleaned.push(item);
      } else {
        cleaned.push(`"${item}"`);
      }
    }
    return cleaned.join(', ');
  }

  function resolveFontStack(cfg, fontMeta) {
    const preset = normalizeFontPreset(cfg?.fontPreset);
    if (preset === 'default') return '';
    if (preset === 'imported') {
      const activeFile = String(cfg?.fontFile || '').trim();
      if (
        fontMeta &&
        typeof fontMeta.family === 'string' &&
        SAFE_FAMILY_ID_RE.test(fontMeta.family) &&
        (!activeFile || fontMeta.file === activeFile)
      ) {
        return `"${fontMeta.family}", ${FALLBACK_SANS}`;
      }
      return '';
    }
    if (preset === 'custom-name') {
      const custom = sanitizeFontFamilyInput(cfg?.fontCustomName);
      return custom ? `${custom}, ${FALLBACK_SANS}` : '';
    }
    return FONT_PRESETS[preset] || '';
  }

  function buildFontCss(cfg, fontMeta, opts = {}) {
    const scope = opts.scope || 'host';
    const preset = normalizeFontPreset(cfg?.fontPreset);
    const weightId = normalizeFontWeight(cfg?.fontWeight);
    const stack = resolveFontStack(cfg, fontMeta);
    const hasCustomWeight = weightId !== 'normal';

    if (!stack && !hasCustomWeight) return '';

    const ladder = FONT_WEIGHT_LADDER[weightId] || FONT_WEIGHT_LADDER.normal;
    const isLightWeight = weightId === 'thin' || weightId === 'light';
    const isVariableImported = Boolean(
      preset === 'imported' &&
      fontMeta &&
      fontMeta.isVariable &&
      (!cfg?.fontFile || fontMeta.file === cfg.fontFile)
    );

    const blocks = [];

    if (scope === 'panel') {
      const rootProps = [];
      if (stack) {
        rootProps.push(`  --ag-panel-font-family: ${stack};`);
        rootProps.push(`  --font-sans: ${stack};`);
      }
      if (hasCustomWeight) {
        rootProps.push(`  --ag-cs-fw-base: ${ladder.base};`);
        rootProps.push(`  --ag-cs-fw-medium: ${ladder.medium};`);
        rootProps.push(`  --ag-cs-fw-semibold: ${ladder.semibold};`);
        rootProps.push(`  --ag-cs-fw-bold: ${ladder.bold};`);
      }
      blocks.push(`:root,\n:root[data-ui-theme="apple"] {\n${rootProps.join('\n')}\n}`);

      if (stack) {
        blocks.push(
          `:root body,\n:root[data-ui-theme="apple"] body {\n  font-family: var(--ag-panel-font-family) !important;\n  font-synthesis: weight style;\n}\n` +
          `:root button, :root select, :root textarea, :root input:not([type="text"]) {\n  font-family: inherit;\n}`
        );
      }

      if (hasCustomWeight) {
        const varBase = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.base};` : '';
        const varMed = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.medium};` : '';
        const varSemi = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.semibold};` : '';
        const varBold = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.bold};` : '';
        const smooth = isLightWeight ? '\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;' : '';

        blocks.push(
          `:root body,\n:root[data-ui-theme="apple"] body {\n  font-weight: var(--ag-cs-fw-base) !important;${varBase}${smooth}\n}\n` +
          `:root .row-desc,\n:root .studio-subcard-hint,\n:root .kpi-sub,\n:root .ui-theme-desc {\n  font-weight: var(--ag-cs-fw-base) !important;${varBase}\n}\n` +
          `:root .row-name,\n:root .tab-btn,\n:root .ctrl-cat-pill,\n:root .theme-swatch-btn,\n:root .kpi-label {\n  font-weight: var(--ag-cs-fw-medium) !important;${varMed}\n}\n` +
          `:root .section-title,\n:root .studio-subcard-head,\n:root .tab-btn.is-active,\n:root .ctrl-cat-pill.is-active,\n:root .ui-theme-name {\n  font-weight: var(--ag-cs-fw-semibold) !important;${varSemi}\n}\n` +
          `:root strong,\n:root b,\n:root .kpi-val {\n  font-weight: var(--ag-cs-fw-bold) !important;${varBold}\n}`
        );
      }
      return blocks.join('\n\n');
    }

    if (scope === 'sidecar') {
      const rootProps = [];
      if (stack) {
        rootProps.push(`  --font-sans: ${stack} !important;`);
        rootProps.push(`  --ag-cs-font-family: ${stack};`);
      }
      if (hasCustomWeight) {
        rootProps.push(`  --ag-cs-fw-base: ${ladder.base};`);
        rootProps.push(`  --ag-cs-fw-medium: ${ladder.medium};`);
        rootProps.push(`  --ag-cs-fw-semibold: ${ladder.semibold};`);
        rootProps.push(`  --ag-cs-fw-bold: ${ladder.bold};`);
      }
      blocks.push(`html, body {\n${rootProps.join('\n')}\n}`);
      if (stack) {
        blocks.push(`html, body {\n  font-family: var(--font-sans) !important;\n  font-synthesis: weight style;\n}`);
      }
      if (hasCustomWeight) {
        blocks.push(
          `body {\n  font-weight: var(--ag-cs-fw-base) !important;\n}\n` +
          `h1, h2, h3, h4 {\n  font-weight: var(--ag-cs-fw-semibold) !important;\n}\n` +
          `strong, b {\n  font-weight: var(--ag-cs-fw-bold) !important;\n}`
        );
      }
      return blocks.join('\n\n');
    }

    // Default scope: 'host' (Antigravity main Electron window)
    const rootSelectors = [
      'html[data-ag-cs-style][data-ag-cs-font]',
      'html[data-ag-cs-style][data-ag-cs-font][data-ag-cs-ui="apple"]',
      'html[data-ag-cs-style][data-ag-cs-font] body',
      'html[data-ag-cs-style][data-ag-cs-font][data-ag-cs-ui="apple"] body',
    ].join(',\n');

    const rootProps = [];
    if (stack) {
      rootProps.push(`  --font-sans: ${stack} !important;`);
      rootProps.push(`  --ag-cs-font-family: ${stack};`);
      rootProps.push('  font-family: var(--font-sans) !important;');
      rootProps.push('  font-synthesis: weight style;');
    }
    if (hasCustomWeight) {
      rootProps.push(`  --ag-cs-fw-base: ${ladder.base};`);
      rootProps.push(`  --ag-cs-fw-medium: ${ladder.medium};`);
      rootProps.push(`  --ag-cs-fw-semibold: ${ladder.semibold};`);
      rootProps.push(`  --ag-cs-fw-bold: ${ladder.bold};`);
      if (isLightWeight) {
        rootProps.push('  -webkit-font-smoothing: antialiased;');
        rootProps.push('  -moz-osx-font-smoothing: grayscale;');
      }
    }
    blocks.push(`${rootSelectors} {\n${rootProps.join('\n')}\n}`);

    if (stack) {
      blocks.push(
        `html[data-ag-cs-style][data-ag-cs-font] button:not(.codicon),\n` +
        `html[data-ag-cs-style][data-ag-cs-font] input:not(.font-mono),\n` +
        `html[data-ag-cs-style][data-ag-cs-font] textarea:not(.font-mono),\n` +
        `html[data-ag-cs-style][data-ag-cs-font] [data-testid="agent-input-box"] [contenteditable="true"],\n` +
        `html[data-ag-cs-style][data-ag-cs-font] [data-testid="agent-response"] :not(code):not(pre):not(kbd):not(samp):not(.font-mono):not(.codicon),\n` +
        `html[data-ag-cs-style][data-ag-cs-font] [data-testid="planner-response-text"] :not(code):not(pre):not(kbd):not(samp):not(.font-mono):not(.codicon),\n` +
        `html[data-ag-cs-style][data-ag-cs-font] [data-testid="user-message-bubble"] :not(code):not(pre):not(kbd):not(samp):not(.font-mono):not(.codicon) {\n` +
        `  font-family: var(--font-sans);\n}`
      );
    }

    if (hasCustomWeight) {
      const varBase = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.base};` : '';
      const varMed = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.medium};` : '';
      const varSemi = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.semibold};` : '';
      const varBold = isVariableImported ? `\n  font-variation-settings: "wght" ${ladder.bold};` : '';

      blocks.push(
        `html[data-ag-cs-style][data-ag-cs-fw] body,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="agent-response"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="planner-response-text"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="planner-response-text"] p,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="planner-response-text"] li,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="user-message-bubble"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] .agy-user-bubble,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="agent-input-box"] [contenteditable="true"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="conversation-row-sidebar"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] .ag-cs-home-panel {\n` +
        `  font-weight: var(--ag-cs-fw-base) !important;${varBase}\n}`
      );

      blocks.push(
        `html[data-ag-cs-style][data-ag-cs-fw] .font-medium,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="conversation-row-sidebar"][data-selected="true"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="conversation-row-sidebar"][data-ag-cs-sb-active="1"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] button[data-testid="project-header"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw][data-ag-cs-ui="apple"][data-ag-cs-sidebar="on"] [data-testid="conversation-row-sidebar"][data-selected="true"],\n` +
        `html[data-ag-cs-style][data-ag-cs-fw][data-ag-cs-ui="apple"][data-ag-cs-sidebar="on"] [data-testid="conversation-row-sidebar"][data-ag-cs-sb-active="1"] {\n` +
        `  font-weight: var(--ag-cs-fw-medium) !important;${varMed}\n}`
      );

      blocks.push(
        `html[data-ag-cs-style][data-ag-cs-fw] h1,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] h2,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] h3,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] h4,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] .font-semibold,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] [data-testid="home-greeting"] h1,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw][data-ag-cs-ui="apple"] [data-testid="home-greeting"] h1 {\n` +
        `  font-weight: var(--ag-cs-fw-semibold) !important;${varSemi}\n}`
      );

      blocks.push(
        `html[data-ag-cs-style][data-ag-cs-fw] strong,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] b,\n` +
        `html[data-ag-cs-style][data-ag-cs-fw] .font-bold {\n` +
        `  font-weight: var(--ag-cs-fw-bold) !important;${varBold}\n}`
      );
    }

    return blocks.join('\n\n');
  }

  function removeFontStyle(doc, styleId = FONT_STYLE_ID) {
    if (!doc || typeof doc.getElementById !== 'function') return;
    const el = doc.getElementById(styleId);
    if (el && typeof el.remove === 'function') el.remove();
  }

  function syncFontStyleEl(doc, css, styleId = FONT_STYLE_ID) {
    if (!doc) return '';
    if (!css) {
      removeFontStyle(doc, styleId);
      return '';
    }
    const targetParent = doc.head || doc.documentElement;
    if (!targetParent) return css;
    let style = typeof doc.getElementById === 'function' ? doc.getElementById(styleId) : null;
    if (!style) {
      style = doc.createElement('style');
      style.id = styleId;
    }
    if (style.textContent !== css) style.textContent = css;
    if (style.parentNode !== targetParent || targetParent.lastElementChild !== style) {
      targetParent.appendChild(style);
    }
    return css;
  }

  function syncSidecarFont(doc, cfg) {
    if (!doc) return '';
    const css = buildFontCss(cfg, null, { scope: 'sidecar' });
    return syncFontStyleEl(doc, css, FONT_STYLE_ID);
  }

  function decodeBase64ToUint8(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function concatUint8Arrays(chunks) {
    let total = 0;
    for (const c of chunks) total += c.byteLength;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.byteLength;
    }
    return out;
  }

  function buildFontUrlCandidates(meta) {
    if (!meta || typeof meta !== 'object') return [];
    const sources = [];
    const proto = typeof location !== 'undefined' ? String(location.protocol || '') : '';
    if (proto === 'vscode-file:' && meta.vscodeUri) {
      sources.push(meta.vscodeUri);
    }
    if (meta.httpUrl) {
      sources.push(meta.httpUrl);
    }
    if (proto !== 'vscode-file:' && meta.vscodeUri) {
      sources.push(meta.vscodeUri);
    }
    return sources;
  }

  async function loadFontFaceWithFallback(doc, meta, opts = {}) {
    if (!doc || !meta || !meta.family || !SAFE_FAMILY_ID_RE.test(meta.family)) return null;
    const FontFaceCtor = opts.FontFaceCtor || (typeof FontFace !== 'undefined' ? FontFace : null);
    const fontsSet = doc.fonts;
    if (typeof FontFaceCtor !== 'function' || !fontsSet || typeof fontsSet.add !== 'function') {
      return null;
    }

    const descriptors = {
      weight: meta.isVariable ? '100 900' : '400',
      style: 'normal',
      display: 'swap',
    };

    const urls = buildFontUrlCandidates(meta);
    for (const url of urls) {
      if (opts.isStale && opts.isStale()) return null;
      try {
        const formatPart = meta.format ? ` format("${meta.format}")` : '';
        const face = new FontFaceCtor(meta.family, `url("${url}")${formatPart}`, descriptors);
        const loaded = await face.load();
        if (opts.isStale && opts.isStale()) return null;
        fontsSet.add(loaded || face);
        return loaded || face;
      } catch {}
    }

    if (typeof opts.loadBytesFallback === 'function') {
      if (opts.isStale && opts.isStale()) return null;
      try {
        const bytes = await opts.loadBytesFallback();
        if (!bytes || bytes.byteLength === 0 || (opts.isStale && opts.isStale())) return null;
        const face = new FontFaceCtor(meta.family, bytes, descriptors);
        const loaded = await face.load();
        if (opts.isStale && opts.isStale()) return null;
        fontsSet.add(loaded || face);
        return loaded || face;
      } catch {}
    }
    return null;
  }

  function create(ctx) {
    let metaOverride = null;
    let activeFace = null;
    let activeFaceKey = '';
    let loadSerial = 0;

    const pendingChunks = new Map();
    if (typeof window !== 'undefined') {
      window.__agCsFontChunkReply = (reqId, res) => {
        const entry = pendingChunks.get(reqId);
        if (!entry) return;
        pendingChunks.delete(reqId);
        clearTimeout(entry.timer);
        entry.resolve(res);
      };
    }

    function requestChunkOverCdp(bindingName, file, offset) {
      return new Promise((resolveReq) => {
        const send = bindingName && typeof window !== 'undefined' ? window[bindingName] : null;
        if (typeof send !== 'function') {
          resolveReq({ ok: false, error: 'CDP binding unavailable' });
          return;
        }
        const reqId = `fn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        const timer = setTimeout(() => {
          pendingChunks.delete(reqId);
          resolveReq({ ok: false, error: 'CDP font chunk timeout' });
        }, 8000);
        pendingChunks.set(reqId, { resolve: resolveReq, timer });
        try {
          send(JSON.stringify({ key: '__fontRead', value: { reqId, file, offset, length: CHUNK_SIZE } }));
        } catch {
          pendingChunks.delete(reqId);
          clearTimeout(timer);
          resolveReq({ ok: false, error: 'CDP send failed' });
        }
      });
    }

    async function loadBytesOverCdp(file, bindingName, serial) {
      const chunks = [];
      let offset = 0;
      while (true) {
        if (serial !== loadSerial || ctx.isDestroyed()) return null;
        const res = await requestChunkOverCdp(bindingName, file, offset);
        if (!res || !res.ok) return null;
        if (res.base64) chunks.push(decodeBase64ToUint8(res.base64));
        if (res.eof) break;
        offset = Number(res.nextOffset) || offset + CHUNK_SIZE;
      }
      if (serial !== loadSerial || ctx.isDestroyed() || chunks.length === 0) return null;
      return concatUint8Arrays(chunks);
    }

    function clearActiveFace() {
      if (activeFace && typeof document !== 'undefined' && document.fonts && typeof document.fonts.delete === 'function') {
        try {
          document.fonts.delete(activeFace);
        } catch {}
      }
      activeFace = null;
      activeFaceKey = '';
    }

    function syncAttrs(cfg, stack) {
      const html = typeof document !== 'undefined' ? document.documentElement : null;
      if (!html) return;
      const preset = normalizeFontPreset(cfg?.fontPreset);
      const weightId = normalizeFontWeight(cfg?.fontWeight);
      if (stack) {
        if (html.getAttribute('data-ag-cs-font') !== preset) html.setAttribute('data-ag-cs-font', preset);
      } else if (html.hasAttribute('data-ag-cs-font')) {
        html.removeAttribute('data-ag-cs-font');
      }
      if (weightId !== 'normal') {
        if (html.getAttribute('data-ag-cs-fw') !== weightId) html.setAttribute('data-ag-cs-fw', weightId);
      } else if (html.hasAttribute('data-ag-cs-fw')) {
        html.removeAttribute('data-ag-cs-fw');
      }
    }

    function sync() {
      if (ctx.isDestroyed() || typeof document === 'undefined') return;
      const cfg = ctx.getCfg() || {};
      const preset = normalizeFontPreset(cfg.fontPreset);
      const meta = metaOverride || globalThis.__agCsFontMeta || null;
      const activeFile = String(cfg.fontFile || '').trim();
      const hasValidImported = Boolean(
        preset === 'imported' &&
        activeFile &&
        meta &&
        meta.file === activeFile &&
        meta.family &&
        SAFE_FAMILY_ID_RE.test(meta.family)
      );

      if (!hasValidImported) {
        if (activeFace || activeFaceKey) {
          loadSerial += 1;
          clearActiveFace();
        }
      } else {
        const nextKey = `${meta.file}|${meta.mtimeMs || 0}|${meta.httpUrl || ''}|${meta.isVariable ? 1 : 0}`;
        if (nextKey !== activeFaceKey) {
          const serial = ++loadSerial;
          clearActiveFace();
          activeFaceKey = nextKey;
          void loadFontFaceWithFallback(document, meta, {
            isStale: () => serial !== loadSerial || ctx.isDestroyed(),
            loadBytesFallback: () => loadBytesOverCdp(meta.file, cfg.binding, serial),
          }).then((face) => {
            if (face && serial === loadSerial && !ctx.isDestroyed()) {
              activeFace = face;
            }
          });
        }
      }

      const stack = resolveFontStack(cfg, hasValidImported ? meta : null);
      syncAttrs(cfg, stack);
      const css = buildFontCss(cfg, hasValidImported ? meta : null, { scope: 'host' });
      syncFontStyleEl(document, css, FONT_STYLE_ID);
    }

    function onFontMeta(meta) {
      metaOverride = meta || null;
      sync();
    }

    function destroy() {
      loadSerial += 1;
      for (const entry of pendingChunks.values()) {
        clearTimeout(entry.timer);
      }
      pendingChunks.clear();
      clearActiveFace();
      if (typeof document !== 'undefined') {
        removeFontStyle(document, FONT_STYLE_ID);
        const html = document.documentElement;
        if (html) {
          html.removeAttribute('data-ag-cs-font');
          html.removeAttribute('data-ag-cs-fw');
        }
      }
    }

    return {
      ownSelector: `#${FONT_STYLE_ID}`,
      sync,
      onFontMeta,
      destroy,
    };
  }

  return {
    FONT_STYLE_ID,
    PANEL_FONT_STYLE_ID,
    FONT_PRESET_IDS,
    FONT_PRESETS,
    FONT_WEIGHT_IDS,
    FONT_WEIGHT_LADDER,
    normalizeFontPreset,
    normalizeFontWeight,
    sanitizeFontFamilyInput,
    resolveFontStack,
    buildFontCss,
    removeFontStyle,
    syncFontStyleEl,
    syncSidecarFont,
    loadFontFaceWithFallback,
    create,
  };
});
