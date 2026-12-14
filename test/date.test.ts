/**
 * Dates are built from local components and read back with local getters, so these
 * tests pass in any time zone. Times of day stay clear of DST transition hours, except
 * in the tests that pin a zone with `inTimeZone`.
 */
import { describe, expect, it } from 'vitest';
import {
  addDate,
  cloneDate,
  getCalendar,
  getMonthEnd,
  getMonthStart,
  isIsoFormat,
  parseISO,
} from '../src/date';
import type { CalendarDay } from '../src/date';

/** `[year, month (1-12), day, hours, minutes, seconds, ms]` in local time. */
function parts(d: Date): number[] {
  return [
    d.getFullYear(),
    d.getMonth() + 1,
    d.getDate(),
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds(),
  ];
}

/**
 * Run `fn` with the process time zone set to `tz`. Node applies a runtime change of
 * `process.env.TZ` to `Date` immediately.
 */
function inTimeZone(tz: string, fn: () => void): void {
  const previous = process.env.TZ;
  process.env.TZ = tz;
  try {
    fn();
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
}

describe('cloneDate', () => {
  it('returns a different Date with the same time', () => {
    const d = new Date(2024, 0, 15, 10, 30, 45, 123);
    const copy = cloneDate(d);
    expect(copy).not.toBe(d);
    expect(copy.getTime()).toBe(d.getTime());

    copy.setFullYear(2000);
    expect(d.getFullYear()).toBe(2024);
  });

  it('keeps an invalid date invalid', () => {
    expect(Number.isNaN(cloneDate(new Date(Number.NaN)).getTime())).toBe(true);
  });
});

describe('addDate', () => {
  it('returns a new Date and leaves the input untouched', () => {
    const d = new Date(2024, 0, 15, 12);
    const before = d.getTime();
    const result = addDate(d, { days: 1, hours: 1 });
    expect(result).not.toBe(d);
    expect(d.getTime()).toBe(before);
  });

  it('returns an equal copy when no amounts are given', () => {
    const d = new Date(2024, 0, 15, 12, 34, 56, 789);
    expect(addDate(d)).not.toBe(d);
    expect(addDate(d).getTime()).toBe(d.getTime());
    expect(addDate(d, {}).getTime()).toBe(d.getTime());
    expect(addDate(d, { years: 0, days: 0, seconds: 0 }).getTime()).toBe(d.getTime());
  });

  it('adds days across month, year and leap-day boundaries', () => {
    expect(parts(addDate(new Date(2024, 0, 31, 12), { days: 1 }))).toEqual([
      2024, 2, 1, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 1, 28, 12), { days: 1 }))).toEqual([
      2024, 2, 29, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2023, 1, 28, 12), { days: 1 }))).toEqual([
      2023, 3, 1, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 11, 31, 12), { days: 1 }))).toEqual([
      2025, 1, 1, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 0, 15, 12), { days: 366 }))).toEqual([
      2025, 1, 15, 12, 0, 0, 0,
    ]);
  });

  it('adds months and years', () => {
    expect(parts(addDate(new Date(2024, 0, 15, 12), { months: 1 }))).toEqual([
      2024, 2, 15, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 0, 15, 12), { months: 13 }))).toEqual([
      2025, 2, 15, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 5, 15, 12), { years: 2 }))).toEqual([
      2026, 6, 15, 12, 0, 0, 0,
    ]);
  });

  it('subtracts with negative amounts', () => {
    expect(parts(addDate(new Date(2024, 0, 1, 12), { days: -1 }))).toEqual([
      2023, 12, 31, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 2, 15, 12), { months: -3 }))).toEqual([
      2023, 12, 15, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 5, 15, 12), { years: -4 }))).toEqual([
      2020, 6, 15, 12, 0, 0, 0,
    ]);
  });

  it('adds hours, minutes and seconds, carrying into larger units', () => {
    const noon = new Date(2024, 0, 15, 12, 0, 0, 500);
    expect(parts(addDate(noon, { hours: 5, minutes: 30, seconds: 15 }))).toEqual([
      2024, 1, 15, 17, 30, 15, 500,
    ]);
    expect(parts(addDate(noon, { minutes: 90 }))).toEqual([2024, 1, 15, 13, 30, 0, 500]);
    expect(parts(addDate(noon, { seconds: -61 }))).toEqual([2024, 1, 15, 11, 58, 59, 500]);
    expect(parts(addDate(new Date(2024, 0, 15, 18), { hours: 12 }))).toEqual([
      2024, 1, 16, 6, 0, 0, 0,
    ]);
  });

  it('adds sub-day amounts as elapsed time away from DST changes', () => {
    const noon = new Date(2024, 0, 15, 12);
    expect(addDate(noon, { hours: 2 }).getTime() - noon.getTime()).toBe(2 * 3600_000);
    expect(addDate(noon, { minutes: -45 }).getTime() - noon.getTime()).toBe(-45 * 60_000);
    expect(addDate(noon, { seconds: 90 }).getTime() - noon.getTime()).toBe(90_000);
  });

  it('applies every unit in one call', () => {
    const result = addDate(new Date(2024, 0, 15, 12), {
      years: 1,
      months: 2,
      days: 3,
      hours: 4,
      minutes: 5,
      seconds: 6,
    });
    expect(parts(result)).toEqual([2025, 3, 18, 16, 5, 6, 0]);
  });

  it('clamps to the last day of the target month', () => {
    // 3.0.0 overflowed into the next month: Jan 31 + 1 month was Mar 2.
    const jan31 = new Date(2024, 0, 31, 12);
    expect(parts(addDate(jan31, { months: 1 }))).toEqual([2024, 2, 29, 12, 0, 0, 0]);
    expect(parts(addDate(new Date(2025, 0, 31, 12), { months: 1 }))).toEqual([
      2025, 2, 28, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(jan31, { months: 3 }))).toEqual([2024, 4, 30, 12, 0, 0, 0]);
    expect(parts(addDate(new Date(2024, 2, 31, 12), { months: -1 }))).toEqual([
      2024, 2, 29, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 1, 29, 12), { years: 1 }))).toEqual([
      2025, 2, 28, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(new Date(2024, 1, 29, 12), { years: 4 }))).toEqual([
      2028, 2, 29, 12, 0, 0, 0,
    ]);
    expect(parts(addDate(jan31, { years: 1, months: 1 }))).toEqual([2025, 2, 28, 12, 0, 0, 0]);
  });

  it('adds hours, minutes and seconds as elapsed time across a DST change', () => {
    // 3.0.0 set the wall clock instead: in New York, 01:30 EDT on the night clocks go back
    // plus one hour gave 02:30 EST, two real hours later.
    inTimeZone('America/New_York', () => {
      const fallBack = new Date(Date.UTC(2025, 10, 2, 5, 30)); // 01:30 EDT, Nov 2 2025
      expect(fallBack.getHours()).toBe(1);
      expect(addDate(fallBack, { hours: 1 }).getTime() - fallBack.getTime()).toBe(3600_000);
      expect(addDate(fallBack, { minutes: 60 }).getTime() - fallBack.getTime()).toBe(3600_000);
      expect(addDate(fallBack, { seconds: 3600 }).getTime() - fallBack.getTime()).toBe(3600_000);

      const springForward = new Date(Date.UTC(2025, 2, 9, 6, 30)); // 01:30 EST, Mar 9 2025
      const later = addDate(springForward, { hours: 1 });
      expect(later.getTime() - springForward.getTime()).toBe(3600_000);
      expect(later.getHours()).toBe(3);
    });
  });

  it('keeps the wall-clock time when adding days across a DST change', () => {
    inTimeZone('America/New_York', () => {
      const noon = new Date(2025, 2, 8, 12); // the day before clocks go forward
      const next = addDate(noon, { days: 1 });
      expect(parts(next)).toEqual([2025, 3, 9, 12, 0, 0, 0]);
      expect(next.getTime() - noon.getTime()).toBe(23 * 3600_000);
    });
  });
});

