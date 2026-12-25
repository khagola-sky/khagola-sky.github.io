import './style.css';
import type { Method } from './engine/index.ts';
import {
  DEFAULT_METHOD,
  nakshatraAt,
  nakshatraEnd,
  nakshatraName,
  REVOLUTION_SETS,
  tithiAt,
  tithiEnd,
  tithiName,
} from './engine/index.ts';
import { LocationSession } from './location/session.ts';
import type { SunTimes } from './modern/sunrise.ts';
import { sunTimes } from './modern/sunrise.ts';
import type { Direction, Sky } from './sky/frame.ts';
import { direction, skyAt } from './sky/frame.ts';
import { Look } from './sky/look.ts';
import { SkyScene } from './sky/scene.ts';
import { byId } from './ui/dom.ts';
import { clock, clockNear, fullDate, shortDate, toInput, whereabouts, zone } from './ui/format.ts';
import { meaning } from './ui/meaning.ts';
import { placeLabel, setUpPlaceDialog } from './ui/place-dialog.ts';
import { positions } from './ui/table.ts';
import { Tape } from './ui/tape.ts';

const DAY = 86_400_000;
const EARLIEST = Date.UTC(1600, 0, 2);
const LATEST = Date.UTC(2400, 11, 30);
/** While playing, one second shows half an hour. */
const PLAY_SPEED = 1800;
const LIVE_REFRESH_MS = 10_000;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => reducedMotion.matches;

let method: Method = DEFAULT_METHOD;
let instant = Date.now();
/** Whether the time shown follows the clock. */
let live = true;
let playing = false;
let playedAt = 0;
let sky: Sky;
let stale = true;
let scheduled = false;
let scene: SkyScene | undefined;
let sunCache: { key: string; times: SunTimes | undefined; until: number } | undefined;

const view = byId('view', HTMLCanvasElement);
const tapeCanvas = byId('tape', HTMLCanvasElement);
const tableDialog = byId('table-dialog', HTMLDialogElement);

const session = new LocationSession('geolocation' in navigator ? navigator.geolocation : undefined, Date.now, () => {
  byId('place-label').textContent = placeLabel(session);
  drawPlace();
  refresh();
});
const drawPlace = setUpPlaceDialog(session);

function schedule(): void {
  if (scheduled || document.hidden) return;
  scheduled = true;
  requestAnimationFrame(frame);
}

/** Marks everything computed as out of date. */
function refresh(): void {
  stale = true;
  schedule();
}

function setTime(to: number | undefined): void {
  live = to === undefined;
  instant = to === undefined ? Date.now() : Math.max(EARLIEST, Math.min(LATEST, to));
  refresh();
}

function setPlaying(on: boolean): void {
  playing = on;
  playedAt = performance.now();
  byId('play').setAttribute('aria-pressed', String(on));
  byId('play-label').textContent = on ? 'Pause' : 'Play';
  if (on) live = false;
  refresh();
}

function currentSunTimes(): SunTimes | undefined {
  const { latitude, longitude } = session.state.place;
  const key = `${String(latitude)},${String(longitude)}`;
  const from = sunCache?.times?.sunrise ?? 0;
  if (sunCache?.key !== key || instant < from || instant >= sunCache.until) {
    const times = sunTimes(instant, latitude, longitude);
    sunCache = { key, times, until: times ? times.nextSunrise : instant + 3_600_000 };
    if (!times) sunCache.key = `${key} ${String(Math.floor(instant / 3_600_000))}`;
  }
  return sunCache.times;
}

const text = (id: string, value: string) => {
  const element = byId(id);
  if (element.textContent !== value) element.textContent = value;
};

function update(): void {
  const { place } = session.state;
  sky = skyAt(instant, place.latitude, place.longitude, method);
  const tithi = tithiAt(instant, method);
  const nakshatra = nakshatraAt(instant, method);
  scene?.setSky(sky, nakshatra.number);
  tape.draw(instant, method);

  const time = `${fullDate(instant)}, ${clock(instant)} ${zone(instant)}`;
  text('tithi', tithiName(tithi.number));
  text('tithi-end', `Tithi, ends ${clockNear(tithiEnd(instant, method), instant)}`);
  text('nakshatra', nakshatraName(nakshatra.number));
  text('nakshatra-end', `Nakshatra, ends ${clockNear(nakshatraEnd(instant, method), instant)}`);
  text('date', shortDate(instant));
  text('clock', clock(instant));
  text('zone', ` ${zone(instant)}`);
  text('sun-where', whereabouts(direction(sky.sunVector)));
  text('moon-where', whereabouts(direction(sky.moonVector)));
  const sun = currentSunTimes();
  text('day-tithi', sun ? `Sunrise ${clock(sun.sunrise)}, in ${tithiName(tithiAt(sun.sunrise, method).number)}` : 'No sunrise near this time');
  text('method-line', `Sun and Moon: ${method.revolutions.name}`);
  byId('now').classList.toggle('live', live);
  tapeCanvas.setAttribute('aria-valuemin', String(EARLIEST / 60_000));
  tapeCanvas.setAttribute('aria-valuemax', String(LATEST / 60_000));
  tapeCanvas.setAttribute('aria-valuenow', String(Math.round(instant / 60_000)));
  tapeCanvas.setAttribute('aria-valuetext', `${time}, tithi ${tithiName(tithi.number)}, nakshatra ${nakshatraName(nakshatra.number)}`);
  if (tableDialog.open || !scene) {
    byId(scene ? 'table' : 'fallback-table').replaceChildren(...positions(instant, sky, method, session.state, sun));
  }
}

