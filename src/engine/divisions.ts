import { ahargana } from './ahargana.ts';
import { normalize, signed } from './angle.ts';
import type { RevolutionSet } from './bija.ts';
import { longitudes } from './longitudes.ts';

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

function elongation(set: RevolutionSet): AngleAt {
  return (instant) => {
    const { moon, sun } = longitudes(ahargana(instant), set);
    return normalize(moon - sun);
  };
}

function moonLongitude(set: RevolutionSet): AngleAt {
  return (instant) => longitudes(ahargana(instant), set).moon;
}

/** The tithi at an instant: the Moon's lead over the Sun, 12° each. */
export function tithiAt(instant: number, set: RevolutionSet): Division {
  return divisionAt(elongation(set)(instant), TITHI_ARC);
}

/** When the tithi at an instant ends, in milliseconds since 1970 UTC. The same everywhere on Earth. */
export function tithiEnd(instant: number, set: RevolutionSet): number {
  return endOfDivision(elongation(set), TITHI_ARC, instant);
}

/** The Moon's nakshatra at an instant, 13°20′ each. */
export function nakshatraAt(instant: number, set: RevolutionSet): Division {
  return divisionAt(moonLongitude(set)(instant), NAKSHATRA_ARC);
}

/** When the Moon leaves the nakshatra it is in at an instant, in milliseconds since 1970 UTC. */
export function nakshatraEnd(instant: number, set: RevolutionSet): number {
  return endOfDivision(moonLongitude(set), NAKSHATRA_ARC, instant);
}
