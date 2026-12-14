/**
 * ReDoS guard: every exported pattern must stay fast on adversarial input.
 *
 * Linear patterns finish these 50k-character inputs in well under a few ms; the
 * quadratic patterns fixed in v3.1 took 650-960 ms here, the exponential ones hours.
 * The attack shapes come from an empirical scan of all patterns against ~140 inputs.
 */
import { describe, it, expect } from 'vitest';
import * as general from '../src/regex';
import * as phones from '../src/phones-regex';
import * as currencies from '../src/currencies-regex';

/** Repeat `unit` to about `n` characters, then append `tail` (which forces a failure). */
const repeatTo = (unit: string, n: number, tail = ''): string =>
  unit.repeat(Math.ceil(n / unit.length)) + tail;

const attacks = (n: number): string[] => [
  repeatTo('a', n, '!'),
  repeatTo('1', n, 'x'),
  repeatTo(' ', n, '\u0000'),
  'x' + repeatTo(' ', n, 'x'),
  repeatTo('a.', n, ' '),
  'a@' + repeatTo('a.', n, ' '),
  '#' + repeatTo('a', n, '!'),
  '<a' + repeatTo(' ', n),
  '<' + repeatTo('a', n),
  '<a ' + repeatTo('b="c" ', n),
  repeatTo('/a', n, '!'),
  repeatTo('-', n, '!'),
  repeatTo('0:', n, 'g'),
  '+' + repeatTo('1', n, 'x'),
  repeatTo('<a>', n),
  repeatTo('{', n, '\n'),
  repeatTo('[', n, '\n'),
  repeatTo('{"a":', n, '\n'),
];

const patterns = Object.entries({ ...general, ...phones, ...currencies }).filter(
  (entry): entry is [string, RegExp] => entry[1] instanceof RegExp
);

/**
 * Unanchored search helpers documented as quadratic in the worst case: from every
 * candidate start they scan ahead for a closing tag or bracket. They run on smaller
 * input with a looser budget, which still catches exponential blow-ups.
 */
const KNOWN_QUADRATIC = new Set([
  'RX_HTML_TAGS',
  'RX_JSON_OBJECT',
  'RX_JSON_ARRAY',
  'RX_JSON_VALUE',
  'RX_JSON_PAIR',
  'RX_JSON_ARRAY_ELEMENT',
  'RX_JSON_ARRAY_ELEMENT_FIRST',
  'RX_JSON_ARRAY_ELEMENT_MIDDLE',
  'RX_JSON_ARRAY_ELEMENT_LAST',
  // RX_HTML_TAG and its 13 deprecated aliases share one source.
  ...patterns.filter(([, rx]) => rx.source === general.RX_HTML_TAG.source).map(([name]) => name),
]);

const linear = patterns.filter(([name]) => !KNOWN_QUADRATIC.has(name));
const quadratic = patterns.filter(([name]) => KNOWN_QUADRATIC.has(name));

/**
 * Time `rx.test(input)`. A run over budget is repeated (up to three runs in all) and the
 * fastest counts, so a GC pause or a busy machine cannot fail a linear pattern, while a
 * backtracking one is slow on every run.
 */
function fastestRun(rx: RegExp, input: string, budgetMs: number): number {
  let fastest = Infinity;
  for (let run = 0; run < 3 && fastest >= budgetMs; run++) {
    rx.lastIndex = 0;
    const start = performance.now();
    rx.test(input);
    fastest = Math.min(fastest, performance.now() - start);
  }
  rx.lastIndex = 0;
  return fastest;
}

function expectFast(name: string, rx: RegExp, inputs: readonly string[], budgetMs: number) {
  for (const input of inputs) {
    const elapsed = fastestRun(rx, input, budgetMs);
    expect(
      elapsed,
      `${name} took ${elapsed.toFixed(1)} ms on ${JSON.stringify(input.slice(0, 8))}…`
    ).toBeLessThan(budgetMs);
  }
}

describe('ReDoS guard', () => {
  it('covers every exported pattern', () => {
    expect(patterns.length).toBeGreaterThanOrEqual(350);
    expect(quadratic).toHaveLength(23);
  });

  const LINEAR_INPUTS = attacks(50_000);
  it.each(linear)('%s is linear on 50k-character adversarial input', (name, rx) => {
    expectFast(name, rx, LINEAR_INPUTS, 100);
  });

  const QUADRATIC_INPUTS = attacks(10_000);
  it.each(quadratic)('%s (documented quadratic search) stays bounded', (name, rx) => {
    expectFast(name, rx, QUADRATIC_INPUTS, 250);
  });
});
