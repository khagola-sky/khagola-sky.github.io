/**
 * The day on which a birth tithi falls each year, by the lunar month and by the
 * Bengali month. Pure, like the engine. The rules are in "Tithi birthday" in
 * docs/SOURCES.md.
 */
import type { Method } from '../engine/index.ts';
import { bengaliDate, monthStart } from './bengali-date.ts';
import type { LunarMonth, Run } from './lunar-month.ts';
import { monthOfBirth, naturalMonth, tithiOf, tithiRuns } from './lunar-month.ts';
import { dayBySunrise } from './risen.ts';
import { spans } from './spans.ts';

const DAY = 86_400_000;
/** Two muhurtas. */
const MUHURTAS = 96 * 60_000;

export interface Where {
  readonly latitude: number;
  readonly longitude: number;
}

/** What a birth is remembered by. */
export interface BirthTithi {
  /** 1 to 30 from Shukla Pratipada. */
  readonly number: number;
  /** The Moon's nakshatra at the birth. Undefined if it changed during that tithi and the time is not known. */
  readonly nakshatra: number | undefined;
  readonly lunar: Pick<LunarMonth, 'month' | 'adhika'>;
  /** The month of the Bengali date of birth, counted from 1 for Baisakh. */
  readonly bengali: number;
}

export interface Kept extends Run {
  /** The day it is kept on, counted from 1 January 1970. */
  readonly day: number;
  /** At how many sunrises it is running. */
  readonly sunrises: number;
  /** The day by the Dharmasindhu, where that is another. */
  readonly other: number | undefined;
}

/** The day of a tithi: the one at whose sunrise it is running. */
export function dayOfTithi({ start, end }: Run, nakshatra: number | undefined, { latitude, longitude }: Where, method: Method): Kept {
  const dayAt = (instant: number) => dayBySunrise(instant, latitude, longitude);
  const [first, last] = [dayAt(start), dayAt(end - 1)];
  const sunrises = last - first;
  // It begins and ends between two sunrises, so there is one day only.
  if (sunrises === 0) return { start, end, day: first, sunrises, other: undefined };

  // The Dharmasindhu: of two days, the one on which the tithi meets the nakshatra of birth.
  const days = sunrises > 1 ? [last - 1, last] : [first, last];
  const met = new Set<number>();
  let from = start;
  for (const { number, end: until } of spans('nakshatra', start, end, method)) {
    if (number === nakshatra) for (let day = dayAt(from); day <= dayAt(Math.min(until, end) - 1); day++) if (days.includes(day)) met.add(day);
    from = until;
  }
  // If it meets it on both or on neither, the later, as long as it runs far enough past that sunrise.
  const [only] = met;
  const second = met.size === 1 && only !== undefined ? only : dayAt(end - 1 - MUHURTAS) >= last ? last : last - 1;
  if (sunrises > 1) return { start, end, day: second, sunrises, other: undefined };
  return { start, end, day: last, sunrises, other: second === last ? undefined : second };
}

/** What a birth is remembered by. With no time known, one for each tithi that ran between two moments. */
export function birthTithis(from: number, to: number, bengaliDay: number, method: Method): BirthTithi[] {
  const bengali = bengaliDate(bengaliDay, method).month;
  let start = from;
  return spans('tithi', from, Math.max(to, from + 1), method).map(({ number, end }) => {
    const until = Math.max(Math.min(end, to), start + 1);
    const nakshatras = spans('nakshatra', start, until, method);
    const { month, adhika } = monthOfBirth((start + until) / 2, method);
    start = end;
    return { number, nakshatra: nakshatras.length === 1 ? nakshatras[0]?.number : undefined, lunar: { month, adhika }, bengali };
  });
}

export interface Birthday {
  readonly year: number;
  readonly lunar: Kept & { /** An adhika month of the same name goes before. */ readonly twice: boolean; readonly shared: boolean; readonly doubtful: boolean };
  /** In the Bengali month: one, and now and then two or none. */
  readonly bengali: readonly Kept[];
}

/** The tithi birthdays of one year of the Bengali San. */
export function birthdayOf({ number, nakshatra, lunar, bengali }: BirthTithi, year: number, where: Where, method: Method): Birthday {
  const { twice, shared, doubtful, ...month } = naturalMonth(year, lunar.month, method);
  const keep = (run: Run) => dayOfTithi(run, nakshatra, where, method);
  const [first, next] = [monthStart(year, bengali, method), monthStart(year, bengali + 1, method)];
  return {
    year,
    lunar: { ...keep(tithiOf(number, month, method)), twice, shared, doubtful },
    // It can begin some days before the day it is kept on.
    bengali: tithiRuns(number, (first - 3) * DAY, (next + 1) * DAY, method).map(keep).filter(({ day }) => day >= first && day < next),
  };
}

/** Those still to come, by year, and the last that has passed. */
export function birthdaysFrom(of: BirthTithi, today: number, years: number, where: Where, method: Method): { readonly past: Birthday | undefined; readonly coming: readonly Birthday[] } {
  const { year } = bengaliDate(today, method);
  const latest = (b: Birthday) => Math.max(b.lunar.day, ...b.bengali.map(({ day }) => day));
  const all: Birthday[] = [];
  for (let y = year - 2; all.filter((b) => latest(b) >= today).length < years; y++) all.push(birthdayOf(of, y, where, method));
  return { past: all.filter((b) => latest(b) < today).at(-1), coming: all.filter((b) => latest(b) >= today) };
}

