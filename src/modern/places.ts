import { Body, Ecliptic, GeoVector } from 'astronomy-engine';
import type { GrahaId } from '../engine/index.ts';

const BODIES: Partial<Record<GrahaId, Body>> = {
  sun: Body.Sun, moon: Body.Moon, mars: Body.Mars, mercury: Body.Mercury,
  jupiter: Body.Jupiter, venus: Body.Venus, saturn: Body.Saturn,
};
const RAD = Math.PI / 180;

/**
 * Degrees in the sky between a place counted from the equinox and where modern
 * astronomy puts that body, seen from the middle of the Earth. Undefined for
 * the nodes, which cannot be seen.
 */
export function awayFromModern(id: GrahaId, instant: number, longitude: number, latitude: number): number | undefined {
  const body = BODIES[id];
  if (body === undefined) return undefined;
  const modern = Ecliptic(GeoVector(body, new Date(instant), true));
  const cosine =
    Math.sin(latitude * RAD) * Math.sin(modern.elat * RAD) +
    Math.cos(latitude * RAD) * Math.cos(modern.elat * RAD) * Math.cos((longitude - modern.elon) * RAD);
  return Math.acos(Math.max(-1, Math.min(1, cosine))) / RAD;
}
