// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import regexp from 'eslint-plugin-regexp';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['core/', 'coverage/', 'docs/', 'node_modules/']),
  js.configs.recommended,
  tseslint.configs.strict,
  regexp.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    // Pattern constants are public API: keep each pattern's source text stable.
    // Only style rules are disabled here; every correctness / ReDoS-safety rule
    // from regexp.configs.recommended (e.g. no-super-linear-backtracking) stays on.
    files: ['src/regex.ts', 'src/phones-regex.ts', 'src/currencies-regex.ts'],
    rules: {
      'regexp/prefer-d': 'off',
      'regexp/prefer-w': 'off',
      'regexp/prefer-range': 'off',
      'regexp/prefer-character-class': 'off',
      'regexp/optimal-quantifier-concatenation': 'off',
      'regexp/strict': 'off',
      'regexp/use-ignore-case': 'off',
      'regexp/negation': 'off',
      'regexp/no-useless-quantifier': 'off',
      'regexp/no-useless-character-class': 'off',
      'regexp/no-useless-range': 'off',
      'regexp/no-useless-flag': 'off',
      'regexp/no-useless-two-nums-quantifier': 'off',
      'regexp/no-dupe-characters-character-class': 'off',
    },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  }
);
