import { afterEach, describe, expect, it, vi } from 'vitest';
import { between, notGreaterThan, notLessThan, randChoice, randInt, strPad } from '../src/number';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('randInt', () => {
  it('maps Math.random onto the inclusive range', () => {
    const random = vi.spyOn(Math, 'random');
    random.mockReturnValue(0);
    expect(randInt(1, 6)).toBe(1);
    random.mockReturnValue(0.5);
    expect(randInt(1, 6)).toBe(4);
    random.mockReturnValue(0.999999);
    expect(randInt(1, 6)).toBe(6);
  });

  it('supports negative ranges', () => {
    const random = vi.spyOn(Math, 'random');
    random.mockReturnValue(0);
    expect(randInt(-5, -1)).toBe(-5);
    random.mockReturnValue(0.999999);
    expect(randInt(-5, -1)).toBe(-1);
  });

  it('returns min when min equals max', () => {
    expect(randInt(7, 7)).toBe(7);
    expect(randInt(-3, -3)).toBe(-3);
  });

  it('returns integers within bounds and reaches both ends', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const n = randInt(-2, 2);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(-2);
      expect(n).toBeLessThanOrEqual(2);
      seen.add(n);
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
  });
});

describe('randChoice', () => {
  it('picks the element selected by Math.random', () => {
    const random = vi.spyOn(Math, 'random');
    const items = ['a', 'b', 'c'];
    random.mockReturnValue(0);
    expect(randChoice(items)).toBe('a');
    random.mockReturnValue(0.5);
    expect(randChoice(items)).toBe('b');
    random.mockReturnValue(0.999999);
    expect(randChoice(items)).toBe('c');
  });

  it('always returns an element of the array', () => {
    const items = [10, 20, 30];
    for (let i = 0; i < 50; i++) {
      expect(items).toContain(randChoice(items));
    }
    expect(randChoice(['only'])).toBe('only');
  });

  it('returns undefined for an empty array', () => {
    expect(randChoice([])).toBeUndefined();
  });
});

describe('between', () => {
  it('keeps the bounds themselves', () => {
    expect(between(0, 0, 10)).toBe(0);
    expect(between(10, 0, 10)).toBe(10);
  });

  it('clamps negative, fractional and infinite values', () => {
    expect(between(-5.5, -3, 3)).toBe(-3);
    expect(between(2.5, -3, 3)).toBe(2.5);
    expect(between(Infinity, 0, 1)).toBe(1);
    expect(between(-Infinity, 0, 1)).toBe(0);
  });
});

describe('notLessThan', () => {
  it('raises values below the minimum to the minimum', () => {
    expect(notLessThan(-1, 0)).toBe(0);
    expect(notLessThan(5, 0)).toBe(5);
    expect(notLessThan(0, 0)).toBe(0);
    expect(notLessThan(-10, -20)).toBe(-10);
    expect(notLessThan(0.1, 0.5)).toBe(0.5);
  });
});

describe('notGreaterThan', () => {
  it('lowers values above the maximum to the maximum', () => {
    expect(notGreaterThan(11, 10)).toBe(10);
    expect(notGreaterThan(5, 10)).toBe(5);
    expect(notGreaterThan(10, 10)).toBe(10);
    expect(notGreaterThan(-1, -5)).toBe(-5);
    expect(notGreaterThan(0.9, 0.5)).toBe(0.5);
  });
});

describe('strPad', () => {
  it('pads on the left with spaces by default', () => {
    expect(strPad('x', 4)).toBe('   x');
  });

  it('coerces non-string input', () => {
    expect(strPad(7, 3, '0')).toBe('007');
    expect(strPad(true, 6, '.')).toBe('..true');
  });

  it('returns the string unchanged when it is already long enough', () => {
    expect(strPad('abc', 3, '0')).toBe('abc');
    expect(strPad('abcd', 2, '0')).toBe('abcd');
    expect(strPad('abc', 0)).toBe('abc');
    expect(strPad('abc', -5)).toBe('abc');
  });

  it('pads an empty string', () => {
    expect(strPad('', 3, '0')).toBe('000');
  });

  it('uses only the first character of a longer padChar', () => {
    expect(strPad('1', 3, 'xy')).toBe('xx1');
  });

  it('falls back to a space for an empty padChar', () => {
    expect(strPad('1', 3, '')).toBe('  1');
  });
});
