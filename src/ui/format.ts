import { bengaliDate } from '../panjika/bengali-date.ts';
import type { Direction } from '../sky/frame.ts';
import { method } from './system.ts';
import { bengali, digits, named, t } from './text.ts';

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

type Formats = Readonly<Record<'clock' | 'day' | 'full' | 'short' | 'fields', Intl.DateTimeFormat>>;
const made = new Map<string | undefined, Formats>();

/** The zone in which times are shown. Undefined means the device's own. */
let shown: string | undefined;

function formats(zone = shown): Formats {
  let found = made.get(zone);
  if (!found) {
    const make = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...options, ...(zone && { timeZone: zone }) });
    found = {
      clock: make({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
      day: make({ day: 'numeric', month: 'short' }),
      full: make({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
      short: make({ weekday: 'short', day: 'numeric', month: 'short' }),
      fields: make({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
    };
    made.set(zone, found);
  }
  return found;
}

/** Shows times in this zone from now on, or in the device's own. */
export function showZone(zone: string | undefined): void {
  shown = zone;
}

/** Does some work with times shown in another zone. */
export function inZone<T>(zone: string | undefined, work: () => T): T {
  const before = shown;
  shown = zone;
  try {
    return work();
  } finally {
    shown = before;
  }
}

/** Whether this browser knows a zone by this name. */
export function knowsZone(zone: string): boolean {
  try {
    return formats(zone) !== undefined;
  } catch {
    return false;
  }
}

/** Dates are written in English, then put into Bengali word by word, so that they do not depend on the languages a device has. */
const local = (text: string) => (bengali ? digits(text.replace(/[A-Z][a-z]+/g, (word) => named('date', word))) : text);

/** Whether clocks run to 12 or to 24. It is a choice on the page, kept only while the page is open. */
let twelve = true;
export const twelveHours = () => twelve;
export function showTwelveHours(on: boolean): void {
  twelve = on;
}

/** The parts of the day that Bengali names instead of saying am and pm, as in the Unicode CLDR data, from their first hour. */
const PARTS = [[20, 'রাত'], [18, 'সন্ধ্যা'], [16, 'বিকাল'], [12, 'দুপুর'], [6, 'সকাল'], [4, 'ভোর'], [0, 'রাত']] as const;

/** Writes an hour and what follows it, such as ":30", on the clock chosen. */
export function hourText(hour: number, minutes: string): string {
  if (!twelve) return digits(`${String(hour).padStart(2, '0')}${minutes || ':00'}`);
  const text = digits(`${String(hour % 12 || 12)}${minutes}`);
  return bengali ? `${PARTS.find(([from]) => hour >= from)?.[1] ?? ''}\u00a0${text}${minutes ? '' : 'টা'}` : `${text}\u00a0${hour < 12 ? 'am' : 'pm'}`;
}

export function clock(instant: number): string {
  const [hour = '', minute = ''] = formats().clock.format(instant).split(':');
  return hourText(Number(hour), `:${minute}`);
}
/** The same to the second, for what changes from moment to moment. */
export function clockSeconds(instant: number): string {
  const [hour = '', minute = '', second = ''] = new Date(onClock(instant)).toISOString().slice(11, 19).split(':');
  return hourText(Number(hour), `:${minute}:${second}`);
}
export const day = (instant: number) => local(formats().day.format(instant));
export const fullDate = (instant: number) => local(formats().full.format(instant));

const DAY = 86_400_000;
/** The day a clock's date names, counted from 1 January 1970, and a moment at a time on it. */
export const civilDay = (instant: number) => Math.floor(onClock(instant) / DAY);
export const onDay = (day: number, minutes: number) => fromInput(new Date(day * DAY + minutes * 60_000).toISOString().slice(0, 16));
export const minutesOf = (instant: number) => Math.floor((onClock(instant) % DAY + DAY) % DAY / 60_000);

export const BENGALI_MONTHS = ['Baisakh', 'Jyaistha', 'Asharh', 'Shraban', 'Bhadra', 'Ashwin', 'Kartik', 'Agrahayan', 'Poush', 'Magh', 'Phalgun', 'Chaitra']
  .map((name) => named('month', name));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const ENGLISH_MONTHS = MONTHS.map((name) => t(name));

/** A date in Bengal's calendar, such as 9 Poush 1433. */
export function bengaliDateText(day: number): string {
  const { year, month, day: number } = bengaliDate(day, method());
  return `${digits(String(number))} ${BENGALI_MONTHS[month - 1] ?? ''} ${digits(String(year))}`;
}

/** The date and time on a clock in the zone, as if it were UTC. */
function onClock(instant: number, zone = shown): number {
  const field: Record<string, number> = {};
  for (const { type, value } of formats(zone).fields.formatToParts(instant)) field[type] = Number(value);
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0, second = 0 } = field;
  return Date.UTC(year, month - 1, day, hour, minute, second);
}

/** How far the zone's clocks are ahead of UTC, in milliseconds. */
export const offsetAt = (instant: number, zone = shown) => onClock(instant, zone) - Math.floor(instant / 1000) * 1000;

/** The date, with its year only when that is not the current one. */
export const shortDate = (instant: number) =>
  local((new Date(onClock(instant)).getUTCFullYear() === new Date(onClock(Date.now())).getUTCFullYear() ? formats().short : formats().full).format(instant));

export function zone(instant: number): string {
  const seconds = Math.round(offsetAt(instant) / 1000);
  const [h, m, s] = [Math.floor(Math.abs(seconds) / 3600), Math.floor(Math.abs(seconds) / 60) % 60, Math.abs(seconds) % 60];
  const rest = [m, s].map((n) => `:${String(n).padStart(2, '0')}`);
  return digits(`GMT${seconds < 0 ? '-' : '+'}${String(h)}${s ? rest.join('') : m ? rest[0] ?? '' : ''}`);
}

/** Rounds to the nearest minute, which is as fine as the site claims. */
export const toMinute = (instant: number) => Math.round(instant / 60_000) * 60_000;

/** A time, with its date when that differs from the date of `beside`. */
export function clockNear(instant: number, beside: number): string {
  const at = toMinute(instant);
  if (day(at) === day(beside)) return clock(at);
  return bengali ? `${day(at)} ${clock(at)}` : `${clock(at)}, ${day(at)}`;
}

/** A time to come, with its date only when it is a day or more away. */
export function untilClock(instant: number, from: number): string {
  return instant - from < 86_400_000 ? clock(toMinute(instant)) : clockNear(instant, from);
}

export function degrees(value: number): string {
  const minutes = Math.round(value * 60) % 21_600;
  return digits(`${String(Math.floor(minutes / 60))}°${String(minutes % 60).padStart(2, '0')}′`);
}

export function whereabouts({ altitude, azimuth }: Direction): string {
  const point = t(POINTS[Math.round(azimuth / 45) % 8] ?? '');
  const height = Math.round(Math.abs(altitude));
  return altitude < 0 ? t('{0}° below, {1}', height, point) : t('{0}° up, {1}', height, point);
}

/** Two decimals are about a kilometre, and five about a metre. */
export function coordinates(latitude: number, longitude: number, decimals = 2): string {
  const one = (value: number, positive: string, negative: string) =>
    `${digits(Math.abs(value).toFixed(decimals))}° ${t(value < 0 ? negative : positive)}`;
  return `${one(latitude, 'N', 'S')}, ${one(longitude, 'E', 'W')}`;
}

/** Whole days, grouped as in India. */
export const count = (value: number) => digits(Math.floor(value).toLocaleString('en-IN'));

/** Value for a datetime-local input, in the zone shown. */
export const toInput = (instant: number) => new Date(onClock(instant)).toISOString().slice(0, 16);

/** Reads a date and time such as 2026-12-25T21:30 off a clock in a zone. NaN if it is no time. */
export function fromInput(value: string, zone = shown): number {
  const written = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value) ? Date.parse(`${value}:00Z`) : NaN;
  if (Number.isNaN(written)) return NaN;
  // The offset is that of the answer, which the first guess can miss when clocks change nearby.
  const guess = written - offsetAt(written, zone);
  return written - offsetAt(guess, zone);
}
