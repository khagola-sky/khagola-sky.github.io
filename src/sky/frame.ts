/**
 * Turns longitudes into directions in the visible sky. Pure, no Three.js.
 *
 * The Surya Siddhanta gives sidereal longitudes on the ecliptic. Its own
 * ayanamsha (iii. 9-10) makes them tropical. From there to the horizon this
 * uses the modern sidereal time and obliquity, so that the horizon, the stars
 * and the turning of the sky are the real ones.
 */
import { ahargana, ayanamsha, GRAHAS, grahas } from '../engine/index.ts';
import type { GrahaId, Method, Place } from '../engine/index.ts';

const RAD = Math.PI / 180;
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;

/** World axes: x east, y up, z south. */
export type Vector = readonly [x: number, y: number, z: number];

/** Rows of the rotation from equatorial axes (x to the equinox, z to the pole) to world axes. */
export type Rotation = readonly [Vector, Vector, Vector];

export interface Direction {
  /** Degrees above the horizon, with no refraction. */
  readonly altitude: number;
  /** Degrees from north through east. */
  readonly azimuth: number;
}

/** How the stars stand at a time and place, by modern astronomy. */
export interface Frame {
  readonly equatorialToWorld: Rotation;
  /** Modern obliquity of the ecliptic, degrees. */
  readonly obliquity: number;
  /** Degrees the equinox has moved since the star catalogue's epoch, J2000. */
  readonly precession: number;
}

export interface Body extends Place {
  readonly vector: Vector;
}

export interface Sky extends Frame {
  readonly ayanamsha: number;
  /** The nine grahas by the Surya Siddhanta. */
  readonly bodies: Readonly<Record<GrahaId, Body>>;
}

function centuriesSinceJ2000(instant: number): number {
  return (instant - Date.UTC(2000, 0, 1, 12)) / 86_400_000 / 36_525;
}

/** Greenwich mean sidereal time in degrees (IAU 1982, taking UT1 as UTC). */
export function siderealTime(instant: number): number {
  const t = centuriesSinceJ2000(instant);
  return turn(280.46061837 + 360.98564736629 * t * 36_525 + 0.000387933 * t * t);
}

export function horizonRotation(localSiderealTime: number, latitude: number): Rotation {
  const [s, c] = [Math.sin(localSiderealTime * RAD), Math.cos(localSiderealTime * RAD)];
  const [sl, cl] = [Math.sin(latitude * RAD), Math.cos(latitude * RAD)];
  return [
    [-s, c, 0],
    [cl * c, cl * s, sl],
    [sl * c, sl * s, -cl],
  ];
}

function apply(rotation: Rotation, [x, y, z]: Vector): Vector {
  const row = ([a, b, c]: Vector) => a * x + b * y + c * z;
  return [row(rotation[0]), row(rotation[1]), row(rotation[2])];
}

export function eclipticToEquatorial(longitude: number, latitude: number, obliquity: number): Vector {
  const [sl, cl] = [Math.sin(longitude * RAD), Math.cos(longitude * RAD)];
  const [sb, cb] = [Math.sin(latitude * RAD), Math.cos(latitude * RAD)];
  const [se, ce] = [Math.sin(obliquity * RAD), Math.cos(obliquity * RAD)];
  return [cb * cl, cb * sl * ce - sb * se, cb * sl * se + sb * ce];
}

export function direction([x, y, z]: Vector): Direction {
  return {
    altitude: Math.asin(Math.max(-1, Math.min(1, y))) / RAD,
    azimuth: turn(Math.atan2(x, -z) / RAD),
  };
}

export function toVector({ altitude, azimuth }: Direction): Vector {
  const c = Math.cos(altitude * RAD);
  return [c * Math.sin(azimuth * RAD), Math.sin(altitude * RAD), -c * Math.cos(azimuth * RAD)];
}

export function frameAt(instant: number, latitude: number, longitude: number): Frame {
  const t = centuriesSinceJ2000(instant);
  return {
    equatorialToWorld: horizonRotation(siderealTime(instant) + longitude, latitude),
    obliquity: 23.43929 - 0.01300417 * t,
    precession: 1.396971 * t,
  };
}

/** Direction of a star given by its J2000 right ascension and declination, in degrees. */
export function starVector(ra: number, dec: number, { equatorialToWorld, obliquity, precession }: Frame): Vector {
  // With the obliquity reversed, this turns equatorial coordinates into ecliptic ones.
  const [x, y, z] = eclipticToEquatorial(ra, dec, -obliquity);
  const longitude = Math.atan2(y, x) / RAD + precession;
  const latitude = Math.asin(Math.max(-1, Math.min(1, z))) / RAD;
  return apply(equatorialToWorld, eclipticToEquatorial(longitude, latitude, obliquity));
}

export function skyAt(instant: number, latitude: number, longitude: number, method: Method): Sky {
  const days = ahargana(instant);
  const places = grahas(days, method);
  const shift = ayanamsha(days);
  const frame = frameAt(instant, latitude, longitude);
  const body = (id: GrahaId): Body => ({
    ...places[id],
    vector: apply(
      frame.equatorialToWorld,
      eclipticToEquatorial(places[id].longitude + shift, places[id].latitude, frame.obliquity),
    ),
  });
  return {
    ...frame,
    ayanamsha: shift,
    bodies: Object.fromEntries(GRAHAS.map((id) => [id, body(id)])) as Record<GrahaId, Body>,
  };
}

/** The first moment in the next 24 hours when a height crosses a level, and whether it is then rising. */
export function nextCrossing(
  heightAt: (instant: number) => number,
  from: number,
  level = 0,
): { readonly instant: number; readonly rising: boolean } | undefined {
  const STEP = 15 * 60_000;
  const above = heightAt(from) > level;
  for (let t = from + STEP; t <= from + 86_400_000; t += STEP) {
    if (heightAt(t) > level === above) continue;
    let [before, after] = [t - STEP, t];
    while (after - before > 1000) {
      const middle = (before + after) / 2;
      if (heightAt(middle) > level === above) before = middle;
      else after = middle;
    }
    return { instant: after, rising: !above };
  }
  return undefined;
}
