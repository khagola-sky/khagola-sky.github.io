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

/** Circumference of a manda epicycle, in degrees of the body's orbit. */
export interface Epicycle {
  /** At the end of the even quadrants (anomaly 0° and 180°). */
  readonly even: number;
  /** At the end of the odd quadrants (anomaly 90° and 270°). */
  readonly odd: number;
}

export const SUN_MANDA_EPICYCLE: Epicycle = { even: 14, odd: 13 + 40 / 60 };
export const MOON_MANDA_EPICYCLE: Epicycle = { even: 32, odd: 31 + 40 / 60 };
