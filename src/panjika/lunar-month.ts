/**
 * The lunar months, from new moon to new moon. Pure, like the engine. The rules
 * are in "Tithi birthday" in docs/SOURCES.md. Months are counted from 1 for
 * Baisakh, as in bengali-date.ts, and the year is that of the Bengali San in
 * which the Sun is in the month's own rashi.
 */
import type { Method } from '../engine/index.ts';
import { daysAt, sunAndMoon, tithiAt, tithiEnd } from '../engine/index.ts';
import { monthEntry } from './bengali-date.ts';

const DAY = 86_400_000;
/** From one new moon to the next, on average. */
export const SYNODIC = 29.530588 * DAY;
/** How far the Sun may be from the edge of a rashi at a new moon for panjikas to differ over the month: half a day. */
const DOUBT = DAY / 2;

/** When something runs, from its first moment to the first after it. */
export interface Run {
  readonly start: number;
  readonly end: number;
}

/** A tithi, of the round of the Moon that has it nearest to a moment. */
export function tithiNear(number: number, near: number, method: Method): Run {
  const target = (number - 1) * 12;
  let at = near;
  for (let i = 0; i < 30; i++) {
    const { moon, sun } = sunAndMoon(daysAt(at, method), method);
    const short = ((((target - moon + sun) % 360) + 540) % 360) - 180;
    at += (short / 360) * SYNODIC;
    if (Math.abs(short) < 0.5) break;
  }
  // Half a day before it begins, the tithi before it is running.
  const start = tithiEnd(at - DAY / 2, method);
  return { start, end: tithiEnd(start, method) };
}

/** Each time a tithi begins between two moments. */
export function tithiRuns(number: number, from: number, to: number, method: Method): Run[] {
  const found: Run[] = [];
  // From one to the next, so that none is passed over. The first is before `from`, or on it.
  let run = tithiNear(number, from - SYNODIC / 2, method);
  for (; run.start < to; run = tithiNear(number, run.start + SYNODIC, method)) {
    if (run.start >= from) found.push(run);
  }
  return found;
}

export interface LunarMonth extends Run {
  readonly year: number;
  readonly month: number;
  /** The extra one, in which the Sun enters no rashi. It has the name of the month after it. */
  readonly adhika: boolean;
  /** Whether the Sun enters two rashis in it, so that it stands for the next month as well. */
  readonly kshaya: boolean;
}

/** The new moons with the Sun in the rashi of a month. Its lunar month begins at the last of them. The Sun's entries can be moved, to see what hangs on them. */
function beginnings(year: number, month: number, method: Method, moved: number): number[] {
  const entry = (m: number) => monthEntry(year + Math.floor((m - 1) / 12), ((m - 1) % 12) + 1, method) + moved;
  return tithiRuns(1, entry(month), entry(month + 1), method).map(({ start }) => start);
}

const before = (year: number, month: number) => (month === 1 ? [year - 1, 12] as const : [year, month - 1] as const);

function natural(year: number, month: number, method: Method, moved: number): number {
  const own = beginnings(year, month, method, moved).at(-1);
  // With no new moon in its rashi, it shares the month before it.
  return own ?? beginnings(...before(year, month), method, moved).at(-1) ?? NaN;
}

export interface Natural extends Run {
  /** Whether an adhika month of the same name goes before it. */
  readonly twice: boolean;
  /** Whether it is one with the month before it. */
  readonly shared: boolean;
  /** Whether the Sun changes rashi so near a new moon that another panjika may name another month so. */
  readonly doubtful: boolean;
}

/** The month of a name in a year: the natural one, where an adhika month has that name too. */
export function naturalMonth(year: number, month: number, method: Method): Natural {
  const own = beginnings(year, month, method, 0);
  const start = natural(year, month, method, 0);
  return {
    start, end: tithiNear(1, start + SYNODIC, method).start,
    twice: own.length > 1, shared: own.length === 0,
    doubtful: [-DOUBT, DOUBT].some((moved) => natural(year, month, method, moved) !== start),
  };
}

/** The lunar month that a moment is in. */
export function lunarMonth(instant: number, method: Method): LunarMonth {
  let start = tithiNear(1, instant, method).start;
  if (start > instant) ({ start } = tithiNear(1, start - SYNODIC, method));
  const { start: end } = tithiNear(1, start + SYNODIC, method);
  if (end <= instant) return lunarMonth(end + DAY, method);
  const rashi = (at: number) => Math.floor(sunAndMoon(daysAt(at, method), method).sun / 30);
  const [first, last] = [rashi(start), rashi(end)];
  // The year whose month of that name has this new moon in it.
  const about = Math.round(1433 + (start - monthEntry(1433, first + 1, method)) / (365.2587 * DAY));
  const year = [about - 1, about, about + 1].find((y) => start >= monthEntry(y, first + 1, method) - DAY && start < monthEntry(y, first + 1, method) + 33 * DAY) ?? about;
  const entered = (last - first + 12) % 12;
  return { start, end, year, month: first + 1, adhika: entered === 0, kshaya: entered === 2 };
}

/** The tithi of a lunar month. */
export function tithiOf(number: number, { start }: Run, method: Method): Run {
  return tithiNear(number, start + ((number - 1) / 30) * SYNODIC, method);
}

/** The month that something in the middle of a tithi belongs to. In a kshaya month, the first half of each tithi is of the first of its two months. */
export function monthOfBirth(instant: number, method: Method): LunarMonth {
  const found = lunarMonth(instant, method);
  if (!found.kshaya || tithiAt(instant, method).elapsed < 0.5) return found;
  return found.month === 12 ? { ...found, year: found.year + 1, month: 1 } : { ...found, month: found.month + 1 };
}
