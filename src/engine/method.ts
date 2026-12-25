import type { RevolutionSet } from './bija.ts';
import { BURGESS_BIJA } from './bija.ts';

/** The choices that change a result. Any output must say which are in use. */
export interface Method {
  readonly revolutions: RevolutionSet;
  /**
   * Whether to apply bhujantara (ii. 46), the correction for the part of the
   * equation of time that comes from the Sun's equation of centre.
   */
  readonly bhujantara: boolean;
}

/** What the site and command line use unless told otherwise. */
export const DEFAULT_METHOD: Method = { revolutions: BURGESS_BIJA, bhujantara: true };
