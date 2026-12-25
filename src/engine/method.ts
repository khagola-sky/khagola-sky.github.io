import type { RevolutionSet } from './bija.ts';

/** The choices that change a result. Any output must say which are in use. */
export interface Method {
  readonly revolutions: RevolutionSet;
  /**
   * Whether to apply bhujantara (ii. 46), the correction for the part of the
   * equation of time that comes from the Sun's equation of centre.
   */
  readonly bhujantara: boolean;
}
