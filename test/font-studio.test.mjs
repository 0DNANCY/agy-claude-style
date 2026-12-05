import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createFontStore } from '../sidecars/panel/lib/font-store.mjs';
import { collectPluginPayloadFiles } from '../scripts/build-common.mjs';

const require = createRequire(import.meta.url);
const cdp = require('../cdp.js');
const fontServer = require('../font-server.js');
const fontEngine = require('../features/font-engine.js');

function encodeUtf16Be(str) {
  const le = Buffer.from(str, 'utf16le');
  const be = Buffer.allocUnsafe(le.length);
  for (let i = 0; i < le.length; i += 2) {
    be[i] = le[i + 1];
    be[i + 1] = le[i];
  }
  return be;
}

function buildMinimalSfnt({
  sig = Buffer.from([0x00, 0x01, 0x00, 0x00]),
  family = 'Mock Studio Sans',
  subfamily = 'Regular',
  weightClass = 400,
  variable = false,
} = {}) {
  const tables = [];

  // Build OS/2 table (at least 6 bytes: version + xAvgCharWidth + usWeightClass)
  const os2 = Buffer.alloc(8);
  os2.writeUInt16BE(4, 0);
  os2.writeUInt16BE(500, 2);
  os2.writeUInt16BE(weightClass, 4);
  tables.push({ tag: 'OS/2', data: os2 });

  // Build name table with platformID=3 (Windows), encodingID=1 (UTF-16BE), languageID=0x0409
  const famBuf = encodeUtf16Be(family);
  const subBuf = encodeUtf16Be(subfamily);
  const stringStorage = Buffer.concat([famBuf, subBuf]);
  const nameHeader = Buffer.alloc(6 + 2 * 12);
  nameHeader.writeUInt16BE(0, 0); // format
  nameHeader.writeUInt16BE(2, 2); // count
  nameHeader.writeUInt16BE(nameHeader.length, 4); // stringOffset
  // Record 0: nameID=1 (family)
  nameHeader.writeUInt16BE(3, 6);
  nameHeader.writeUInt16BE(1, 8);
  nameHeader.writeUInt16BE(0x0409, 10);
  nameHeader.writeUInt16BE(1, 12);
  nameHeader.writeUInt16BE(famBuf.length, 14);
  nameHeader.writeUInt16BE(0, 16);
  // Record 1: nameID=2 (subfamily)
  nameHeader.writeUInt16BE(3, 18);
  nameHeader.writeUInt16BE(1, 20);
  nameHeader.writeUInt16BE(0x0409, 22);
  nameHeader.writeUInt16BE(2, 24);
  nameHeader.writeUInt16BE(subBuf.length, 26);
  nameHeader.writeUInt16BE(famBuf.length, 28);
  tables.push({ tag: 'name', data: Buffer.concat([nameHeader, stringStorage]) });

  if (variable) {
    tables.push({ tag: 'fvar', data: Buffer.alloc(16) });
  }

  const headerSize = 12 + tables.length * 16;
  const header = Buffer.alloc(headerSize);
  sig.copy(header, 0);
  header.writeUInt16BE(tables.length, 4);

  let offset = headerSize;
  const bodyParts = [];
  tables.forEach((tbl, idx) => {
    const recOff = 12 + idx * 16;
    Buffer.from(tbl.tag, 'ascii').copy(header, recOff);
    header.writeUInt32BE(0, recOff + 4);
    header.writeUInt32BE(offset, recOff + 8);
    header.writeUInt32BE(tbl.data.length, recOff + 12);
    bodyParts.push(tbl.data);
    offset += tbl.data.length;
  });

  return Buffer.concat([header, ...bodyParts]);
}

function buildMinimalWoff2({ variable = false } = {}) {
  const hdr = Buffer.alloc(48);
  Buffer.from('wOF2', 'ascii').copy(hdr, 0);
  hdr.writeUInt16BE(variable ? 2 : 1, 12); // numTables
  // Entry 0: known tag index 1 (head), origLength=54
  const entry0 = Buffer.from([1, 54]);
  if (!variable) return Buffer.concat([hdr, entry0, Buffer.alloc(16)]);
  // Entry 1: arbitrary tag index 63 ('fvar'), origLength=32
  const entry1 = Buffer.concat([Buffer.from([63]), Buffer.from('fvar', 'ascii'), Buffer.from([32])]);
  return Buffer.concat([hdr, entry0, entry1, Buffer.alloc(16)]);
}

