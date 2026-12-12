// ESLint flat config for AGY Claude Style (agy-claude-style).
// Dev-only tooling: eslint is a devDependency and is never shipped in the plugin package.
//
// The codebase mixes three runtimes:
//   1. Node ESM        (*.mjs: scripts, sidecar host/lib, hooks, tests)
//   2. Node CommonJS   (cdp.js, inject.js, local servers, plugin hosts)
//   3. Browser scripts (UMD/IIFE bundles injected into Antigravity via CDP; they also
//                       expose `module.exports` so Node tests can load them)
import js from '@eslint/js';
import globals from 'globals';

const NODE_CJS_FILES = ['cdp.js', 'inject.js', 'font-server.js', 'wallpaper-server.js', 'plugin/**/*.js'];

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'assets/**'],
  },
  js.configs.recommended,
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'warn',
    },
    rules: {
      // Injected code intentionally swallows host errors; tracked separately (empty catch cleanup).
      'no-empty': ['warn', { allowEmptyCatch: true }],
      'no-unused-vars': ['warn', { args: 'after-used', argsIgnorePattern: '^_', caughtErrors: 'none' }],
      // Common, intentional patterns in this codebase that are not bugs.
      'no-control-regex': 'off',
      'no-useless-escape': 'warn',
      'no-prototype-builtins': 'off',
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
  {
    files: NODE_CJS_FILES,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
  },
  {
    files: ['**/*.js'],
    ignores: NODE_CJS_FILES,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        ...globals.browser,
        // UMD wrappers: `typeof module === 'object' && module.exports = ...`
        module: 'readonly',
        require: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
      },
    },
  },
];
