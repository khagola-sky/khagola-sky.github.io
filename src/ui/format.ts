import type { Direction } from '../sky/frame.ts';

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** All times are shown in the device's own time zone, and say which one that is. */
const parts = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', options);
const clockFormat = parts({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dayFormat = parts({ day: 'numeric', month: 'short' });
const fullFormat = parts({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const shortFormat = parts({ weekday: 'short', day: 'numeric', month: 'short' });
const zoneFormat = parts({ timeZoneName: 'shortOffset' });

export const clock = (instant: number) => clockFormat.format(instant);
export const day = (instant: number) => dayFormat.format(instant);
export const fullDate = (instant: number) => fullFormat.format(instant);
/** The date, with its year only when that is not the current one. */
export const shortDate = (instant: number) =>
  (new Date(instant).getFullYear() === new Date().getFullYear() ? shortFormat : fullFormat).format(instant);
export const zone = (instant: number) =>
  zoneFormat.formatToParts(instant).find((p) => p.type === 'timeZoneName')?.value ?? '';

/** Rounds to the nearest minute, which is as fine as the site claims. */
export const toMinute = (instant: number) => Math.round(instant / 60_000) * 60_000;

/** A time, with its date when that differs from the date of `beside`. */
export function clockNear(instant: number, beside: number): string {
  const t = toMinute(instant);
  return day(t) === day(beside) ? clock(t) : `${clock(t)}, ${day(t)}`;
}

/** A time to come, with its date only when it is a day or more away. */
export function untilClock(instant: number, from: number): string {
  return instant - from < 86_400_000 ? clock(toMinute(instant)) : clockNear(instant, from);
}

export function degrees(value: number): string {
  const minutes = Math.round(value * 60) % 21_600;
  return `${String(Math.floor(minutes / 60))}°${String(minutes % 60).padStart(2, '0')}′`;
}

export function whereabouts({ altitude, azimuth }: Direction): string {
  const point = POINTS[Math.round(azimuth / 45) % 8] ?? '';
  const height = Math.round(Math.abs(altitude));
  return `${String(height)}° ${altitude < 0 ? 'below' : 'up'}, ${point}`;
}

export function coordinates(latitude: number, longitude: number): string {
  const one = (value: number, positive: string, negative: string) =>
    `${Math.abs(value).toFixed(2)}° ${value < 0 ? negative : positive}`;
  return `${one(latitude, 'N', 'S')}, ${one(longitude, 'E', 'W')}`;
}

/** Value for a datetime-local input, in the device's time zone. */
export function toInput(instant: number): string {
  const offset = new Date(instant).getTimezoneOffset() * 60_000;
  return new Date(instant - offset).toISOString().slice(0, 16);
}