const STATIC_TTF = buildMinimalSfnt({ family: 'Mock Studio Sans', subfamily: 'Light', weightClass: 300, variable: false });
const VARIABLE_OTF = buildMinimalSfnt({
  sig: Buffer.from('OTTO', 'ascii'),
  family: 'Mock Variable UI',
  subfamily: 'Regular',
  weightClass: 400,
  variable: true,
});
const WOFF1_MAGIC = Buffer.concat([Buffer.from('wOFF', 'ascii'), Buffer.alloc(44)]);
const VARIABLE_WOFF2 = buildMinimalWoff2({ variable: true });
const STATIC_WOFF2 = buildMinimalWoff2({ variable: false });

test('cdp.js validates font settings, guards host-only fontFile, keeps refresh < 2048 bytes, and packages font assets', () => {
  assert.equal(cdp.DEFAULT_CONFIG.fontPreset, 'default');
  assert.equal(cdp.DEFAULT_CONFIG.fontCustomName, '');
  assert.equal(cdp.DEFAULT_CONFIG.fontFile, '');
  assert.equal(cdp.DEFAULT_CONFIG.fontWeight, 'normal');

  for (const p of ['default', 'system', 'pingfang', 'noto-sans', 'lxgw', 'harmony', 'serif', 'custom-name', 'imported']) {
    assert.equal(cdp.validateConfigSetting('fontPreset', p), true, `Expected valid fontPreset ${p}`);
  }
  assert.equal(cdp.validateConfigSetting('fontPreset', 'comic-sans-bad'), false);

  for (const w of ['thin', 'light', 'normal', 'medium', 'semibold', 'bold']) {
    assert.equal(cdp.validateConfigSetting('fontWeight', w), true, `Expected valid fontWeight ${w}`);
  }
  assert.equal(cdp.validateConfigSetting('fontWeight', '900'), false);

  assert.equal(cdp.validateConfigSetting('fontCustomName', 'LXGW WenKai, Microsoft YaHei UI'), true);
  assert.equal(cdp.validateConfigSetting('fontCustomName', 'Inter; body{display:none}'), false);
  assert.equal(cdp.validateConfigSetting('fontCustomName', 'url(https://evil.example/a.ttf)'), false);

  assert.equal(cdp.validateConfigSetting('fontFile', 'font-abc123-demo.woff2'), true);
  assert.equal(cdp.validateConfigSetting('fontFile', '../secret.ttf'), false);
  assert.equal(cdp.validateConfigSetting('fontFile', 'evil.png'), false);

  assert.equal(cdp.isRendererConfigKey('fontFile'), false);
  assert.equal(cdp.isRendererConfigKey('fontWeight'), true);
  assert.equal(cdp.isRendererConfigKey('fontPreset'), true);
  assert.equal(cdp.isRendererConfigKey('fontCustomName'), true);

  assert.ok(cdp.RUNTIME_PARTS.includes('features/font-engine.js'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('ag-claude-style-font-vars'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-cs-font'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('data-ag-cs-fw'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('__agCsFontEngine'));
  assert.ok(cdp.REMOVE_EXPRESSION.includes('__agCsFontMeta'));

  const hash = cdp.computeHash(cdp.readRuntimeBundle());
  const populatedRefresh = cdp.buildRefreshExpression(
    {
      ...cdp.DEFAULT_CONFIG,
      palette: 'custom',
      customTheme: {
        base: 'catppuccin',
        mode: 'dark',
        accent: '#cba6f7',
        canvas: '#1e1e2e',
        sidebar: '#181825',
        composer: '#11111b',
        bubble: '#313244',
        fg: '#cdd6f4',
        mutedFg: '#a6adc8',
        border: '#313244',
      },
      wpMode: 'global',
      wpFile: 'wp-sample-loop.mp4',
      fontPreset: 'imported',
      fontCustomName: 'LXGW WenKai',
      fontFile: 'font-sample-studio.woff2',
      fontWeight: 'light',
    },
    hash
  );
  assert.ok(populatedRefresh.length < 2048, `Populated refresh payload exceeded 2KB: ${populatedRefresh.length}`);

  const payloadNames = new Set(collectPluginPayloadFiles().map((e) => e.name));
  assert.ok(payloadNames.has('font-server.js'));
  assert.ok(payloadNames.has('features/font-engine.js'));
  assert.ok(payloadNames.has('sidecars/panel/lib/font-store.mjs'));
});

test('font-server validates magic bytes, parses SFNT/WOFF2 metadata, and serves CORS font streams with token auth', async () => {
  assert.equal(fontServer.detectFontAsset(STATIC_TTF, '.ttf').format, 'truetype');
  assert.equal(fontServer.detectFontAsset(VARIABLE_OTF, '.otf').format, 'opentype');
  assert.equal(fontServer.detectFontAsset(WOFF1_MAGIC, '.woff').format, 'woff');
  assert.equal(fontServer.detectFontAsset(VARIABLE_WOFF2, '.woff2').format, 'woff2');

  // Spoofed extension must fail
  assert.equal(fontServer.detectFontAsset(Buffer.from('<html>not a font</html>'), '.ttf').ok, false);
  assert.equal(fontServer.detectFontAsset(STATIC_TTF, '.woff2').ok, false);

  const staticMeta = fontServer.inspectFontMetadata(STATIC_TTF, '.ttf', 'font-abc-123-demo.ttf');
  assert.equal(staticMeta.displayName, 'Mock Studio Sans');
  assert.equal(staticMeta.subfamily, 'Light');
  assert.equal(staticMeta.weightClass, 300);
  assert.equal(staticMeta.isVariable, false);

  const varOtfMeta = fontServer.inspectFontMetadata(VARIABLE_OTF, '.otf', 'font-abc-123-var.otf');
  assert.equal(varOtfMeta.displayName, 'Mock Variable UI');
  assert.equal(varOtfMeta.isVariable, true);

  const varWoff2Meta = fontServer.inspectFontMetadata(VARIABLE_WOFF2, '.woff2', 'font-abc-123-sans.woff2');
  assert.equal(varWoff2Meta.isVariable, true);
  const staticWoff2Meta = fontServer.inspectFontMetadata(STATIC_WOFF2, '.woff2', 'font-abc-123-sans.woff2');
  assert.equal(staticWoff2Meta.isVariable, false);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cs-font-srv-'));
  const srv = fontServer.createFontAssetServer({ fontsDir: tmpDir });
  try {
    fs.writeFileSync(path.join(tmpDir, 'font-demo.ttf'), STATIC_TTF);
    const info = await srv.ensureStarted();
    const meta = srv.resolveActiveMeta('font-demo.ttf');
    assert.ok(meta.httpUrl.startsWith(`http://127.0.0.1:${info.port}/ag-cs-font/${info.token}/`));
    assert.equal(meta.displayName, 'Mock Studio Sans');
    assert.equal(meta.weightClass, 300);
    assert.equal(meta.isVariable, false);
    assert.match(meta.family, /^AGYCSFont_[0-9a-f]{12}$/);

    const forbidden = await fetch(`http://127.0.0.1:${info.port}/ag-cs-font/wrongtoken/font-demo.ttf`);
    assert.equal(forbidden.status, 403);

    const okRes = await fetch(meta.httpUrl);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.headers.get('content-type'), 'font/ttf');
    assert.equal(okRes.headers.get('access-control-allow-origin'), '*');
    const received = Buffer.from(await okRes.arrayBuffer());
    assert.equal(received.equals(STATIC_TTF), true);
  } finally {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('font-store supports chunked upload, quoted path import, metadata listing, and safe deletion', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cs-font-store-'));
  const srcDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cs-font-src-'));
  try {
    const store = createFontStore({ fontsDir: tmpDir });
    const half = Math.floor(STATIC_TTF.length / 2);

    const r1 = store.uploadChunk({
      uploadId: 'fn_up_01',
      index: 0,
      total: 2,
      fileName: 'My Studio Font.ttf',
      chunkBase64: STATIC_TTF.subarray(0, half).toString('base64'),
    });
    assert.equal(r1.done, false);

    const r2 = store.uploadChunk({
      uploadId: 'fn_up_01',
      index: 1,
      total: 2,
      fileName: 'My Studio Font.ttf',
      chunkBase64: STATIC_TTF.subarray(half).toString('base64'),
    });
    assert.equal(r2.done, true);
    assert.equal(r2.item.displayName, 'Mock Studio Sans');
    assert.equal(r2.item.weightClass, 300);
    assert.equal(fs.readFileSync(path.join(tmpDir, r2.item.name)).equals(STATIC_TTF), true);

    const extOtf = path.join(srcDir, 'VarFont.otf');
    fs.writeFileSync(extOtf, VARIABLE_OTF);
    const imp = store.importFromPath(`"${extOtf}"`);
    assert.equal(imp.item.displayName, 'Mock Variable UI');
    assert.equal(imp.item.isVariable, true);

    assert.throws(() => store.uploadChunk({
      uploadId: 'fn_bad_01',
      index: 0,
      total: 1,
      fileName: 'fake.ttf',
      chunkBase64: Buffer.from('not-a-font').toString('base64'),
    }));

    const items = store.list();
    assert.equal(items.length, 2);

    const del = store.remove(r2.item.name);
    assert.equal(del.deleted, true);
    assert.equal(store.list().length, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.rmSync(srcDir, { recursive: true, force: true });
  }
});

test('font-engine builds hierarchical weight CSS, protects monospace/icons, and falls back to CDP ArrayBuffer FontFace', async () => {
  // Default + normal emits zero CSS overhead
  assert.equal(fontEngine.buildFontCss({ fontPreset: 'default', fontWeight: 'normal' }, null, { scope: 'host' }), '');

  // Light weight + Apple override + monospace protection
  const lightHostCss = fontEngine.buildFontCss(
    { fontPreset: 'lxgw', fontWeight: 'light' },
    null,
    { scope: 'host' }
  );
  assert.ok(lightHostCss.includes('html[data-ag-cs-style][data-ag-cs-font][data-ag-cs-ui="apple"]'));
  assert.ok(lightHostCss.includes('"LXGW WenKai"'));
  assert.ok(lightHostCss.includes('--ag-cs-fw-base: 300;'));
  assert.ok(lightHostCss.includes('--ag-cs-fw-semibold: 500;'));
  assert.ok(lightHostCss.includes('--ag-cs-fw-bold: 600;'));
  assert.ok(lightHostCss.includes(':not(code):not(pre):not(kbd):not(samp):not(.font-mono):not(.codicon)'));

  // Variable imported font emits font-variation-settings for panel & host
  const varMeta = { file: 'font-var.otf', family: 'AGYCSFont_abcdef123456', isVariable: true, format: 'opentype' };
  const panelVarCss = fontEngine.buildFontCss(
    { fontPreset: 'imported', fontFile: 'font-var.otf', fontWeight: 'bold' },
    varMeta,
    { scope: 'panel' }
  );
  assert.ok(panelVarCss.includes('"AGYCSFont_abcdef123456"'));
  assert.ok(panelVarCss.includes('--ag-cs-fw-base: 700;'));
  assert.ok(panelVarCss.includes('font-variation-settings: "wght" 700;'));

  // Custom family sanitizer blocks injection characters
  assert.equal(fontEngine.sanitizeFontFamilyInput('Inter; } body { display: none'), '"Inter body display: none"');

  // Simulate feature mount with URL load failure -> automatic CDP ArrayBuffer fallback
  const src = fs.readFileSync(new URL('../features/font-engine.js', import.meta.url), 'utf8');
  const attrs = new Map();
  const styles = new Map();
  const addedFaces = new Set();
  const faceAttempts = [];

  const head = {
    children: [],
    get lastElementChild() { return this.children[this.children.length - 1] || null; },
    appendChild(el) {
      if (el.parentNode) {
        const idx = el.parentNode.children.indexOf(el);
        if (idx >= 0) el.parentNode.children.splice(idx, 1);
      }
      el.parentNode = this;
      this.children.push(el);
      if (el.id) styles.set(el.id, el);
      return el;
    },
  };
  const html = {
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    hasAttribute(k) { return attrs.has(k); },
    removeAttribute(k) { attrs.delete(k); },
  };
  const doc = {
    documentElement: html,
    head,
    fonts: {
      add(f) { addedFaces.add(f); },
      delete(f) { addedFaces.delete(f); },
    },
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        id: '',
        textContent: '',
        parentNode: null,
        remove() {
          if (this.parentNode) {
            const idx = this.parentNode.children.indexOf(this);
            if (idx >= 0) this.parentNode.children.splice(idx, 1);
            this.parentNode = null;
          }
          if (this.id) styles.delete(this.id);
        },
      };
    },
    getElementById(id) { return styles.get(id) || null; },
  };

  class FakeFontFace {
    constructor(family, source, descriptors) {
      this.family = family;
      this.source = source;
      this.descriptors = descriptors;
    }
    async load() {
      faceAttempts.push({ family: this.family, isBytes: this.source instanceof Uint8Array, descriptors: this.descriptors });
      // Simulate CSP blocking URL source, while ArrayBuffer/Uint8Array succeeds
      if (typeof this.source === 'string') {
        throw new Error('Blocked by CSP font-src');
      }
      return this;
    }
  }

  const sandbox = {
    document: doc,
    window: {},
    location: { protocol: 'https:' },
    FontFace: FakeFontFace,
    Uint8Array,
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    setTimeout,
    clearTimeout,
    Promise,
    Map,
    Set,
    Date,
    Math,
    JSON,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.__agClaudeStyleSetting = (raw) => {
    const { key, value } = JSON.parse(raw);
    if (key === '__fontRead') {
      queueMicrotask(() => {
        sandbox.__agCsFontChunkReply(value.reqId, {
          ok: true,
          base64: STATIC_TTF.toString('base64'),
          offset: 0,
          nextOffset: STATIC_TTF.length,
          totalSize: STATIC_TTF.length,
          mime: 'font/ttf',
          eof: true,
        });
      });
    }
  };

  vm.runInNewContext(src, sandbox);

  const cfg = {
    binding: '__agClaudeStyleSetting',
    fontPreset: 'imported',
    fontFile: 'font-demo.ttf',
    fontWeight: 'medium',
  };
  sandbox.__agCsFontMeta = {
    file: 'font-demo.ttf',
    family: 'AGYCSFont_112233445566',
    isVariable: false,
    format: 'truetype',
    mtimeMs: 99,
    httpUrl: 'http://127.0.0.1:45679/ag-cs-font/tok/font-demo.ttf',
  };

  const inst = sandbox.__agCsFeatures.fontEngine.create({
    getCfg: () => cfg,
    isDestroyed: () => false,
  });

  inst.sync();
  await new Promise((r) => setTimeout(r, 30));

  assert.equal(attrs.get('data-ag-cs-font'), 'imported');
  assert.equal(attrs.get('data-ag-cs-fw'), 'medium');
  assert.ok(styles.get('ag-claude-style-font-vars')?.textContent.includes('AGYCSFont_112233445566'));
  assert.equal(faceAttempts.length, 2);
  assert.equal(faceAttempts[0].isBytes, false);
  assert.equal(faceAttempts[1].isBytes, true);
  assert.equal(faceAttempts[1].descriptors.weight, '400');
  assert.equal(addedFaces.size, 1);

  inst.destroy();
  assert.equal(addedFaces.size, 0);
  assert.equal(styles.has('ag-claude-style-font-vars'), false);
  assert.equal(attrs.has('data-ag-cs-font'), false);
  assert.equal(attrs.has('data-ag-cs-fw'), false);
});

test('panel server, HTML, control-tab, and updater wire Typography Studio and preserve fonts directory', () => {
  const mainSrc = fs.readFileSync(new URL('../sidecars/panel/main.mjs', import.meta.url), 'utf8');
  const htmlSrc = fs.readFileSync(new URL('../sidecars/panel/index.html', import.meta.url), 'utf8');
  const controlSrc = fs.readFileSync(new URL('../sidecars/panel/ui/control-tab.js', import.meta.url), 'utf8');
  const updaterSrc = fs.readFileSync(new URL('../sidecars/panel/lib/updater.mjs', import.meta.url), 'utf8');

  assert.ok(mainSrc.includes("'/ui/font-engine.js'"));
  assert.ok(mainSrc.includes("'/api/font/list'"));
  assert.ok(mainSrc.includes("'/api/font/upload-chunk'"));
  assert.ok(mainSrc.includes("'/api/font/import-path'"));
  assert.ok(mainSrc.includes("'/api/font/delete'"));
  assert.ok(mainSrc.includes("'/api/font/read-chunk'"));

  assert.ok(htmlSrc.includes('/ui/font-engine.js'));
  assert.ok(htmlSrc.includes('syncPanelTypography'));
  assert.ok(htmlSrc.includes('ensurePanelFontLoaded'));

  assert.ok(controlSrc.includes('card-font-studio'));
  assert.ok(controlSrc.includes('buildFontStudioCard'));
  assert.ok(controlSrc.includes('data-font-weight-opt'));
  assert.ok(controlSrc.includes('data-font-preset-opt'));

  assert.ok(updaterSrc.includes("'fonts'"));
});
