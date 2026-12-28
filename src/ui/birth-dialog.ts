import type { Town } from '../data/find-town.ts';
import { bengaliDate, dayOf } from '../panjika/bengali-date.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import { BENGALI_MONTHS, bengaliDateText, coordinates, ENGLISH_MONTHS, fullDate, inZone, knowsZone, onDay } from './format.ts';
import { readCoordinate } from './place-dialog.ts';
import { method } from './system.ts';
import { bengali, digits, plainDigits, t } from './text.ts';
import { timeFields } from './time-fields.ts';

// The card of a birth is needed only after this form.
export { birthCard } from './birth-card.ts';

export interface Birth {
  readonly instant: number;
  /** Without a time, the instant is noon, and the card tells what changed during the day. */
  readonly timeKnown: boolean;
  readonly place: { readonly name: string; readonly latitude: number; readonly longitude: number; readonly zone: string };
}

const DAY = 86_400_000;
/** Where the Sun rises for the note under the date, until a town is picked. */
const KOLKATA = { latitude: 22.57, longitude: 88.36, zone: 'Asia/Kolkata' };

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames([bengali ? 'bn' : 'en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

const townName = ({ name, bengali: own }: Town) => (bengali && own ? own : t(name));
const townRegion = ({ state, country }: Town) => [state && t(state), countryName(country)].filter(Boolean).join(', ');

export interface BirthDialog {
  readonly open: () => void;
  /** Writes the time again after the clock was changed from 12 to 24 hours or back. */
  readonly drawTime: () => void;
}

/** What the visitor typed for a birth. It is kept in this form only, and goes when the page does. Fetched when it is first opened. */
export function setUpBirthDialog(shown: (birth: Birth) => void): BirthDialog {
  const dialog = byId('birth-dialog');
  const form = byId('birth-form', HTMLFormElement);
  const input = (id: string) => byId(id, HTMLInputElement);
  const [day, year, unknown, search] = [input('birth-day'), input('birth-year'), input('birth-time-unknown'), input('birth-place')];
  const month = byId('birth-month', HTMLSelectElement);
  const zone = byId('birth-zone', HTMLSelectElement);
  const results = byId('birth-places');
  const picked = byId('birth-picked');
  const typed = byId('birth-typed');
  const problem = byId('birth-problem');
  const old = byId('birth-old');
  let town: Town | undefined;
  let finder: typeof import('../data/find-town.ts') | undefined;

  let byBengali = bengali;
  const time = timeFields(byId('birth-time'), () => { drawSame(); }, true);

  const drawCalendar = () => {
    for (const button of byId('birth-calendar').querySelectorAll('button')) button.setAttribute('aria-pressed', String((button.value === 'bengali') === byBengali));
    month.replaceChildren(new Option('', '0'), ...(byBengali ? BENGALI_MONTHS : ENGLISH_MONTHS).map((name, i) => new Option(name, String(i + 1))));
  };
  const numbers = () => [day, month, year].map((field) => Number(plainDigits(field.value).trim())) as [number, number, number];
  /** The day typed, by the calendar in use, counted from 1 January 1970. */
  const typedDay = (): number | undefined => {
    const [d, m, y] = numbers();
    if (![d, m, y].every(Number.isInteger) || d < 1 || m < 1 || y < (byBengali ? 1008 : 1601) || y > (byBengali ? 1806 : 2399)) return undefined;
    if (byBengali) return dayOf({ year: y, month: m, day: d }, method());
    const at = new Date(Date.UTC(y, m - 1, d));
    return at.getUTCDate() === d ? at.getTime() / DAY : undefined;
  };
  /** The moment on the clock. A Bengali day lasts until sunrise, so its small hours are of the next date on the clock. */
  const moment = (on: number, minutes: number, { latitude, longitude, zone: clocks }: Pick<Birth['place'], 'latitude' | 'longitude' | 'zone'>): number =>
    inZone(clocks, () => {
      const at = onDay(on, minutes);
      return byBengali && dayBySunrise(at, latitude, longitude) < on ? onDay(on + 1, minutes) : at;
    });

  /** Says the same date in the other calendar, so that a slip is seen at once. */
  function drawSame(): void {
    const on = typedDay();
    byId('birth-same').hidden = on === undefined;
    if (on === undefined) return;
    const minutes = unknown.checked ? undefined : time.get();
    const place = town && knowsZone(town.zone) ? town : KOLKATA;
    const at = moment(on, minutes ?? 720, place);
    const other = byBengali ? inZone(place.zone, () => fullDate(at)) : bengaliDateText(dayBySunrise(at, place.latitude, place.longitude));
    byId('birth-same').textContent = t('The same as {0}.', other);
  }

  drawCalendar();
  for (const button of byId('birth-calendar').querySelectorAll('button')) {
    button.addEventListener('click', () => {
      const next = button.value === 'bengali';
      if (next === byBengali) return;
      const on = typedDay();
      byBengali = next;
      drawCalendar();
      // What is typed is turned into the other calendar, or its month and year would mean something else.
      const date = on === undefined ? undefined : next ? bengaliDate(on, method()) : { year: new Date(on * DAY).getUTCFullYear(), month: new Date(on * DAY).getUTCMonth() + 1, day: new Date(on * DAY).getUTCDate() };
      if (date) day.value = digits(String(date.day));
      month.value = String(date?.month ?? 0);
      year.value = date ? digits(String(date.year)) : '';
      remark();
    });
  }

  /** The list of towns is large, so it comes only when this panel opens. All of it comes, so nobody learns what is looked for. */
  const fetchTowns = () => {
    if (finder) return;
    void import('../data/find-town.ts').then((module) => {
      finder = module;
      const known = finder.zones.filter(knowsZone).sort();
      zone.replaceChildren(...known.map((name) => new Option(name.replace(/_/g, ' '), name)));
      zone.value = 'Asia/Kolkata';
      list();
    });
  };

  const pick = (next: Town | undefined) => {
    town = next;
    picked.hidden = !next;
    if (next) {
      search.value = townName(next);
      picked.textContent = `${townRegion(next)}. ${coordinates(next.latitude, next.longitude)}`;
    }
    results.replaceChildren();
    remark();
  };

  function list(): void {
    if (town) return;
    const found = finder?.findTowns(search.value) ?? [];
    results.replaceChildren(...found.map((one) => {
      const button = Object.assign(document.createElement('button'), { type: 'button' });
      button.append(townName(one), ' ', Object.assign(document.createElement('small'), { textContent: townRegion(one) }));
      button.addEventListener('click', () => {
        pick(one);
        byId('birth-show').focus();
      });
      return button;
    }));
    if (finder && found.length === 0 && search.value.trim().length > 1) {
      results.replaceChildren(Object.assign(document.createElement('p'), { className: 'quiet', textContent: t('No town found. Try a larger town nearby, or type its latitude and longitude below.') }));
    }
  }

  /** Clocks in India kept no single time before 1948. */
  function remark(): void {
    const on = typedDay();
    drawSame();
    const where = typed.hasAttribute('open') ? zone.value : town?.zone;
    old.hidden = !(on !== undefined && on < Date.UTC(1948, 0, 1) / DAY && (where === 'Asia/Kolkata' || where === 'Asia/Dhaka' || where === 'Asia/Karachi'));
  }

  const drawTime = () => {
    time.enable(!unknown.checked);
    drawSame();
    byId('birth-time-note').hidden = !unknown.checked;
  };

  const clear = () => {
    form.reset();
    byBengali = bengali;
    drawCalendar();
    time.set(undefined);
    pick(undefined);
    typed.removeAttribute('open');
    problem.hidden = true;
    old.hidden = true;
    drawTime();
  };

  search.addEventListener('input', () => {
    town = undefined;
    picked.hidden = true;
    list();
    remark();
  });
  unknown.addEventListener('change', drawTime);
  for (const field of [day, month, year]) field.addEventListener('input', remark);
  zone.addEventListener('change', remark);
  typed.addEventListener('toggle', remark);
  byId('birth-clear').addEventListener('click', clear);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fail = (message: string, field: HTMLElement) => {
      problem.hidden = false;
      problem.textContent = message;
      field.focus();
    };
    const [d, m, y] = numbers();
    if (!Number.isInteger(d) || d < 1 || d > 32) { fail(t('Type the day of the month.'), day); return; }
    if (!Number.isInteger(m) || m < 1) { fail(t('Pick the month.'), month); return; }
    const [first, last] = byBengali ? [1008, 1806] : [1601, 2399];
    if (!Number.isInteger(y) || y < first || y > last) { fail(t('Type the year in full, from {0} to {1}.', first, last), year); return; }
    const on = typedDay();
    if (on === undefined) { fail(t('That month has no such day.'), day); return; }
    const minutes = unknown.checked ? 720 : time.get();
    if (minutes === undefined) { fail(t('Pick the time, or tick “I don’t know the time”.'), byId('birth-time-hour')); return; }

    let place: Birth['place'];
    if (typed.hasAttribute('open')) {
      const [latitude, longitude] = [input('birth-latitude'), input('birth-longitude')];
      const [lat, lon] = [readCoordinate(latitude, 90), readCoordinate(longitude, 180)];
      if (lat === undefined) { fail(t('Latitude must be a number from -90 to 90.'), latitude); return; }
      if (lon === undefined) { fail(t('Longitude must be a number from -180 to 180.'), longitude); return; }
      place = { name: 'Typed coordinates', latitude: lat, longitude: lon, zone: zone.value };
    } else {
      if (!town) { fail(t('Type the town, then tap it in the list.'), search); return; }
      // An old browser may not know a zone by its newest name.
      if (!knowsZone(town.zone)) { fail(t('This browser does not know the time zone of that town. Open the part below and pick a zone.'), search); return; }
      place = { name: townName(town), latitude: town.latitude, longitude: town.longitude, zone: town.zone };
    }
    problem.hidden = true;
    closeDialog(dialog);
    shown({ instant: moment(on, minutes, place), timeKnown: !unknown.checked, place });
  });

  window.addEventListener('pagehide', () => {
    clear();
    if (dialog.hasAttribute('open')) closeDialog(dialog);
  });
  return {
    open: () => {
      showDialog(dialog);
      fetchTowns();
    },
    drawTime: time.draw,
  };
}
