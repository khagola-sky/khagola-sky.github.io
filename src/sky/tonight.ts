import { NAMED_STARS } from '../data/stars.ts';
import type { GrahaId, Method } from '../engine/index.ts';
import { direction, nextCrossing, skyAt, starVector } from './frame.ts';
import type { Sky, Vector } from './frame.ts';
import type { Target } from './scene.ts';

const RAD = Math.PI / 180;
/** The Sun is this far down when the brighter stars are out. */
const DARK = -10;
/** What can be looked for with the eye. */
const VISIBLE: readonly GrahaId[] = ['moon', 'venus', 'jupiter', 'mars', 'saturn', 'mercury'];

/** Now if it is dark, or else the next time it will be. */
export function darkTime(instant: number, latitude: number, longitude: number, method: Method): number {
  const height = (t: number) => skyAt(t, latitude, longitude, method).bodies.sun.vector[1];
  const level = Math.sin(DARK * RAD);
  if (height(instant) <= level) return instant;
  return nextCrossing(height, instant, level)?.instant ?? instant;
}

/** What to show on a tour: the Moon and planets that are up, from west to east, then three bright stars. */
export function stops(sky: Sky): Target[] {
  const height = (v: Vector) => direction(v).altitude;
  const bodies = VISIBLE.filter((id) => height(sky.bodies[id].vector) > 5)
    .sort((a, b) => sky.bodies[a].vector[0] - sky.bodies[b].vector[0])
    .map((id): Target => ({ kind: 'graha', id }));

  const chosen: Vector[] = [];
  const stars = NAMED_STARS.map(([, ra, dec, magnitude], index) => ({ index, magnitude, vector: starVector(ra, dec, sky) }))
    .filter(({ vector }) => height(vector) > 20)
    .sort((a, b) => a.magnitude - b.magnitude)
    .filter(({ vector: [x, y, z] }) => {
      // Not all from one corner of the sky.
      if (chosen.length === 3 || chosen.some((c) => c[0] * x + c[1] * y + c[2] * z > Math.cos(20 * RAD))) return false;
      chosen.push([x, y, z]);
      return true;
    })
    .map(({ index }): Target => ({ kind: 'star', index }));
  return [...bodies, ...stars];
}
