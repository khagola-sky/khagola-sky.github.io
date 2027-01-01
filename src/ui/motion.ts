import type { Look } from '../sky/look.ts';
import type { MotionProblem } from '../sky/motion.ts';
import { Motion } from '../sky/motion.ts';
import type { Place } from '../location/session.ts';
import { byId } from './dom.ts';
import { t } from './text.ts';

/** Long enough to read the hint. After that the sky has the screen to itself. */
const HINT_MS = 9000;
/** A compass further off than this, in degrees, is marked. */
export const POOR = 12;

const PROBLEMS: Record<MotionProblem, string> = {
  silent: t('This device does not tell the browser how it moves. Drag to look around.'),
  refused: t('Your browser did not allow the motion sensors. Drag to look around.'),
};

/** How Safari and newer Chrome ask. The compass is asked for by name, which Safari ignores. */
type Asking = typeof DeviceOrientationEvent & { requestPermission?: (compass: boolean) => Promise<string> };

interface Host {
  readonly look: Look;
  readonly place: () => Place;
  /** Whether the camera's picture shows. */
  readonly through: () => boolean;
  /** What the visitor wants to see, and which way to turn for it, if it is out of sight. */
  readonly sought: () => { readonly name: string; readonly turn: number } | undefined;
  readonly changed: () => void;
  /** What to say when there is nothing else to say. */
  readonly standing: () => string;
  readonly schedule: () => void;
}

export interface MotionLock {
  readonly sensor: Motion;
  readonly on: () => boolean;
  /** Whether the way the phone points is known. */
  readonly found: () => boolean;
  /** Turns the view with the phone, before the sky is drawn. Returns whether there is more to come. */
  readonly step: (now: number) => boolean;
  /** Brings the words up to date after the sky is drawn. */
  readonly draw: () => void;
  /** Call it only from a tap. */
  readonly lock: () => void;
  readonly unlock: () => void;
  /** Shows a message for a while. */
  readonly say: (text: string) => void;
}

/** Connects the button that locks the sky to the phone's motion, and unlocks it. */
export function setUpMotion({ look, place, through, sought, changed, standing, schedule }: Host): MotionLock {
  const button = byId('motion-button');
  const note = byId('motion-note');
  const words = byId('motion-text');
  const arrow = byId('motion-arrow');
  const near = byId('motion-place');
  const label = byId('motion-label');
  const compass = byId('compass-button');
  const sure = byId('compass-label');
  const asking = 'DeviceOrientationEvent' in window ? (DeviceOrientationEvent as Asking) : undefined;
  // Only things held in the hand are pointed at the sky.
  button.hidden = !asking || navigator.maxTouchPoints === 0;

  let hint = false;
  let said = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let awake: { release: () => Promise<void> } | undefined;

  const showHint = () => {
    clearTimeout(timer);
    hint = true;
    timer = setTimeout(() => {
      hint = false;
      draw();
    }, HINT_MS);
  };

  /** Nobody touches the screen while pointing it, so it would go dark. */
  const keepAwake = () => {
    if (!('wakeLock' in navigator)) return;
    navigator.wakeLock.request('screen').then((lock) => {
      if (motion.on && !awake) awake = lock;
      else void lock.release();
    }).catch(() => undefined);
  };
  const letSleep = () => {
    void awake?.release();
    awake = undefined;
  };

  const motion = new Motion({
    events: window,
    request: asking?.requestPermission && (async () => {
      const answer = await asking.requestPermission?.(true);
      // A phone may allow its motion and not its compass.
      return answer === 'granted' ? answer : (await asking.requestPermission?.(false)) ?? 'denied';
    }),
    // Older Safari has only the second.
    screen: () => (screen.orientation as ScreenOrientation | undefined)?.angle ?? Number((window as { orientation?: number }).orientation ?? 0),
    azimuth: () => look.azimuth,
    moved: (facing) => { look.follow(facing); },
    wake: schedule,
    changed: () => {
      // Only on the camera's picture is there something to fit the height to.
      look.nudged = motion.on ? (sideways, up) => {
        motion.nudge(sideways, through() ? up : 0);
        return through();
      } : undefined;
      if (!motion.on) letSleep();
      said = '';
      showHint();
      draw();
      changed();
    },
  });

  /** The compass points to magnetic north, which the place sets apart from the true one. */
  const correct = () => {
    const { latitude, longitude } = place();
    void import('../modern/declination.ts').then(({ declination }) => {
      motion.declination = declination(Date.now(), latitude, longitude);
    }).catch(() => undefined);
  };

  /** How sure the compass is, in a word or two. */
  const drawCompass = () => {
    const { state, lined, given, measured } = motion;
    const known = state === 'north' || state === 'loose';
    if (compass.hidden === known) compass.hidden = !known;
    if (!known) return;
    const off = state === 'loose' || lined ? undefined : given ?? measured?.degrees;
    const text = lined ? t('Lined up') : state === 'loose' ? t('No compass')
      : off === undefined ? t('Check compass') : t('Compass ±{0}°', Math.max(1, Math.ceil(off)));
    if (sure.textContent !== text) sure.textContent = text;
    compass.classList.toggle('poor', off !== undefined && off > POOR);
  };

  let drawn: boolean | undefined;
  let corrected: Place | undefined;
  function draw(): void {
    const { on, state, problem } = motion;
    // This runs with every frame, and the page is laid out again after every change, even to the same words.
    if (on !== drawn) {
      drawn = on;
      button.setAttribute('aria-pressed', String(on));
      label.textContent = on ? t('Unlock') : t('Lock to motion');
    }
    drawCompass();
    const here = place();
    if (on && corrected !== here) {
      corrected = here;
      correct();
    }
    const goal = on && state !== 'waiting' ? sought() : undefined;
    if (arrow.hidden === Boolean(goal)) arrow.hidden = !goal;
    if (goal) arrow.style.transform = `rotate(${goal.turn.toFixed(0)}deg)`;
    let text = '';
    if (goal) text = goal.name;
    else if (hint && said) text = said;
    else if (hint && problem) text = PROBLEMS[problem];
    else if (hint && state === 'waiting') text = t('Looking for the phone’s motion sensors.');
    else if (hint && state === 'north') text = t('Point your phone at the sky. If north is off, slide sideways to set it right.');
    else if (hint && state === 'loose') text = t('This phone gives no compass. Slide sideways until the sky lines up.');
    else text = standing();
    if (words.textContent !== text) words.textContent = text;
    const offer = !goal && hint && on && here.source === 'default';
    if (near.hidden === offer) near.hidden = !offer;
    if (note.hidden === Boolean(text)) note.hidden = !text;
  }

  const lock = () => {
    motion.start();
    keepAwake();
  };
  const unlock = () => {
    motion.stop();
    if (motion.problem) return;
    hint = false;
    draw();
  };
  button.addEventListener('click', () => {
    if (motion.on) unlock();
    else lock();
  });
  near.addEventListener('click', () => {
    byId('place-button').click();
    byId('use-location').click();
  });
  document.addEventListener('visibilitychange', () => {
    motion.pause(document.hidden);
    // The browser itself lets go of the screen when the page is hidden.
    awake = undefined;
    if (motion.on && !document.hidden) keepAwake();
  });
  window.addEventListener('pagehide', () => { motion.stop(); });

  return {
    sensor: motion,
    draw, lock, unlock,
    on: () => motion.on,
    found: () => motion.on && motion.state !== 'waiting',
    step: (now) => motion.step(now),
    say: (text) => {
      showHint();
      said = text;
      draw();
    },
  };
}
