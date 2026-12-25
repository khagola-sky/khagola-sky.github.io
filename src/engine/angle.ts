/** Reduces an angle in degrees to the range 0 (included) to 360 (excluded). */
export function normalize(degrees: number): number {
  const r = degrees % 360;
  const positive = r < 0 ? r + 360 : r;
  // Adding 360 to a tiny negative number can round up to exactly 360.
  return positive >= 360 ? 0 : positive;
}

/** Reduces an angle in degrees to the range -180 (included) to 180 (excluded). */
export function signed(degrees: number): number {
  return normalize(degrees + 180) - 180;
}
