import type { Method } from '../engine/index.ts';
import type { GrahaId } from '../engine/index.ts';
import { GRAHAS, nakshatraAt, nakshatraEnd, nakshatraName, tithiAt, tithiEnd, tithiName } from '../engine/index.ts';
import type { LocationState } from '../location/session.ts';
import type { SunTimes } from '../modern/sunrise.ts';
import type { Sky } from '../sky/frame.ts';
import { direction } from '../sky/frame.ts';
import { englishName, grahaDevanagari, grahaName } from './names.ts';
import { clock, clockNear, coordinates, degrees, fullDate, whereabouts, zone } from './format.ts';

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
  const where = `${place.name}, ${coordinates(place.latitude, place.longitude)}`;
  const name = (id: GrahaId) => {
    if (!find) return `${grahaName(id)} (${englishName(id)})`;
    const button = Object.assign(document.createElement('button'), { type: 'button' });
    const own = Object.assign(document.createElement('span'), { lang: 'sa', className: 'deva', textContent: grahaDevanagari(id) });
    const english = Object.assign(document.createElement('small'), { textContent: englishName(id) });
    button.append(own, ' ', grahaName(id), ...(englishName(id) === grahaName(id) ? [] : [' ', english]));
    button.addEventListener('click', () => { find(id); });
    return button;
  };
  const sunTime = (say: (times: SunTimes) => string) => (sun === 'pending' ? 'Loading' : sun ? say(sun) : 'None near this time');
  return [
    table(
      `${fullDate(instant)}, ${clock(instant)} ${zone(instant)}, from ${where}`,
      ['', 'In the sky', 'Nakshatra', 'Sidereal'],
      [
        ...GRAHAS.map((id) => {
          const { longitude, vector } = sky.bodies[id];
          return [name(id), whereabouts(direction(vector)), inNakshatra(longitude), degrees(longitude)];
        }),
      ],
    ),
    table('Day', [], [
      ['Tithi', `${tithiName(tithi.number)}, ends ${clockNear(tithiEnd(instant, method), instant)}`],
      ['Nakshatra', `${nakshatraName(nakshatraAt(instant, method).number)}, ends ${clockNear(nakshatraEnd(instant, method), instant)}`],
      ['Sunrise (modern)', sunTime((s) => clockNear(s.sunrise, instant))],
      ['Tithi at that sunrise', sunTime((s) => tithiName(tithiAt(s.sunrise, method).number))],
      ['Sunset (modern)', sunTime((s) => clockNear(s.sunset, instant))],
      ['Ayanamsha', `${degrees(sky.ayanamsha)}, by the Surya Siddhanta`],
      ['Numbers in use', method.revolutions.name],
    ]),
  ];
}
