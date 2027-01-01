// Zero-footprint SSH remote telemetry collector for AGY Claude Style.
// Streams a gzipped read-only Node.js worker over stdin to the remote host (no remote files written).
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gunzipSync, gzip, gzipSync } from 'node:zlib';
import { parseTranscriptJsonl } from './telemetry-db.mjs';

const PROTOCOL_PREFIX = '__AGY_CS_SSH__:';
const CACHE_TTL_MS = 60000;
const MAX_CACHE_ENTRIES = 16;
const MAX_SSH_STDOUT_BYTES = 16 * 1024 * 1024;
const MAX_SSH_STDERR_BYTES = 256 * 1024;
const remoteCache = new Map();

export function validateSshHost(host) {
  if (typeof host !== 'string') throw new Error('无效的 SSH 主机名');
  const trimmed = host.trim();
  if (!trimmed || trimmed.length > 255 || trimmed.startsWith('-') || /[\x00-\x20\x7f`'"\\;$|&<>]/.test(trimmed)) {
    throw new Error('无效的 SSH 主机名');
  }
  return trimmed;
}

export function listConfiguredSshHosts(homeDir = homedir()) {
  const cfgPath = join(homeDir, '.ssh', 'config');
  if (!existsSync(cfgPath)) return [];
  const hosts = new Set();
  try {
    const raw = readFileSync(cfgPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*Host\s+(.+)$/i);
      if (!m) continue;
      for (const tok of m[1].trim().split(/\s+/)) {
        if (!tok || tok.includes('*') || tok.includes('?') || tok.startsWith('!')) continue;
        try {
          hosts.add(validateSshHost(tok));
        } catch {}
      }
    }
  } catch {}
  return Array.from(hosts);
}

const REMOTE_WORKER_JS = `
const fs = require('fs');
const os = require('os');
const path = require('path');
const brainDir = path.join(os.homedir(), '.gemini', 'antigravity', 'brain');
const out = [];
if (fs.existsSync(brainDir)) {
  const dirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  const cands = [];
  const root = fs.realpathSync(brainDir) + path.sep;
  for (const d of dirs) {
    const p = path.join(brainDir, d.name, '.system_generated', 'logs', 'transcript.jsonl');
    try {
      const st = fs.statSync(p);
      const realPath = fs.realpathSync(p);
      if (st.isFile() && st.size > 0 && realPath.startsWith(root)) {
        cands.push({ id: d.name, p: realPath, mtime: st.mtimeMs, size: st.size });
      }
    } catch {}
  }
  cands.sort((a, b) => b.mtime - a.mtime);
  const keepFields = (obj) => ({
    type: obj.type,
    step_index: obj.step_index,
    created_at: obj.created_at,
    completed_at: obj.completed_at,
    finished_at: obj.finished_at,
    model: obj.model,
    status: obj.status,
    usage: obj.usage && {
      input_tokens: Number(obj.usage.input_tokens) || 0,
      cache_read_tokens: Number(obj.usage.cache_read_tokens) || 0,
      cache_write_tokens: Number(obj.usage.cache_write_tokens) || 0,
      output_tokens: Number(obj.usage.output_tokens) || 0
    },
    input_tokens: obj.input_tokens,
    cache_read_tokens: obj.cache_read_tokens,
    cache_write_tokens: obj.cache_write_tokens,
    output_tokens: obj.output_tokens,
    duration_ms: obj.duration_ms,
    latency_ms: obj.latency_ms,
    elapsed_ms: obj.elapsed_ms,
    ttft_ms: obj.ttft_ms,
    time_to_first_token_ms: obj.time_to_first_token_ms,
    streaming_duration_ms: obj.streaming_duration_ms,
    stream_ms: obj.stream_ms
  });
  let readBudget = 8 * 1024 * 1024;
  for (const c of cands.slice(0, 60)) {
    if (readBudget <= 0) break;
    let fd;
    try {
      const bytesToRead = Math.min(c.size, readBudget, 1024 * 1024);
      const offset = c.size - bytesToRead;
      const buffer = Buffer.alloc(bytesToRead);
      fd = fs.openSync(c.p, 'r');
      const bytesRead = fs.readSync(fd, buffer, 0, bytesToRead, offset);
      readBudget -= bytesRead;
      const lines = buffer.subarray(0, bytesRead).toString('utf8').split(/\\r?\\n/);
      if (offset > 0) lines.shift();
      const filtered = [];
      for (const l of lines) {
        if (!l || l[0] !== '{') continue;
        const rel = l.includes('"PLANNER_RESPONSE"') || l.includes('"ERROR_MESSAGE"') || l.includes('"CHECKPOINT"');
        if (!rel) continue;
        try {
          const obj = JSON.parse(l);
          if (!['PLANNER_RESPONSE', 'ERROR_MESSAGE', 'CHECKPOINT'].includes(obj.type)) continue;
          filtered.push(JSON.stringify(keepFields(obj)));
        } catch {}
      }
      if (filtered.length) out.push({ id: c.id, lines: filtered });
    } catch {}
    finally { if (fd !== undefined) fs.closeSync(fd); }
  }
}
process.stdout.write('\\n${PROTOCOL_PREFIX}' + JSON.stringify({ ok: true, conversations: out }) + '\\n');
`;

const REMOTE_LOADER =
  'const z=require("zlib");let d="";process.stdin.setEncoding("utf8");' +
  'process.stdin.on("data",c=>d+=c);process.stdin.on("end",()=>{' +
  'try{const code=z.gunzipSync(Buffer.from(d.trim(),"base64")).toString("utf8");new Function("require",code)(require);}' +
  'catch(e){process.stdout.write("\\n__AGY_CS_SSH__:"+JSON.stringify({ok:false,error:String(e&&e.message||e)})+"\\n");process.exit(1);}});';

export async function fetchSshRemoteRequests(host, { force = false, timeoutMs = 12000, spawnFn = spawn } = {}) {
  const safeHost = validateSshHost(host);
  const cached = remoteCache.get(safeHost);
  if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.value;
  }

  const payloadB64 = gzipSync(Buffer.from(REMOTE_WORKER_JS, 'utf8')).toString('base64');

  const result = await new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let stdoutBytes = 0;
    let stdoutOverflow = false;
    let done = false;
    let timer = null;
    const finish = (val) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      resolve(val);
    };

    let child;
    try {
      child = spawnFn(
        'ssh',
        ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=5', '-T', safeHost, `node -e '${REMOTE_LOADER}'`],
        { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }
      );
    } catch (err) {
      finish({ ok: false, host: safeHost, requests: [], error: err?.message || String(err) });
      return;
    }

    timer = setTimeout(() => {
      try { child.kill?.('SIGTERM'); } catch {}
      finish({ ok: false, host: safeHost, requests: [], error: 'SSH 连接超时' });
    }, Math.max(2000, Number(timeoutMs) || 12000));

    child.stdin?.on?.('error', () => {});
    child.stdout?.on('data', (chunk) => {
      if (stdoutOverflow) return;
      const piece = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      stdoutBytes += typeof chunk === 'string' ? Buffer.byteLength(chunk) : chunk.length;
      if (stdoutBytes > MAX_SSH_STDOUT_BYTES) {
        stdoutOverflow = true;
        try { child.kill?.('SIGTERM'); } catch {}
        finish({ ok: false, host: safeHost, requests: [], error: 'SSH 输出超出上限' });
        return;
      }
      stdout += piece;
    });
    child.stderr?.on('data', (chunk) => {
      const piece = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      if (stderr.length < MAX_SSH_STDERR_BYTES) {
        stderr += piece.slice(0, MAX_SSH_STDERR_BYTES - stderr.length);
      }
    });
    child.on('error', (err) => {
      finish({ ok: false, host: safeHost, requests: [], error: err?.message || String(err) });
    });
    child.on('close', (code) => {
      const anchoredIdx = stdout.lastIndexOf(`\n${PROTOCOL_PREFIX}`);
      const idx = anchoredIdx >= 0 ? anchoredIdx + 1 : (stdout.startsWith(PROTOCOL_PREFIX) ? 0 : -1);
      if (idx >= 0) {
        const line = stdout.slice(idx + PROTOCOL_PREFIX.length).split(/\r?\n/)[0].trim();
        try {
          const parsed = JSON.parse(line);
          if (parsed && parsed.ok && Array.isArray(parsed.conversations)) {
            const requests = [];
            for (const c of parsed.conversations) {
              const raw = Array.isArray(c.lines) ? c.lines.join('\n') : '';
              const rows = parseTranscriptJsonl(raw, String(c.id || ''), `ssh:${safeHost}`);
              for (const r of rows) requests.push(r);
            }
            finish({ ok: true, host: safeHost, requests, count: requests.length, error: '' });
            return;
          }
          finish({ ok: false, host: safeHost, requests: [], error: parsed?.error || '远端执行失败' });
          return;
        } catch {}
      }
      const errMsg = stderr.trim().split(/\r?\n/).slice(-1)[0] || `SSH 退出码 ${code}`;
      finish({ ok: false, host: safeHost, requests: [], error: errMsg });
    });

    try {
      child.stdin?.end(payloadB64 + '\n');
    } catch {}
  });

  if (result.ok) {
    if (remoteCache.has(safeHost)) remoteCache.delete(safeHost);
    remoteCache.set(safeHost, { at: Date.now(), value: result });
    while (remoteCache.size > MAX_CACHE_ENTRIES) {
      const oldest = remoteCache.keys().next().value;
      if (oldest === undefined) break;
      remoteCache.delete(oldest);
    }
  }
  return result;
}

const USAGE_CACHE_VERSION = 1;
// Normalized rows can be several times larger than the capped SSH output, but compress well.
const MAX_USAGE_CACHE_FILE_BYTES = 16 * 1024 * 1024;
const MAX_USAGE_CACHE_JSON_BYTES = 256 * 1024 * 1024;
const gzipAsync = promisify(gzip);

function readUsageCache(cachePath) {
  try {
    if (!cachePath || statSync(cachePath).size > MAX_USAGE_CACHE_FILE_BYTES) return null;
    const json = gunzipSync(readFileSync(cachePath), { maxOutputLength: MAX_USAGE_CACHE_JSON_BYTES });
    const parsed = JSON.parse(json.toString('utf8'));
    if (parsed?.version !== USAGE_CACHE_VERSION || !Array.isArray(parsed.requests)) return null;
    const host = validateSshHost(parsed.host);
    const requests = parsed.requests.filter((r) => r && typeof r === 'object' && r.source === `ssh:${host}`);
    return { host, requests };
  } catch {
    return null;
  }
}

/**
 * Keeps the last successful usage rows per host. They survive sidecar restarts (plugin updates) and
 * failed syncs, and failed automatic syncs are retried after a cooldown. `saveError` reports rows that
 * synced but could not be saved, and so would be lost on restart.
 */
export function createSshUsageStore({
  cachePath = '',
  writeFile = () => {},
  fetchFn = fetchSshRemoteRequests,
  now = Date.now,
  retryMs = CACHE_TTL_MS,
  maxFileBytes = MAX_USAGE_CACHE_FILE_BYTES,
} = {}) {
  const entries = new Map();

  function entryFor(host) {
    let entry = entries.get(host);
    if (!entry) {
      entry = { requests: null, error: '', saveError: '', synced: false, failedAt: null, inflight: null };
      entries.set(host, entry);
      if (entries.size > MAX_CACHE_ENTRIES) entries.delete(entries.keys().next().value);
    }
    return entry;
  }

  const restored = readUsageCache(cachePath);
  if (restored) entryFor(restored.host).requests = restored.requests;

  function snapshot(host, entry) {
    const requests = entry.requests || [];
    return { ok: Boolean(entry.requests), host, requests, count: requests.length, error: entry.error, saveError: entry.saveError };
  }

  async function persist(host, requests) {
    if (!cachePath) return '';
    try {
      const json = Buffer.from(JSON.stringify({ version: USAGE_CACHE_VERSION, host, requests }));
      if (json.length > MAX_USAGE_CACHE_JSON_BYTES) throw new Error('usage data exceeds the cache limit');
      const packed = await gzipAsync(json);
      if (packed.length > maxFileBytes) throw new Error('usage data exceeds the cache limit');
      writeFile(cachePath, packed);
      return '';
    } catch (err) {
      return err?.message || String(err);
    }
  }

  async function runSync(host, entry) {
    let res;
    try {
      res = await fetchFn(host, { force: true });
    } catch (err) {
      res = { ok: false, error: err?.message || String(err) };
    }
    if (res?.ok) {
      entry.requests = res.requests;
      entry.error = '';
      entry.synced = true;
      entry.failedAt = null;
      entry.saveError = await persist(host, res.requests);
    } else {
      entry.error = res?.error || 'SSH sync failed';
      entry.failedAt = now();
    }
    return {
      ok: Boolean(res?.ok),
      host,
      count: res?.ok ? entry.requests.length : 0,
      error: entry.error,
      saveError: entry.saveError,
    };
  }

  /** Runs a sync now and reports the outcome of this attempt. */
  function sync(rawHost) {
    const host = validateSshHost(rawHost);
    const entry = entryFor(host);
    entry.inflight ||= runSync(host, entry).finally(() => {
      entry.inflight = null;
    });
    return entry.inflight;
  }

  /** Returns usable rows. Only a host's first sync is awaited; refreshes and retries run in the background. */
  async function get(rawHost, { force = false } = {}) {
    const host = validateSshHost(rawHost);
    const entry = entryFor(host);
    const coolingDown = entry.failedAt !== null && now() - entry.failedAt < retryMs;
    const needsSync = (!entry.synced || entry.failedAt !== null) && !coolingDown;
    if (force || (needsSync && !entry.requests && entry.failedAt === null)) await sync(host);
    else if (needsSync) void sync(host);
    return snapshot(host, entry);
  }

  return { get, sync };
}
