// Loopback font asset server, magic-byte validator, and zero-dependency binary metadata parser
// for AGY Claude Style custom imported fonts (.ttf / .otf / .woff2 / .woff).
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const zlib = require('node:zlib');

const MAX_FONT_BYTES = 32 * 1024 * 1024; // 32 MB (supports large CJK variable fonts)

const FONT_MIME_BY_EXT = {
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const FONT_FORMAT_BY_EXT = {
  '.ttf': 'truetype',
  '.otf': 'opentype',
  '.woff2': 'woff2',
  '.woff': 'woff',
};

const SAFE_FONT_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

function isSafeFontFileName(name) {
  const s = String(name || '').trim();
  if (!s || s.includes('..') || s.includes('/') || s.includes('\\')) return false;
  if (!SAFE_FONT_NAME_RE.test(s)) return false;
  const ext = path.extname(s).toLowerCase();
  return Boolean(FONT_MIME_BY_EXT[ext]);
}

function detectFontAsset(headBuf, extInput) {
  const ext = String(extInput || '').toLowerCase();
  const mime = FONT_MIME_BY_EXT[ext];
  const format = FONT_FORMAT_BY_EXT[ext];
  if (!mime || !format) {
    return { ok: false, error: `Unsupported font extension: ${ext || '(none)'}` };
  }
  const buf = Buffer.isBuffer(headBuf) ? headBuf : Buffer.from(headBuf || '');
  if (buf.length < 4) {
    return { ok: false, error: 'File is too small to be a valid font asset' };
  }

  const tag = buf.subarray(0, 4).toString('ascii');
  const isTrueTypeSig =
    (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) ||
    tag === 'true' ||
    tag === 'typ1';
  const isOpenTypeCffSig = tag === 'OTTO';

  let matched = false;
  if (ext === '.ttf') {
    matched = isTrueTypeSig;
  } else if (ext === '.otf') {
    matched = isOpenTypeCffSig || isTrueTypeSig;
  } else if (ext === '.woff') {
    matched = tag === 'wOFF';
  } else if (ext === '.woff2') {
    matched = tag === 'wOF2';
  }

  if (!matched) {
    return { ok: false, error: `File header does not match ${ext} font signature` };
  }
  return { ok: true, ext, mime, format };
}

function computeFontFamilyId(fileName) {
  const clean = String(fileName || '').trim();
  const digest = crypto.createHash('sha256').update(clean).digest('hex').slice(0, 12);
  return `AGYCSFont_${digest}`;
}

function deriveFallbackDisplayName(rawName) {
  const ext = path.extname(String(rawName || ''));
  let stem = path.basename(String(rawName || ''), ext);
  stem = stem.replace(/^font-[0-9a-z]+-[0-9a-z]{3}-/i, '');
  stem = stem.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return stem || 'Custom Font';
}

function inferWeightFromName(rawName) {
  const s = String(rawName || '').toLowerCase();
  if (/(^|[\s_-])(thin|hairline)([\s_-]|$)/.test(s)) return 200;
  if (/(^|[\s_-])(extralight|ultralight)([\s_-]|$)/.test(s)) return 200;
  if (/(^|[\s_-])light([\s_-]|$)/.test(s)) return 300;
  if (/(^|[\s_-])medium([\s_-]|$)/.test(s)) return 500;
  if (/(^|[\s_-])(semibold|demibold)([\s_-]|$)/.test(s)) return 600;
  if (/(^|[\s_-])(extrabold|ultrabold|heavy|black)([\s_-]|$)/.test(s)) return 800;
  if (/(^|[\s_-])bold([\s_-]|$)/.test(s)) return 700;
  return 400;
}

function inferVariableFromName(rawName) {
  const s = String(rawName || '');
  return /(?:^|[\s._-])(?:vf|var|variable)(?:[\s._-]|$)|\[wght\]/i.test(s);
}

function decodeUtf16Be(slice) {
  if (!slice || slice.length < 2) return '';
  const evenLen = slice.length - (slice.length % 2);
  const swapped = Buffer.allocUnsafe(evenLen);
  for (let i = 0; i < evenLen; i += 2) {
    swapped[i] = slice[i + 1];
    swapped[i + 1] = slice[i];
  }
  return swapped.toString('utf16le');
}

function cleanFontMetaText(str) {
  return String(str || '')
    .replace(/[\x00-\x1f\x7f]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

function parseNameTable(tableBuf) {
  if (!tableBuf || tableBuf.length < 6) return { family: '', subfamily: '' };
  const count = Math.min(tableBuf.readUInt16BE(2), 512);
  const stringOffset = tableBuf.readUInt16BE(4);
  if (stringOffset >= tableBuf.length) return { family: '', subfamily: '' };

  let bestFamily = { score: -1, text: '' };
  let bestSubfamily = { score: -1, text: '' };

  for (let i = 0; i < count; i += 1) {
    const recOff = 6 + i * 12;
    if (recOff + 12 > tableBuf.length) break;
    const platformID = tableBuf.readUInt16BE(recOff);
    const encodingID = tableBuf.readUInt16BE(recOff + 2);
    const languageID = tableBuf.readUInt16BE(recOff + 4);
    const nameID = tableBuf.readUInt16BE(recOff + 6);
    const strLen = tableBuf.readUInt16BE(recOff + 8);
    const strOff = tableBuf.readUInt16BE(recOff + 10);

    if (nameID !== 1 && nameID !== 2 && nameID !== 16 && nameID !== 17) continue;
    if (strLen === 0 || strLen > 512) continue;
    const start = stringOffset + strOff;
    const end = start + strLen;
    if (start < 0 || end > tableBuf.length) continue;

    let decoded = '';
    let baseScore = 0;
    if (platformID === 3 && (encodingID === 1 || encodingID === 10 || encodingID === 0)) {
      decoded = decodeUtf16Be(tableBuf.subarray(start, end));
      baseScore = languageID === 0x0804 || languageID === 0x0409 ? 100 : 80;
    } else if (platformID === 0) {
      decoded = decodeUtf16Be(tableBuf.subarray(start, end));
      baseScore = 70;
    } else if (platformID === 1 && encodingID === 0) {
      decoded = tableBuf.subarray(start, end).toString('latin1');
      baseScore = languageID === 0 ? 50 : 30;
    } else {
      continue;
    }

    const text = cleanFontMetaText(decoded);
    if (!text) continue;

    if (nameID === 16 || nameID === 1) {
      const score = baseScore + (nameID === 16 ? 25 : 0);
      if (score > bestFamily.score) bestFamily = { score, text };
    } else if (nameID === 17 || nameID === 2) {
      const score = baseScore + (nameID === 17 ? 25 : 0);
      if (score > bestSubfamily.score) bestSubfamily = { score, text };
    }
  }

  return { family: bestFamily.text, subfamily: bestSubfamily.text };
}

function parseOs2Weight(tableBuf) {
  if (!tableBuf || tableBuf.length < 6) return null;
  const w = tableBuf.readUInt16BE(4);
  if (w >= 100 && w <= 1000) return w;
  return null;
}

function inspectSfntTables(buf) {
  if (buf.length < 12) return null;
  const numTables = Math.min(buf.readUInt16BE(4), 256);
  let isVariable = false;
  let nameEntry = null;
  let os2Entry = null;
  for (let i = 0; i < numTables; i += 1) {
    const recOff = 12 + i * 16;
    if (recOff + 16 > buf.length) break;
    const tag = buf.subarray(recOff, recOff + 4).toString('ascii');
    const offset = buf.readUInt32BE(recOff + 8);
    const length = buf.readUInt32BE(recOff + 12);
    if (tag === 'fvar') isVariable = true;
    else if (tag === 'name') nameEntry = { offset, length };
    else if (tag === 'OS/2') os2Entry = { offset, length };
  }

  let family = '';
  let subfamily = '';
  if (nameEntry && nameEntry.length > 0 && nameEntry.length <= 1024 * 1024 && nameEntry.offset + nameEntry.length <= buf.length) {
    const parsed = parseNameTable(buf.subarray(nameEntry.offset, nameEntry.offset + nameEntry.length));
    family = parsed.family;
    subfamily = parsed.subfamily;
  }
  let weightClass = null;
  if (os2Entry && os2Entry.length >= 6 && os2Entry.offset + 6 <= buf.length) {
    weightClass = parseOs2Weight(buf.subarray(os2Entry.offset, os2Entry.offset + Math.min(os2Entry.length, 128)));
  }
  return { isVariable, family, subfamily, weightClass };
}

function readWoff1Table(buf, entry) {
  if (!entry || entry.compLength <= 0 || entry.origLength <= 0 || entry.origLength > 512 * 1024) return null;
  if (entry.offset + entry.compLength > buf.length) return null;
  const raw = buf.subarray(entry.offset, entry.offset + entry.compLength);
  if (entry.compLength === entry.origLength) return raw;
  try {
    return zlib.inflateSync(raw, { maxOutputLength: 512 * 1024 });
  } catch {
    return null;
  }
}

function inspectWoff1Tables(buf) {
  if (buf.length < 44) return null;
  const numTables = Math.min(buf.readUInt16BE(12), 256);
  let isVariable = false;
  let nameEntry = null;
  let os2Entry = null;
  for (let i = 0; i < numTables; i += 1) {
    const recOff = 44 + i * 20;
    if (recOff + 20 > buf.length) break;
    const tag = buf.subarray(recOff, recOff + 4).toString('ascii');
    const offset = buf.readUInt32BE(recOff + 4);
    const compLength = buf.readUInt32BE(recOff + 8);
    const origLength = buf.readUInt32BE(recOff + 12);
    if (tag === 'fvar') isVariable = true;
    else if (tag === 'name') nameEntry = { offset, compLength, origLength };
    else if (tag === 'OS/2') os2Entry = { offset, compLength, origLength };
  }

  let family = '';
  let subfamily = '';
  const nameBuf = readWoff1Table(buf, nameEntry);
  if (nameBuf) {
    const parsed = parseNameTable(nameBuf);
    family = parsed.family;
    subfamily = parsed.subfamily;
  }
  const os2Buf = readWoff1Table(buf, os2Entry);
  const weightClass = os2Buf ? parseOs2Weight(os2Buf) : null;
  return { isVariable, family, subfamily, weightClass };
}

function readUIntBase128(buf, state) {
  let accum = 0;
  for (let i = 0; i < 5; i += 1) {
    if (state.offset >= buf.length) return -1;
    const byte = buf[state.offset++];
    if (i === 0 && byte === 0x80) return -1;
    if ((accum & 0xfe000000) !== 0) return -1;
    accum = (accum << 7) | (byte & 0x7f);
    if ((byte & 0x80) === 0) return accum;
  }
  return -1;
}

function inspectWoff2Tables(buf) {
  if (buf.length < 48) return null;
  const numTables = Math.min(buf.readUInt16BE(12), 256);
  const state = { offset: 48 };
  let isVariable = false;
  for (let i = 0; i < numTables; i += 1) {
    if (state.offset >= buf.length) break;
    const flags = buf[state.offset++];
    const knownIdx = flags & 0x3f;
    const transformVer = (flags >> 6) & 0x03;
    if (knownIdx === 63) {
      if (state.offset + 4 > buf.length) break;
      const tag = buf.subarray(state.offset, state.offset + 4).toString('ascii');
      state.offset += 4;
      if (tag === 'fvar') {
        isVariable = true;
        break;
      }
    }
    const origLen = readUIntBase128(buf, state);
    if (origLen < 0) break;
    const isGlyfOrLoca = knownIdx === 10 || knownIdx === 11;
    const hasTransformLen = isGlyfOrLoca ? transformVer === 0 : transformVer !== 0;
    if (hasTransformLen) {
      const trLen = readUIntBase128(buf, state);
      if (trLen < 0) break;
    }
  }
  return { isVariable, family: '', subfamily: '', weightClass: null };
}

function inspectFontMetadata(bufInput, extInput, fallbackFileName = '') {
  const ext = String(extInput || path.extname(String(fallbackFileName || ''))).toLowerCase();
  const format = FONT_FORMAT_BY_EXT[ext] || 'truetype';
  const fallbackName = deriveFallbackDisplayName(fallbackFileName);
  const fallbackWeight = inferWeightFromName(fallbackFileName);
  const fallbackVar = inferVariableFromName(fallbackFileName);

  const buf = Buffer.isBuffer(bufInput) ? bufInput : Buffer.from(bufInput || '');
  let parsed = null;
  try {
    if (ext === '.ttf' || ext === '.otf') {
      parsed = inspectSfntTables(buf);
    } else if (ext === '.woff') {
      parsed = inspectWoff1Tables(buf);
    } else if (ext === '.woff2') {
      parsed = inspectWoff2Tables(buf);
    }
  } catch {
    parsed = null;
  }

  const displayName = (parsed && parsed.family) || fallbackName;
  const subfamily = (parsed && parsed.subfamily) || '';
  const isVariable = Boolean((parsed && parsed.isVariable) || fallbackVar);
  const weightClass =
    parsed && Number.isInteger(parsed.weightClass)
      ? parsed.weightClass
      : inferWeightFromName(`${subfamily} ${fallbackFileName}`) || fallbackWeight;

  return {
    displayName,
    subfamily,
    weightClass,
    isVariable,
    format,
  };
}

function toVscodeFileUri(absPath) {
  const normalized = String(absPath || '').replace(/\\/g, '/');
  if (!normalized) return '';
  const withLeadingSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
  return `vscode-file://vscode-app${encodeURI(withLeadingSlash).replace(/#/g, '%23').replace(/\?/g, '%3F')}`;
}

function createFontAssetServer({ fontsDir }) {
  const rootDir = path.resolve(fontsDir);
  const token = crypto.randomBytes(16).toString('hex');
  const tokenBuf = Buffer.from(token, 'utf8');
  const metaCache = new Map();
  let server = null;
  let listenPromise = null;
  let port = 0;

  function resolveSafeFilePath(fileName) {
    if (!isSafeFontFileName(fileName)) return null;
    if (!fs.existsSync(rootDir)) return null;
    try {
      const realRoot = fs.realpathSync(rootDir);
      const absPath = path.resolve(realRoot, fileName);
      if (!absPath.startsWith(realRoot + path.sep)) return null;
      const realFile = fs.realpathSync(absPath);
      if (!realFile.startsWith(realRoot + path.sep)) return null;
      const st = fs.statSync(realFile);
      if (!st.isFile() || st.size <= 0 || st.size > MAX_FONT_BYTES) return null;
      const ext = path.extname(fileName).toLowerCase();
      return {
        absPath: realFile,
        size: st.size,
        mtimeMs: Math.round(st.mtimeMs || 0),
        ext,
        mime: FONT_MIME_BY_EXT[ext],
        format: FONT_FORMAT_BY_EXT[ext],
      };
    } catch {
      return null;
    }
  }

  function getCachedMetadata(fileName, info) {
    const cacheKey = `${fileName}|${info.size}|${info.mtimeMs}`;
    if (metaCache.has(cacheKey)) return metaCache.get(cacheKey);
    let meta = {
      displayName: deriveFallbackDisplayName(fileName),
      subfamily: '',
      weightClass: inferWeightFromName(fileName),
      isVariable: inferVariableFromName(fileName),
      format: info.format,
    };
    try {
      const buf = fs.readFileSync(info.absPath);
      meta = inspectFontMetadata(buf, info.ext, fileName);
    } catch {}
    if (metaCache.size > 128) metaCache.clear();
    metaCache.set(cacheKey, meta);
    return meta;
  }

  function handleRequest(req, res) {
    const method = String(req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }
    const urlPath = String(req.url || '').split('?')[0];
    const parts = urlPath.split('/').filter(Boolean);
    if (parts.length !== 3 || parts[0] !== 'ag-cs-font') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const reqTokenBuf = Buffer.from(parts[1], 'utf8');
    if (reqTokenBuf.length !== tokenBuf.length || !crypto.timingSafeEqual(reqTokenBuf, tokenBuf)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    let fileName = '';
    try {
      fileName = decodeURIComponent(parts[2]);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }
    const info = resolveSafeFilePath(fileName);
    if (!info) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    res.writeHead(200, {
      'Content-Type': info.mime,
      'Content-Length': String(info.size),
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    if (method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(info.absPath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    stream.pipe(res);
  }

  async function ensureStarted() {
    if (port > 0 && server) return { port, token, baseUrl: `http://127.0.0.1:${port}` };
    if (listenPromise) return listenPromise;
    listenPromise = new Promise((resolveStart, rejectStart) => {
      const srv = http.createServer(handleRequest);
      srv.once('error', (err) => {
        listenPromise = null;
        rejectStart(err);
      });
      srv.listen(0, '127.0.0.1', () => {
        const addr = srv.address();
        port = addr && typeof addr === 'object' ? addr.port : 0;
        server = srv;
        if (typeof srv.unref === 'function') srv.unref();
        resolveStart({ port, token, baseUrl: `http://127.0.0.1:${port}` });
      });
    });
    return listenPromise;
  }

  function resolveActiveMeta(fontFile) {
    const info = resolveSafeFilePath(fontFile);
    if (!info) return null;
    const meta = getCachedMetadata(fontFile, info);
    const httpUrl = port > 0 ? `http://127.0.0.1:${port}/ag-cs-font/${token}/${encodeURIComponent(fontFile)}` : '';
    return {
      file: fontFile,
      family: computeFontFamilyId(fontFile),
      displayName: meta.displayName,
      subfamily: meta.subfamily,
      weightClass: meta.weightClass,
      isVariable: meta.isVariable,
      format: info.format,
      mime: info.mime,
      size: info.size,
      mtimeMs: info.mtimeMs,
      httpUrl,
      vscodeUri: toVscodeFileUri(info.absPath),
    };
  }

  function close() {
    const srv = server;
    server = null;
    port = 0;
    listenPromise = null;
    if (!srv) return Promise.resolve();
    return new Promise((resolveClose) => {
      try {
        srv.close(() => resolveClose());
      } catch {
        resolveClose();
      }
    });
  }

  return {
    token,
    getPort: () => port,
    ensureStarted,
    resolveSafeFilePath,
    resolveActiveMeta,
    close,
  };
}

module.exports = {
  MAX_FONT_BYTES,
  FONT_MIME_BY_EXT,
  FONT_FORMAT_BY_EXT,
  isSafeFontFileName,
  detectFontAsset,
  computeFontFamilyId,
  deriveFallbackDisplayName,
  inspectFontMetadata,
  toVscodeFileUri,
  createFontAssetServer,
};
