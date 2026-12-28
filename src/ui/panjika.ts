import type { Method } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import type { SunTimes } from '../modern/sunrise.ts';
import { bengaliDate } from '../panjika/bengali-date.ts';
import type { PartKind } from '../panjika/parts.ts';
import { partsOfDay, weekdayOf } from '../panjika/parts.ts';
import type { LimbKind } from '../panjika/spans.ts';
import { spans } from '../panjika/spans.ts';
import { bengaliDateText, clock, clockNear, fullDate, inZone, toMinute, zone } from './format.ts';
import { karanaName, nakshatraName, tithiName, weekdayName, yogaName } from './names.ts';
import { t } from './text.ts';

const LIMBS: readonly (readonly [LimbKind, label: string, name: (number: number) => string])[] = [
  ['tithi', t('Tithi'), tithiName],
  ['nakshatra', t('Nakshatra'), nakshatraName],
  ['yoga', t('Yoga'), yogaName],
  ['karana', t('Karana'), karanaName],
];

const PARTS: Readonly<Record<PartKind, string>> = {
  barbela: t('Barbela'), kalbela: t('Kalbela'), kulikbela: t('Kulikbela'), kalratri: t('Kalratri'), kulikratri: t('Kulikratri'),
};

function rows(entries: readonly (readonly [label: string, values: readonly string[]])[]): HTMLElement {
  const table = document.createElement('table');
  const body = table.createTBody();
  for (const [label, values] of entries) {
    const row = body.insertRow();
    row.append(Object.assign(document.createElement('th'), { scope: 'row', textContent: label }));
    const cell = row.insertCell();
    for (const value of values) cell.append(Object.assign(document.createElement('div'), { textContent: value }));
  }
  return table;
}

const element = (tag: 'h3' | 'p', textContent: string, className = '') => Object.assign(document.createElement(tag), { textContent, className });

/** The panjika's day at a place, from sunrise to the next. */
export function panjikaDay(place: Place, sun: SunTimes | undefined | 'pending', method: Method): { readonly dates: string[]; readonly content: HTMLElement[] } {
  if (sun === 'pending') return { dates: [], content: [element('p', t('Loading'))] };
  if (!sun) return { dates: [], content: [element('p', t('The Sun does not rise and set at this place on this day, so the parts of the day cannot be worked out.'))] };
  const { sunrise, sunset, nextSunrise } = sun;
  // The day belongs to the place, so its own clocks tell it.
  return inZone(place.zone, () => {
    const weekday = weekdayOf(sunrise, place.longitude);
    const day = Math.floor((sunrise + place.longitude * 240_000) / 86_400_000);
    const span = (start: number, end: number) => t('{0} to {1}', clock(toMinute(start)), clockNear(end, sunrise));
    const parts = partsOfDay(weekday, sun).map(({ kind, start, end }) => ({ kind, text: span(start, end) }));
    const kinds = [...new Set(parts.map(({ kind }) => kind))];
    const heading = element('h3', t('{0}, {1}', weekdayName(weekday), fullDate(sunrise).replace(/^\S+ /, '')));
    heading.id = 'panjika-day';
    return {
      dates: [fullDate(sunrise), bengaliDateText(day)],
      content: [
        heading,
        element('p', t('At {0}, from sunrise to the next sunrise. Times are {1}.', t(place.name), zone(sunrise)), 'quiet'),
        rows([
          [t('Bengali date'), [bengaliDateText(day), t('Shakabda {0}', bengaliDate(day, method).year + 515)]],
          [t('Sunrise'), [clock(toMinute(sunrise))]],
          [t('Sunset'), [clock(toMinute(sunset))]],
          ...LIMBS.map(([kind, label, name]) =>
            [label, spans(kind, sunrise, nextSunrise, method).map(({ number, end }) =>
              (end < nextSunrise ? t('{0} until {1}', name(number), clockNear(end, sunrise)) : name(number)))] as const),
        ]),
        element('h3', t('Times kept free of good work')),
        rows(kinds.map((kind) => [PARTS[kind], parts.filter((p) => p.kind === kind).map((p) => p.text)] as const)),
      ],
    };
  });
}
