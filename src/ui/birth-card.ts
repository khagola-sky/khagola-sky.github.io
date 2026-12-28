import type { Method } from '../engine/index.ts';
import { karanaAt, moonRashiAt, nakshatraAt, tithiAt, yogaAt } from '../engine/index.ts';
import type { SunTimes } from '../modern/sunrise.ts';
import { weekdayOf } from '../panjika/parts.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import type { LimbKind } from '../panjika/spans.ts';
import { spans } from '../panjika/spans.ts';
import type { Birth } from './birth-dialog.ts';
import type { Card } from './card.ts';
import { bengaliDateText, civilDay, clock, fromInput, fullDate, toInput, toMinute, zone } from './format.ts';
import { karanaName, nakshatraName, rashiName, tithiName, weekdayName, yogaName } from './names.ts';
import { isDrik } from './system.ts';
import { t } from './text.ts';

/** What the sky was at a birth. Times are in the zone of that place, which must be the one shown. */
export function birthCard({ instant, timeKnown, place }: Birth, method: Method, sun: SunTimes | undefined): Card {
  const facts: (readonly [string, string])[] = [];
  const lines: string[] = [];
  if (timeKnown) {
    const born = sun && weekdayName(weekdayOf(sun.sunrise, place.longitude));
    facts.push([t('Bengali date'), bengaliDateText(dayBySunrise(instant, place.latitude, place.longitude))]);
    if (born) facts.push([t('Weekday'), born]);
    facts.push(
      [t('Tithi'), tithiName(tithiAt(instant, method).number)],
      [t('Nakshatra'), nakshatraName(nakshatraAt(instant, method).number)],
      [t('Moon’s rashi'), rashiName(moonRashiAt(instant, method).number)],
      [t('Yoga'), yogaName(yogaAt(instant, method).number)],
      [t('Karana'), karanaName(karanaAt(instant, method).number)],
    );
    lines.push(t('{0}, {1} ({2})', fullDate(instant), clock(instant), zone(instant)));
    lines.push(t('The Bengali date and the weekday are the panjika’s, which begin at sunrise. Tap anything in the sky to see where it stood.'));
  } else {
    const date = toInput(instant).slice(0, 10);
    const from = fromInput(`${date}T00:00`);
    const to = fromInput(`${toInput(from + 36 * 3_600_000).slice(0, 10)}T00:00`);
    const through = (kind: LimbKind, name: (number: number) => string) =>
      spans(kind, from, to, method).map(({ number, end }) => (end < to ? t('{0} until {1}', name(number), clock(toMinute(end))) : name(number))).join(', ');
    facts.push([t('Bengali date'), bengaliDateText(civilDay(instant))], [t('Tithi'), through('tithi', tithiName)], [t('Nakshatra'), through('nakshatra', nakshatraName)], [t('Moon’s rashi'), through('rashi', rashiName)]);
    lines.push(t('{0}, time not known ({1})', fullDate(instant), zone(instant)));
    lines.push(t('The sky is shown as at noon. What changed during that day is listed with the time of the change.'));
  }
  return {
    title: t('The sky at this birth'),
    devanagari: '',
    kind: t(place.name),
    lines,
    facts: { rows: facts, source: isDrik(method)
      ? t('Reckoned by Drik Siddhanta. Another panjika may differ, most of all when the birth is close to a change.')
      : t('Reckoned by the Surya Siddhanta. Another panjika may differ, most of all when the birth is close to a change.') },
  };
}