function frame(now: number): void {
  scheduled = false;
  let more = false;
  if (playing) {
    // With reduced motion the time moves in steps, twice a second.
    const elapsed = now - playedAt;
    if (!calm() || elapsed >= 500) {
      playedAt = now;
      instant = Math.min(LATEST, instant + Math.max(0, Math.min(elapsed, 500)) * PLAY_SPEED);
      stale = true;
    }
    more = true;
  }
  if (tape.step(now)) more = true;
  if (look.step(now)) more = true;
  if (stale) {
    stale = false;
    update();
  }
  scene?.render(look);
  if (scene) {
    // On a phone, a body's button is there only while that body is out of view.
    byId('find-sun').classList.toggle('in-view', scene.sunInView);
    byId('find-moon').classList.toggle('in-view', scene.moonInView);
  }
  if (more) schedule();
}

/** Full sky leaves only the tape and the notice on screen. */
function setFullSky(on: boolean): void {
  document.body.classList.toggle('full-sky', on);
  byId('full-sky').setAttribute('aria-pressed', String(on));
}

const look = new Look(view, calm, schedule, () => { setFullSky(!document.body.classList.contains('full-sky')); });
const tape = new Tape(tapeCanvas, calm, {
  time: (to) => {
    if (playing) setPlaying(false);
    setTime(to);
  },
  chosen: (segment) => {
    const { title, from, to, length, text: lines } = meaning(segment);
    text('meaning-title', title);
    text('meaning-from', from);
    text('meaning-to', to);
    text('meaning-length', length);
    byId('meaning-text').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })));
    byId('meaning-dialog', HTMLDialogElement).showModal();
  },
});

function resize(): void {
  const panel = byId('panel');
  const { clientWidth, clientHeight } = byId('sky');
  scene?.resize(clientWidth, clientHeight, panel.offsetHeight);
  refresh();
}

/** Where to look to see a body, keeping the horizon in view too if there is room for both. */
function facing(body: Direction): Direction {
  const span = (look.fov * (view.clientHeight - byId('panel').offsetHeight)) / view.clientHeight;
  if (body.altitude < 0) return body;
  return { azimuth: body.azimuth, altitude: Math.max(span / 2 - 9, body.altitude - span / 2 + 12) };
}

/** Start facing the Moon at night and the Sun by day. */
function firstLook(): void {
  const [sun, moon] = [direction(sky.sunVector), direction(sky.moonVector)];
  const target: Direction = sun.altitude > -4 || moon.altitude < 0 ? sun : moon;
  look.fov = view.clientWidth < view.clientHeight ? 88 : 64;
  const to = facing(target.altitude < 0 ? { ...target, altitude: 0 } : target);
  look.azimuth = to.azimuth - 24;
  look.altitude = to.altitude;
  look.goTo(to);
}

try {
  scene = new SkyScene(view, byId('labels'), schedule);
  view.addEventListener('webglcontextrestored', refresh);
} catch {
  view.hidden = true;
  byId('fallback').hidden = false;
  byId('finders').hidden = true;
  byId('table-button').hidden = true;
}

byId('place-label').textContent = placeLabel(session);
for (const [id, vector] of [['find-sun', 'sunVector'], ['find-moon', 'moonVector']] as const) {
  byId(id).addEventListener('click', () => { look.goTo(facing(direction(sky[vector]))); });
}
const jump = (to: number | undefined) => {
  tape.stop();
  if (playing) setPlaying(false);
  setTime(to);
};
byId('full-sky').addEventListener('click', () => { setFullSky(byId('full-sky').getAttribute('aria-pressed') !== 'true'); });
byId('day-back').addEventListener('click', () => { jump(instant - DAY); });
byId('day-forward').addEventListener('click', () => { jump(instant + DAY); });
byId('now').addEventListener('click', () => { jump(undefined); });
byId('play').addEventListener('click', () => {
  tape.stop();
  setPlaying(!playing);
});

const timeInput = byId('time-input', HTMLInputElement);
byId('time-button').addEventListener('click', () => {
  timeInput.value = toInput(instant);
  try {
    timeInput.showPicker();
  } catch {
    timeInput.focus();
  }
});
timeInput.addEventListener('change', () => {
  const chosen = new Date(timeInput.value).getTime();
  if (Number.isFinite(chosen)) jump(chosen);
});

const aboutDialog = byId('about-dialog', HTMLDialogElement);
const meaningDialog = byId('meaning-dialog', HTMLDialogElement);
for (const id of ['table-button', 'meaning-table', 'about-table']) {
  byId(id).addEventListener('click', () => {
    aboutDialog.close();
    meaningDialog.close();
    tableDialog.showModal();
    refresh();
  });
}
byId('about-button').addEventListener('click', () => { aboutDialog.showModal(); });
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close')?.addEventListener('click', () => { dialog.close(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
}

for (const set of REVOLUTION_SETS) {
  const label = document.createElement('label');
  const radio = Object.assign(document.createElement('input'), {
    type: 'radio', name: 'method', checked: set === method.revolutions,
  });
  radio.addEventListener('change', () => {
    method = { ...method, revolutions: set };
    refresh();
  });
  label.append(radio, set.name);
  byId('method').append(label);
}

setInterval(() => {
  if (!live || document.hidden) return;
  instant = Date.now();
  refresh();
}, LIVE_REFRESH_MS);
document.addEventListener('visibilitychange', () => {
  playedAt = performance.now();
  if (live) instant = Date.now();
  if (!document.hidden) refresh();
});

const observer = new ResizeObserver(resize);
observer.observe(byId('sky'));
observer.observe(byId('panel'));
// The tape is drawn on a canvas, which does not redraw itself when its fonts arrive.
void Promise.all(['18px "Tiro Devanagari Sanskrit"', '12px Mukta', '600 12px Mukta'].map((f) => document.fonts.load(f))).then(refresh);

update();
firstLook();
resize();
