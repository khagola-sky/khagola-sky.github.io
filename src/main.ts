import './style.css';
import type { GrahaId, Method } from './engine/index.ts';
import {
  ahargana,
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
import type { Sky, Vector } from './sky/frame.ts';
import { direction, skyAt } from './sky/frame.ts';
import { Look } from './sky/look.ts';
import type { Target } from './sky/scene.ts';
import { SkyScene } from './sky/scene.ts';
import { darkTime, stops } from './sky/tonight.ts';
import { describe } from './ui/card.ts';
import { byId } from './ui/dom.ts';
import { clock, fullDate, shortDate, toInput, untilClock, zone } from './ui/format.ts';
import { closeDialog, showDialog } from './ui/dialog.ts';
import { showFacts } from './ui/facts.ts';
import { meaning } from './ui/meaning.ts';
import { drawPlaceButton, setUpPlaceDialog } from './ui/place-dialog.ts';
import { positions } from './ui/table.ts';
import { Pace } from './ui/pace.ts';
import { Tape } from './ui/tape.ts';

const DAY = 86_400_000;
const EARLIEST = Date.UTC(1600, 0, 2);
const LATEST = Date.UTC(2400, 11, 30);
/** While playing, one second shows half an hour. */
const PLAY_SPEED = 1800;
const LIVE_REFRESH_MS = 10_000;
/** Long enough to read the verse. A touch ends it sooner. */
const OPENING_MS = 4500;

/** The leaf is dark when the device is set to a dark theme. */
const dark = window.matchMedia('(prefers-color-scheme: dark)');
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
/** What the card is about, and the tour it belongs to, if any. */
let chosen: Target | undefined;
let tour: { readonly targets: readonly Target[]; at: number } | undefined;
let daylight = false;
/** Pixels of the sky hidden at the bottom and at the left. They follow the panel smoothly. */
let covered: readonly [below: number, left: number] = [0, 0];
let coverTo = covered;
let coveredAt = 0;
const pace = new Pace();
let sunCache: { key: string; times: SunTimes | undefined; until: number } | undefined;

const view = byId('view', HTMLCanvasElement);
const tapeCanvas = byId('tape', HTMLCanvasElement);
const tableDialog = byId('table-dialog');

const session = new LocationSession('geolocation' in navigator ? navigator.geolocation : undefined, Date.now, () => {
  drawPlaceButton(session);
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

/** Works out sunrise. It comes with a library for the modern sky, so it is fetched only when the table needs it. */
let sunTimes: typeof import('./modern/sunrise.ts').sunTimes | undefined;
function fetchSunTimes(): void {
  if (sunTimes) return;
  void import('./modern/sunrise.ts').then((module) => {
    ({ sunTimes } = module);
    refresh();
  });
}

function currentSunTimes(): SunTimes | undefined | 'pending' {
  if (!sunTimes) return 'pending';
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
  tape.draw(instant, method, dark.matches);

  const time = `${fullDate(instant)}, ${clock(instant)} ${zone(instant)}`;
  text('tithi', tithiName(tithi.number));
  text('tithi-end', `until ${untilClock(tithiEnd(instant, method), instant)}`);
  text('nakshatra', nakshatraName(nakshatra.number));
  text('nakshatra-end', `until ${untilClock(nakshatraEnd(instant, method), instant)}`);
  text('date', shortDate(instant));
  text('clock', clock(instant));
  text('kali-day', `${Math.floor(ahargana(instant)).toLocaleString('en-IN')} days since the Kali Yuga began`);
  byId('day-note').hidden = !scene || daylight || sky.bodies.sun.vector[1] < -0.1;
  byId('now').classList.toggle('live', live);
  tapeCanvas.setAttribute('aria-valuemin', String(EARLIEST / 60_000));
  tapeCanvas.setAttribute('aria-valuemax', String(LATEST / 60_000));
  tapeCanvas.setAttribute('aria-valuenow', String(Math.round(instant / 60_000)));
  tapeCanvas.setAttribute('aria-valuetext', `${time}, tithi ${tithiName(tithi.number)}, nakshatra ${nakshatraName(nakshatra.number)}`);
  // Rising and setting take some working out, so not on every frame while time runs.
  if (chosen && (!playing || performance.now() - cardAt > 250)) drawCard(chosen);
  if (tableDialog.hasAttribute('open') || !scene) {
    fetchSunTimes();
    const sun = currentSunTimes();
    const table = byId(scene ? 'table' : 'fallback-table');
    // Redrawing must not take the keyboard focus away from a name in the table.
    const focused = table.contains(document.activeElement) ? document.activeElement?.textContent : undefined;
    table.replaceChildren(...positions(instant, sky, method, session.state, sun, scene && find));
    if (focused) [...table.querySelectorAll('button')].find((b) => b.textContent === focused)?.focus();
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
  if (covered !== coverTo) {
    const rest = calm() ? 0 : Math.exp(-Math.max(0, now - coveredAt) / 110);
    const [below, left] = [(coverTo[0] - covered[0]) * rest, (coverTo[1] - covered[1]) * rest];
    covered = Math.hypot(below, left) < 1 ? coverTo : [coverTo[0] - below, coverTo[1] - left];
    scene?.cover(...covered);
    more = true;
  }
  coveredAt = now;
  scene?.render(look);
  if (pace.frame(now, more, window.devicePixelRatio)) {
    scene?.setSharpness(pace.limit);
    more = true;
  }
  if (more) schedule();
}

let cardAt = 0;
function drawCard(target: Target): void {
  cardAt = performance.now();
  const { latitude, longitude } = session.state.place;
  const { title, devanagari, kind, lines, facts, verse } = describe(target, { instant, sky, method, latitude, longitude });
  text('card-title', title);
  text('card-deva', devanagari);
  showFacts(byId('card-facts'), facts);
  byId('card-verse').hidden = !verse;
  text('verse-text', verse?.text ?? '');
  text('verse-source', verse ? `Surya Siddhanta ${verse.source}` : '');
  text('card-kind', kind);
  if (byId('card-text').innerText !== lines.join('\n')) {
    byId('card-text').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })));
  }
  byId('card-tour').hidden = !tour;
  if (tour) {
    text('card-count', `${String(tour.at + 1)} of ${String(tour.targets.length)}`);
    byId('tour-back').hidden = tour.at === 0;
    text('tour-next', tour.at === tour.targets.length - 1 ? 'Done' : 'Next');
  }
}

