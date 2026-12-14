import { defineConfig } from 'tsdown';

/**
 * One output file per source module (`unbundle`), so every public subpath
 * (`helping-js/core/<name>`) maps 1:1 to `core/<name>.{js,mjs,d.ts,d.mts}`:
 *
 * - `core/*.js`   CommonJS  (unchanged paths since v2, for `require` and legacy tools)
 * - `core/*.mjs`  ES modules (tree-shakeable, CDN-friendly)
 * - `core/*.d.ts` / `core/*.d.mts`  types for each format
 */
export default defineConfig({
  entry: ['src/**/*.ts', '!src/**/*.d.ts'],
  format: ['esm', 'cjs'],
  outDir: 'core',
  unbundle: true,
  platform: 'neutral',
  target: 'es2018',
  dts: true,
  clean: true,
  sourcemap: false,
  treeshake: true,
});
