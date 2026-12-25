import { normalize } from './angle.ts';
import type { Place } from './grahas.ts';

/** A star whose place the text gives. Every number has a row in docs/SOURCES.md. */
export interface TextStar {
  readonly name: string;
  /** Where the circle from the pole of the equator through the star meets the ecliptic, sidereal degrees. */
  readonly longitude: number;
  /** Degrees from there to the star along that circle, north positive. */
  readonly latitude: number;
  readonly verse: string;
  /** The nakshatra it is the junction star of, 1 to 27. Abhijit is a 28th, outside that count. */
  readonly nakshatra?: number;
}

export const TEXT_STARS: readonly TextStar[] = [
  { name: 'Ashvini', longitude: 8, latitude: 10, verse: 'viii. 2-9', nakshatra: 1 },
  { name: 'Bharani', longitude: 20, latitude: 12, verse: 'viii. 2-9', nakshatra: 2 },
  { name: 'Krittika', longitude: 37 + 30 / 60, latitude: 5, verse: 'viii. 2-9', nakshatra: 3 },
  { name: 'Rohini', longitude: 49 + 30 / 60, latitude: -5, verse: 'viii. 2-9', nakshatra: 4 },
  { name: 'Mrigashira', longitude: 63, latitude: -10, verse: 'viii. 2-9', nakshatra: 5 },
  { name: 'Ardra', longitude: 67 + 20 / 60, latitude: -9, verse: 'viii. 2-9', nakshatra: 6 },
  { name: 'Punarvasu', longitude: 93, latitude: 6, verse: 'viii. 2-9', nakshatra: 7 },
  { name: 'Pushya', longitude: 106, latitude: 0, verse: 'viii. 2-9', nakshatra: 8 },
  { name: 'Ashlesha', longitude: 109, latitude: -7, verse: 'viii. 2-9', nakshatra: 9 },
  { name: 'Magha', longitude: 129, latitude: 0, verse: 'viii. 2-9', nakshatra: 10 },
  { name: 'Purva Phalguni', longitude: 144, latitude: 12, verse: 'viii. 2-9', nakshatra: 11 },
  { name: 'Uttara Phalguni', longitude: 155, latitude: 13, verse: 'viii. 2-9', nakshatra: 12 },
  { name: 'Hasta', longitude: 170, latitude: -11, verse: 'viii. 2-9', nakshatra: 13 },
  { name: 'Chitra', longitude: 180, latitude: -2, verse: 'viii. 2-9', nakshatra: 14 },
  { name: 'Svati', longitude: 199, latitude: 37, verse: 'viii. 2-9', nakshatra: 15 },
  { name: 'Vishakha', longitude: 213, latitude: -1.5, verse: 'viii. 2-9', nakshatra: 16 },
  { name: 'Anuradha', longitude: 224, latitude: -3, verse: 'viii. 2-9', nakshatra: 17 },
  { name: 'Jyeshtha', longitude: 229, latitude: -4, verse: 'viii. 2-9', nakshatra: 18 },
  { name: 'Mula', longitude: 241, latitude: -9, verse: 'viii. 2-9', nakshatra: 19 },
  { name: 'Purva Ashadha', longitude: 254, latitude: -5.5, verse: 'viii. 2-9', nakshatra: 20 },
  { name: 'Uttara Ashadha', longitude: 260, latitude: -5, verse: 'viii. 2-9', nakshatra: 21 },
  { name: 'Abhijit', longitude: 266 + 40 / 60, latitude: 60, verse: 'viii. 2-9' },
  { name: 'Shravana', longitude: 280, latitude: 30, verse: 'viii. 2-9', nakshatra: 22 },
  { name: 'Dhanishta', longitude: 290, latitude: 36, verse: 'viii. 2-9', nakshatra: 23 },
  { name: 'Shatabhisha', longitude: 320, latitude: -0.5, verse: 'viii. 2-9', nakshatra: 24 },
  { name: 'Purva Bhadrapada', longitude: 326, latitude: 24, verse: 'viii. 2-9', nakshatra: 25 },
  { name: 'Uttara Bhadrapada', longitude: 337, latitude: 26, verse: 'viii. 2-9', nakshatra: 26 },
  { name: 'Revati', longitude: 359 + 50 / 60, latitude: 0, verse: 'viii. 2-9', nakshatra: 27 },
  { name: 'Agastya', longitude: 90, latitude: -80, verse: 'viii. 10' },
  { name: 'Mrigavyadha', longitude: 80, latitude: -40, verse: 'viii. 10-11' },
  { name: 'Agni', longitude: 52, latitude: 8, verse: 'viii. 11-12' },
  { name: 'Brahmahridaya', longitude: 52, latitude: 30, verse: 'viii. 11-12' },
  { name: 'Prajapati', longitude: 57, latitude: 38, verse: 'viii. 20' },
  { name: 'Apamvatsa', longitude: 180, latitude: 3, verse: 'viii. 21' },
  { name: 'Apas', longitude: 180, latitude: 9, verse: 'viii. 21' },
];

const RAD = Math.PI / 180;
/** Obliquity by ii. 28, in degrees. */
const OBLIQUITY = 24;

/**
 * Ecliptic place of a star of chapter viii. The text gives polar places, with
 * the equinox at the start of the sidereal zodiac, and gives no change for
 * precession, so the star is fixed among the nakshatras.
 */
export function textStarPlace({ longitude, latitude }: TextStar): Place {
  const [se, ce] = [Math.sin(OBLIQUITY * RAD), Math.cos(OBLIQUITY * RAD)];
  const l = longitude * RAD;
  const ra = Math.atan2(Math.sin(l) * ce, Math.cos(l));
  const dec = Math.asin(Math.sin(l) * se) + latitude * RAD;
  const [x, y, z] = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
  return {
    longitude: normalize(Math.atan2(y * ce + z * se, x) / RAD),
    latitude: Math.asin(Math.max(-1, Math.min(1, z * ce - y * se))) / RAD,
  };
}
