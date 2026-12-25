import { CITIES } from '../data/cities.ts';
import type { LocationSession, Problem } from '../location/session.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import { clock, coordinates, inZone } from './format.ts';
import { plainDigits, t } from './text.ts';

const PROBLEMS: Record<Problem, string> = {
  refused: t('Your browser did not allow the reading. The site works without it: pick a place below.'),
  timeout: t('Your device took too long to answer. Try again, or pick a place below.'),
  unavailable: t('Your device could not find its location. Try again, or pick a place below.'),
  unsupported: t('This browser cannot give a location. Pick a place below.'),
};

const STILL_ALLOWED = t('Your browser still allows this site to read your location. We are not using it. To remove the permission, open your browser’s site settings for khagola-sky.github.io and reset Location.');

/** Whether the device's location is in use, in a few words. It is always on screen. */
function locationUse({ state: { reading, readAt } }: LocationSession): string {
  if (reading) return t('Reading your location now');
  if (readAt !== undefined) return t('Read once at {0}. Not being accessed now', inZone(undefined, () => clock(readAt)));
  return t('Your location is not in use');
}

/** Fills the place button. */
export function drawPlaceButton(session: LocationSession): void {
  byId('place-name').textContent = t(session.state.place.name);
  byId('place-use').textContent = locationUse(session);
}

async function permissionGranted(): Promise<boolean> {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted';
  } catch {
    return false;
  }
}

/** A latitude or longitude as typed, in either script, or undefined if it is not one. */
export function readCoordinate(input: HTMLInputElement, limit: number): number | undefined {
  const text = plainDigits(input.value).trim().replace(',', '.').replace('−', '-');
  const value = /^[+-]?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
  return Math.abs(value) <= limit ? value : undefined;
}

/** Connects the place dialog to the session. Returns a function that redraws it. */
export function setUpPlaceDialog(session: LocationSession): () => void {
  const dialog = byId('place-dialog');
  const consent = byId('consent');
  const use = byId('use-location', HTMLButtonElement);
  const refresh = byId('refresh-location', HTMLButtonElement);
  const forget = byId('forget-location', HTMLButtonElement);
  const cities = byId('cities');
  const typed = byId('typed');
  const manual = byId('manual', HTMLFormElement);
  const latitude = byId('latitude', HTMLInputElement);
  const longitude = byId('longitude', HTMLInputElement);
  const manualProblem = byId('manual-problem');
  const permission = byId('place-permission');
  const note = byId('permission-note');

  const cityButtons = CITIES.map(([name, lat, lon, zone]) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: t(name) });
    button.dataset['name'] = name;
    button.addEventListener('click', () => {
      session.choose(name, lat, lon, zone);
      closeDialog(dialog);
    });
    return button;
  });
  cities.append(...cityButtons);

  const ask = (open: boolean) => {
    consent.hidden = !open;
    draw();
  };

  byId('place-button').addEventListener('click', () => {
    note.hidden = true;
    consent.hidden = true;
    draw();
    showDialog(dialog);
    void permissionGranted().then((granted) => {
      permission.hidden = !granted || session.state.readAt !== undefined;
      permission.textContent = STILL_ALLOWED;
    });
  });
  use.addEventListener('click', () => {
    ask(true);
    byId('consent-continue').focus();
  });
  byId('consent-cancel').addEventListener('click', () => { ask(false); });
  byId('consent-continue').addEventListener('click', () => {
    consent.hidden = true;
    permission.hidden = true;
    session.read();
  });
  refresh.addEventListener('click', () => { session.read(); });
  forget.addEventListener('click', () => { session.forget(); });

  manual.addEventListener('submit', (e) => {
    e.preventDefault();
    const [lat, lon] = [readCoordinate(latitude, 90), readCoordinate(longitude, 180)];
    manualProblem.hidden = lat !== undefined && lon !== undefined;
    if (lat === undefined || lon === undefined) {
      manualProblem.textContent =
        lat === undefined ? t('Latitude must be a number from -90 to 90.') : t('Longitude must be a number from -180 to 180.');
      (lat === undefined ? latitude : longitude).focus();
      return;
    }
    session.choose('Typed coordinates', lat, lon);
    closeDialog(dialog);
  });

  // Say on load if the browser still holds a permission. Asking about it does not read a location.
  byId('permission-close').addEventListener('click', () => { note.hidden = true; });
  void permissionGranted().then((granted) => {
    note.hidden = !granted;
    byId('permission-text').textContent = STILL_ALLOWED;
  });

  // Leave nothing behind for a page restored from the back/forward cache.
  window.addEventListener('pagehide', () => {
    session.forget();
    manual.reset();
    typed.removeAttribute('open');
    consent.hidden = true;
    if (dialog.hasAttribute('open')) closeDialog(dialog);
  });

  function draw(): void {
    const { place, reading, readAt, problem } = session.state;
    const held = readAt !== undefined;
    byId('place-now').textContent = `${t(place.name)}, ${coordinates(place.latitude, place.longitude)}`;
    byId('place-status').textContent = t('{0}.', locationUse(session));
    use.hidden = held || reading || !consent.hidden;
    refresh.hidden = !held || reading;
    forget.hidden = !held && !reading;
    const problemLine = byId('place-problem');
    problemLine.hidden = problem === undefined;
    problemLine.textContent = problem ? PROBLEMS[problem] : '';
    for (const button of cityButtons) button.setAttribute('aria-pressed', String(place.source !== 'device' && button.dataset['name'] === place.name));
  }
  return draw;
}
