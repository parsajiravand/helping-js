# Contributing to helping-js

Thanks for helping! Bug reports, new or corrected patterns, fixes and documentation improvements are all welcome.

## Before you start

- **Found a bug or a wrong pattern?** [Open an issue](https://github.com/parsajiravand/helping-js/issues/new/choose) with an input that shows the problem. For phone and currency patterns, include a real example and, if you can, a source for the format.
- **Want to add a feature?** Open an issue first so we can agree on the API before you write code.
- **Found a security problem?** Do not open a public issue; follow [SECURITY.md](SECURITY.md).

## Set up

You need Node.js 22 or newer for the development tools (the published package supports Node.js 18+). The repository pins the version CI uses in `.nvmrc`.

```bash
git clone https://github.com/parsajiravand/helping-js.git
cd helping-js
npm ci
npm run check
```

`npm run check` runs everything CI runs. These are the individual scripts:

| Script                  | What it does                                                                 |
| ----------------------- | ---------------------------------------------------------------------------- |
| `npm test`              | Run the tests once (Vitest). `npm run test:watch` re-runs on change.         |
| `npm run test:coverage` | Tests with a coverage report in `coverage/`.                                 |
| `npm run lint`          | ESLint, including `eslint-plugin-regexp` checks on every pattern.            |
| `npm run typecheck`     | TypeScript checks for the source and the tests.                              |
| `npm run format`        | Format with Prettier (`npm run format:check` only checks).                   |
| `npm run build`         | Build `core/` with tsdown: ES modules, CommonJS and type declarations.       |
| `npm run smoke`         | Load every entry point of the build through `require()` and `import()`.      |
| `npm run lint:package`  | Check `package.json` exports and types with publint and Are the Types Wrong. |
| `npm run size`          | Check bundle-size budgets (size-limit).                                      |

## Project layout

```text
src/            TypeScript source, one file per entry point (src/preset/form.ts is the form preset)
test/           Vitest tests (*.test.ts)
scripts/        smoke-test.mjs, run in CI against the packed tarball on every supported Node.js version
docs/           Documentation site (VuePress), deployed separately
core/           Build output; generated, not committed
```

## Adding or changing a regex pattern

Patterns are public API, so they need a little extra care:

1. Export it from the right file (`src/regex.ts`, `src/phones-regex.ts` or `src/currencies-regex.ts`) with an explicit type: `export const RX_NAME: RegExp = /.../;`.
2. Anchor validators with `^...$`, escape literal dots (`\.`), and avoid nested or overlapping quantifiers. `npm run lint` rejects patterns that can backtrack super-linearly, and `test/regex-safety.test.ts` runs every pattern against 50,000-character adversarial inputs.
3. Add tests with strings that must match and strings that must not.
4. Add a row to the table on the matching docs page (`docs/docs/regex/index.md`, `phone-regex` or `currency-regex`). Put the pattern in backticks, escape `|` as `\|`, and use a sample that the pattern really matches.

Changing an existing pattern can break users who rely on it, so explain in the pull request which inputs change and why.

## Pull requests

- Keep each pull request focused on one change, and add or update tests for it.
- Run `npm run check` before pushing.
- Add a line to the `Unreleased` section of [CHANGELOG.md](CHANGELOG.md) for anything users will notice.
- Commit messages in the [Conventional Commits](https://www.conventionalcommits.org) style (`fix(regex): ...`, `feat(string): ...`) are appreciated but not required.

## Releasing (maintainers)

1. Update `version` in `package.json` and give the `Unreleased` section of `CHANGELOG.md` its version and date.
2. Merge to `master` and wait for CI to pass.
3. Create a GitHub Release with the tag `vX.Y.Z` (matching `package.json`). Mark it as a pre-release to publish under the `next` dist-tag.
4. The [Release workflow](.github/workflows/release.yml) runs all checks again and publishes to npm with provenance.

One-time setup: on npmjs.com, add this repository as a trusted publisher for the package (workflow `release.yml`, environment `npm`). Until then, the workflow falls back to an `NPM_TOKEN` repository secret holding a granular access token.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By taking part you agree to uphold it.
