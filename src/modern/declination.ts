import { EPOCH, TERMS } from './wmm-2025.ts';

const RAD = Math.PI / 180;
/** Of the model's sphere, and of the Earth's ellipsoid (WGS 84), in km. */
const [SPHERE, WIDE, NARROW] = [6371.2, 6378.137, 6356.7523142];

/**
 * How far east of true north a compass points, in degrees, at sea level. West is negative.
 * The field is the slope of the potential that the model's terms add up to.
 */
export function declination(instant: number, latitude: number, longitude: number): number {
  const years = 1970 + instant / 31_556_952_000 - EPOCH;
  // At a pole itself no direction is north.
  const [sin, cos] = [Math.sin(latitude * RAD), Math.max(1e-6, Math.cos(latitude * RAD))];

  // From the latitude of maps to the angle at the Earth's centre.
  const across = WIDE ** 2 / Math.hypot(WIDE * cos, NARROW * sin);
  const [out, up] = [across * cos, across * (NARROW / WIDE) ** 2 * sin];
  const radius = Math.hypot(out, up);
  const [s, c] = [up / radius, out / radius];

  let [north, east, down] = [0, 0, 0];
  // Schmidt's half-normalized Legendre functions P(n, m) of s, and their slopes with latitude.
  let before: number[] = [];
  let last = [1];
  TERMS.forEach((terms, i) => {
    const n = i + 1;
    const now: number[] = [];
    for (let m = 0; m < n; m++) {
      now.push(((2 * n - 1) * s * (last[m] ?? 0) - Math.sqrt((n - 1) ** 2 - m * m) * (before[m] ?? 0)) / Math.sqrt(n * n - m * m));
    }
    now.push(c * (last[n - 1] ?? 0) * (n === 1 ? 1 : Math.sqrt(1 - 1 / (2 * n))));
    const fall = (SPHERE / radius) ** (n + 2);
    terms.forEach(([g, h, gYearly, hYearly], m) => {
      const [a, b] = [g + years * gYearly, h + years * hYearly];
      const [sm, cm] = [Math.sin(m * longitude * RAD), Math.cos(m * longitude * RAD)];
      const p = now[m] ?? 0;
      const slope = (Math.sqrt(n * n - m * m) * (last[m] ?? 0) - n * s * p) / c;
      north -= fall * (a * cm + b * sm) * slope;
      east += (fall * m * (a * sm - b * cm) * p) / c;
      down -= fall * (n + 1) * (a * cm + b * sm) * p;
    });
    [before, last] = [last, now];
  });
  // Level with the ground, which is not quite at a right angle to the Earth's centre.
  const tilt = Math.atan2(s, c) - latitude * RAD;
  return Math.atan2(east, north * Math.cos(tilt) - down * Math.sin(tilt)) / RAD;
}
