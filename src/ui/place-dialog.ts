import { CITIES } from '../data/cities.ts';
import type { LocationSession, Problem } from '../location/session.ts';
import { byId } from './dom.ts';
import { clock, coordinates } from './format.ts';

const PROBLEMS: Record<Problem, string> = {
  refused: 'Your browser did not allow the reading. The site works without it: choose a city or type coordinates below.',
  timeout: 'Your device took too long to answer. Try again, or choose a city below.',
  unavailable: 'Your device could not find its location. Try again, or choose a city below.',
  unsupported: 'This browser cannot give a location. Choose a city or type coordinates below.',
};

const STILL_ALLOWED =
  'Your browser still allows this site to read your location. We are not using it. ' +
  'To remove the permission, open your browser’s site settings for khagola-sky.github.io and reset Location.';

/** Short text for the place button, always saying whether the device's location is in use. */
export function placeLabel(session: LocationSession): string {
  const { place, reading, readAt } = session.state;
  if (reading) return 'Reading your location now';
  if (readAt !== undefined) return `Your location. Read once at ${clock(readAt)}. Not being accessed now`;
  return `${place.name}: your location is not in use`;
}

async function permissionGranted(): Promise<boolean> {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted';
  } catch {
    return false;
  }
}

/** Connects the place dialog to the session. Returns a function that redraws it. */
export function setUpPlaceDialog(session: LocationSession): () => void {
  const dialog = byId('place-dialog', HTMLDialogElement);
  const consent = byId('consent');
  const use = byId('use-location', HTMLButtonElement);
  const refresh = byId('refresh-location', HTMLButtonElement);
  const forget = byId('forget-location', HTMLButtonElement);
  const city = byId('city', HTMLSelectElement);
  const manual = byId('manual', HTMLFormElement);
  const latitude = byId('latitude', HTMLInputElement);
  const longitude = byId('longitude', HTMLInputElement);
  const manualProblem = byId('manual-problem');
  const permission = byId('place-permission');
  const note = byId('permission-note');

  for (const [name] of CITIES) city.add(new Option(name, name));

  const ask = (open: boolean) => {
    consent.hidden = !open;
    draw();
  };

  byId('place-button').addEventListener('click', () => {
    note.hidden = true;
    consent.hidden = true;
    draw();
    dialog.showModal();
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

  city.addEventListener('change', () => {
    const found = CITIES.find(([name]) => name === city.value);
    if (!found) return;
    session.choose(...found);
    dialog.close();
  });
  manual.addEventListener('submit', (e) => {
    e.preventDefault();
    const read = (input: HTMLInputElement, limit: number) => {
      const text = input.value.trim().replace(',', '.').replace('−', '-');
      const value = /^[+-]?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
      return Math.abs(value) <= limit ? value : undefined;
    };
    const [lat, lon] = [read(latitude, 90), read(longitude, 180)];
    manualProblem.hidden = lat !== undefined && lon !== undefined;
    if (lat === undefined || lon === undefined) {
      manualProblem.textContent =
        lat === undefined ? 'Latitude must be a number from -90 to 90.' : 'Longitude must be a number from -180 to 180.';
      (lat === undefined ? latitude : longitude).focus();
      return;
    }
    session.choose('Typed coordinates', lat, lon);
    dialog.close();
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
    city.value = '';
    consent.hidden = true;
    if (dialog.open) dialog.close();
  });

  function draw(): void {
    const { place, reading, readAt, problem } = session.state;
    const held = readAt !== undefined;
    byId('place-status').textContent = reading
      ? 'Reading your location now'
      : held
        ? `Read once at ${clock(readAt)}. Not being accessed now. Using ${coordinates(place.latitude, place.longitude)}.`
        : `${placeLabel(session)}. Using ${coordinates(place.latitude, place.longitude)}.`;
    use.hidden = held || reading || !consent.hidden;
    refresh.hidden = !held || reading;
    forget.hidden = !held && !reading;
    const problemLine = byId('place-problem');
    problemLine.hidden = problem === undefined;
    problemLine.textContent = problem ? PROBLEMS[problem] : '';
    if (place.source !== 'chosen') city.value = '';
  }
  return draw;
}
