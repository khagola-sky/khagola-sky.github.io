import { RADIUS, SINE_TABLE } from './constants.ts';
import { normalize } from './angle.ts';

const STEP = 3.75;
const STEPS = SINE_TABLE.length - 1;

function entry(i: number): number {
  const value = SINE_TABLE[i];
  if (value === undefined) throw new RangeError(`No sine table entry ${String(i)}`);
  return value;
}

/** Sine in minutes of arc (radius 3438′), interpolated linearly in the table. */
export function jya(degrees: number): number {
  const angle = normalize(degrees);
  const sign = angle > 180 ? -1 : 1;
  const half = angle > 180 ? angle - 180 : angle;
  const position = (half > 90 ? 180 - half : half) / STEP;
  const i = Math.min(Math.floor(position), STEPS - 1);
  return sign * (entry(i) + (entry(i + 1) - entry(i)) * (position - i));
}

/** Arc in degrees, from -90 to 90, whose sine is the given number of minutes. */
export function arcOfJya(sine: number): number {
  const size = Math.abs(sine);
  if (!(size <= RADIUS)) throw new RangeError('A sine cannot exceed the radius.');
  let i = 0;
  while (i < STEPS - 1 && entry(i + 1) < size) i++;
  const arc = (i + (size - entry(i)) / (entry(i + 1) - entry(i))) * STEP;
  return sine < 0 ? -arc : arc;
}
