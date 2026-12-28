import { normalize, signed } from './angle.ts';
import { daysAt } from './clock.ts';
import { sunAndMoon } from './longitudes.ts';
import type { Method } from './method.ts';

const TITHI_ARC = 12;
const NAKSHATRA_ARC = 360 / 27;
/** ii. 65: a yoga is 800′ of the sum of the two longitudes. */
const YOGA_ARC = 360 / 27;
/** ii. 69: a karana is half a tithi. */
const KARANA_ARC = 6;

/** Longer than any of these divisions, except a rashi, which has its own limit. */
const SEARCH_MS = 1.5 * 86_400_000;
const RASHI_SEARCH_MS = 3 * 86_400_000;

export interface Division {
  /** Counted from 1. Tithis run 1 to 30 from Shukla Pratipada, karanas 1 to 60 from the same point, nakshatras 1 to 27 from Ashvini, yogas 1 to 27 from Vishkambha. */
  readonly number: number;
  /** How much of it has passed, 0 to 1. */
  readonly elapsed: number;
}

type AngleAt = (instant: number) => number;

function divisionAt(angle: number, arc: number): Division {
  const position = angle / arc;
  const index = Math.min(Math.floor(position), Math.round(360 / arc) - 1);
  return { number: index + 1, elapsed: position - index };
}

/** First whole millisecond after `instant` at which a steadily growing angle enters its next division. */
function endOfDivision(angleAt: AngleAt, arc: number, instant: number, search = SEARCH_MS): number {
  const target = divisionAt(angleAt(instant), arc).number * arc;
  let before = Math.floor(instant);
  let after = Math.ceil(instant + search);
  while (after - before > 1) {
    const middle = Math.floor((before + after) / 2);
    if (signed(angleAt(middle) - target) < 0) before = middle;
    else after = middle;
  }
  return after;
}

function elongation(method: Method): AngleAt {
  return (instant) => {
    const { moon, sun } = sunAndMoon(daysAt(instant, method), method);
    return normalize(moon - sun);
  };
}

function moonLongitude(method: Method): AngleAt {
  return (instant) => sunAndMoon(daysAt(instant, method), method).moon;
}

/** The tithi at an instant: the Moon's lead over the Sun, 12° each. */
export function tithiAt(instant: number, method: Method): Division {
  return divisionAt(elongation(method)(instant), TITHI_ARC);
}

/** When the tithi at an instant ends, in milliseconds since 1970 UTC. The same everywhere on Earth. */
export function tithiEnd(instant: number, method: Method): number {
  return endOfDivision(elongation(method), TITHI_ARC, instant);
}

/** The Moon's nakshatra at an instant, 13°20′ each. */
export function nakshatraAt(instant: number, method: Method): Division {
  return divisionAt(moonLongitude(method)(instant), NAKSHATRA_ARC);
}

/** When the Moon leaves the nakshatra it is in at an instant, in milliseconds since 1970 UTC. */
export function nakshatraEnd(instant: number, method: Method): number {
  return endOfDivision(moonLongitude(method), NAKSHATRA_ARC, instant);
}

function sum(method: Method): AngleAt {
  return (instant) => {
    const { moon, sun } = sunAndMoon(daysAt(instant, method), method);
    return normalize(moon + sun);
  };
}

/** The yoga at an instant: the sum of the Sun's and Moon's longitudes, 13°20′ each. */
export function yogaAt(instant: number, method: Method): Division {
  return divisionAt(sum(method)(instant), YOGA_ARC);
}

export function yogaEnd(instant: number, method: Method): number {
  return endOfDivision(sum(method), YOGA_ARC, instant);
}

/** The karana at an instant, counted 1 to 60 through the lunar month. */
export function karanaAt(instant: number, method: Method): Division {
  return divisionAt(elongation(method)(instant), KARANA_ARC);
}

export function karanaEnd(instant: number, method: Method): number {
  return endOfDivision(elongation(method), KARANA_ARC, instant);
}

/** The rashi of the Moon at an instant, 30° each, counted 1 to 12 from Mesha. */
export function moonRashiAt(instant: number, method: Method): Division {
  return divisionAt(moonLongitude(method)(instant), 30);
}

export function moonRashiEnd(instant: number, method: Method): number {
  return endOfDivision(moonLongitude(method), 30, instant, RASHI_SEARCH_MS);
}
