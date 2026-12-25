import type { GrahaId, Method } from '../engine/index.ts';
import { TEXT_STARS } from '../engine/index.ts';
import { direction, nextCrossing, skyAt, STAR_NAMES, starVector } from './frame.ts';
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

/** Stars to prefer on a tour, after that of the Moon's nakshatra. */
const PREFERRED = ['Agastya', 'Mrigavyadha', 'Brahmahridaya', 'Dhruva', 'Abhijit', 'Svati', 'Chitra', 'Rohini', 'Krittika', 'Magha', 'Jyeshtha', 'Shravana'];

/** What to show on a tour: the Moon and planets that are up, from west to east, then three stars of the text. */
export function stops(sky: Sky): Target[] {
  const isUp = (v: Vector) => direction(v).altitude > 8;
  const bodies = VISIBLE.filter((id) => isUp(sky.bodies[id].vector))
    .sort((a, b) => sky.bodies[a].vector[0] - sky.bodies[b].vector[0])
    .map((id): Target => ({ kind: 'graha', id }));
  const nakshatra = Math.floor(sky.bodies.moon.longitude / (360 / 27)) + 1;
  const ofMoon = TEXT_STARS.find((s) => s.nakshatra === nakshatra)?.name ?? '';
  const stars = [...new Set([ofMoon, ...PREFERRED])]
    .map((name) => STAR_NAMES.indexOf(name))
    .filter((index) => index >= 0 && isUp(starVector(index, sky.ayanamsha, sky)))
    .slice(0, 3)
    .map((index): Target => ({ kind: 'star', index }));
  return [...bodies, ...stars];
}
