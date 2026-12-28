import { ahargana } from './ahargana.ts';
import { signed } from './angle.ts';
import { ayanamsha } from './ayanamsha.ts';
import {
  BENGAL_DESHANTARA_MINUTES,
  KOLKATA,
  RADIUS,
  SINE_OF_OBLIQUITY,
  SUN_APOGEE_KALPA_REVOLUTIONS,
  SUN_MANDA_EPICYCLE,
  UJJAIN_LONGITUDE,
} from './constants.ts';
import { motion, slowPoint } from './longitudes.ts';
import { mandaCorrection } from './manda.ts';
import type { Method } from './method.ts';

const RAD = Math.PI / 180;
const MINUTES_PER_DAY = 1440;
/** 1 January 2000, noon, in milliseconds since 1970 UTC. */
const J2000 = 946_728_000_000;

/** The real Sun, mean and true, in degrees from the equinox: a short modern formula good to a hundredth of a degree. */
export function realSun(instant: number): { readonly level: number; readonly longitude: number } {
  const days = (instant - J2000) / 86_400_000;
  const anomaly = (357.528 + 0.9856003 * days) * RAD;
  const level = 280.46 + 0.9856474 * days;
  return { level, longitude: level + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) };
}

/** How long before 6 o'clock by the Sun it rises, in minutes: the ascensional difference (ii. 61-63). */
const early = (sineOfDeclination: number) =>
  4 * Math.asin(Math.tan(Math.asin(sineOfDeclination)) * Math.tan(KOLKATA.latitude * RAD)) / RAD;

/**
 * How many minutes sunrise at Kolkata comes later by the clock than where the
 * text's own rules put it. A Bengal panjika counts the text's time from its
 * sunrise, and then sets that sunrise at the one on the clock.
 */
function sunriseGap(instant: number, set: Method['revolutions']): number {
  // The text's Sun.
  const days = ahargana(instant);
  const mean = motion(set.sun, days);
  const tropical = mean + mandaCorrection(mean, slowPoint(SUN_APOGEE_KALPA_REVOLUTIONS, days), SUN_MANDA_EPICYCLE) + ayanamsha(days);
  const theirs = early(Math.sin(tropical * RAD) * SINE_OF_OBLIQUITY / RADIUS);

  const { level, longitude } = realSun(instant);
  const sun = longitude * RAD;
  const obliquity = 23.44 * RAD;
  const ascension = Math.atan2(Math.cos(obliquity) * Math.sin(sun), Math.cos(sun)) / RAD;
  const real = early(Math.sin(obliquity) * Math.sin(sun));

  const east = BENGAL_DESHANTARA_MINUTES - 4 * (KOLKATA.longitude - UJJAIN_LONGITUDE);
  return east - 4 * signed(level - ascension) - (real - theirs);
}

/**
 * Days since the Kali epoch to reckon with at an instant. Counted from
 * midnight they are the ahargana; counted from sunrise they are those of the
 * panjika's own clock. Kolkata's sunrise serves everywhere, so that a tithi
 * ends at one moment for all.
 */
export function daysAt(instant: number, { revolutions, fromSunrise, ephemeris }: Method): number {
  const days = ahargana(instant);
  return fromSunrise && !ephemeris ? days - sunriseGap(instant, revolutions) / MINUTES_PER_DAY : days;
}
