#!/usr/bin/env node
// Official Antigravity Lifecycle Hook for AGY Claude Style Cockpit Guardrails.
// Zero external dependencies (Node >= 22). Always fail-open ({}) so agent loops are never broken.
// Capabilities (100% local, zero upstream traffic, zero PreToolUse permission overrides):
// - PostToolUse: tracks consecutive identical tool errors (Runaway Loop Breaker) & detects test red-to-green transitions.
// - PreInvocation: trips Runaway Loop Breaker to prevent quota burn, records non-invasive Git Shadow Checkpoints
//   (via `git stash create`, zero pollution to `git status` or `refs/stash`), and optionally emits a 0-token
//   `metadata.user_markdown` inline status pill.
// - Stop: clears per-turn loop state and emits a local turn-complete event for the zero-CDP Aux Pane Clawd companion.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_CHECKPOINTS = 40;
const MAX_PET_EVENTS = 50;
const MAX_CONVERSATION_STATES = 64;

const DEFAULT_HOOK_CONFIG = {
  loopBreakerEnabled: true,
  loopBreakerThreshold: 3,
  gitShadowCheckpoint: true,
  hookInlineStatus: false,
  language: 'zh-CN',
};

const TEST_CMD_RE =
  /(?:^|[\s;&|()])(?:(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?test(?:\b|:)|node\s+--test\b|pytest\b|cargo\s+test\b|go\s+test\b|vitest\b|jest\b|mvn\s+test\b|gradle\s+test\b|dotnet\s+test\b)/i;

export function resolveStateDir(env = process.env, homeDir = os.homedir()) {
  const explicit = String(env?.AGY_CLAUDE_STYLE_STATE_DIR || '').trim();
  if (explicit) return path.resolve(explicit);
  for (const key of ['PLUGIN_DATA', 'AGY_CLAUDE_STYLE_PLUGIN_DATA']) {
    const val = String(env?.[key] || '').trim();
    if (val && !val.includes('${')) return path.resolve(val);
  }
  return path.join(homeDir, '.gemini', 'antigravity', 'plugin_data', 'agy-claude-style');
}

function writeJsonAtomic(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, filePath);
    return true;
  } catch {
    return false;
  }
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function readHookConfig(stateDir) {
  const raw = readJsonSafe(path.join(stateDir, 'config.json'), {});
  const threshold = Number(raw.loopBreakerThreshold);
  return {
    loopBreakerEnabled: typeof raw.loopBreakerEnabled === 'boolean' ? raw.loopBreakerEnabled : DEFAULT_HOOK_CONFIG.loopBreakerEnabled,
    loopBreakerThreshold: Number.isInteger(threshold) && threshold >= 2 && threshold <= 10 ? threshold : DEFAULT_HOOK_CONFIG.loopBreakerThreshold,
    gitShadowCheckpoint: typeof raw.gitShadowCheckpoint === 'boolean' ? raw.gitShadowCheckpoint : DEFAULT_HOOK_CONFIG.gitShadowCheckpoint,
    hookInlineStatus: typeof raw.hookInlineStatus === 'boolean' ? raw.hookInlineStatus : DEFAULT_HOOK_CONFIG.hookInlineStatus,
    language: typeof raw.language === 'string' && raw.language ? raw.language : DEFAULT_HOOK_CONFIG.language,
  };
}

export function isTestCommand(toolCall) {
  if (!toolCall || typeof toolCall !== 'object') return false;
  const name = String(toolCall.name || '').toLowerCase();
  if (name !== 'run_command') return false;
  const args = toolCall.args || {};
  const cmd = String(args.CommandLine || args.commandLine || args.command || '').trim();
  return Boolean(cmd && TEST_CMD_RE.test(cmd));
}

export function normalizeErrorSignature(toolCall, errorText) {
  const name = String(toolCall?.name || 'unknown').trim().toLowerCase();
  const args = toolCall?.args && typeof toolCall.args === 'object' ? toolCall.args : {};
  const target = String(
    args.CommandLine || args.commandLine || args.Path || args.path || args.TargetFile || args.AbsolutePath || ''
  )
    .trim()
    .slice(0, 120)
    .toLowerCase();
  const normErr = String(errorText || '')
    .trim()
    .replace(/\b\d{4,}\b/g, '#')
    .replace(/\s+/g, ' ')
    .slice(0, 180)
    .toLowerCase();
  return createHash('sha1').update(`${name}|${target}|${normErr}`).digest('hex').slice(0, 16);
}

