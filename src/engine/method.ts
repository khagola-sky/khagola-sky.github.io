import type { RevolutionSet } from './bija.ts';
import { GUPTA_PRESS_BIJA, PLAIN } from './bija.ts';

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
}

/** What the site and command line use unless told otherwise. */
export const DEFAULT_METHOD: Method = { revolutions: GUPTA_PRESS_BIJA, bhujantara: true, fromSunrise: true };

/** Those the site offers. */
export const METHODS: readonly Method[] = [DEFAULT_METHOD, { revolutions: PLAIN, bhujantara: true }];
