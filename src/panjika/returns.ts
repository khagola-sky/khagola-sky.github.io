/**
 * When a sky comes back. All nine grahas do not return to their rashis
 * together, so a return is a time when the two slowest, Jupiter and Saturn,
 * are both back in theirs. Of each such time, the day on which most of the
 * others match is taken. Pure, like the engine. See "Sky returns" in
 * docs/SOURCES.md.
 */
import type { GrahaId, Method } from '../engine/index.ts';
import { daysAt, grahas } from '../engine/index.ts';

const DAY = 86_400_000;
const RASHI = 30;

/** Rahu stands for Ketu as well, which is always opposite. Where days tie, the earlier in this order counts for more. */
const COUNTED = ['jupiter', 'saturn', 'rahu', 'mars', 'sun', 'venus', 'mercury', 'moon'] as const;
export type Counted = (typeof COUNTED)[number];

/** More than Jupiter and Saturn ever move in a day, in degrees. */
export const FASTEST = { jupiter: 0.28, saturn: 0.15 } as const;

/** The two slow ones turn back now and then, and can leave their rashis and return within a year. That is still one return. */
const APART = 400;

export type Rashis = Readonly<Record<GrahaId, number>>;

export interface Return {
  readonly instant: number;
  readonly same: readonly Counted[];
}

/** The rashi of each graha, counted from 1 for Mesha. */
export function rashisAt(instant: number, method: Method): Rashis {
  const places = grahas(daysAt(instant, method), method);
  return Object.fromEntries(Object.entries(places).map(([id, { longitude }]) => [id, Math.floor(longitude / RASHI) + 1])) as Record<GrahaId, number>;
}

/** Those that change their rashi within half a day of a moment. If the time of day is not known, nobody can say where they stood. */
export function unsure(instant: number, method: Method): Counted[] {
  const [before, after] = [rashisAt(instant - DAY / 2, method), rashisAt(instant + DAY / 2, method)];
  return COUNTED.filter((id) => id !== 'jupiter' && id !== 'saturn' && before[id] !== after[id]);
}

const worth = (same: readonly Counted[]) => same.reduce((sum, id) => sum + 1000 + 2 ** (COUNTED.length - COUNTED.indexOf(id)), 0);

/** Degrees from a longitude to the nearer edge of a rashi. 0 inside it. */
function outside(longitude: number, rashi: number): number {
  const past = (longitude - (rashi - 1) * RASHI + 360) % 360;
  return past < RASHI ? 0 : Math.min(past - RASHI, 360 - past);
}

/**
 * Looks at every day between two moments, at the hour of the sky asked about,
 * and gives the best day of each return. It stops now and then, so that a
 * caller can let the screen draw.
 */
export function* findReturns(instant: number, method: Method, from: number, to: number, leftOut: readonly Counted[] = []): Generator<undefined, Return[]> {
  const asked = rashisAt(instant, method);
  const counted = COUNTED.filter((id) => !leftOut.includes(id));
  const last = Math.floor((to - instant) / DAY);
  const found: { start: number; end: number; best: number; first: number; until: number; same: readonly Counted[] }[] = [];
  let looked = 0;
  for (let day = Math.ceil((from - instant) / DAY); day <= last;) {
    if (++looked % 40 === 0) yield;
    const at = instant + day * DAY;
    const places = grahas(daysAt(at, method), method);
    // Neither can be back before it has crossed what still lies between.
    const wait = Math.max(outside(places.jupiter.longitude, asked.jupiter) / FASTEST.jupiter, outside(places.saturn.longitude, asked.saturn) / FASTEST.saturn);
    if (wait > 0) {
      day += Math.max(1, Math.floor(wait));
      continue;
    }
    const same = counted.filter((id) => Math.floor(places[id].longitude / RASHI) + 1 === asked[id]);
    const value = worth(same);
    let current = found.at(-1);
    if (!current || day - current.end > APART) {
      current = { start: day, end: day, best: 0, first: day, until: day, same };
      found.push(current);
    }
    current.end = day;
    if (value > current.best) Object.assign(current, { best: value, first: day, until: day, same });
    else if (value === current.best && day === current.until + 1) current.until = day;
    day++;
  }
  // The sky asked about is not a return of itself. The middle of the days that match alike is shown.
  return found.filter(({ start, end }) => start > APART || end < -APART)
    .map(({ first, until, same }) => ({ instant: instant + Math.floor((first + until) / 2) * DAY, same }));
}

/** The one that matches best. Of equals, the nearer to a moment. */
export function closest(returns: readonly Return[], to: number): Return | undefined {
  return [...returns].sort((a, b) => worth(b.same) - worth(a.same) || Math.abs(a.instant - to) - Math.abs(b.instant - to))[0];
}
