import './style.css';
import type { Cosmos } from './cosmos/cosmos.ts';
import type { GrahaId, Method } from './engine/index.ts';
import {
  ahargana,
  DEFAULT_METHOD,
  METHODS,
  nakshatraAt,
  nakshatraEnd,
  tithiAt,
  tithiEnd,
} from './engine/index.ts';
import type { Place } from './location/session.ts';
import { HOME, LocationSession } from './location/session.ts';
import type { SunTimes } from './modern/sunrise.ts';
import { dayBySunrise } from './panjika/risen.ts';
import type { Sky, Vector } from './sky/frame.ts';
import { direction, lifted, skyAt } from './sky/frame.ts';
import { Look } from './sky/look.ts';
import type { Target } from './sky/scene.ts';
import { SkyScene } from './sky/scene.ts';
import { darkTime, stops } from './sky/tonight.ts';
import type { Birth, BirthDialog } from './ui/birth-dialog.ts';
import type { BirthdayPage } from './ui/birthday.ts';
import type { Card } from './ui/card.ts';
import { describe } from './ui/card.ts';
import { byId } from './ui/dom.ts';
import { bengaliDateText, civilDay, clock, count, fullDate, inZone, minutesOf, onDay, shortDate, showZone, untilClock, zone } from './ui/format.ts';
import type { ComingUp } from './ui/coming.ts';
import { closeDialog, showDialog } from './ui/dialog.ts';
import { showFacts } from './ui/facts.ts';
import type { CameraView } from './ui/camera.ts';
import type { CompassPage } from './ui/compass.ts';
import { setUpMotion } from './ui/motion.ts';
import { nakshatraName, tithiName } from './ui/names.ts';
import { drawPlaceButton, setUpPlaceDialog } from './ui/place-dialog.ts';
import { Pace, SETTLED } from './ui/pace.ts';
import type { ReturnsPage } from './ui/returns.ts';
import type { SharePicture } from './ui/share.ts';
import { goBy, isDrik, nameOf } from './ui/system.ts';
import { Tape } from './ui/tape.ts';
import { bengali, t, verseNumber } from './ui/text.ts';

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
/** The birth whose sky is shown, if any, and the place to go back to after it. */
let birth: { readonly of: Birth; readonly place: Place; readonly before: Place; /** Whether the location was live, and is to be again. */ readonly followed: boolean; sun: SunTimes | undefined } | undefined;
/** What the card tells of instead of the thing chosen: the birth, or a day that is coming. */
let telling: 'birth' | (() => Card) | undefined;
/** Fetched once the sky is there. */
let coming: ComingUp | undefined;
/** Pixels of the sky hidden at the bottom and at the left. They follow the panel smoothly. */
let covered: readonly [below: number, left: number] = [0, 0];
let coverTo = covered;
let coveredAt = 0;
const pace = new Pace();
let settling: ReturnType<typeof setTimeout> | undefined;
let sunCache: { key: string; times: SunTimes | undefined; until: number } | undefined;

const view = byId('view', HTMLCanvasElement);
const tapeCanvas = byId('tape', HTMLCanvasElement);
const tableDialog = byId('table-dialog');
const panjikaDialog = byId('panjika-dialog');

const session = new LocationSession('geolocation' in navigator ? navigator.geolocation : undefined, Date.now, () => {
  // Another place ends the birth's own time zone. The time stays.
  if (birth && session.state.place !== birth.place) endBirth();
  drawPlaceButton(session);
  drawPlace();
  refresh();
});
const drawPlace = setUpPlaceDialog(session);

/** Whether the visitor has left the sky for the world of the Bhagavatam. Nothing is drawn here meanwhile. */
let away = false;

/** The live location runs only while the sky is in sight. */
const restLocation = () => { session.rest(away || document.hidden); };

