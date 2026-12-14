/**
 * ReDoS guard: every exported pattern must stay fast on adversarial input.
 * Linear patterns finish these 50k-character inputs in well under 1 ms; the
 * quadratic patterns fixed in v3.1 took 650-960 ms here, the exponential ones hours.
 */
import { describe, it, expect } from 'vitest';
import * as general from '../src/regex';
import * as phones from '../src/phones-regex';
import * as currencies from '../src/currencies-regex';

const N = 50_000;
const ATTACKS: readonly string[] = [
  'a'.repeat(N) + '!',
  '1'.repeat(N) + 'x',
  ' '.repeat(N) + '\u0000',
  'x' + ' '.repeat(N) + 'x',
  'a.'.repeat(N / 2) + ' ',
  'a@' + 'a.'.repeat(N / 2) + ' ',
  '#' + 'a'.repeat(N) + '!',
  '<a' + ' '.repeat(N),
  '<' + 'a'.repeat(N),
  '<a ' + 'b="c" '.repeat(N / 6),
  '/a'.repeat(N / 2) + '!',
  '-'.repeat(N) + '!',
  '0:'.repeat(N / 2) + 'g',
  '+' + '1'.repeat(N) + 'x',
];
const BUDGET_MS = 100;

const patterns = Object.entries({ ...general, ...phones, ...currencies }).filter(
  (entry): entry is [string, RegExp] => entry[1] instanceof RegExp
);

describe('ReDoS guard', () => {
  it('covers every exported pattern', () => {
    expect(patterns.length).toBeGreaterThanOrEqual(350);
  });

  it.each(patterns)('%s stays fast on adversarial input', (name, rx) => {
    for (const input of ATTACKS) {
      rx.lastIndex = 0;
      const start = performance.now();
      rx.test(input);
      const elapsed = performance.now() - start;
      expect(
        elapsed,
        `${name} took ${elapsed.toFixed(1)} ms on ${JSON.stringify(input.slice(0, 8))}…`
      ).toBeLessThan(BUDGET_MS);
    }
  });
});
