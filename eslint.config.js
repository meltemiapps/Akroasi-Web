import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/', '.wrangler/', 'node_modules/', '**/*.gen.js', '**/*.generated.js', 'test-results/', 'playwright-report/', 'qa/'] },
  js.configs.recommended,
  { files: ['src/**/*.js', '!src/sw.js'], languageOptions: { globals: { ...globals.browser, __TEST__: 'readonly' } } },
  { files: ['src/sw.js'], languageOptions: { globals: globals.serviceworker } },
  { files: ['worker/**'], languageOptions: { globals: { ...globals.serviceworker, HTMLRewriter: 'readonly' } } },
  { files: ['scripts/**', 'tests/**', '*.config.js'], languageOptions: { globals: { ...globals.node, ...globals.browser, akroasi: 'readonly' } } },
  { rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }], eqeqeq: ['error', 'smart'], 'prefer-const': 'error', 'no-var': 'error', 'no-misleading-character-class': 'off', 'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }], 'no-control-regex': 'off', 'no-empty': ['error', { allowEmptyCatch: false }] } }
]
