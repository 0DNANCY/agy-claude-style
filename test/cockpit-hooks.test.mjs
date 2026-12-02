import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  createGitShadowCheckpoint,
  handleHookPayload,
  isTestCommand,
  normalizeErrorSignature,
} from '../hooks/cockpit-hook.mjs';
import { queryTelemetryDashboard } from '../sidecars/panel/lib/telemetry-db.mjs';
import { collectPluginPayloadFiles } from '../scripts/build-common.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

test('hooks.json follows Antigravity lifecycle hook schema without PreToolUse permission overrides', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'hooks.json'), 'utf8'));
  const guard = manifest['agy-cockpit-guard'];
  assert.ok(guard && typeof guard === 'object');
  assert.equal(guard.PreToolUse, undefined, 'must not override user tool execution permissions');
  assert.ok(Array.isArray(guard.PreInvocation) && guard.PreInvocation.length === 1);
  assert.ok(Array.isArray(guard.PostToolUse) && guard.PostToolUse[0].matcher === '*');
  assert.ok(Array.isArray(guard.Stop) && guard.Stop.length === 1);
});

test('cockpit-hook: Runaway Loop Breaker trips after threshold identical tool errors and resets cleanly', () => {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-hook-breaker-'));
  try {
    const cfg = { loopBreakerEnabled: true, loopBreakerThreshold: 3, gitShadowCheckpoint: false, hookInlineStatus: false, language: 'zh-CN' };
    const failTool = { name: 'run_command', args: { CommandLine: 'npm test' } };

    for (let i = 1; i <= 2; i++) {
      const post = handleHookPayload(
        { hookEventName: 'PostToolUse', conversationId: 'conv-1', toolCall: failTool, error: 'exit status 1' },
        { stateDir, config: cfg, nowMs: 1000 + i * 100 }
      );
      assert.deepEqual(post, {});
      const pre = handleHookPayload(
        { hookEventName: 'PreInvocation', conversationId: 'conv-1', invocationNum: i },
        { stateDir, config: cfg, nowMs: 1050 + i * 100 }
      );
      assert.deepEqual(pre, {});
    }

    // 3rd identical failure arms the breaker
    handleHookPayload(
      { hookEventName: 'PostToolUse', conversationId: 'conv-1', toolCall: failTool, error: 'exit status 1' },
      { stateDir, config: cfg, nowMs: 1400 }
    );
    const tripped = handleHookPayload(
      { hookEventName: 'PreInvocation', conversationId: 'conv-1', invocationNum: 3 },
      { stateDir, config: cfg, nowMs: 1500 }
    );
    assert.equal(tripped.terminationBehavior, 'terminate');
    assert.ok(Array.isArray(tripped.injectSteps) && tripped.injectSteps.length === 1);
    assert.match(tripped.injectSteps[0].errorMessage.userMessage, /熔断器/);

    // Subsequent invocation proceeds cleanly after reset
    const afterReset = handleHookPayload(
      { hookEventName: 'PreInvocation', conversationId: 'conv-1', invocationNum: 4 },
      { stateDir, config: cfg, nowMs: 1600 }
    );
    assert.deepEqual(afterReset, {});

    // Verify pet event was emitted for Aux Pane Clawd
    const petEvs = JSON.parse(fs.readFileSync(path.join(stateDir, 'pet-events.json'), 'utf8'));
    assert.ok(petEvs.events.some((e) => e.kind === 'loop-breaker-trip'));
  } finally {
    fs.rmSync(stateDir, { recursive: true, force: true });
  }
});

test('cockpit-hook: detects test red-to-green transitions and emits 0-token user_markdown when enabled', () => {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-hook-test-'));
  try {
    assert.equal(isTestCommand({ name: 'run_command', args: { CommandLine: 'npm test' } }), true);
    assert.equal(isTestCommand({ name: 'run_command', args: { CommandLine: 'pytest -q' } }), true);
    assert.equal(isTestCommand({ name: 'run_command', args: { CommandLine: 'git status' } }), false);
    assert.equal(
      normalizeErrorSignature({ name: 'run_command', args: { CommandLine: 'npm test' } }, 'fail at 12345'),
      normalizeErrorSignature({ name: 'run_command', args: { CommandLine: 'npm test' } }, 'fail at 99999')
    );

    const cfg = { loopBreakerEnabled: true, loopBreakerThreshold: 3, gitShadowCheckpoint: false, hookInlineStatus: true, language: 'en' };
    handleHookPayload(
      { hookEventName: 'PostToolUse', conversationId: 'c2', toolCall: { name: 'run_command', args: { CommandLine: 'node --test' } }, error: '1 failed' },
      { stateDir, config: cfg, nowMs: 2000 }
    );
    handleHookPayload(
      { hookEventName: 'PostToolUse', conversationId: 'c2', toolCall: { name: 'run_command', args: { CommandLine: 'node --test' } }, error: '' },
      { stateDir, config: cfg, nowMs: 3000 }
    );
    const petEvs = JSON.parse(fs.readFileSync(path.join(stateDir, 'pet-events.json'), 'utf8'));
    assert.ok(petEvs.events.some((e) => e.kind === 'test-red-to-green' && e.greenStreak === 1));

    const inlineRes = handleHookPayload(
      { hookEventName: 'PreInvocation', conversationId: 'c2', invocationNum: 2 },
      { stateDir, config: cfg, nowMs: 3500 }
    );
    assert.equal(inlineRes.injectSteps?.[0]?.systemMessage?.systemMessage, '');
    assert.match(inlineRes.injectSteps?.[0]?.systemMessage?.metadata?.user_markdown || '', /Tests 1x green/);
  } finally {
    fs.rmSync(stateDir, { recursive: true, force: true });
  }
});