function schedule(): void {
  if (scheduled || away || document.hidden) return;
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
  byId('play-label').textContent = on ? t('Pause') : t('Play');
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

/** The words of the panjika's day come when it is first opened. */
let panjikaDay: typeof import('./ui/panjika.ts').panjikaDay | undefined;

function currentSunTimes(): SunTimes | undefined | 'pending' {
  if (!sunTimes) return 'pending';
  const { latitude, longitude } = session.state.place;
  // A live location changes every second. Within a kilometre the Sun rises within some seconds.
  const key = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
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

/** Whether the camera's picture stands behind the sky. */
const isThrough = () => document.body.classList.contains('through');

function update(): void {
  const { place } = session.state;
  sky = skyAt(instant, place.latitude, place.longitude, method);
  // The real sky is seen through the air, which lifts what is low. On the camera's picture that shows.
  if (isDrik(method) && isThrough()) {
    const bodies = Object.fromEntries(Object.entries(sky.bodies).map(([id, body]) => [id, { ...body, vector: lifted(body.vector) }])) as Sky['bodies'];
    sky = { ...sky, bodies };
  }
  const tithi = tithiAt(instant, method);
  const nakshatra = nakshatraAt(instant, method);
  scene?.setSky(sky, nakshatra.number);
  tape.draw(instant, method, dark.matches);

  const time = `${fullDate(instant)}, ${clock(instant)} ${zone(instant)}`;
  text('tithi', tithiName(tithi.number));
  text('tithi-end', t('until {0}', untilClock(tithiEnd(instant, method), instant)));
  text('nakshatra', nakshatraName(nakshatra.number));
  text('nakshatra-end', t('until {0}', untilClock(nakshatraEnd(instant, method), instant)));
  text('date', shortDate(instant));
  text('bengali-date', bengaliDateText(dayBySunrise(instant, place.latitude, place.longitude)));
  text('clock', clock(instant));
  text('kali-day', t('{0} days since the Kali Yuga began', count(ahargana(instant))));
  byId('day-note').hidden = !scene || daylight || sky.bodies.sun.vector[1] < -0.1;
  byId('now').classList.toggle('live', live);
  tapeCanvas.setAttribute('aria-valuemin', String(EARLIEST / 60_000));
  tapeCanvas.setAttribute('aria-valuemax', String(LATEST / 60_000));
  tapeCanvas.setAttribute('aria-valuenow', String(Math.round(instant / 60_000)));
  tapeCanvas.setAttribute('aria-valuetext', t('{0}, tithi {1}, nakshatra {2}', time, tithiName(tithi.number), nakshatraName(nakshatra.number)));
  coming?.draw();
  // Rising and setting take some working out, so not on every frame while time runs.
  if (chosen && (!playing || performance.now() - cardAt > 250)) drawCard(chosen);
  if (panjikaDialog.hasAttribute('open')) {
    fetchSunTimes();
    if (panjikaDay) {
      const { dates, content } = panjikaDay(place, currentSunTimes(), method);
      byId('panjika').replaceChildren(...content);
      byId('panjika-date').replaceChildren(...dates.map((date) => Object.assign(document.createElement('span'), { textContent: date })));
    }
  }
  if (tableDialog.hasAttribute('open') || !scene) drawTable();
}

/** The table comes when it is first opened. */
let positions: typeof import('./ui/table.ts').positions | undefined;
function drawTable(): void {
  fetchSunTimes();
  if (!positions) {
    void import('./ui/table.ts').then((module) => {
      ({ positions } = module);
      drawTable();
    });
    return;
  }
  const sun = currentSunTimes();
  const table = byId(scene ? 'table' : 'fallback-table');
  // Redrawing must not take the keyboard focus away from a name in the table.
  const focused = table.contains(document.activeElement) ? document.activeElement?.textContent : undefined;
  table.replaceChildren(...positions(instant, sky, method, session.state, sun, scene && find));
  if (focused) [...table.querySelectorAll('button')].find((b) => b.textContent === focused)?.focus();
}

function frame(now: number): void {
  scheduled = false;
  clearTimeout(settling);
  if (pace.begin(now)) scene?.setSharpness(pace.limit);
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
  if (motion?.step(now)) more = true;
  if (look.step(now)) more = true;
  camera?.draw();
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
  motion?.draw();
  if (pace.frame(now, more, window.devicePixelRatio)) {
    scene?.setSharpness(pace.limit);
    more = true;
  }
  if (more) schedule();
  // Once nothing moves, whatever was drawn with fewer pixels is drawn again with all of them.
  else {
    settling = setTimeout(() => {
      if (!pace.settle()) return;
      scene?.setSharpness(pace.limit);
      schedule();
      // A hand is never quite still, and changing the sharpness back and forth would stumble.
    }, motion?.on() ? 3 * SETTLED : SETTLED);
  }
}

let cardAt = 0;
let cardAction: (() => void) | undefined;
function drawCard(target: Target): void {
  cardAt = performance.now();
  const { latitude, longitude } = session.state.place;
  if (telling === 'birth' && birth && !birth.sun) {
    fetchSunTimes();
    birth.sun = sunTimes?.(birth.of.instant, birth.place.latitude, birth.place.longitude);
  }
  const { title, devanagari, kind, lines, facts, verse, action } = typeof telling === 'function' ? telling()
    : telling && birth && birthCard ? birthCard(birth.of, method, birth.sun)
    : describe(target, { instant, sky, method, latitude, longitude });
  text('card-title', title);
  text('card-deva', devanagari);
  showFacts(byId('card-facts'), facts);
  byId('card-verse').hidden = !verse;
  text('verse-text', verse?.text ?? '');
  text('verse-source', verse ? t('Surya Siddhanta {0}, tr. Burgess', verseNumber(verse.source)) : '');
  text('card-kind', kind);
  cardAction = telling === 'birth' ? askReturns : action?.run;
  byId('card-action').hidden = !cardAction;
  text('card-action', action?.label ?? t('When will this sky return?'));
  byId('birthday-button').hidden = telling !== 'birth';
  if (byId('card-text').innerText !== lines.join('\n')) {
    byId('card-text').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })));
  }
  byId('card-tour').hidden = !tour;
  if (tour) {
    text('card-count', t('{0} of {1}', tour.at + 1, tour.targets.length));
    byId('tour-back').hidden = tour.at === 0;
    text('tour-next', tour.at === tour.targets.length - 1 ? t('Done') : t('Next'));
  }
}

