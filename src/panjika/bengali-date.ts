/**
 * The date by Bengal's own calendar, in the Bengali San. A month begins the
 * morning after the Sun of the Surya Siddhanta enters a rashi, by the midnight
 * rule: see "Bengali dates" in docs/SOURCES.md. Days are counted from 1 January
 * 1970, and each runs from sunrise to sunrise.
 */
import type { Method } from '../engine/index.ts';
import { daysAt, DEFAULT_METHOD, sunAndMoon, tithiEnd } from '../engine/index.ts';

const DAY = 86_400_000;

export interface BengaliDate {
  readonly year: number;
  /** Counted from 1 for Baisakh. */
  readonly month: number;
  readonly day: number;
}

/** The rule speaks of midnight. It is taken at Kolkata, so that a date is the same everywhere. */
const KOLKATA = 88.36 * 240_000;
/** 24 minutes, the distance from midnight within which the tithi decides. */
const GHATIKA = 24 * 60_000;
/** The civil days and years of a mahayuga: i. 34-37. */
const YEAR = (1_577_917_828 / 4_320_000) * DAY;
/** Baisakh of the year 1433 began about now. Only a place to start looking from. */
const NEAR = { year: 1433, instant: Date.UTC(2026, 3, 14) };

const KARKATA = 4;
const MAKARA = 10;

/** When the Sun enters the rashi that a month belongs to, counted from 1 for Mesha. No bija touches the Sun, so of the text's numbers any will do. */
export function monthEntry(year: number, month: number, method: Method): number {
  const target = (month - 1) * 30;
  const guess = NEAR.instant + (year - NEAR.year + (month - 1) / 12) * YEAR;
  let [before, after] = [guess - 8 * DAY, guess + 8 * DAY];
  while (after - before > 500) {
    const middle = (before + after) / 2;
    const ahead = ((sunAndMoon(daysAt(middle, method), method).sun - target + 540) % 360) - 180;
    if (ahead < 0) before = middle;
    else after = middle;
  }
  return after;
}

/** The method whose Sun the months go by: the text's with the numbers of the panjika, or the real one. */
const sunOf = (method: Method): Method => (method.ephemeris ? method : DEFAULT_METHOD);
const starts = new Map<Method, Map<number, number>>();

/** The first day of a month. Months past Chaitra run on into the next year. */
export function monthStart(year: number, month: number, by: Method): number {
  const method = sunOf(by);
  let known = starts.get(method);
  if (!known) starts.set(method, known = new Map());
  const key = year * 12 + month - 1;
  let found = known.get(key);
  if (found === undefined) {
    const [y, m] = [Math.floor(key / 12), (key % 12) + 1];
    const at = monthEntry(y, m, method) + KOLKATA;
    const midnight = Math.round(at / DAY);
    // Before midnight the next day is the first. After it, the one after that.
    let late = at >= midnight * DAY;
    if (Math.abs(at - midnight * DAY) <= GHATIKA) {
      if (m === KARKATA) late = false;
      else if (m === MAKARA) late = true;
      else {
        // Sunrise is taken at 6. The tithi then running must last until the Sun's entry.
        const sunrise = (midnight - 1) * DAY + DAY / 4 - KOLKATA;
        late = tithiEnd(sunrise, method) < at - KOLKATA;
      }
    }
    found = midnight + (late ? 1 : 0);
    known.set(key, found);
  }
  return found;
}

export const monthLength = (year: number, month: number, method: Method) => monthStart(year, month + 1, method) - monthStart(year, month, method);

/** The day that a Bengali date names, or undefined if its month is shorter. */
export function dayOf({ year, month, day }: BengaliDate, method: Method): number | undefined {
  return day >= 1 && day <= monthLength(year, month, method) ? monthStart(year, month, method) + day - 1 : undefined;
}

export function bengaliDate(day: number, method: Method): BengaliDate {
  const months = Math.floor(((day * DAY - NEAR.instant) / YEAR) * 12) + 1;
  let key = NEAR.year * 12 + months;
  while (monthStart(0, key + 1, method) > day) key--;
  while (monthStart(0, key + 2, method) <= day) key++;
  return { year: Math.floor(key / 12), month: (key % 12) + 1, day: day - monthStart(0, key + 1, method) + 1 };
}