test('cockpit-hook: createGitShadowCheckpoint creates non-invasive shadow snapshot without polluting git stash', () => {
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-shadow-repo-'));
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-shadow-state-'));
  try {
    const git = (args) =>
      execFileSync('git', args, {
        cwd: repoDir,
        encoding: 'utf8',
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
    git(['init']);
    git(['config', 'user.email', 'test@example.com']);
    git(['config', 'user.name', 'Test User']);
    fs.writeFileSync(path.join(repoDir, 'app.js'), 'console.log(1);\n', 'utf8');
    git(['add', 'app.js']);
    git(['commit', '-m', 'init']);

    // Modify tracked file without committing
    fs.writeFileSync(path.join(repoDir, 'app.js'), 'console.log(2);\n', 'utf8');
    const cp = createGitShadowCheckpoint(repoDir, { conversationId: 'c-git', lastUserInput: 'refactor app' }, { stateDir, nowMs: 5000 });
    assert.ok(cp && cp.kind === 'shadow');
    assert.equal(cp.changedCount, 1);
    assert.equal(git(['stash', 'list']), '', 'git stash list must stay completely clean');

    // Repeating with unchanged tree deduplicates cleanly
    const cp2 = createGitShadowCheckpoint(repoDir, { conversationId: 'c-git', lastUserInput: 'refactor app' }, { stateDir, nowMs: 6000 });
    assert.equal(cp2.id, cp.id);
  } finally {
    fs.rmSync(repoDir, { recursive: true, force: true });
    fs.rmSync(stateDir, { recursive: true, force: true });
  }
});

test('telemetry-db computes local-only Prompt Cache heat & TTL countdown without RPCs', () => {
  const now = Date.now();
  const baseReq = {
    conversationId: 'c-cache',
    stepIndex: 1,
    model: 'mock-model-a',
    inputTokens: 10000,
    cacheReadTokens: 8000,
    outputTokens: 500,
    cacheHitPct: 80,
    status: 'ok',
    source: 'local',
    costUsd: 0.01,
  };
  const hot = queryTelemetryDashboard({
    brainDir: path.join(os.tmpdir(), 'agy-nonexistent-brain-dir'),
    extraRequests: [{ ...baseReq, timestampMs: now - 30_000 }],
    nowMs: now,
  });
  assert.equal(hot.cacheHealth.state, 'hot');
  assert.ok(hot.cacheHealth.remainingTtlMs > 200_000);

  const warm = queryTelemetryDashboard({
    brainDir: path.join(os.tmpdir(), 'agy-nonexistent-brain-dir'),
    extraRequests: [{ ...baseReq, timestampMs: now - 240_000 }],
    nowMs: now,
  });
  assert.equal(warm.cacheHealth.state, 'warm');
  assert.ok(warm.cacheHealth.remainingTtlMs > 0 && warm.cacheHealth.remainingTtlMs <= 90_000);

  const cold = queryTelemetryDashboard({
    brainDir: path.join(os.tmpdir(), 'agy-nonexistent-brain-dir'),
    extraRequests: [{ ...baseReq, timestampMs: now - 400_000 }],
    nowMs: now,
  });
  assert.equal(cold.cacheHealth.state, 'cold');
  assert.equal(cold.cacheHealth.remainingTtlMs, 0);
});

test('plugin payload bundles hooks.json, hooks/cockpit-hook.mjs, pet-eggs.js, and sidecars/panel/ui/pet-stage.js', () => {
  const names = new Set(collectPluginPayloadFiles(ROOT_DIR).map((f) => f.name));
  for (const rel of ['hooks.json', 'hooks/cockpit-hook.mjs', 'pet-eggs.js', 'sidecars/panel/ui/pet-stage.js']) {
    assert.ok(names.has(rel), `Missing packaged asset: ${rel}`);
  }
});
