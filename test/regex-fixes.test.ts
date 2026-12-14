import { describe, it, expect } from 'vitest';
import * as R from '../src/regex';
import * as C from '../src/currencies-regex';
import { RX_PHONE_AR } from '../src/phones-regex';
import { isNumeric } from '../src/types';

describe('RX_EMAIL', () => {
  it('accepts ordinary addresses (unchanged)', () => {
    for (const ok of ['a@b.co', 'user.name+tag@example.co.uk', 'x@[1.2.3.4]', 'o@sub.domain.io']) {
      expect(R.RX_EMAIL.test(ok), ok).toBe(true);
    }
  });
  it('rejects empty domain labels', () => {
    for (const bad of ['a@.b.c', 'a@b..c', 'a@b.c.', 'a@b', 'a b@c.d', '@b.co', 'a@@b.co']) {
      expect(R.RX_EMAIL.test(bad), bad).toBe(false);
    }
  });
});

describe('RX_NUMBER / isNumeric', () => {
  it('keeps the same unsigned-decimal semantics', () => {
    for (const ok of ['0', '42', '3.14', '.5', '007']) expect(R.RX_NUMBER.test(ok), ok).toBe(true);
    for (const bad of ['', '.', '1.', '-1', '+1', '1e3', ' 1', '1.2.3', 'abc']) {
      expect(R.RX_NUMBER.test(bad), bad).toBe(false);
    }
    expect(isNumeric(12.5)).toBe(true);
  });
});

describe('RX_HASH_ID', () => {
  it('matches the same ids as before', () => {
    expect(R.RX_HASH_ID.test('#main')).toBe(true);
    expect(R.RX_HASH_ID.test('#a-b:c.d_1')).toBe(true);
    expect(R.RX_HASH_ID.test('#1abc')).toBe(false);
    expect(R.RX_HASH_ID.test('#')).toBe(false);
  });
});

describe('RX_FILE_PATH', () => {
  it('matches the same paths as before', () => {
    for (const ok of ['a', 'dir/file', '/usr/local/bin', 'a/b/', '/x'])
      expect(R.RX_FILE_PATH.test(ok), ok).toBe(true);
    for (const bad of ['', '/', '//a', 'a//b', 'a b', 'a/./b'])
      expect(R.RX_FILE_PATH.test(bad), bad).toBe(false);
  });
});

describe('RX_HTML_TAG family', () => {
  it('keeps capture groups: 1 = tag, 2 = attributes, 3 = content', () => {
    const m = '<div class="a">hi</div>'.match(R.RX_HTML_TAG_NAME);
    expect(m?.[1]).toBe('div');
    expect(m?.[2]).toBe(' class="a"');
    expect(m?.[3]).toBe('hi');
  });
  it('matches self-closing tags', () => {
    expect('<br />'.match(R.RX_HTML_TAG_NAME)?.[2]).toBe(' ');
    expect('<br/>'.match(R.RX_HTML_TAG_NAME)?.[2]).toBeUndefined();
  });
  it('allows ">" inside quoted attribute values', () => {
    const m = '<p title="a > b">t</p>'.match(R.RX_HTML_TAG_NAME);
    expect(m?.[2]).toBe(' title="a > b"');
    expect(m?.[3]).toBe('t');
  });
  it('matches headings and custom elements', () => {
    expect('<h1>Title</h1>'.match(R.RX_HTML_TAG_NAME)?.[1]).toBe('h1');
    expect('<my-el data-x="1">x</my-el>'.match(R.RX_HTML_TAG_NAME)?.[1]).toBe('my-el');
  });
  it('finds every tag with the global variant', () => {
    expect('<b>1</b> <i>2</i>'.match(R.RX_HTML_TAG)).toEqual(['<b>1</b>', '<i>2</i>']);
  });
});

describe('RX_HTML_TAG_ATTRIBUTE', () => {
  it('finds name="value" pairs', () => {
    const html = '<a href="/x" data-id="5" title="T">';
    expect([...html.matchAll(R.RX_HTML_TAG_ATTRIBUTE)].map((m) => [m[1], m[2]])).toEqual([
      ['href', '/x'],
      ['id', '5'],
      ['title', 'T'],
    ]);
  });
});

