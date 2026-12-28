/**
 * The days that people look out for: each Ekadashi, Purnima, Amavasya and
 * sankranti, with its beginning and end, and the day it is set against. Pure,
 * like the engine. The rules are in "Coming up" in docs/SOURCES.md.
 */
import type { Method } from '../engine/index.ts';
import { bengaliDate, monthEntry, monthStart } from './bengali-date.ts';
import { dayBySunrise } from './risen.ts';
import { spans } from './spans.ts';

const DAY = 86_400_000;

interface Dated {
  /** The day it is set against, counted from 1 January 1970. */
  readonly day: number;
  readonly start: number;
  readonly end: number;
}

export interface TithiDay extends Dated {
  readonly kind: 'tithi';
  /** 11, 15, 26 or 30, counted from Shukla Pratipada. */
  readonly number: number;
  /** Whether it is still running at the sunrise of the next day as well. */
  readonly twice: boolean;
}

/** The Sun enters a rashi at a moment, so it starts and ends together. */
export interface Sankranti extends Dated {
  readonly kind: 'sankranti';
  /** The rashi entered, counted from 1 for Mesha. */
  readonly rashi: number;
}

export type Coming = TithiDay | Sankranti;

const WANTED = [11, 15, 26, 30];

/** Those from today on that begin before a moment, in order of time. The one running now is among them. */
export function comingUp(now: number, until: number, latitude: number, longitude: number, method: Method): Coming[] {
  const today = Math.floor((now + longitude * 240_000) / DAY);
  const dayOf = (instant: number) => dayBySunrise(instant, latitude, longitude);
  const found: Coming[] = [];

  let start = NaN;
  // Far enough back that the first tithi, whose beginning is not known, is over before today.
  for (const { number, end } of spans('tithi', (today - 2) * DAY, until, method)) {
    if (WANTED.includes(number) && !Number.isNaN(start)) {
      // It is running at every sunrise after the day it begins in. Now and then there is none, or a second.
      const [first, last] = [dayOf(start), dayOf(end - 1)];
      found.push({ kind: 'tithi', number, start, end, day: Math.min(first + 1, last), twice: last - first > 1 });
    }
    start = end;
  }

  const { year, month } = bengaliDate(today, method);
  for (let key = year * 12 + month - 1; ; key++) {
    const [y, m] = [Math.floor(key / 12), (key % 12) + 1];
    const at = monthEntry(y, m, method);
    if (at >= until) break;
    // The last day of the month before.
    found.push({ kind: 'sankranti', rashi: m, start: at, end: at, day: monthStart(y, m, method) - 1 });
  }

  return found
    .filter((c) => c.day >= today || c.end > now)
    .sort((a, b) => a.day - b.day || a.start - b.start);
}
