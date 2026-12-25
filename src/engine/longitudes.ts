import { normalize } from './angle.ts';
import type { RevolutionSet } from './bija.ts';
import {
  KALPA_YEARS,
  MAHAYUGA_CIVIL_DAYS,
  MAHAYUGA_YEARS,
  MOON_APOGEE_AT_KALI,
  MOON_MANDA_EPICYCLE,
  SUN_APOGEE_KALPA_REVOLUTIONS,
  SUN_MANDA_EPICYCLE,
  YEARS_FROM_CREATION_TO_KALI,
} from './constants.ts';
import { mandaCorrection } from './manda.ts';

/** Sidereal longitudes in degrees, 0 to 360. */
export interface Longitudes {
  readonly meanSun: number;
  readonly meanMoon: number;
  readonly sunApogee: number;
  readonly moonApogee: number;
  readonly sun: number;
  readonly moon: number;
}

/** Degrees moved since the Kali epoch by a body with these revolutions in a mahayuga. */
function motion(revolutions: number, days: number): number {
  return ((days * revolutions) / MAHAYUGA_CIVIL_DAYS) * 360;
}

function sunApogee(days: number): number {
  const years = YEARS_FROM_CREATION_TO_KALI + (days * MAHAYUGA_YEARS) / MAHAYUGA_CIVIL_DAYS;
  return normalize(((years * SUN_APOGEE_KALPA_REVOLUTIONS) / KALPA_YEARS) * 360);
}

/**
 * Mean and true longitudes of the Sun and Moon.
 *
 * Bhujantara (ii. 46), the small correction for the Sun's equation of centre,
 * is not applied, though the text prescribes it. See the open questions in docs/PLAN.md.
 *
 * @param days fractional days since the Kali epoch, from ahargana()
 */
export function longitudes(days: number, set: RevolutionSet): Longitudes {
  // The Sun and Moon start from 0° at the Kali epoch.
  const meanSun = normalize(motion(set.sun, days));
  const meanMoon = normalize(motion(set.moon, days));
  const apogeeOfSun = sunApogee(days);
  const apogeeOfMoon = normalize(MOON_APOGEE_AT_KALI + motion(set.moonApogee, days));
  return {
    meanSun,
    meanMoon,
    sunApogee: apogeeOfSun,
    moonApogee: apogeeOfMoon,
    sun: normalize(meanSun + mandaCorrection(meanSun, apogeeOfSun, SUN_MANDA_EPICYCLE)),
    moon: normalize(meanMoon + mandaCorrection(meanMoon, apogeeOfMoon, MOON_MANDA_EPICYCLE)),
  };
}