function runGit(cwd, args, execFn = execFileSync) {
  return String(
    execFn('git', args, {
      cwd,
      encoding: 'utf8',
      timeout: 2000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'ignore'],
    }) || ''
  ).trim();
}

export function createGitShadowCheckpoint(cwd, meta = {}, { stateDir, execFn = execFileSync, nowMs = Date.now() } = {}) {
  const targetDir = String(cwd || '').trim();
  if (!targetDir || !fs.existsSync(targetDir)) return null;
  let repoRoot = '';
  try {
    repoRoot = runGit(targetDir, ['rev-parse', '--show-toplevel'], execFn);
  } catch {
    return null;
  }
  if (!repoRoot) return null;

  let headRef = '';
  try {
    headRef = runGit(repoRoot, ['rev-parse', '--short', 'HEAD'], execFn);
  } catch {
    return null;
  }

  let statusOut = '';
  try {
    statusOut = runGit(repoRoot, ['status', '--porcelain'], execFn);
  } catch {}
  const changedFiles = statusOut
    ? statusOut
        .split(/\r?\n/)
        .map((line) => line.slice(3).trim())
        .filter(Boolean)
    : [];

  let ref = headRef;
  let kind = 'head';
  if (changedFiles.length > 0) {
    try {
      // `git stash create` builds an orphan commit object capturing tracked dirty state
      // without touching refs/stash, index, or working tree.
      const stashHash = runGit(repoRoot, ['stash', 'create', `agy-cockpit-${nowMs}`], execFn);
      if (/^[0-9a-f]{7,40}$/i.test(stashHash)) {
        ref = stashHash.slice(0, 12);
        kind = 'shadow';
      }
    } catch {}
  }

  let treeHash = ref;
  try {
    const resolvedTree = runGit(repoRoot, ['rev-parse', `${ref}^{tree}`], execFn);
    if (/^[0-9a-f]{7,40}$/i.test(resolvedTree)) treeHash = resolvedTree.slice(0, 16);
  } catch {}

  const filePath = path.join(stateDir, 'checkpoints.json');
  const store = readJsonSafe(filePath, { version: 1, items: [] });
  const items = Array.isArray(store.items) ? store.items : [];
  const latest = items[0];
  if (
    latest &&
    latest.repoRoot === repoRoot &&
    latest.treeHash === treeHash &&
    latest.changedCount === changedFiles.length
  ) {
    return latest;
  }

  const entry = {
    id: `cp_${nowMs.toString(36)}_${ref.slice(0, 6)}`,
    ts: nowMs,
    conversationId: String(meta.conversationId || '').slice(0, 64),
    invocationNum: Number(meta.invocationNum) || 0,
    repoRoot,
    repoName: path.basename(repoRoot),
    ref,
    treeHash,
    headRef,
    kind,
    changedCount: changedFiles.length,
    changedFiles: changedFiles.slice(0, 20),
    label: String(meta.lastUserInput || '').trim().slice(0, 80),
  };

  const nextItems = [entry, ...items].slice(0, MAX_CHECKPOINTS);
  writeJsonAtomic(filePath, { version: 1, updatedAtMs: nowMs, items: nextItems });
  return entry;
}

export function appendPetEvent(stateDir, evt, nowMs = Date.now()) {
  if (!stateDir || !evt || !evt.kind) return null;
  const filePath = path.join(stateDir, 'pet-events.json');
  const store = readJsonSafe(filePath, { version: 1, seq: 0, events: [] });
  const seq = (Number(store.seq) || 0) + 1;
  const nextEvent = {
    seq,
    ts: nowMs,
    ...evt,
  };
  const events = [...(Array.isArray(store.events) ? store.events : []), nextEvent].slice(-MAX_PET_EVENTS);
  writeJsonAtomic(filePath, { version: 1, seq, updatedAtMs: nowMs, events });
  return nextEvent;
}

function loadHookState(stateDir) {
  const parsed = readJsonSafe(path.join(stateDir, 'hook-state.json'), null);
  if (parsed && typeof parsed === 'object' && parsed.conversations && typeof parsed.conversations === 'object') {
    return parsed;
  }
  return {
    version: 1,
    totalTrips: 0,
    totalRedToGreen: 0,
    greenStreak: 0,
    lastTool: null,
    conversations: {},
  };
}