/** Shows the card for something in the sky, or puts the card away. */
function choose(target: Target | undefined): void {
  chosen = target;
  cardAt = -Infinity;
  scene?.choose(target);
  byId('card').hidden = !target;
  if (target) {
    document.body.classList.remove('clear');
    openStrip(false);
  } else tour = undefined;
  refresh();
}

function faceTarget(target: Target, fov?: number): void {
  if (scene) look.goTo(direction(scene.vectorOf(target)), fov);
}

function find(id: GrahaId): void {
  closeDialog(tableDialog);
  tour = undefined;
  const target: Target = { kind: 'graha', id };
  choose(target);
  faceTarget(target, Math.min(look.fov, 60));
}

function openStrip(on: boolean): void {
  byId('strip').hidden = !on;
  byId('strip-button').setAttribute('aria-expanded', String(on));
  if (on) refresh();
}

function visit(at: number): void {
  const target = tour?.targets[at];
  if (!tour || !target) {
    choose(undefined);
    look.goTo({ azimuth: look.azimuth, altitude: 28 }, wideView());
    return;
  }
  tour.at = at;
  choose(target);
  faceTarget(target, 50);
}

function startTour(): void {
  const { latitude, longitude } = session.state.place;
  const from = live ? Date.now() : instant;
  const dark = darkTime(from, latitude, longitude, method);
  tape.stop();
  if (playing) setPlaying(false);
  if (dark !== from) setTime(dark);
  // The sky at that time is needed to choose what to visit.
  stale = false;
  update();
  tour = { targets: stops(sky), at: 0 };
  visit(0);
}

const look = new Look(view, calm, schedule, (x, y) => {
  const target = scene?.pick(x, y);
  if (target) {
    tour = undefined;
    choose(target);
  } else if (chosen) choose(undefined);
  else {
    // An empty part of the sky clears everything but the notice, and brings it back.
    document.body.classList.toggle('clear');
    openStrip(false);
  }
});
const tape = new Tape(tapeCanvas, calm, {
  time: (to) => {
    if (playing) setPlaying(false);
    setTime(to);
  },
  chosen: (segment) => {
    const { title, devanagari, facts, from, to, length, text: lines } = meaning(segment);
    text('meaning-title', title);
    text('meaning-deva', devanagari);
    showFacts(byId('meaning-facts'), facts);
    text('meaning-from', from);
    text('meaning-to', to);
    text('meaning-length', length);
    byId('meaning-text').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })));
    showDialog(byId('meaning-dialog'));
  },
});

/** The least height worth giving the card before the row at the top makes way for it. */
const LEAST_CARD = 130;

/** Measures the rows at the top and bottom, which grow with the visitor's text size, and shares out the rest. */
function shareRoom(screen: number): void {
  const { style } = document.documentElement;
  const heightOf = (id: string) => {
    const { offsetHeight } = byId(id);
    return offsetHeight > 0 ? offsetHeight + 8 : 0;
  };
  const top = byId('place-button').offsetTop + byId('place-button').offsetHeight + 8;
  const low = heightOf('bar') + heightOf('notice') + heightOf('now');
  const card = byId('card');
  const beside = getComputedStyle(card).position === 'absolute';
  const opened = heightOf('strip') + (card.hidden ? 0 : LEAST_CARD);
  const tight = top + low + opened > screen;
  document.body.classList.toggle('tight', tight);
  style.setProperty('--top', `${String(tight ? 0 : top)}px`);
  style.setProperty('--low', `${String(low + (beside ? 0 : heightOf('strip')))}px`);

  const opening = byId('opening');
  if (opening.hidden) return;
  // The opening drops what does not fit, the least needed first.
  const parts = [...opening.children].filter((e): e is HTMLElement => e instanceof HTMLElement);
  for (const part of parts) part.hidden = false;
  for (const name of ['.how', '.name', 'blockquote', '.kali']) {
    const [from, to] = [parts[0]?.getBoundingClientRect().top ?? 0, Math.max(...parts.map((e) => e.getBoundingClientRect().bottom))];
    if (to - from <= screen - top - low) break;
    const part = opening.querySelector<HTMLElement>(name);
    if (part) part.hidden = true;
  }
}

