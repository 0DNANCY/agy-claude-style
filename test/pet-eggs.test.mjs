import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mascotCore = require('../mascot-core.js');
const petEggs = require('../pet-eggs.js');
const crabAssets = require('../crab-assets.js');

test('mascot-core wakes all 6 previously dormant sprite animations & fixes waking transition', () => {
  const t0 = 100_000;
  const stage = mascotCore.freshStage(t0);
  const around = { extras: mascotCore.CRAB_EXTRAS, extrasAllowed: true, random: () => 0.5 };

  // Fall asleep after 60s
  let pick = mascotCore.decideStage(stage, t0 + mascotCore.SLEEP_AFTER_MS + 10, { state: 'idle', animation: 'idle', priority: 1 }, around);
  assert.equal(pick.key, 'sleeping');
  assert.equal(stage.asleep, true);

  // Waking from sleep now properly triggers 12-frame waking animation once
  assert.equal(mascotCore.wakeFromSleep(stage, t0 + 70_000), true);
  pick = mascotCore.decideStage(stage, t0 + 70_000, { state: 'idle', animation: 'idle', priority: 1 }, around);
  assert.equal(pick.key, 'waking');
  assert.equal(pick.mode, 'once');
  mascotCore.finishStage(stage, 'waking', t0 + 71_000, () => 0.5);
  assert.equal(stage.waking, false);

  // All 5 other built-in sprite keys map cleanly with proper priority ordering
  assert.equal(mascotCore.levelFromActiveInfo({ isRunning: true, isBuilding: true }).animation, 'building');
  assert.equal(mascotCore.levelFromActiveInfo({ isRunning: true, activeSubagents: 2 }).animation, 'conducting');
  assert.equal(mascotCore.levelFromActiveInfo({ isCompacting: true }).animation, 'compacting');
  assert.equal(mascotCore.levelFromActiveInfo({ needsApproval: true }).animation, 'notification');
  assert.equal(mascotCore.levelFromActiveInfo({ isMusicMode: true }).animation, 'music');

  // Verify every single mapped key actually exists in crab-assets.js
  for (const key of ['waking', 'building', 'conducting', 'compacting', 'notification', 'music']) {
    assert.ok(crabAssets.CRAB_SHEETS[key], `Missing sheet for ${key}`);
  }

  // Espresso boost raises playback rate to 1.25x
  stage.boostUntil = t0 + 200_000;
  assert.equal(mascotCore.playbackRateForStage(stage, t0 + 100_000), 1.25);
  assert.equal(mascotCore.playbackRateForStage(stage, t0 + 250_000), 1);
});

test('pet-eggs: petting detector, Konami code, grumpy/forgive, drag tilt, and snack feeding', () => {
  const petting = petEggs.createPettingTracker();
  let triggered = false;
  for (const [x, t] of [[10, 100], [22, 160], [10, 220], [24, 280], [8, 340], [24, 400]]) {
    if (petting.move(x, t)) triggered = true;
  }
  assert.equal(triggered, true);
  // Cooldown prevents immediate re-trigger
  assert.equal(petting.move(10, 500), false);

  const konami = petEggs.createKonamiTracker();
  let unlocked = false;
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
    if (konami.push(k)) unlocked = true;
  }
  assert.equal(unlocked, true);

  assert.equal(petEggs.computeDragTilt(100), 18);
  assert.equal(petEggs.computeDragTilt(-100), -18);

  const grumpy = petEggs.createGrumpyTracker();
  let wentGrumpy = false;
  for (let i = 0; i < petEggs.GRUMPY_POKE_THRESHOLD; i++) {
    if (grumpy.poke(10_000 + i * 200)) wentGrumpy = true;
  }
  assert.equal(wentGrumpy, true);
  assert.equal(grumpy.isGrumpy(12_000), true);
  assert.equal(grumpy.forgive(12_500), true);
  assert.equal(grumpy.isGrumpy(12_600), false);

  const p0 = petEggs.createDefaultProfile();
  const esp = petEggs.feedSnack(p0, 'espresso', { language: 'en', personality: 'cozy' }, 50_000);
  assert.equal(esp.boostUntil, 50_000 + petEggs.ESPRESSO_BOOST_MS);
  assert.equal(esp.forgives, true);
  const fullCookie = petEggs.feedSnack(esp.profile, 'cookie', { contextPct: 85, language: 'zh-CN', personality: 'tsundere' }, 51_000);
  assert.equal(fullCookie.animation, 'compacting');
  assert.equal(fullCookie.suggestCompact, true);
});

test('pet-eggs: draft & ambient easter eggs respect petMode, cooldowns, and seasonal/SVG wardrobe', () => {
  const cds = new Map();
  // Focus mode suppresses draft chatter
  assert.equal(petEggs.evaluateDraftEasterEgg('git push --force', { petMode: 'focus', cooldownMap: cds }), null);

  // Danger cmd fires once then respects cooldown
  const danger = petEggs.evaluateDraftEasterEgg('rm -rf /tmp/foo', { petMode: 'companion', nowMs: 1000, cooldownMap: cds });
  assert.equal(danger?.key, 'dangerCmd');
  assert.equal(petEggs.evaluateDraftEasterEgg('rm -rf /tmp/bar', { petMode: 'companion', nowMs: 2000, cooldownMap: cds }), null);

  // Friday 17:00 deploy egg
  const fri = new Date('2026-12-04T17:30:00');
  const friEgg = petEggs.evaluateDraftEasterEgg('deploy to prod now', { petMode: 'companion', date: fri, nowMs: 3000, cooldownMap: cds });
  assert.equal(friEgg?.key, 'fridayDeploy');

  // Rubber duck unlocks duck-buddy accessory
  const duckEgg = petEggs.evaluateDraftEasterEgg('开启小黄鸭调试', { petMode: 'companion', nowMs: 4000, cooldownMap: cds });
  assert.equal(duckEgg?.accessoryId, 'duck-buddy');

  // Dark Cockpit critical alerts fire even in Focus mode
  const breaker = petEggs.evaluateAmbientEgg({ breakerTripped: true }, { petMode: 'focus', nowMs: 5000, cooldownMap: cds });
  assert.equal(breaker?.unlockId, 'breaker-shield');

  // Seasonal overlays: April Fools upside-down, Oct 24 1024 flag, Night Owl moon
  assert.equal(petEggs.resolveSeasonalOverlay(new Date('2026-04-01T12:00:00'))?.upsideDown, true);
  assert.equal(petEggs.resolveSeasonalOverlay(new Date('2026-10-24T12:00:00'))?.id, '1024-flag');
  assert.equal(petEggs.resolveSeasonalOverlay(new Date('2026-06-15T02:30:00'))?.id, 'night-owl');

  // SVG wardrobe unlocks positive milestones and auto-equips cleanly
  const u1 = petEggs.unlockMilestone(petEggs.createDefaultProfile(), 'breaker-shield', 9000);
  assert.equal(u1.newlyUnlocked, true);
  const acc = petEggs.resolveActiveAccessory({ profile: u1.profile, pref: 'auto', date: new Date('2026-06-15T14:00:00') });
  assert.equal(acc?.id, 'breaker-shield');
  assert.match(acc?.svg || '', /^<svg /);

  // All 5 languages x 3 personalities return non-empty quotes
  for (const lang of ['zh-CN', 'zh-TW', 'yue', 'en', 'ja']) {
    for (const personality of petEggs.PET_PERSONALITIES) {
      assert.ok(petEggs.getQuote('petting', { language: lang, personality }).length > 0);
      assert.ok(petEggs.getQuote('breakerTrip', { language: lang, personality }).length > 0);
    }
  }
});
