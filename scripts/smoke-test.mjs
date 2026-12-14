#!/usr/bin/env node
/**
 * Smoke test for the package as consumers resolve it.
 *
 * For every subpath in package.json "exports" it checks that:
 *   - require() and import() both load it,
 *   - both formats expose the same, non-empty set of named exports,
 *   - a few representative helpers behave the same in both formats.
 *
 * It imports "helping-js" by name, so it tests whatever that name resolves to:
 *   - run from this repo (`npm run smoke`, after `npm run build`), Node.js
 *     self-reference resolves it to the local build;
 *   - copied next to an installed tarball (as CI does), it tests the published files.
 *
 * Dependency-free on purpose: it must run on every supported Node.js version
 * without devDependencies installed.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const NAME = 'helping-js';

const pkg = JSON.parse(readFileSync(require.resolve(`${NAME}/package.json`), 'utf8'));
assert.equal(pkg.name, NAME, 'resolved the wrong package');

/** Named exports only: drop interop keys that differ between module systems. */
const namedExports = (mod) =>
  Object.keys(mod)
    .filter((key) => key !== 'default' && key !== '__esModule' && key !== 'module.exports')
    .sort();

let failures = 0;
let total = 0;

for (const subpath of Object.keys(pkg.exports)) {
  if (subpath === './package.json') continue;
  const specifier = subpath === '.' ? NAME : `${NAME}/${subpath.slice(2)}`;
  try {
    const cjs = require(specifier);
    const esm = await import(specifier);
    const cjsKeys = namedExports(cjs);
    const esmKeys = namedExports(esm);
    assert.ok(cjsKeys.length > 0, 'require() returned no named exports');
    assert.deepEqual(esmKeys, cjsKeys, 'ESM and CJS export different names');
    total += cjsKeys.length;
  } catch (error) {
    failures++;
    console.error(
      `✗ ${specifier}\n  ${String(error?.message ?? error)
        .split('\n')
        .join('\n  ')}`
    );
  }
}

// Behaviour spot checks through both module systems.
const cjsRoot = require(NAME);
const esmRoot = await import(NAME);
const cjsRegex = require(`${NAME}/core/regex`);
const esmRegex = await import(`${NAME}/core/regex`);
const esmForm = await import(`${NAME}/preset/form`);

for (const [label, root, regex] of [
  ['cjs', cjsRoot, cjsRegex],
  ['esm', esmRoot, esmRegex],
]) {
  try {
    assert.equal(root.isString('x'), true);
    assert.equal(root.isNumber('1'), false);
    assert.equal(regex.RX_EMAIL.test('user@example.com'), true);
    assert.equal(regex.RX_EMAIL.test('user@example..com'), false);
    // Linear-time pattern: must not hang on a long adversarial input.
    assert.equal(regex.RX_TRIM_RIGHT.test(`${' '.repeat(100_000)}x`), false);
  } catch (error) {
    failures++;
    console.error(`✗ ${label} behaviour check\n  ${error.message}`);
  }
}

const formResult = esmForm.validate(
  { email: 'user@example.com' },
  { email: esmForm.RX_EMAIL, missing: esmForm.isString }
);
if (formResult.valid !== false || formResult.errors.missing !== false) {
  failures++;
  console.error('✗ preset/form validate() check');
}

if (failures > 0) {
  console.error(`\n${failures} smoke check(s) failed on Node.js ${process.version}`);
  process.exit(1);
}
console.log(
  `✓ ${NAME}@${pkg.version}: ${Object.keys(pkg.exports).length - 1} entry points, ` +
    `${total} named exports, CJS and ESM agree (Node.js ${process.version})`
);
