/**
 * The parts of a day and night that Bengal's panjikas mark as unfit for good
 * work. The rules are in Raghunandana's Jyotistattva, not in the Surya
 * Siddhanta: see "Parts of the day" in docs/SOURCES.md. Pure, like the engine.
 */

export type PartKind = 'barbela' | 'kalbela' | 'kulikbela' | 'kalratri' | 'kulikratri';

export interface Part {
  readonly kind: PartKind;
  readonly start: number;
  readonly end: number;
}

export interface SolarDay {
  readonly sunrise: number;
  readonly sunset: number;
  readonly nextSunrise: number;
}

interface Rule {
  readonly kind: PartKind;
  readonly night: boolean;
  /** How many equal parts the day or the night is cut into: 8 half-watches or 15 muhurtas. */
  readonly of: 8 | 15;
  /** Which parts, counted from 1, for Sunday to Saturday. */
  readonly parts: readonly (readonly number[])[];
}

const RULES: readonly Rule[] = [
  { kind: 'barbela', night: false, of: 8, parts: [[4], [7], [2], [5], [8], [3], [6]] },
  { kind: 'kalbela', night: false, of: 8, parts: [[5], [2], [6], [3], [7], [4], [1, 8]] },
  { kind: 'kulikbela', night: false, of: 15, parts: [[14], [12], [10], [8], [6], [4], [2]] },
  { kind: 'kalratri', night: true, of: 8, parts: [[6], [4], [2], [7], [5], [3], [1, 8]] },
  { kind: 'kulikratri', night: true, of: 15, parts: [[13], [11], [9], [7], [5], [3], [1]] },
];

/** The marked parts of a day from sunrise to sunrise. Weekdays count from 0 for Sunday. */
export function partsOfDay(weekday: number, { sunrise, sunset, nextSunrise }: SolarDay): Part[] {
  return RULES.flatMap(({ kind, night, of, parts }) => {
    const [from, to] = night ? [sunset, nextSunrise] : [sunrise, sunset];
    const length = (to - from) / of;
    return (parts[weekday] ?? []).map((n) => ({ kind, start: from + (n - 1) * length, end: from + n * length }));
  });
}

/** The weekday of the panjika's day, which begins at sunrise. It follows the Sun at the place, not a clock's zone. */
export function weekdayOf(sunrise: number, longitude: number): number {
  return new Date(sunrise + longitude * 240_000).getUTCDay();
}
