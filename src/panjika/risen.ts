import { direction, eclipticToEquatorial, frameAt } from '../sky/frame.ts';

const DAY = 86_400_000;
const RAD = Math.PI / 180;

/** Whether any of the Sun is above a flat horizon, by a short modern formula good to a hundredth of a degree. */
export function sunIsUp(instant: number, latitude: number, longitude: number): boolean {
  const days = (instant - Date.UTC(2000, 0, 1, 12)) / DAY;
  const anomaly = (357.528 + 0.9856003 * days) * RAD;
  const sun = 280.46 + 0.9856474 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly);
  const { equatorialToWorld: [, [a, b, c]], obliquity } = frameAt(instant, latitude, longitude);
  const [x, y, z] = eclipticToEquatorial(sun, 0, obliquity);
  return direction([0, a * x + b * y + c * z, 0]).altitude > -0.833;
}

/**
 * The day that runs from sunrise to sunrise at a place, counted from 1 January
 * 1970. Before sunrise it is still the day before. It needs no library, so the
 * first screen can use it.
 */
export function dayBySunrise(instant: number, latitude: number, longitude: number): number {
  const local = (instant + longitude * 240_000) / DAY;
  const day = Math.floor(local);
  return local - day < 0.5 && !sunIsUp(instant, latitude, longitude) ? day - 1 : day;
}
