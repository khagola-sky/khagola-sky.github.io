import { Body, Observer, SearchRiseSet } from 'astronomy-engine';

export interface SunTimes {
  /** The last sunrise at or before the moment asked for. */
  readonly sunrise: number;
  /** The first sunset after that sunrise. */
  readonly sunset: number;
  /** The next sunrise. The day by sunrise runs until then. */
  readonly nextSunrise: number;
}

/**
 * Sunrise and sunset by modern astronomy: the upper edge of the Sun on a flat
 * horizon, with average refraction. Undefined where the Sun does not rise or
 * set within a day, as near the poles.
 */
export function sunTimes(instant: number, latitude: number, longitude: number): SunTimes | undefined {
  const observer = new Observer(latitude, longitude, 0);
  const search = (direction: 1 | -1, from: number, days: number) =>
    SearchRiseSet(Body.Sun, observer, direction, new Date(from), days)?.date.getTime();
  const sunrise = search(1, instant, -1.05);
  if (sunrise === undefined) return undefined;
  const sunset = search(-1, sunrise, 1.05);
  const nextSunrise = search(1, sunrise + 3_600_000, 1.05);
  if (sunset === undefined || nextSunrise === undefined) return undefined;
  return { sunrise, sunset, nextSunrise };
}
