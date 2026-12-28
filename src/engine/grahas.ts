import { normalize, signed } from './angle.ts';
import type { RevolutionSet } from './bija.ts';
import type { PlanetId } from './constants.ts';
import { MOON_LATITUDE, MOON_NODE_AT_KALI, PLANETS, RADIUS } from './constants.ts';
import { longitudes, motion, slowPoint } from './longitudes.ts';
import { mandaCorrection } from './manda.ts';
import type { Method } from './method.ts';
import { sighraCorrection } from './sighra.ts';
import { jya } from './sine.ts';

/** The nine grahas, in the order of the weekdays, then the two nodes. */
export const GRAHAS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;
export type GrahaId = (typeof GRAHAS)[number];

/** Where a graha is, in degrees. The longitude is sidereal. */
export interface Place {
  readonly longitude: number;
  /** North of the ecliptic is positive. */
  readonly latitude: number;
  /** From the middle of the Earth, in its radii, where it is near enough for the place on Earth to matter. */
  readonly distance?: number;
}

/** Degrees of latitude from a sine of latitude; these are small enough to be their own arcs. */
const fromSine = (minutes: number) => minutes / 60;

/** A planet by the four steps of ii. 43-45, before bhujantara. */
function planet(id: PlanetId, days: number, set: RevolutionSet): Place {
  const { manda, sighra, apsis, node, latitude, inner } = PLANETS[id];
  const sun = normalize(motion(set.sun, days));
  const own = normalize(motion(set[id], days));
  const [mean, conjunction] = inner ? [sun, own] : [own, sun];
  const apogee = slowPoint(apsis, days);

  const first = mean + sighraCorrection(mean, conjunction, sighra).equation / 2;
  const second = first + mandaCorrection(first, apogee, manda) / 2;
  const mandaEquation = mandaCorrection(second, apogee, manda);
  const third = mean + mandaEquation;
  const last = sighraCorrection(third, conjunction, sighra);
  const longitude = normalize(third + last.equation);

  // ii. 56-57. The node is shifted first: like the planet by the last sighra
  // equation, or for Mercury and Venus by the manda equation the other way.
  const pata = -slowPoint(node, days) + (inner ? -mandaEquation : last.equation);
  const from = (inner ? conjunction : longitude) - pata;
  return { longitude, latitude: fromSine((jya(from) * latitude * 60) / last.hypotenuse) };
}

/**
 * True sidereal places of the nine grahas.
 *
 * @param days fractional days since the Kali epoch, from ahargana()
 */
export function grahas(days: number, method: Method): Readonly<Record<GrahaId, Place>> {
  if (method.ephemeris) return method.ephemeris.grahas(days);
  const set = method.revolutions;
  const { sun, moon, meanSun } = longitudes(days, method);
  const share = method.bhujantara ? signed(sun - meanSun) / 360 : 0;
  const place = (id: PlanetId): Place => {
    const here = planet(id, days, set);
    if (share === 0) return here;
    // ii. 46, as for the Sun and Moon in longitudes().
    const daily = signed(planet(id, days + 0.5, set).longitude - planet(id, days - 0.5, set).longitude);
    return { ...here, longitude: normalize(here.longitude + daily * share) };
  };
  const node = normalize(MOON_NODE_AT_KALI - motion(set.moonNode, days));
  return {
    sun: { longitude: sun, latitude: 0 },
    moon: { longitude: moon, latitude: fromSine((jya(moon - node) * MOON_LATITUDE * 60) / RADIUS) },
    mars: place('mars'),
    mercury: place('mercury'),
    jupiter: place('jupiter'),
    venus: place('venus'),
    saturn: place('saturn'),
    rahu: { longitude: node, latitude: 0 },
    ketu: { longitude: normalize(node + 180), latitude: 0 },
  };
}
