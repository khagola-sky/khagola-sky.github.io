import { signed } from './angle.ts';
import {
  LIBRATION_REVOLUTIONS,
  MAHAYUGA_CIVIL_DAYS,
  MAHAYUGA_YEARS,
  YEARS_FROM_CREATION_TO_KALI,
} from './constants.ts';

/**
 * Ayanamsha by iii. 9-10, in degrees: add it to a sidereal longitude to count
 * from the equinox. It swings between -27° and +27°, was zero in 499 CE, and
 * is increasing now.
 *
 * @param days fractional days since the Kali epoch, from ahargana()
 */
export function ayanamsha(days: number): number {
  const mahayugas = YEARS_FROM_CREATION_TO_KALI / MAHAYUGA_YEARS + days / MAHAYUGA_CIVIL_DAYS;
  const angle = signed((mahayugas % 1) * LIBRATION_REVOLUTIONS * 360);
  const size = Math.abs(angle);
  const toNearestZero = Math.min(size, 180 - size);
  return -Math.sign(angle) * toNearestZero * 0.3;
}
