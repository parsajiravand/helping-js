/**
 * Date helpers (ported from helper-js).
 *
 * @module helping-js/core/date
 */

import { splitArray } from './array';
import { studlyCase } from './string';

export interface DateDelta {
  years?: number;
  months?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
}

export interface CalendarDay {
  date: Date;
  label: string;
}

export function cloneDate(d: Date): Date {
  return new Date(d.getTime());
}

/** New Date shifted by the given (possibly negative) amounts. */
export function addDate(
  date: Date,
  { years = 0, months = 0, days = 0, hours = 0, minutes = 0, seconds = 0 }: DateDelta = {}
): Date {
  const r = cloneDate(date);
  if (years) r.setFullYear(r.getFullYear() + years);
  if (months) r.setMonth(r.getMonth() + months);
  if (days) r.setDate(r.getDate() + days);
  if (hours) r.setHours(r.getHours() + hours);
  if (minutes) r.setMinutes(r.getMinutes() + minutes);
  if (seconds) r.setSeconds(r.getSeconds() + seconds);
  return r;
}

/** First millisecond of the month (local time). */
export function getMonthStart(date: Date): Date {
  const d = cloneDate(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Last millisecond of the month (local time). */
export function getMonthEnd(date: Date): Date {
  const d = cloneDate(date);
  d.setMonth(d.getMonth() + 1, 0);
  d.setHours(23, 59, 59, 999);
  return d;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Month grid for `year` / `month` (1-12), split into weeks starting on Sunday.
 * Leading blanks are `null`.
 */
export function getCalendar(year: number, month: number): Array<Array<CalendarDay | null>> {
  const first = new Date(year, month - 1, 1);
  const startWeekday = first.getDay();
  const daysInMonth = getMonthEnd(first).getDate();
  const cells: Array<Date | null> = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month - 1, d));
  const weeks = splitArray(cells, 7);
  return weeks.map((week) =>
    week.map((day) =>
      day ? { date: day, label: studlyCase((WEEKDAYS[day.getDay()] as string).slice(0, 3)) } : null
    )
  );
}

/** `new Date(str)`, or `null` when the string cannot be parsed. */
export function parseISO(str: string): Date | null {
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** True when the string starts with `YYYY-MM-DD`. */
export function isIsoFormat(str: unknown): boolean {
  return /^\d{4}-\d{2}-\d{2}/.test(String(str));
}
