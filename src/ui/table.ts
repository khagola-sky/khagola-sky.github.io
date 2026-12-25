import type { Method } from '../engine/index.ts';
import { nakshatraAt, nakshatraEnd, nakshatraName, tithiAt, tithiEnd, tithiName } from '../engine/index.ts';
import type { LocationState } from '../location/session.ts';
import type { SunTimes } from '../modern/sunrise.ts';
import type { Sky } from '../sky/frame.ts';
import { direction } from '../sky/frame.ts';
import { clock, clockNear, coordinates, degrees, fullDate, whereabouts, zone } from './format.ts';

function table(caption: string, head: readonly string[], rows: readonly (readonly string[])[]): HTMLTableElement {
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
    name.textContent = first;
    row.append(name);
    for (const text of rest) row.insertCell().textContent = text;
  }
  return element;
}

/** The same results as the 3D view, as text. */
export function positions(
  instant: number,
  sky: Sky,
  method: Method,
  { place }: LocationState,
  sun: SunTimes | undefined,
): HTMLElement[] {
  const inNakshatra = (longitude: number) => nakshatraName(Math.floor(longitude / (360 / 27)) + 1);
  const tithi = tithiAt(instant, method);
  const where = `${place.name}, ${coordinates(place.latitude, place.longitude)}`;
  return [
    table(
      `${fullDate(instant)}, ${clock(instant)} ${zone(instant)}, from ${where}`,
      ['', 'Sidereal longitude', 'Nakshatra', 'In the sky'],
      [
        ['Sun', degrees(sky.sun), inNakshatra(sky.sun), whereabouts(direction(sky.sunVector))],
        ['Moon', degrees(sky.moon), nakshatraName(nakshatraAt(instant, method).number), whereabouts(direction(sky.moonVector))],
      ],
    ),
    table('Day', [], [
      ['Tithi', `${tithiName(tithi.number)}, ends ${clockNear(tithiEnd(instant, method), instant)}`],
      ['Nakshatra', `${nakshatraName(nakshatraAt(instant, method).number)}, ends ${clockNear(nakshatraEnd(instant, method), instant)}`],
      ['Sunrise (modern)', sun ? clockNear(sun.sunrise, instant) : 'None near this time'],
      ['Tithi at that sunrise', sun ? tithiName(tithiAt(sun.sunrise, method).number) : 'None'],
      ['Sunset (modern)', sun ? clockNear(sun.sunset, instant) : 'None near this time'],
      ['Ayanamsha', `${degrees(sky.ayanamsha)}, by the Surya Siddhanta`],
      ['Numbers in use', method.revolutions.name],
    ]),
  ];
}