describe('RX_IPV6 is anchored', () => {
  it('accepts full and compressed addresses', () => {
    for (const ok of [
      '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
      '2001:db8::8a2e:370:7334',
      '::1',
      '::',
      'fe80::1',
      '1:2:3:4:5:6:7:8',
      '1::',
    ]) {
      expect(R.RX_IPV6.test(ok), ok).toBe(true);
    }
  });
  it('rejects garbage that merely contains an address', () => {
    for (const bad of [
      'zzz1::zzz',
      'not-an-ip 1:2:3:4:5:6:7:8 trailing',
      '1:2:3:4:5:6:7:8:9',
      'gggg::1',
      '',
    ]) {
      expect(R.RX_IPV6.test(bad), bad).toBe(false);
    }
  });
});

describe('ISO date / time patterns', () => {
  it('RX_ISO_DATE_TIME_TZ requires a full timestamp with a zone', () => {
    expect(R.RX_ISO_DATE_TIME_TZ.test('2020-01-01T10:00:00Z')).toBe(true);
    expect(R.RX_ISO_DATE_TIME_TZ.test('2020-01-01T10:00:00+05:30')).toBe(true);
    expect(R.RX_ISO_DATE_TIME_TZ.test('garbage +05:00')).toBe(false);
    expect(R.RX_ISO_DATE_TIME_TZ.test('2020-01-01T10:00:00Zjunk')).toBe(false);
    expect(R.RX_ISO_DATE_TIME_TZ.test('2020-01-01T10:00:00')).toBe(false);
  });
  it('RX_TIME_24H_MS_TZ requires a full time with a zone', () => {
    expect(R.RX_TIME_24H_MS_TZ.test('23:59:59.123Z')).toBe(true);
    expect(R.RX_TIME_24H_MS_TZ.test('07:00:00.5-03:00')).toBe(true);
    expect(R.RX_TIME_24H_MS_TZ.test('nonsense-01:00')).toBe(false);
  });
  it('RX_ISO_DATE_TIME_MS requires a literal "." before milliseconds', () => {
    expect(R.RX_ISO_DATE_TIME_MS.test('2020-01-01T10:00:00.123')).toBe(true);
    expect(R.RX_ISO_DATE_TIME_MS.test('2020-01-01T10:00:00X123')).toBe(false);
  });
});

describe('trailing-whitespace patterns', () => {
  it('behave exactly like the classic patterns', () => {
    for (const s of ['  a b  ', 'a', '   ', '\t x\n', '', ' x', 'x ']) {
      expect(s.replace(R.RX_TRIM_RIGHT, ''), JSON.stringify(s)).toBe(s.replace(/\s+$/, ''));
      expect(s.replace(R.RX_LEADING_TRAILING_WHITESPACE, ''), JSON.stringify(s)).toBe(s.trim());
    }
  });
});

describe('currency patterns treat separators literally', () => {
  it('accepts well-formed amounts', () => {
    expect(C.RX_CURRENCY_USD.test('$1,234.56')).toBe(true);
    expect(C.RX_CURRENCY_EUR.test('1.234,56€')).toBe(true);
    expect(C.RX_CURRENCY_GBP.test('1,234.56£')).toBe(true);
    expect(C.RX_CURRENCY_BRL.test('R$1.234,56')).toBe(true);
    expect(C.RX_CURRENCY_INR.test('₹1,234.50')).toBe(true);
    expect(C.RX_CURRENCY_AED.test('د.إ1,234.50')).toBe(true);
  });
  it('rejects arbitrary characters in separator positions', () => {
    expect(C.RX_CURRENCY_EUR.test('1x234,56€')).toBe(false);
    expect(C.RX_CURRENCY_GBP.test('1,234x56£')).toBe(false);
    expect(C.RX_CURRENCY_GBP.test('1,23£')).toBe(false);
    expect(C.RX_CURRENCY_BRL.test('R$1x234,56')).toBe(false);
    expect(C.RX_CURRENCY_AED.test('دxإ1,234.50')).toBe(false);
  });
});

describe('phones', () => {
  it('RX_PHONE_AR still accepts Buenos Aires numbers', () => {
    expect(RX_PHONE_AR.test('+541112345678')).toBe(true);
  });
});
