import { KALI_EPOCH_JD, UJJAIN_LONGITUDE } from './constants.ts';

const MS_PER_DAY = 86_400_000;
const UNIX_EPOCH_JD = 2_440_587.5;

/**
 * Civil days since the Kali epoch, with the fraction of the day counted from
 * mean midnight at Ujjain. The whole part is the traditional ahargana.
 *
 * @param instant milliseconds since 1970-01-01 UTC, as from Date.getTime()
 */
export function ahargana(instant: number): number {
  const days = instant / MS_PER_DAY + UNIX_EPOCH_JD + UJJAIN_LONGITUDE / 360 - KALI_EPOCH_JD;
  if (!Number.isFinite(days) || days < 0) {
    throw new RangeError('The instant must be a valid time after the Kali epoch (3102 BCE).');
  }
  return days;
}
