import type { Method } from '../engine/index.ts';
import type { GrahaId } from '../engine/index.ts';
import { GRAHAS, nakshatraAt, nakshatraEnd, tithiAt, tithiEnd } from '../engine/index.ts';
import type { LocationState } from '../location/session.ts';
import type { SunTimes } from '../modern/sunrise.ts';
import type { Sky } from '../sky/frame.ts';
import { direction } from '../sky/frame.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import { englishName, grahaDevanagari, grahaName, nakshatraName, tithiName } from './names.ts';
import { isDrik, nameOf } from './system.ts';
import { t } from './text.ts';
import { bengaliDateText, clock, clockNear, coordinates, degrees, fullDate, whereabouts, zone } from './format.ts';

function table(caption: string, head: readonly string[], rows: readonly (readonly (string | Node)[])[]): HTMLTableElement {
  const element = document.createElement('table');
  element.createCaption().textContent = caption;
  const header = head.length > 0 ? element.createTHead().insertRow() : undefined;
  for (const text of head) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = text;
    header?.append(cell);
  }
  const body = element.createTBody();
  for (const [first = '', ...rest] of rows) {
    const row = body.insertRow();
    const name = document.createElement('th');
    name.scope = 'row';
    name.append(first);
    row.append(name);
    for (const text of rest) row.insertCell().append(text);
  }
  return element;
}

/** The same results as the 3D view, as text. */
export function positions(
  instant: number,
  sky: Sky,
  method: Method,
  { place }: LocationState,
  sun: SunTimes | undefined | 'pending',
  find?: (id: GrahaId) => void,
): HTMLElement[] {
  const inNakshatra = (longitude: number) => nakshatraName(Math.floor(longitude / (360 / 27)) + 1);
  const tithi = tithiAt(instant, method);
  const where = `${t(place.name)}, ${coordinates(place.latitude, place.longitude)}`;
  const name = (id: GrahaId) => {
    if (!find) return grahaDevanagari(id) ? `${grahaName(id)} (${englishName(id)})` : grahaName(id);
    const button = Object.assign(document.createElement('button'), { type: 'button' });
    const own = Object.assign(document.createElement('span'), { lang: 'sa', className: 'deva', textContent: grahaDevanagari(id) });
    const english = Object.assign(document.createElement('small'), { textContent: englishName(id) });
    button.append(...(own.textContent ? [own, ' '] : []), grahaName(id), ...(own.textContent && englishName(id) !== grahaName(id) ? [' ', english] : []));
    button.addEventListener('click', () => { find(id); });
    return button;
  };
  const sunTime = (say: (times: SunTimes) => string) => (sun === 'pending' ? t('Loading') : sun ? say(sun) : t('None near this time'));
  return [
    table(
      t('{0}, {1} {2}, from {3}', fullDate(instant), clock(instant), zone(instant), where),
      ['', t('In the sky'), t('Nakshatra'), t('Sidereal')],
      [
        ...GRAHAS.map((id) => {
          const { longitude, vector } = sky.bodies[id];
          return [name(id), whereabouts(direction(vector)), inNakshatra(longitude), degrees(longitude)];
        }),
      ],
    ),
    table(t('Day'), [], [
      [t('Bengali date'), bengaliDateText(dayBySunrise(instant, place.latitude, place.longitude))],
      [t('Tithi'), t('{0}, ends {1}', tithiName(tithi.number), clockNear(tithiEnd(instant, method), instant))],
      [t('Nakshatra'), t('{0}, ends {1}', nakshatraName(nakshatraAt(instant, method).number), clockNear(nakshatraEnd(instant, method), instant))],
      [t('Sunrise (modern)'), sunTime((s) => clockNear(s.sunrise, instant))],
      [t('Tithi at that sunrise'), sunTime((s) => tithiName(tithiAt(s.sunrise, method).number))],
      [t('Sunset (modern)'), sunTime((s) => clockNear(s.sunset, instant))],
      [t('Ayanamsha'), isDrik(method) ? t('{0}, as in the Rashtriya Panchang (Lahiri)', degrees(sky.ayanamsha)) : t('{0}, by the Surya Siddhanta', degrees(sky.ayanamsha))],
      [t('Numbers in use'), t(nameOf(method))],
    ]),
  ];
}