describe('getMonthStart', () => {
  it('returns local midnight on the first day of the month', () => {
    expect(parts(getMonthStart(new Date(2024, 1, 15, 13, 45, 12, 345)))).toEqual([
      2024, 2, 1, 0, 0, 0, 0,
    ]);
    expect(parts(getMonthStart(new Date(2024, 11, 31, 23, 59)))).toEqual([2024, 12, 1, 0, 0, 0, 0]);
  });

  it('returns a new Date and leaves the input untouched', () => {
    const d = new Date(2024, 1, 15, 13);
    const before = d.getTime();
    expect(getMonthStart(d)).not.toBe(d);
    expect(d.getTime()).toBe(before);
  });
});

describe('getMonthEnd', () => {
  it('returns the last millisecond of the month', () => {
    expect(parts(getMonthEnd(new Date(2024, 1, 15, 13)))).toEqual([2024, 2, 29, 23, 59, 59, 999]);
    expect(parts(getMonthEnd(new Date(2023, 1, 1)))).toEqual([2023, 2, 28, 23, 59, 59, 999]);
    expect(parts(getMonthEnd(new Date(2024, 3, 30, 12)))).toEqual([2024, 4, 30, 23, 59, 59, 999]);
    expect(parts(getMonthEnd(new Date(2024, 11, 5)))).toEqual([2024, 12, 31, 23, 59, 59, 999]);
  });

  it('stays in the same month when given its last day', () => {
    expect(parts(getMonthEnd(new Date(2024, 0, 31, 10)))).toEqual([2024, 1, 31, 23, 59, 59, 999]);
  });

  it('is one millisecond before the next month starts', () => {
    expect(getMonthEnd(new Date(2024, 0, 10)).getTime() + 1).toBe(
      getMonthStart(new Date(2024, 1, 10)).getTime()
    );
  });

  it('returns a new Date and leaves the input untouched', () => {
    const d = new Date(2024, 1, 15, 13);
    const before = d.getTime();
    expect(getMonthEnd(d)).not.toBe(d);
    expect(d.getTime()).toBe(before);
  });
});

