import type { Epicycle } from './constants.ts';
import { RADIUS } from './constants.ts';
import { arcOfJya, jya } from './sine.ts';

/** An epicycle's circumference between its even and odd values (ii. 38). */
export function circumference(epicycle: Epicycle, sine: number): number {
  return epicycle.even - ((epicycle.even - epicycle.odd) * Math.abs(sine)) / RADIUS;
}

/**
 * Manda correction (equation of centre), in degrees, to add to the mean
 * longitude. It is positive while the apogee is less than 180° ahead.
 */
export function mandaCorrection(mean: number, apogee: number, epicycle: Epicycle): number {
  const sine = jya(apogee - mean);
  return arcOfJya((sine * circumference(epicycle, sine)) / 360);
}
