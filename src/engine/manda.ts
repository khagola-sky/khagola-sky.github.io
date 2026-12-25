import type { Epicycle } from './constants.ts';
import { RADIUS } from './constants.ts';
import { arcOfJya, jya } from './sine.ts';

/**
 * Manda correction (equation of centre), in degrees, to add to the mean
 * longitude. It is positive while the apogee is less than 180° ahead.
 */
export function mandaCorrection(mean: number, apogee: number, epicycle: Epicycle): number {
  const sine = jya(apogee - mean);
  const circumference =
    epicycle.even - ((epicycle.even - epicycle.odd) * Math.abs(sine)) / RADIUS;
  return arcOfJya((sine * circumference) / 360);
}