function saveHookState(stateDir, state, nowMs = Date.now()) {
  const keys = Object.keys(state.conversations || {});
  if (keys.length > MAX_CONVERSATION_STATES) {
    keys
      .sort((a, b) => (state.conversations[a]?.updatedAtMs || 0) - (state.conversations[b]?.updatedAtMs || 0))
      .slice(0, keys.length - MAX_CONVERSATION_STATES)
      .forEach((k) => delete state.conversations[k]);
  }
  state.updatedAtMs = nowMs;
  writeJsonAtomic(path.join(stateDir, 'hook-state.json'), state);
}

function getConvState(state, convId, nowMs) {
  const key = String(convId || 'default').trim() || 'default';
  if (!state.conversations[key]) {
    state.conversations[key] = {
      errorStreak: 0,
      lastErrorSig: '',
      lastErrorTool: '',
      lastErrorSnippet: '',
      trippedSig: '',
      lastTestFailed: false,
      updatedAtMs: nowMs,
    };
  }
  state.conversations[key].updatedAtMs = nowMs;
  return state.conversations[key];
}

function formatBreakerMessage(lang, threshold, toolName, snippet) {
  const isEn = String(lang || '').toLowerCase().startsWith('en');
  const detail = snippet ? ` (${snippet.slice(0, 90)})` : '';
  if (isEn) {
    return `🛡️ AGY Cockpit Loop Breaker paused retries: detected ${threshold} consecutive identical failures in \`${toolName}\`${detail}. Quota protected — inspect the error and continue when ready.`;
  }
  return `🛡️ AGY Cockpit 熔断器已暂停自动重试：检测到 \`${toolName}\` 连续 ${threshold} 次同类报错${detail}。已保护剩余配额，请先排查报错原因后再继续。`;
}

function buildInlineStatusMarkdown(lang, state, latestCheckpoint) {
  const isEn = String(lang || '').toLowerCase().startsWith('en');
  const parts = ['🦀'];
  if (latestCheckpoint) {
    parts.push(
      isEn
        ? `Snapshot \`${latestCheckpoint.ref}\` (${latestCheckpoint.changedCount} dirty)`
        : `检查点 \`${latestCheckpoint.ref}\`（${latestCheckpoint.changedCount} 变更）`
    );
  }
  if (state.totalTrips > 0) {
    parts.push(isEn ? `Breaker saved ${state.totalTrips}x` : `已熔断护航 ${state.totalTrips} 次`);
  }
  if (state.greenStreak > 0) {
    parts.push(isEn ? `Tests ${state.greenStreak}x green` : `测试 ${state.greenStreak} 连绿`);
  }
  return parts.length > 1 ? parts.join(' · ') : '';
}