/** Shows the card for something in the sky, or puts the card away. */
function choose(target: Target | undefined, tell?: typeof telling): void {
  chosen = target;
  telling = tell;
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

function endBirth(): void {
  birth = undefined;
  showZone(undefined);
  if (telling === 'birth') choose(undefined);
}

/** Turns the sky to a birth: its time, its place and that place's clocks. */
function showBirth(of: Birth): void {
  const { place } = session.state;
  // A reading of the visitor's own location is dropped here, as whenever another place is chosen. The live mode rests until the birth is left.
  const followed = birth?.followed ?? session.state.live !== 'off';
  const before = birth?.before ?? (place.source === 'device' ? HOME : place);
  birth = undefined;
  tape.stop();
  if (playing) setPlaying(false);
  session.choose(of.place.name, of.place.latitude, of.place.longitude, of.place.zone);
  birth = { of, place: session.state.place, before, followed, sun: undefined };
  showZone(of.place.zone);
  tour = undefined;
  setTime(of.instant);
  // The sky at that time is needed to face the Moon.
  stale = false;
  update();
  choose({ kind: 'graha', id: 'moon' }, 'birth');
  faceTarget({ kind: 'graha', id: 'moon' }, wideView());
}

/** Goes back to the place and the clocks from before a birth was shown. */
function leaveBirth(): void {
  if (!birth) return;
  const { name, latitude, longitude, zone: kept, source } = birth.before;
  const { followed } = birth;
  endBirth();
  if (source === 'default') session.forget();
  else session.choose(name, latitude, longitude, kept);
  if (followed) session.follow();
}

/** Turns the sky to a day that is coming. */
function showComing(at: number, id: GrahaId, card: () => Card): void {
  leaveBirth();
  tour = undefined;
  jump(at);
  // The sky at that time is needed to face it.
  stale = false;
  update();
  choose({ kind: 'graha', id }, card);
  faceTarget({ kind: 'graha', id }, wideView());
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
    // Its words come only when they are asked for.
    void import('./ui/meaning.ts').then(({ meaning }) => {
      const { title, devanagari, facts, from, to, length, text: lines } = meaning(segment);
      text('meaning-title', title);
      text('meaning-deva', devanagari);
      showFacts(byId('meaning-facts'), facts);
      text('meaning-from', from);
      text('meaning-to', to);
      text('meaning-length', length);
      byId('meaning-text').replaceChildren(...lines.map((line) => Object.assign(document.createElement('p'), { textContent: line })));
      showDialog(byId('meaning-dialog'));
    });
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
  // On an upright phone the switch between the reckonings has a row of its own under that.
  const clear = Math.max(top, byId('system').getBoundingClientRect().bottom + 8);
  // On Android the panel also stands clear of the phone's own buttons, which some browsers lay over the page. Its last 8 px are counted with the notice.
  const phone = Math.max(0, parseFloat(getComputedStyle(byId('panel')).paddingBottom) - 8);
  const low = heightOf('bar') + heightOf('notice') + heightOf('now') + phone;
  const card = byId('card');
  const beside = getComputedStyle(card).position === 'absolute';
  const opened = heightOf('strip') + (card.hidden ? 0 : LEAST_CARD);
  const tight = top + low + opened > screen;
  document.body.classList.toggle('tight', tight);
  style.setProperty('--top', `${String(tight ? 0 : top)}px`);
  style.setProperty('--clear', `${String(tight ? 0 : clear)}px`);
  style.setProperty('--low', `${String(low + (beside ? 0 : heightOf('strip')))}px`);

  // What floats above the panel must fit between the two.
  const room = screen - byId('panel').offsetHeight - clear;
  document.body.classList.toggle('cramped', room < 60);
  document.body.classList.toggle('scant', room < 100);
  style.setProperty('--room', `${String(Math.max(0, room))}px`);

  const opening = byId('opening');
  if (opening.hidden) return;
  // The opening drops what does not fit, the least needed first.
  const parts = [...opening.children].filter((e): e is HTMLElement => e instanceof HTMLElement);
  for (const part of parts) part.hidden = false;
  for (const name of ['.name', '.how', 'blockquote', '.kali', '.big']) {
    const [from, to] = [parts[0]?.getBoundingClientRect().top ?? 0, Math.max(...parts.map((e) => e.getBoundingClientRect().bottom))];
    if (to - from <= screen - clear - low) break;
    const part = opening.querySelector<HTMLElement>(name);
    if (part) part.hidden = true;
  }
}

function resize(): void {
  const panel = byId('panel');
  const { clientWidth, clientHeight } = byId('sky');
  shareRoom(clientHeight);
  scene?.resize(clientWidth, clientHeight);
  camera?.fit();
  // On a phone turned sideways the card stands at the left, outside the panel's own height.
  const card = byId('card');
  const beside = !card.hidden && getComputedStyle(card).position === 'absolute';
  coverTo = [panel.offsetHeight, beside ? card.offsetLeft + card.offsetWidth : 0];
  refresh();
}

/** The opening words leave by themselves, or at the first touch of anything. */
function setUpOpening(): void {
  const opening = byId('opening');
  text('opening-day', count(ahargana(instant)));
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

const motion = scene && setUpMotion({
  look,
  place: () => session.state.place,
  through: isThrough,
  sought: () => {
    const turn = chosen && scene?.bearingTo(chosen);
    return turn === undefined ? undefined : { name: byId('card-title').textContent, turn };
  },
  changed: () => {
    camera?.motionChanged();
    refresh();
  },
  standing: () => (isThrough()
    ? isDrik() ? t('These are the real places, by Drik Siddhanta. If they are off, slide the sky to fit.')
      : t('Placed by the Surya Siddhanta. The real Moon and planets can be some degrees away.') : ''),
  schedule,
});

/** The camera's picture behind the sky. Its code is fetched when it is first asked for. */
let camera: CameraView | undefined;
const cameraButton = byId('camera-button');
cameraButton.hidden = !motion || Boolean(byId('motion-button').hidden) || !('mediaDevices' in navigator);
cameraButton.addEventListener('click', () => {
  if (!motion) return;
  if (camera) {
    camera.toggle();
    return;
  }
  void import('./ui/camera.ts').then(({ setUpCamera }) => {
    camera ??= setUpCamera({
      look, motion,
      over: (picture) => {
        scene?.setThrough(picture);
        compass?.seen(picture);
        refresh();
      },
    });
    camera.toggle();
  }).catch(() => {
    // Without a connection it cannot be fetched. The button stays, to try again.
  });
});

/** The compass's panel and its guide. Fetched when it is first opened. */
let compass: CompassPage | undefined;
byId('compass-button').addEventListener('click', () => {
  if (!motion) return;
  if (compass) {
    compass.open();
    return;
  }
  void import('./ui/compass.ts').then(({ setUpCompass }) => {
    compass ??= setUpCompass({
      look, calm,
      sensor: motion.sensor,
      place: () => session.state.place,
      through: isThrough,
      camera: () => camera,
      say: motion.say,
      changed: refresh,
    });
    compass.open();
  }).catch(() => {
    // Without a connection it cannot be fetched. The button stays, to try again.
  });
});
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
byId('now').addEventListener('click', () => {
  leaveBirth();
  if (telling) choose(undefined);
  jump(undefined);
});
byId('play').addEventListener('click', () => {
  tape.stop();
  setPlaying(!playing);
});

/** The calendar comes only when it is first opened. */
const calendar = () => import('./ui/calendar.ts');
const clockChanged = () => {
  birthDialog?.drawTime();
  drawPlace();
  refresh();
};
byId('time-button').addEventListener('click', () => {
  void calendar().then(({ openCalendar }) => {
    openCalendar({
      place: session.state.place, day: civilDay(instant), minutes: minutesOf(instant),
      picked: (day, minutes) => { jump(onDay(day, minutes)); },
    }, clockChanged);
  });
});

let birthDialog: BirthDialog | undefined;
let birthCard: typeof import('./ui/birth-card.ts').birthCard | undefined;
byId('birth-button').addEventListener('click', () => {
  void import('./ui/birth-dialog.ts').then((module) => {
    const { setUpBirthDialog } = module;
    ({ birthCard } = module);
    birthDialog ??= setUpBirthDialog(showBirth);
    birthDialog.open();
  }).catch(() => {
    // Without a connection it cannot be fetched. The button stays, to try again.
  });
});
// A page restored later must not come back with somebody's birth in it.
window.addEventListener('pagehide', () => {
  if (live) return;
  choose(undefined);
  jump(undefined);
});

byId('panjika-button').addEventListener('click', () => {
  showDialog(panjikaDialog);
  refresh();
  if (panjikaDay) return;
  void import('./ui/panjika.ts').then((module) => {
    ({ panjikaDay } = module);
    refresh();
  }).catch(() => {
    // Without a connection it cannot be fetched. The next tap tries again.
  });
});
byId('panjika-back').addEventListener('click', () => { jump(instant - DAY); });
byId('panjika-forward').addEventListener('click', () => { jump(instant + DAY); });
byId('panjika-date').addEventListener('click', () => {
  const { place } = session.state;
  void calendar().then(({ openCalendar }) => {
    openCalendar({
      place, day: dayBySunrise(instant, place.latitude, place.longitude), minutes: undefined,
      // Noon is inside the panjika's day of that date, whatever the season.
      picked: (day, noon) => { jump(inZone(place.zone, () => onDay(day, noon))); },
    }, clockChanged);
  });
});

byId('coming-button').addEventListener('click', () => { void fetchComing().then(({ open }) => { open(); }).catch(() => undefined); });
function fetchComing(): Promise<ComingUp> {
  return import('./ui/coming.ts').then(({ setUpComing }) => (coming ??= setUpComing({
    // A birth is somewhere else and long ago, so what is coming is told for the place before it.
    place: () => birth?.before ?? session.state.place,
    method: () => method,
    show: showComing,
  })));
}

/** When this sky was last here, and will be again. */
let returns: ReturnsPage | undefined;
function askReturns(): void {
  tape.stop();
  if (playing) setPlaying(false);
  void import('./ui/returns.ts').then(({ setUpReturns }) => {
    returns ??= setUpReturns({
      place: () => session.state.place,
      method: () => method,
      sky: () => ({ instant, birth: telling === 'birth' ? birth?.of : undefined }),
      show: showComing,
      back: (at, of) => {
        if (of) showBirth(of);
        else {
          choose(undefined);
          jump(at);
        }
      },
    });
    returns.ask();
  }).catch(() => {
    // Without a connection it cannot be fetched. The buttons stay, to try again.
  });
}

/** The days on which a birth tithi falls each year. */
let birthdays: BirthdayPage | undefined;
byId('birthday-button').addEventListener('click', () => {
  const of = birth?.of;
  if (!of) return;
  void import('./ui/birthday.ts').then(({ setUpBirthdays }) => {
    birthdays ??= setUpBirthdays({ place: () => birth?.before ?? session.state.place, method: () => method, show: showComing, back: showBirth });
    birthdays.open(of);
  }).catch(() => {
    // Without a connection it cannot be fetched. The button stays, to try again.
  });
});
byId('returns-button').addEventListener('click', askReturns);
byId('card-action').addEventListener('click', () => cardAction?.());

/** The picture to share is made by code that comes when it is first asked for. */
let share: SharePicture | undefined;
for (const id of ['share-button', 'card-share']) {
  byId(id).hidden = !scene;
  byId(id).addEventListener('click', () => {
    if (!scene) return;
    const drawn = scene;
    void import('./ui/share.ts').then(({ setUpShare }) => {
      share ??= setUpShare({
        scene: drawn,
        look,
        shown: () => {
          const card = typeof telling === 'function' ? telling() : undefined;
          return { instant, method, place: session.state.place, birth: birth?.of, title: card?.title, picture: card?.picture };
        },
        redraw: () => {
          drawn.setSky(sky, nakshatraAt(instant, method).number);
          drawn.render(look);
        },
      });
      share.open();
    }).catch(() => {
      // Without a connection it cannot be fetched. The button stays, to try again.
    });
  });
}

/** The world of the Bhagavatam is a view of its own, fetched when it is first opened. */
let cosmos: Cosmos | undefined;
let cosmosAsked = false;
let lockedBefore = false;
function openCosmos(): void {
  if (cosmosAsked) return;
  cosmosAsked = true;
  byId('cosmos-button').setAttribute('aria-busy', 'true');
  tape.stop();
  if (playing) setPlaying(false);
  void import('./cosmos/cosmos.ts').then(({ Cosmos }) => {
    cosmos ??= new Cosmos({
      longitude: () => session.state.place.longitude,
      instant: () => instant,
      calm,
      closed: () => {
        away = false;
        restLocation();
        byId('app').removeAttribute('inert');
        document.body.classList.remove('far');
        byId('cosmos-button').focus({ preventScroll: true });
        // The sky comes back as it was left.
        if (lockedBefore) motion?.lock();
        camera?.back();
        refresh();
      },
    });
    lockedBefore = motion?.on() ?? false;
    camera?.leave();
    motion?.unlock();
    away = true;
    restLocation();
    byId('app').setAttribute('inert', '');
    document.body.classList.add('far');
    cosmos.enter();
  }).catch(() => {
    // Without a connection it cannot be fetched. The button stays, to try again.
  }).then(() => {
    cosmosAsked = false;
    byId('cosmos-button').removeAttribute('aria-busy');
  });
}
byId('cosmos-button').addEventListener('click', openCosmos);
look.onward = openCosmos;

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

/** The Surya Siddhanta's numbers to go back to from Drik Siddhanta. */
let ofText = method;
const systems = [...byId('system').querySelectorAll('button')];
const radios = [...METHODS, undefined].map((choice) => {
  const label = document.createElement('label');
  const radio = Object.assign(document.createElement('input'), { type: 'radio', name: 'method' });
  radio.addEventListener('change', () => { switchTo(choice); });
  label.append(radio, choice ? t(nameOf(choice)) : t('Drik Siddhanta (modern positions)'));
  byId('method').append(label);
  return { radio, choice };
});

function drawSystem(): void {
  for (const button of systems) button.setAttribute('aria-pressed', String((button.value === 'drik') === isDrik()));
  for (const { radio, choice } of radios) radio.checked = choice ? choice === method : isDrik();
}

/** Counts what is asked for, so that a slow answer does not undo a later choice. */
let switches = 0;
/** Goes by one of the text's sets of numbers, or without one by Drik Siddhanta, which is fetched when it is first asked for. */
function switchTo(choice: Method | undefined): void {
  const mine = ++switches;
  const go = (next: Method) => {
    if (mine !== switches) return;
    method = next;
    if (!isDrik(next)) ofText = next;
    goBy(next);
    byId('system').removeAttribute('aria-busy');
    drawSystem();
    clockChanged();
  };
  if (choice) {
    go(choice);
    return;
  }
  byId('system').setAttribute('aria-busy', 'true');
  void import('./modern/drik.ts').then(({ DRIK }) => { go(DRIK); }).catch(() => {
    // Without a connection it cannot be fetched. Everything stays as it was, to try again.
    if (mine === switches) byId('system').removeAttribute('aria-busy');
    drawSystem();
  });
}
for (const button of systems) button.addEventListener('click', () => { switchTo(button.value === 'drik' ? undefined : ofText); });
drawSystem();

setInterval(() => {
  if (!live || document.hidden) return;
  instant = Date.now();
  refresh();
}, LIVE_REFRESH_MS);
document.addEventListener('visibilitychange', () => {
  restLocation();
  playedAt = performance.now();
  if (live) instant = Date.now();
  if (!document.hidden) refresh();
});

// Safari 13 and older have no such event here.
if ('addEventListener' in dark) dark.addEventListener('change', refresh);

const observer = new ResizeObserver(resize);
observer.observe(byId('sky'));
// Its padding changes with the phone's own buttons, which leaves the content as it was.
observer.observe(byId('panel'), { box: 'border-box' });
observer.observe(byId('top'));
observer.observe(byId('bar'));
for (const part of byId('opening').children) observer.observe(part);
observer.observe(byId('card'));
// The tape is drawn on a canvas, which does not redraw itself when its fonts arrive.
byId('loading').hidden = true;
const FONTS = bengali ? ['17px "Tiro Bangla"', '12px "Hind Siliguri"'] : ['18px "Tiro Devanagari Sanskrit"', '12px Mukta', '600 12px Mukta'];
void Promise.all(FONTS.map((f) => document.fonts.load(f, bengali ? 'বাংলা' : undefined))).then(refresh);

update();
resize();
covered = coverTo;
scene?.cover(...covered);
firstLook();
if (scene) setUpOpening();
// What is coming is written on its button once the first screen is there.
void fetchComing().then(refresh).catch(() => undefined);
