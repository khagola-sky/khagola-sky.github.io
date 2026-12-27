/**
 * The date by Bengal's own calendar, in the Bengali San. A month begins the
 * morning after the Sun of the Surya Siddhanta enters a rashi, by the midnight
 * rule: see "Bengali dates" in docs/SOURCES.md. Days are counted from 1 January
 * 1970, and each runs from sunrise to sunrise.
 */
import { daysAt, DEFAULT_METHOD, longitudes, tithiEnd } from '../engine/index.ts';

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

/** When the Sun enters the rashi that a month belongs to, counted from 1 for Mesha. The numbers chosen on the page do not change it, since no bija touches the Sun. */
export function monthEntry(year: number, month: number): number {
  const target = (month - 1) * 30;
  const guess = NEAR.instant + (year - NEAR.year + (month - 1) / 12) * YEAR;
  let [before, after] = [guess - 8 * DAY, guess + 8 * DAY];
  while (after - before > 500) {
    const middle = (before + after) / 2;
    const ahead = ((longitudes(daysAt(middle, DEFAULT_METHOD), DEFAULT_METHOD).sun - target + 540) % 360) - 180;
    if (ahead < 0) before = middle;
    else after = middle;
  }
  return after;
}

const starts = new Map<number, number>();

/** The first day of a month. Months past Chaitra run on into the next year. */
export function monthStart(year: number, month: number): number {
  const key = year * 12 + month - 1;
  let found = starts.get(key);
  if (found === undefined) {
    const [y, m] = [Math.floor(key / 12), (key % 12) + 1];
    const at = monthEntry(y, m) + KOLKATA;
    const midnight = Math.round(at / DAY);
    // Before midnight the next day is the first. After it, the one after that.
    let late = at >= midnight * DAY;
    if (Math.abs(at - midnight * DAY) <= GHATIKA) {
      if (m === KARKATA) late = false;
      else if (m === MAKARA) late = true;
      else {
        // Sunrise is taken at 6. The tithi then running must last until the Sun's entry.
        const sunrise = (midnight - 1) * DAY + DAY / 4 - KOLKATA;
        late = tithiEnd(sunrise, DEFAULT_METHOD) < at - KOLKATA;
      }
    }
    found = midnight + (late ? 1 : 0);
    starts.set(key, found);
  }
  return found;
}

export const monthLength = (year: number, month: number) => monthStart(year, month + 1) - monthStart(year, month);

/** The day that a Bengali date names, or undefined if its month is shorter. */
export function dayOf({ year, month, day }: BengaliDate): number | undefined {
  return day >= 1 && day <= monthLength(year, month) ? monthStart(year, month) + day - 1 : undefined;
}

export function bengaliDate(day: number): BengaliDate {
  const months = Math.floor(((day * DAY - NEAR.instant) / YEAR) * 12) + 1;
  let key = NEAR.year * 12 + months;
  while (monthStart(0, key + 1) > day) key--;
  while (monthStart(0, key + 2) <= day) key++;
  return { year: Math.floor(key / 12), month: (key % 12) + 1, day: day - monthStart(0, key + 1) + 1 };
}
