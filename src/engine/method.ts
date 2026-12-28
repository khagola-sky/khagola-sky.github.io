import type { RevolutionSet } from './bija.ts';
import { GUPTA_PRESS_BIJA, PLAIN } from './bija.ts';
import type { GrahaId, Place } from './grahas.ts';

/**
 * Places that come from somewhere else than the text's own reckoning, by days
 * since the Kali epoch as ahargana() gives them. Longitudes are sidereal. See
 * src/modern/drik.ts, which cannot be here because it needs a library.
 */
export interface Ephemeris {
  readonly name: string;
  /** Quicker than all nine, for the tithis and nakshatras. */
  readonly sunAndMoon: (days: number) => { readonly sun: number; readonly moon: number };
  readonly grahas: (days: number) => Readonly<Record<GrahaId, Place>>;
  /** From the equinox to the start of the sidereal zodiac. */
  readonly ayanamsha: (days: number) => number;
  /** The stars of TEXT_STARS in their order, and after them the pole star. */
  readonly stars: readonly Place[];
  /** What those stars are called today. */
  readonly starNames: readonly string[];
}

/** The choices that change a result. Any output must say which are in use. */
export interface Method {
  readonly revolutions: RevolutionSet;
  /**
   * Whether to apply bhujantara (ii. 46), the correction for the part of the
   * equation of time that comes from the Sun's equation of centre.
   */
  readonly bhujantara: boolean;
  /** Whether to count time from sunrise, as Bengal's panjikas do, or from midnight at Ujjain. See clock.ts. */
  readonly fromSunrise?: boolean;
  /** Where every place comes from instead, if not from the text. The three above then change nothing. */
  readonly ephemeris?: Ephemeris;
}

/** What the site and command line use unless told otherwise. */
export const DEFAULT_METHOD: Method = { revolutions: GUPTA_PRESS_BIJA, bhujantara: true, fromSunrise: true };

/** Those the site offers. */
export const METHODS: readonly Method[] = [DEFAULT_METHOD, { revolutions: PLAIN, bhujantara: true }];
