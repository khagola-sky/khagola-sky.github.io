import { ahargana } from './ahargana.ts';
import { normalize, signed } from './angle.ts';
import { longitudes } from './longitudes.ts';
import type { Method } from './method.ts';

const TITHI_ARC = 12;
const NAKSHATRA_ARC = 360 / 27;

/** Longer than any tithi or nakshatra, and short enough not to skip one. */
const SEARCH_MS = 1.5 * 86_400_000;

export interface Division {
  /** Counted from 1. Tithis run 1 to 30 from Shukla Pratipada, nakshatras 1 to 27 from Ashvini. */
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
function endOfDivision(angleAt: AngleAt, arc: number, instant: number): number {
  const target = divisionAt(angleAt(instant), arc).number * arc;
  let before = Math.floor(instant);
  let after = Math.ceil(instant + SEARCH_MS);
  while (after - before > 1) {
    const middle = Math.floor((before + after) / 2);
    if (signed(angleAt(middle) - target) < 0) before = middle;
    else after = middle;
  }
  return after;
}

function elongation(method: Method): AngleAt {
  return (instant) => {
    const { moon, sun } = longitudes(ahargana(instant), method);
    return normalize(moon - sun);
  };
}

function moonLongitude(method: Method): AngleAt {
  return (instant) => longitudes(ahargana(instant), method).moon;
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
