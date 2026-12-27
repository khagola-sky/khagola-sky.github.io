/**
 * Every constant here has a row in docs/SOURCES.md, with its verse and whether
 * it has been verified. Change a value there first, then here.
 */

/** Solar years in a mahayuga. */
export const MAHAYUGA_YEARS = 4_320_000;

/** Civil days in a mahayuga. */
export const MAHAYUGA_CIVIL_DAYS = 1_577_917_828;

/** Solar years in a kalpa, the period used for the slow apsides. */
export const KALPA_YEARS = 4_320_000_000;

/** Solar years from the end of creation to the Kali epoch. */
export const YEARS_FROM_CREATION_TO_KALI = 1_955_880_000;

/** Revolutions of the Sun's apogee in a kalpa. */
export const SUN_APOGEE_KALPA_REVOLUTIONS = 387;

/**
 * Julian day number, in Ujjain local mean time, of the Kali epoch:
 * midnight between 17 and 18 February 3102 BCE (Julian calendar).
 */
export const KALI_EPOCH_JD = 588_465.5;

/** Longitude of the prime meridian (Ujjain) in degrees east. */
export const UJJAIN_LONGITUDE = 75.77;

/** Where Bengal's panjikas are reckoned for, in degrees. */
export const KOLKATA = { latitude: 22.57, longitude: 88.36 } as const;

/** How far ahead of Ujjain the Gupta Press panjika sets Bengal's midnight, in minutes. */
export const BENGAL_DESHANTARA_MINUTES = 61.5;

/** Sine of the Sun's greatest declination, for a radius of 3438′ (ii. 28). */
export const SINE_OF_OBLIQUITY = 1397;

/** Longitude of the Moon's apogee at the Kali epoch, in degrees. */
export const MOON_APOGEE_AT_KALI = 90;

/** Revolutions of the equinoctial point's libration in a mahayuga (iii. 9). */
export const LIBRATION_REVOLUTIONS = 600;

/** Radius of the sine table, in minutes of arc. */
export const RADIUS = 3438;

/** Sines of 0° to 90° in steps of 3°45′, for a radius of 3438′. */
export const SINE_TABLE: readonly number[] = [
  0, 225, 449, 671, 890, 1105, 1315, 1520, 1719, 1910, 2093, 2267, 2431,
  2585, 2728, 2859, 2978, 3084, 3177, 3256, 3321, 3372, 3409, 3431, 3438,
];

/** Longitude of the Moon's ascending node at the Kali epoch, in degrees. */
export const MOON_NODE_AT_KALI = 180;

/** Circumference of an epicycle, in degrees of the body's orbit. */
export interface Epicycle {
  /** At the end of the even quadrants (anomaly 0° and 180°). */
  readonly even: number;
  /** At the end of the odd quadrants (anomaly 90° and 270°). */
  readonly odd: number;
}

export const SUN_MANDA_EPICYCLE: Epicycle = { even: 14, odd: 13 + 40 / 60 };
export const MOON_MANDA_EPICYCLE: Epicycle = { even: 32, odd: 31 + 40 / 60 };

/** Greatest distance of the Moon from the ecliptic, in degrees (i. 68). */
export const MOON_LATITUDE = 4.5;

export type PlanetId = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';

export interface PlanetConstants {
  readonly manda: Epicycle;
  readonly sighra: Epicycle;
  /** Revolutions of the apsis in a kalpa. */
  readonly apsis: number;
  /** Revolutions of the node in a kalpa, backwards. */
  readonly node: number;
  /** Greatest latitude, in degrees. */
  readonly latitude: number;
  /** Mercury and Venus: the mean place is the Sun's, and the sighra has its own motion. */
  readonly inner: boolean;
}

export const PLANETS: Readonly<Record<PlanetId, PlanetConstants>> = {
  mercury: { manda: { even: 30, odd: 28 }, sighra: { even: 133, odd: 132 }, apsis: 368, node: 488, latitude: 2, inner: true },
  venus: { manda: { even: 12, odd: 11 }, sighra: { even: 262, odd: 260 }, apsis: 535, node: 903, latitude: 2, inner: true },
  mars: { manda: { even: 75, odd: 72 }, sighra: { even: 235, odd: 232 }, apsis: 204, node: 214, latitude: 1.5, inner: false },
  jupiter: { manda: { even: 33, odd: 32 }, sighra: { even: 70, odd: 72 }, apsis: 900, node: 174, latitude: 1, inner: false },
  saturn: { manda: { even: 49, odd: 48 }, sighra: { even: 39, odd: 40 }, apsis: 39, node: 662, latitude: 2, inner: false },
};

/** Widths of the Sun and the Moon in yojanas (iv. 1), and of the Earth (i. 59). */
export const SUN_DIAMETER = 6500;
export const MOON_DIAMETER = 480;
export const EARTH_DIAMETER = 1600;

/** Yojanas to a minute of arc at the distance of the Moon (iv. 3). */
export const YOJANAS_PER_MINUTE = 15;

/** The most that parallax moves the meeting of the Sun and Moon, in nadis (v. 7-8). */
export const LAMBANA_NADIS = 4;

/** The most that parallax pushes the Moon from the Sun's path, in minutes of arc (v. 10-11). */
export const GREATEST_NATI = 49;
