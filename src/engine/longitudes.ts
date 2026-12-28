import { normalize, signed } from './angle.ts';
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
import type { Method } from './method.ts';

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
export function motion(revolutions: number, days: number): number {
  return ((days * revolutions) / MAHAYUGA_CIVIL_DAYS) * 360;
}

/** Place of a slow point, such as an apsis, with these revolutions in a kalpa. */
export function slowPoint(revolutions: number, days: number): number {
  const years = YEARS_FROM_CREATION_TO_KALI + (days * MAHAYUGA_YEARS) / MAHAYUGA_CIVIL_DAYS;
  return normalize(((years * revolutions) / KALPA_YEARS) * 360);
}

/** Longitudes after the manda correction, before bhujantara. */
function corrected(days: number, set: RevolutionSet): Longitudes {
  // The Sun and Moon start from 0° at the Kali epoch.
  const meanSun = normalize(motion(set.sun, days));
  const meanMoon = normalize(motion(set.moon, days));
  const apogeeOfSun = slowPoint(SUN_APOGEE_KALPA_REVOLUTIONS, days);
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

/** The true Sun and Moon by whatever the method goes by. */
export function sunAndMoon(days: number, method: Method): { readonly sun: number; readonly moon: number } {
  return method.ephemeris ? method.ephemeris.sunAndMoon(days) : longitudes(days, method);
}

/**
 * Mean and true longitudes of the Sun and Moon, by the text.
 *
 * @param days fractional days since the Kali epoch, from ahargana()
 */
export function longitudes(days: number, method: Method): Longitudes {
  const place = corrected(days, method.revolutions);
  if (!method.bhujantara) return place;

  // ii. 46: true daily motion x the Sun's equation / one revolution, in the same
  // direction as the Sun's equation. The daily motion is taken over the day
  // centred on this moment, in place of the approximate rule in ii. 47-49.
  const before = corrected(days - 0.5, method.revolutions);
  const after = corrected(days + 0.5, method.revolutions);
  const share = signed(place.sun - place.meanSun) / 360;
  return {
    ...place,
    sun: normalize(place.sun + signed(after.sun - before.sun) * share),
    moon: normalize(place.moon + signed(after.moon - before.moon) * share),
  };
}