function resize(): void {
  const panel = byId('panel');
  const { clientWidth, clientHeight } = byId('sky');
  shareRoom(clientHeight);
  scene?.resize(clientWidth, clientHeight);
  // On a phone turned sideways the card stands at the left, outside the panel's own height.
  const card = byId('card');
  const beside = !card.hidden && getComputedStyle(card).position === 'absolute';
  coverTo = [panel.offsetHeight, beside ? card.offsetLeft + card.offsetWidth : 0];
  refresh();
}

/** The opening words leave by themselves, or at the first touch of anything. */
function setUpOpening(): void {
  const opening = byId('opening');
  text('opening-day', Math.floor(ahargana(instant)).toLocaleString('en-IN'));
  const leave = () => {
    clearTimeout(timer);
    for (const type of ['pointerdown', 'keydown', 'wheel'] as const) document.removeEventListener(type, leave);
    document.body.classList.remove('opening');
    setTimeout(() => { opening.hidden = true; }, calm() ? 0 : 900);
  };
  const timer = setTimeout(leave, OPENING_MS);
  for (const type of ['pointerdown', 'keydown', 'wheel'] as const) document.addEventListener(type, leave, { passive: true });
}

const wideView = () => (view.clientWidth < view.clientHeight ? 88 : 64);

/** It starts facing the Moon, or else the highest planet, or else the Sun. */
function firstLook(): void {
  const up = (['moon', 'jupiter', 'venus', 'saturn', 'mars', 'mercury'] as const).find((id) => sky.bodies[id].vector[1] > 0.12);
  const vector: Vector = sky.bodies[up ?? 'sun'].vector;
  const { azimuth, altitude } = direction(vector);
  look.fov = wideView() * 1.15;
  look.azimuth = azimuth - 24;
  // Keep some ground in view, so that it is clear which way is down.
  const height = Math.max(20, Math.min(altitude, 32));
  look.altitude = height;
  look.goTo({ azimuth, altitude: height }, wideView());
}

try {
  scene = new SkyScene(view, byId('labels'), schedule);
  view.addEventListener('webglcontextrestored', refresh);
} catch {
  view.hidden = true;
  byId('fallback').hidden = false;
  byId('opening').hidden = true;
  document.body.classList.remove('opening');
  for (const id of ['daylight', 'table-button', 'tour']) byId(id).hidden = true;
}

drawPlaceButton(session);
const jump = (to: number | undefined) => {
  tape.stop();
  if (playing) setPlaying(false);
  setTime(to);
};
byId('daylight').addEventListener('click', () => {
  daylight = !daylight;
  byId('daylight').setAttribute('aria-pressed', String(daylight));
  scene?.setDaylight(daylight);
  refresh();
});
byId('strip-button').addEventListener('click', () => {
  const on = Boolean(byId('strip').hidden);
  if (on && chosen) choose(undefined);
  openStrip(on);
});
byId('tour').addEventListener('click', startTour);
byId('tour-next').addEventListener('click', () => { visit((tour?.at ?? 0) + 1); });
byId('tour-back').addEventListener('click', () => { visit((tour?.at ?? 1) - 1); });
byId('card-close').addEventListener('click', () => { choose(undefined); });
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

const aboutDialog = byId('about-dialog');
const meaningDialog = byId('meaning-dialog');
for (const id of ['table-button', 'meaning-table', 'about-table']) {
  byId(id).addEventListener('click', () => {
    closeDialog(aboutDialog);
    closeDialog(meaningDialog);
    showDialog(tableDialog);
    refresh();
  });
}
byId('about-button').addEventListener('click', () => { showDialog(aboutDialog); });
for (const dialog of document.querySelectorAll<HTMLElement>('dialog')) {
  dialog.querySelector('.close')?.addEventListener('click', () => { closeDialog(dialog); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(dialog); });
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

// Safari 13 and older have no such event here.
if ('addEventListener' in dark) dark.addEventListener('change', refresh);

const observer = new ResizeObserver(resize);
observer.observe(byId('sky'));
observer.observe(byId('panel'));
observer.observe(byId('top'));
observer.observe(byId('bar'));
for (const part of byId('opening').children) observer.observe(part);
observer.observe(byId('card'));
// The tape is drawn on a canvas, which does not redraw itself when its fonts arrive.
byId('loading').hidden = true;
void Promise.all(['18px "Tiro Devanagari Sanskrit"', '12px Mukta', '600 12px Mukta'].map((f) => document.fonts.load(f))).then(refresh);

update();
resize();
covered = coverTo;
scene?.cover(...covered);
firstLook();
if (scene) setUpOpening();
