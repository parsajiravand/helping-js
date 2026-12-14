import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  camelCase,
  camelToWords,
  kebabCase,
  randString,
  reverseString,
  snakeCase,
  studlyCase,
  titleCase,
} from '../src/string';

const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

describe('studlyCase', () => {
  it('upper-cases the first character and keeps the rest', () => {
    expect(studlyCase('foo')).toBe('Foo');
    expect(studlyCase('fooBar')).toBe('FooBar');
    expect(studlyCase('x')).toBe('X');
    expect(studlyCase('Already')).toBe('Already');
    expect(studlyCase('1st')).toBe('1st');
  });

  it('returns "" for an empty string and coerces non-strings', () => {
    expect(studlyCase('')).toBe('');
    expect(studlyCase(42)).toBe('42');
  });
});

describe('kebabCase', () => {
  it('converts camel, Pascal, snake and spaced input', () => {
    expect(kebabCase('userName')).toBe('user-name');
    expect(kebabCase('FooBar')).toBe('foo-bar');
    expect(kebabCase('foo_bar_baz')).toBe('foo-bar-baz');
    expect(kebabCase('Hello World')).toBe('hello-world');
  });

  it('lower-cases an all-caps word without splitting it', () => {
    expect(kebabCase('HELLO')).toBe('hello');
  });

  it('returns "" for an empty string', () => {
    expect(kebabCase('')).toBe('');
  });
});

describe('snakeCase', () => {
  it('converts camel, Pascal, kebab and spaced input', () => {
    expect(snakeCase('fooBar')).toBe('foo_bar');
    expect(snakeCase('FooBar')).toBe('foo_bar');
    expect(snakeCase('foo-bar baz')).toBe('foo_bar_baz');
    expect(snakeCase('Hello World')).toBe('hello_world');
  });

  it('keeps snake_case input as it is', () => {
    expect(snakeCase('already_snake')).toBe('already_snake');
  });

  it('returns "" for an empty string', () => {
    expect(snakeCase('')).toBe('');
  });

  it('collapses runs of separators and trims them, like kebabCase', () => {
    // 3.0.0 gave '_foo__bar_' and 'foo__bar' for these.
    expect(snakeCase(' foo  bar ')).toBe('foo_bar');
    expect(snakeCase('foo__bar')).toBe('foo_bar');
    expect(snakeCase('foo_-bar')).toBe('foo_bar');
    expect(snakeCase('__private__')).toBe('private');
    expect(snakeCase('-fooBar-')).toBe('foo_bar');
  });
});

describe('camelCase', () => {
  it('lower-cases a leading capital', () => {
    expect(camelCase('FooBar')).toBe('fooBar');
    expect(camelCase('User_id')).toBe('userId');
  });

  it('keeps digits after a separator', () => {
    expect(camelCase('item 2 name')).toBe('item2Name');
  });

  it('returns "" for an empty string', () => {
    expect(camelCase('')).toBe('');
  });
});

describe('camelToWords', () => {
  it('inserts a space before each capital letter', () => {
    expect(camelToWords('fooBarBaz')).toBe('foo Bar Baz');
    expect(camelToWords('firstName')).toBe('first Name');
  });

  it('trims the leading space produced by PascalCase input', () => {
    expect(camelToWords('FooBar')).toBe('Foo Bar');
  });

  it('leaves strings without capitals unchanged', () => {
    expect(camelToWords('lower')).toBe('lower');
    expect(camelToWords('')).toBe('');
  });
});

describe('titleCase', () => {
  it('capitalizes the first letter of each word and lower-cases the rest', () => {
    expect(titleCase('hello world')).toBe('Hello World');
    expect(titleCase('hELLO wORLD')).toBe('Hello World');
    expect(titleCase('HELLO')).toBe('Hello');
  });

  it('treats an apostrophe as part of the word', () => {
    expect(titleCase("don't stop")).toBe("Don't Stop");
  });

  it('keeps whitespace as it is', () => {
    expect(titleCase('  a  b ')).toBe('  A  B ');
    expect(titleCase('')).toBe('');
  });

  it('starts words at any Unicode letter, not only ASCII ones', () => {
    // 3.0.0 matched words with `\w`, so 'élan' became 'éLan'.
    expect(titleCase('élan vital')).toBe('Élan Vital');
    expect(titleCase('ÜBER straße')).toBe('Über Straße');
    expect(titleCase('москва и питер')).toBe('Москва И Питер');
    expect(titleCase('2nd place')).toBe('2nd Place');
    expect(titleCase('_id field')).toBe('_id Field');
  });
});

describe('randString', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns a string of the requested length made of letters and digits', () => {
    for (const length of [1, 8, 64]) {
      const s = randString(length);
      expect(s).toHaveLength(length);
      expect([...s].every((ch) => ALPHANUMERIC.includes(ch))).toBe(true);
    }
  });

  it('returns "" for length 0', () => {
    expect(randString(0)).toBe('');
  });

  it('maps the ends of the Math.random range to the first and last character', () => {
    const random = vi.spyOn(Math, 'random');
    random.mockReturnValue(0);
    expect(randString(3)).toBe('AAA');
    random.mockReturnValue(0.999999);
    expect(randString(3)).toBe('999');
  });

  it('can produce every character of the alphabet', () => {
    const random = vi.spyOn(Math, 'random');
    for (let i = 0; i < ALPHANUMERIC.length; i++) {
      random.mockReturnValueOnce((i + 0.5) / ALPHANUMERIC.length);
    }
    expect(randString(ALPHANUMERIC.length)).toBe(ALPHANUMERIC);
  });
});

describe('reverseString', () => {
  it('reverses the characters', () => {
    expect(reverseString('abc')).toBe('cba');
    expect(reverseString('ab cd')).toBe('dc ba');
    expect(reverseString('racecar')).toBe('racecar');
  });

  it('returns "" for an empty string and coerces non-strings', () => {
    expect(reverseString('')).toBe('');
    expect(reverseString(123)).toBe('321');
  });
});