export function handleHookPayload(payload, { stateDir, config = null, execFn = execFileSync, nowMs = Date.now() } = {}) {
  if (!payload || typeof payload !== 'object' || !stateDir) return {};
  const cfg = config || readHookConfig(stateDir);
  const eventName = String(payload.hookEventName || '').trim();
  const convId = String(payload.conversationId || 'default').trim() || 'default';
  const state = loadHookState(stateDir);
  const conv = getConvState(state, convId, nowMs);

  if (eventName === 'PostToolUse') {
    const toolCall = payload.toolCall || {};
    const toolName = String(toolCall.name || 'tool').trim();
    const errText = String(payload.error || '').trim();
    const isTest = isTestCommand(toolCall);

    state.lastTool = {
      name: toolName,
      ok: !errText,
      isTest,
      conversationId: convId,
      ts: nowMs,
    };

    if (errText) {
      const sig = normalizeErrorSignature(toolCall, errText);
      if (conv.lastErrorSig === sig) {
        conv.errorStreak += 1;
      } else {
        conv.lastErrorSig = sig;
        conv.errorStreak = 1;
        conv.trippedSig = '';
      }
      conv.lastErrorTool = toolName;
      conv.lastErrorSnippet = errText.replace(/\s+/g, ' ').slice(0, 120);
      if (isTest) {
        conv.lastTestFailed = true;
        state.greenStreak = 0;
      }
      appendPetEvent(stateDir, { kind: 'tool-error', toolName, streak: conv.errorStreak, conversationId: convId }, nowMs);
    } else {
      conv.errorStreak = 0;
      conv.lastErrorSig = '';
      conv.trippedSig = '';
      if (isTest) {
        state.greenStreak = (Number(state.greenStreak) || 0) + 1;
        if (conv.lastTestFailed) {
          conv.lastTestFailed = false;
          state.totalRedToGreen = (Number(state.totalRedToGreen) || 0) + 1;
          appendPetEvent(
            stateDir,
            { kind: 'test-red-to-green', toolName, greenStreak: state.greenStreak, conversationId: convId },
            nowMs
          );
        } else {
          appendPetEvent(
            stateDir,
            { kind: 'test-pass', toolName, greenStreak: state.greenStreak, conversationId: convId },
            nowMs
          );
        }
      } else if (/write_file|edit_file|run_command|replace_file/i.test(toolName)) {
        appendPetEvent(stateDir, { kind: 'tool-building', toolName, conversationId: convId }, nowMs);
      }
    }

    saveHookState(stateDir, state, nowMs);
    return {};
  }

  if (eventName === 'PreInvocation') {
    if (
      cfg.loopBreakerEnabled &&
      conv.errorStreak >= cfg.loopBreakerThreshold &&
      conv.lastErrorSig &&
      conv.trippedSig !== conv.lastErrorSig
    ) {
      conv.trippedSig = conv.lastErrorSig;
      const trippedStreak = conv.errorStreak;
      const trippedTool = conv.lastErrorTool || 'tool';
      const trippedSnippet = conv.lastErrorSnippet || '';
      conv.errorStreak = 0;
      state.totalTrips = (Number(state.totalTrips) || 0) + 1;
      saveHookState(stateDir, state, nowMs);
      appendPetEvent(
        stateDir,
        { kind: 'loop-breaker-trip', toolName: trippedTool, streak: trippedStreak, totalTrips: state.totalTrips, conversationId: convId },
        nowMs
      );
      return {
        injectSteps: [
          {
            errorMessage: {
              userMessage: formatBreakerMessage(cfg.language, trippedStreak, trippedTool, trippedSnippet),
            },
          },
        ],
        terminationBehavior: 'terminate',
      };
    }

    let checkpoint = null;
    if (cfg.gitShadowCheckpoint) {
      const targetCwd =
        String(payload.cwd || '').trim() ||
        (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0] ? String(payload.workspacePaths[0]) : '');
      if (targetCwd) {
        checkpoint = createGitShadowCheckpoint(
          targetCwd,
          {
            conversationId: convId,
            invocationNum: payload.invocationNum,
            lastUserInput: payload.lastUserInput,
          },
          { stateDir, execFn, nowMs }
        );
      }
    }

    saveHookState(stateDir, state, nowMs);

    if (cfg.hookInlineStatus) {
      const md = buildInlineStatusMarkdown(cfg.language, state, checkpoint);
      if (md) {
        return {
          injectSteps: [
            {
              systemMessage: {
                systemMessage: '',
                metadata: { user_markdown: md },
              },
            },
          ],
        };
      }
    }
    return {};
  }

  if (eventName === 'Stop') {
    conv.errorStreak = 0;
    conv.trippedSig = '';
    saveHookState(stateDir, state, nowMs);
    const term = String(payload.terminationReason || '').toUpperCase();
    const hasError = Boolean(payload.error) || term === 'ERROR';
    appendPetEvent(
      stateDir,
      {
        kind: 'turn-complete',
        terminationReason: term || 'NO_TOOL_CALL',
        hasError,
        conversationId: convId,
      },
      nowMs
    );
    return {};
  }

  return {};
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', () => resolve(data));
  });
}

async function main() {
  const raw = await readStdin();
  let payload = {};
  try {
    if (raw && raw.trim()) payload = JSON.parse(raw);
  } catch {}
  const stateDir = resolveStateDir(process.env);
  const res = handleHookPayload(payload, { stateDir });
  process.stdout.write(JSON.stringify(res || {}) + '\n');
}

const isMain = Boolean(
  process.argv[1] &&
    path.resolve(fileURLToPath(import.meta.url)).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()
);

if (isMain) {
  main().catch(() => {
    process.stdout.write('{}\n');
  });
}
