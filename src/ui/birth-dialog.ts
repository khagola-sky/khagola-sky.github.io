import type { Town } from '../data/find-town.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import { coordinates, fromInput, knowsZone } from './format.ts';
import { readCoordinate } from './place-dialog.ts';
import { bengali, plainDigits, t } from './text.ts';

export interface Birth {
  readonly instant: number;
  /** Without a time, the instant is noon, and the card tells what changed during the day. */
  readonly timeKnown: boolean;
  readonly place: { readonly name: string; readonly latitude: number; readonly longitude: number; readonly zone: string };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames([bengali ? 'bn' : 'en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

const townName = ({ name, bengali: own }: Town) => (bengali && own ? own : t(name));
const townRegion = ({ state, country }: Town) => [state && t(state), countryName(country)].filter(Boolean).join(', ');

/** What the visitor typed for a birth. It is kept in this form only, and goes when the page does. */
export function setUpBirthDialog(shown: (birth: Birth) => void): void {
  const dialog = byId('birth-dialog');
  const form = byId('birth-form', HTMLFormElement);
  const input = (id: string) => byId(id, HTMLInputElement);
  const [day, year, time, unknown, search] = [input('birth-day'), input('birth-year'), input('birth-time'), input('birth-time-unknown'), input('birth-place')];
  const month = byId('birth-month', HTMLSelectElement);
  const zone = byId('birth-zone', HTMLSelectElement);
  const results = byId('birth-places');
  const picked = byId('birth-picked');
  const typed = byId('birth-typed');
  const problem = byId('birth-problem');
  const old = byId('birth-old');
  let town: Town | undefined;
  let finder: typeof import('../data/find-town.ts') | undefined;

  month.append(...MONTHS.map((name, i) => new Option(t(name), String(i + 1))));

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
    const at = plainDigits(year.value).trim();
    const where = typed.hasAttribute('open') ? zone.value : town?.zone;
    old.hidden = !(at.length === 4 && Number(at) < 1948 && (where === 'Asia/Kolkata' || where === 'Asia/Dhaka' || where === 'Asia/Karachi'));
  }

  const drawTime = () => {
    time.disabled = unknown.checked;
    byId('birth-time-note').hidden = !unknown.checked;
  };

  const clear = () => {
    form.reset();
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
  year.addEventListener('input', remark);
  zone.addEventListener('change', remark);
  typed.addEventListener('toggle', remark);
  byId('birth-clear').addEventListener('click', clear);
  byId('birth-button').addEventListener('click', () => {
    showDialog(dialog);
    fetchTowns();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fail = (message: string, field: HTMLElement) => {
      problem.hidden = false;
      problem.textContent = message;
      field.focus();
    };
    const [d, m, y] = [day, month, year].map((field) => Number(plainDigits(field.value).trim())) as [number, number, number];
    const date = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (!Number.isInteger(d) || d < 1 || d > 31) { fail(t('Type the day of the month, from 1 to 31.'), day); return; }
    if (!Number.isInteger(m) || m < 1) { fail(t('Pick the month.'), month); return; }
    if (!Number.isInteger(y) || y < 1601 || y > 2399) { fail(t('Type the year in full, from 1601 to 2399.'), year); return; }
    const checked = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(checked.getTime()) || checked.getUTCDate() !== d) { fail(t('That month has no such day.'), day); return; }
    if (!unknown.checked && !time.value) { fail(t('Type the time, or tick “I don’t know the time”.'), time); return; }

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
    shown({ instant: fromInput(`${date}T${unknown.checked ? '12:00' : time.value.slice(0, 5)}`, place.zone), timeKnown: !unknown.checked, place });
  });

  window.addEventListener('pagehide', () => {
    clear();
    if (dialog.hasAttribute('open')) closeDialog(dialog);
  });
}