describe('getCalendar', () => {
  /** Day-of-month numbers per week, `null` for leading blanks. */
  function dayNumbers(weeks: Array<Array<CalendarDay | null>>): Array<Array<number | null>> {
    return weeks.map((week) => week.map((cell) => (cell ? cell.date.getDate() : null)));
  }

  it('builds Sunday-first weeks with leading nulls (February 2024)', () => {
    expect(dayNumbers(getCalendar(2024, 2))).toEqual([
      [null, null, null, null, 1, 2, 3],
      [4, 5, 6, 7, 8, 9, 10],
      [11, 12, 13, 14, 15, 16, 17],
      [18, 19, 20, 21, 22, 23, 24],
      [25, 26, 27, 28, 29],
    ]);
  });

  it('labels days with their short weekday name', () => {
    const weeks = getCalendar(2024, 2);
    expect(weeks[0].map((cell) => (cell ? cell.label : null))).toEqual([
      null,
      null,
      null,
      null,
      'Thu',
      'Fri',
      'Sat',
    ]);
    expect(weeks[1].map((cell) => (cell ? cell.label : null))).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ]);
  });

  it('creates one local-midnight Date per day of the requested month', () => {
    const days = getCalendar(2024, 2)
      .flat()
      .filter((cell): cell is CalendarDay => cell !== null);
    expect(days).toHaveLength(29);
    days.forEach((cell, i) => {
      expect(parts(cell.date)).toEqual([2024, 2, i + 1, 0, 0, 0, 0]);
    });
  });

  it('has no blanks when the month starts on a Sunday', () => {
    // February 2015: starts on Sunday and has exactly four weeks.
    expect(dayNumbers(getCalendar(2015, 2))).toEqual([
      [1, 2, 3, 4, 5, 6, 7],
      [8, 9, 10, 11, 12, 13, 14],
      [15, 16, 17, 18, 19, 20, 21],
      [22, 23, 24, 25, 26, 27, 28],
    ]);
  });

  it('spans six rows when a 31-day month starts on a Saturday (March 2025)', () => {
    const weeks = getCalendar(2025, 3);
    expect(weeks.map((week) => week.length)).toEqual([7, 7, 7, 7, 7, 2]);
    expect(weeks[0].slice(0, 6)).toEqual([null, null, null, null, null, null]);
    expect(weeks[0][6]?.label).toBe('Sat');
    expect(weeks[5].map((cell) => cell?.date.getDate())).toEqual([30, 31]);
  });

  it('counts the days of 30-day months and December', () => {
    const count = (year: number, month: number): number =>
      getCalendar(year, month)
        .flat()
        .filter((cell) => cell !== null).length;
    expect(count(2024, 4)).toBe(30);
    expect(count(2024, 12)).toBe(31);
    expect(count(2023, 2)).toBe(28);
  });
});

describe('parseISO', () => {
  it('parses a date-only ISO string as UTC midnight', () => {
    expect(parseISO('2020-01-15')?.toISOString()).toBe('2020-01-15T00:00:00.000Z');
  });

  it('honours an explicit Z or offset', () => {
    expect(parseISO('2020-01-15T10:20:30.123Z')?.toISOString()).toBe('2020-01-15T10:20:30.123Z');
    expect(parseISO('2020-01-15T10:20:30+02:00')?.toISOString()).toBe('2020-01-15T08:20:30.000Z');
  });

  it('parses a date-time without an offset as local time', () => {
    const d = parseISO('2020-01-15T10:20:30');
    expect(d).toBeInstanceOf(Date);
    expect(d && parts(d)).toEqual([2020, 1, 15, 10, 20, 30, 0]);
  });

  it('returns null for strings that cannot be parsed', () => {
    expect(parseISO('')).toBeNull();
    expect(parseISO('not a date')).toBeNull();
    expect(parseISO('2020-13-45')).toBeNull();
  });
});

describe('isIsoFormat', () => {
  it('accepts strings that start with YYYY-MM-DD', () => {
    expect(isIsoFormat('2020-01-15')).toBe(true);
    expect(isIsoFormat('2020-01-15T10:20:30Z')).toBe(true);
    expect(isIsoFormat('2020-01-15 trailing text')).toBe(true);
  });

  it('rejects other shapes', () => {
    expect(isIsoFormat('2020-1-15')).toBe(false);
    expect(isIsoFormat('15-01-2020')).toBe(false);
    expect(isIsoFormat('2020/01/15')).toBe(false);
    expect(isIsoFormat(' 2020-01-15')).toBe(false);
    expect(isIsoFormat('20200115')).toBe(false);
    expect(isIsoFormat('')).toBe(false);
  });

  it('coerces non-string input with String()', () => {
    expect(isIsoFormat(20200115)).toBe(false);
    expect(isIsoFormat(null)).toBe(false);
    expect(isIsoFormat(undefined)).toBe(false);
    expect(isIsoFormat({ toString: () => '2020-01-15' })).toBe(true);
  });
});
