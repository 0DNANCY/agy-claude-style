import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { TARGETS, checkVersions, syncVersions } from '../scripts/sync-version.mjs';

const require = createRequire(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = require('../package.json');

test('plugin.json, cdp.js and README badges all match package.json version', () => {
  assert.equal(require('../plugin.json').version, pkg.version);
  assert.equal(require('../cdp.js').PLUGIN_VERSION, pkg.version);
  const { mismatches } = checkVersions(ROOT_DIR);
  assert.deepEqual(mismatches, []);
});

test('CHANGELOG.md top release entry matches package.json version', () => {
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const top = /^## \[v(\d+\.\d+\.\d+[^\]]*)\]/m.exec(changelog);
  assert.ok(top, 'CHANGELOG.md should contain a "## [vX.Y.Z]" heading');
  assert.equal(top[1], pkg.version);
});

test('sync-version detects drift and rewrites every target on a temp copy', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cs-version-'));
  try {
    for (const f of ['package.json', ...TARGETS.map((t) => t.file)]) {
      fs.copyFileSync(path.join(ROOT_DIR, f), path.join(tmp, f));
    }

    // Simulate drift in one target.
    const pluginPath = path.join(tmp, 'plugin.json');
    fs.writeFileSync(pluginPath, fs.readFileSync(pluginPath, 'utf8').replace(/"version": "[^"]+"/, '"version": "0.0.1"'));
    const drift = checkVersions(tmp);
    assert.deepEqual(drift.mismatches.map((m) => m.file), ['plugin.json']);

    // Bump everything.
    const res = syncVersions(tmp, 'v9.8.7');
    assert.equal(res.version, '9.8.7');
    assert.deepEqual(checkVersions(tmp).mismatches, []);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, 'package.json'), 'utf8')).version, '9.8.7');
    assert.match(fs.readFileSync(path.join(tmp, 'cdp.js'), 'utf8'), /const PLUGIN_VERSION = '9\.8\.7';/);
    for (const readme of ['README.md', 'README.en_US.md']) {
      const src = fs.readFileSync(path.join(tmp, readme), 'utf8');
      assert.match(src, /badge\/Version-v9\.8\.7-/);
      assert.match(src, /alt="Version: v9\.8\.7"/);
    }

    assert.throws(() => syncVersions(tmp, 'not-a-version'), /Invalid version/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
