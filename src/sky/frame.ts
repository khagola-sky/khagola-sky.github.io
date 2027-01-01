/**
 * Turns longitudes into directions in the visible sky. Pure, with no drawing.
 *
 * The Surya Siddhanta gives sidereal longitudes on the ecliptic. Its own
 * ayanamsha (iii. 9-10) makes them tropical. From there to the horizon this
 * uses the modern sidereal time and obliquity, so that the horizon, the stars
 * and the turning of the sky are the real ones. By Drik Siddhanta the places are
 * the real ones too, and the Moon is shifted as it is for someone at the place.
 */
import { daysAt, ayanamsha as textAyanamsha, GRAHAS, grahas, TEXT_STARS, textStarPlace } from '../engine/index.ts';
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
  /** The nine grahas, by the method in use. */
  readonly bodies: Readonly<Record<GrahaId, Body>>;
  /** Where the stars of STAR_NAMES stand among the nakshatras. One without a place is at the pole. */
  readonly stars: readonly Place[];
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

export function apply(rotation: Rotation, [x, y, z]: Vector): Vector {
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

/** Something near seems lower from the ground than from the middle of the Earth, whose radius the distance is in. */
function fromSurface([x, y, z]: Vector, distance: number): Vector {
  const up = y - 1 / distance;
  const length = Math.hypot(x, up, z);
  return [x / length, up / length, z / length];
}

/**
 * As seen through the air, which lifts what is low by up to half a degree (Saemundsson's formula, in Meeus,
 * Astronomical Algorithms, 16.4). Only the camera's picture shows the difference.
 */
export function lifted(vector: Vector): Vector {
  const { altitude, azimuth } = direction(vector);
  if (altitude < -1) return vector;
  return toVector({ altitude: altitude + 1.02 / Math.tan((altitude + 10.3 / (altitude + 5.11)) * RAD) / 60, azimuth });
}

export function skyAt(instant: number, latitude: number, longitude: number, method: Method): Sky {
  const days = daysAt(instant, method);
  const places = grahas(days, method);
  const shift = (method.ephemeris?.ayanamsha ?? textAyanamsha)(days);
  const frame = frameAt(instant, latitude, longitude);
  const body = (id: GrahaId): Body => {
    const { longitude: along, latitude: aside, distance } = places[id];
    const vector = apply(frame.equatorialToWorld, eclipticToEquatorial(along + shift, aside, frame.obliquity));
    return { ...places[id], vector: distance ? fromSurface(vector, distance) : vector };
  };
  return {
    ...frame,
    ayanamsha: shift,
    stars: method.ephemeris?.stars ?? TEXT_PLACES,
    bodies: Object.fromEntries(GRAHAS.map((id) => [id, body(id)])) as Record<GrahaId, Body>,
  };
}

/** Where the text puts its stars. */
export const TEXT_PLACES: readonly Place[] = TEXT_STARS.map(textStarPlace);

/** The stars of the text, and after them the pole star, Dhruva (xii. 43). */
export const STAR_NAMES: readonly string[] = [...TEXT_STARS.map(({ name }) => name), 'Dhruva'];

/** Unit vector on the sphere: longitude and latitude in degrees, z to the pole. */
export function onSphere(longitude: number, latitude: number): Vector {
  const c = Math.cos(latitude * RAD);
  return [c * Math.cos(longitude * RAD), c * Math.sin(longitude * RAD), Math.sin(latitude * RAD)];
}

/** A named star on the sphere of the nakshatras, and where the line to it leaves the Sun's path. */
export interface StarLine { readonly at: Vector; readonly foot: Vector }

/**
 * The stars of the text with their lines, from the places a sky has them at. The text measures
 * along the circle from the pole of the equator, and modern longitudes square to the Sun's path.
 */
export function starLines(stars: readonly Place[]): StarLine[] {
  const byText = stars === TEXT_PLACES;
  return TEXT_STARS.flatMap((star, i) => {
    const place = stars[i];
    return place ? [{ at: onSphere(place.longitude, place.latitude), foot: onSphere(byText ? star.longitude : place.longitude, 0) }] : [];
  });
}

/** Direction of a star, by its place in STAR_NAMES. */
export function starVector(index: number, { ayanamsha: shift, stars }: Pick<Sky, 'ayanamsha' | 'stars'>, { equatorialToWorld, obliquity }: Frame): Vector {
  const place = stars[index];
  if (!place) return apply(equatorialToWorld, [0, 0, 1]);
  return apply(equatorialToWorld, eclipticToEquatorial(place.longitude + shift, place.latitude, obliquity));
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
