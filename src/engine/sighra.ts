import type { Epicycle } from './constants.ts';
import { RADIUS } from './constants.ts';
import { circumference } from './manda.ts';
import { arcOfJya, jya } from './sine.ts';

export interface Sighra {
  /** Degrees to add to the longitude. Positive while the sighra is less than 180° ahead. */
  readonly equation: number;
  /** The variable hypotenuse, in minutes for a radius of 3438′. */
  readonly hypotenuse: number;
}

/** Sighra correction (equation of the conjunction), ii. 40-42. */
export function sighraCorrection(longitude: number, conjunction: number, epicycle: Epicycle): Sighra {
  const sine = jya(conjunction - longitude);
  const cosine = jya(conjunction - longitude + 90);
  const share = circumference(epicycle, sine) / 360;
  const base = sine * share;
  const hypotenuse = Math.hypot(RADIUS + cosine * share, base);
  return { equation: arcOfJya((base * RADIUS) / hypotenuse), hypotenuse };
}
