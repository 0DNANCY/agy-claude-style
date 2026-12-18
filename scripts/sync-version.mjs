#!/usr/bin/env node
// Keeps every hard-coded plugin version aligned with package.json (the single source of truth).
//
//   node scripts/sync-version.mjs            # propagate package.json version to all targets
//   node scripts/sync-version.mjs 5.1.0      # bump package.json first, then propagate
//   node scripts/sync-version.mjs --check    # verify only; exit 1 and list mismatches on drift
//   node scripts/sync-version.mjs --root <dir>  # operate on another checkout (used by tests)
//
// Zero external npm dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = path.resolve(path.dirname(__filename), '..');

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

function jsonTarget(file) {
  return {
    file,
    read(src) {
      return JSON.parse(src).version ?? null;
    },
    write(src, version) {
      // Replace only the top-level "version" value to preserve the file's formatting.
      return src.replace(/^(\s*"version"\s*:\s*")[^"]*(")/m, `$1${version}$2`);
    },
  };
}

function readmeTarget(file) {
  const BADGE_RE = /(badge\/Version-v)([0-9A-Za-z.-]+?)(-[0-9A-Fa-f]{6}\?)/;
  const ALT_RE = /(alt="Version: v)([^"]+)(")/;
  return {
    file,
    read(src) {
      const badge = BADGE_RE.exec(src)?.[2] ?? null;
      const alt = ALT_RE.exec(src)?.[2] ?? null;
      // Report a combined value so a half-updated badge is still caught.
      if (badge !== alt) return `badge=${badge} alt=${alt}`;
      return badge;
    },
    write(src, version) {
      return src.replace(BADGE_RE, `$1${version}$3`).replace(ALT_RE, `$1${version}$3`);
    },
  };
}

export const TARGETS = [
  jsonTarget('plugin.json'),
  {
    file: 'cdp.js',
    read(src) {
      return /^const PLUGIN_VERSION\s*=\s*['"]([^'"]+)['"];/m.exec(src)?.[1] ?? null;
    },
    write(src, version) {
      return src.replace(/^(const PLUGIN_VERSION\s*=\s*['"])[^'"]+(['"];)/m, `$1${version}$2`);
    },
  },
  readmeTarget('README.md'),
  readmeTarget('README.en_US.md'),
];

export function readPackageVersion(root = DEFAULT_ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
}

export function checkVersions(root = DEFAULT_ROOT) {
  const expected = readPackageVersion(root);
  const mismatches = [];
  for (const t of TARGETS) {
    const actual = t.read(fs.readFileSync(path.join(root, t.file), 'utf8'));
    if (actual !== expected) mismatches.push({ file: t.file, expected, actual });
  }
  return { expected, mismatches };
}

export function syncVersions(root = DEFAULT_ROOT, newVersion) {
  if (newVersion !== undefined) {
    const clean = String(newVersion).trim().replace(/^v/i, '');
    if (!SEMVER_RE.test(clean)) throw new Error(`Invalid version: ${newVersion}`);
    const pkgPath = path.join(root, 'package.json');
    fs.writeFileSync(pkgPath, jsonTarget('package.json').write(fs.readFileSync(pkgPath, 'utf8'), clean));
  }
  const version = readPackageVersion(root);
  const changed = [];
  for (const t of TARGETS) {
    const p = path.join(root, t.file);
    const src = fs.readFileSync(p, 'utf8');
    const next = t.write(src, version);
    if (next !== src) {
      fs.writeFileSync(p, next);
      changed.push(t.file);
    }
  }
  return { version, changed };
}

function main(argv) {
  let root = DEFAULT_ROOT;
  let check = false;
  let version;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') check = true;
    else if (a === '--root') root = path.resolve(argv[++i]);
    else version = a;
  }

  if (check) {
    const { expected, mismatches } = checkVersions(root);
    if (mismatches.length) {
      console.error(`Version drift detected (package.json = ${expected}):`);
      for (const m of mismatches) console.error(`  - ${m.file}: ${m.actual}`);
      console.error('Run `npm run version:sync` to fix.');
      process.exit(1);
    }
    console.log(`All versions aligned at ${expected}.`);
    return;
  }

  const { version: v, changed } = syncVersions(root, version);
  console.log(changed.length ? `Synced ${v} -> ${changed.join(', ')}` : `All versions already at ${v}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
