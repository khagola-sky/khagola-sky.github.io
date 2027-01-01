import type { Look } from '../sky/look.ts';
import { MAX_FOV } from '../sky/look.ts';
import type { CameraProblem } from '../sky/viewfinder.ts';
import { enlarged, fieldOver, LONG_SIDE, longSideOf, Viewfinder } from '../sky/viewfinder.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import type { MotionLock } from './motion.ts';
import { t } from './text.ts';

const PROBLEMS: Record<CameraProblem, string> = {
  refused: t('Your browser did not allow the camera. You can allow it in the browser’s settings for this site.'),
  missing: t('No camera was found on the back of this device.'),
  busy: t('The camera stopped, or another app is using it. Try again.'),
};

/** How long the picture must have run to count as well, and how soon a camera taken away is asked for again. */
const STEADY_MS = 5000;
const RETRY_MS = 700;

interface Host {
  readonly look: Look;
  readonly motion: MotionLock;
  /** Draws the sky over a picture, or by itself again. */
  readonly over: (picture: boolean) => void;
}

export interface CameraView {
  /** Opens the camera, after telling what it does the first time, or closes it. Call it only from a tap. */
  readonly toggle: () => void;
  /** The sky is left for another view, or comes back. The camera rests meanwhile, and opens again if it was on. */
  readonly leave: () => void;
  readonly back: () => void;
  /** The lock to motion began, found its way, or ended. */
  readonly motionChanged: () => void;
  /** The screen or the picture has a new shape. */
  readonly fit: () => void;
  /** Keeps the picture as large as the sky, with every frame drawn. */
  readonly draw: () => void;
  /** Takes in how tall a piece of the world the whole screen was found to show. Returns whether a phone's camera can be like that. */
  readonly measured: (field: number) => boolean;
  readonly isMeasured: () => boolean;
  /** Goes back to the usual width of view. */
  readonly unmeasure: () => void;
}

/** Shows the picture of the phone's camera behind the sky. Fetched when it is first asked for. */
export function setUpCamera({ look, motion, over }: Host): CameraView {
  const sky = byId('sky');
  const dialog = byId('camera-dialog');
  const button = byId('camera-button');
  let explained = false;
  /** Whether the visitor wants it. It opens once the phone's motion is known. */
  let wanted = false;
  /** Whether opening it also locked the sky to motion, so that closing it unlocks. */
  let locked = false;
  /** Whether it is only shut while the sky is out of sight. */
  let resting = false;
  /** When the picture last began, and whether it was already tried again since something took the camera away. */
  let begunAt = -Infinity;
  let retried = false;
  let video: HTMLVideoElement | undefined;
  let fovBefore = look.fov;
  let shown = 1;
  let longSide = LONG_SIDE;

  const label = () => {
    button.setAttribute('aria-pressed', String(wanted));
    byId('camera-label').textContent = wanted ? t('Close camera') : t('Camera');
  };

  const finder = new Viewfinder(navigator.mediaDevices, (problem) => {
    if (problem) {
      clear();
      if (performance.now() - begunAt > STEADY_MS) retried = false;
      if (problem === 'busy' && begunAt > 0 && !retried) {
        // The phone may take the camera away for a moment, as when another app has just used it.
        retried = true;
        setTimeout(motionChanged, RETRY_MS);
        return;
      }
      close();
      motion.say(PROBLEMS[problem]);
    } else if (document.hidden) leave();
    else show();
  });

  function show(): void {
    const picture = document.createElement('video');
    video = picture;
    picture.id = 'camera';
    picture.muted = true;
    // Without this an iPhone opens its own player.
    picture.setAttribute('playsinline', '');
    picture.setAttribute('aria-hidden', 'true');
    picture.srcObject = finder.stream ?? null;
    let begun = false;
    const begin = () => {
      if (begun || video !== picture || !picture.videoWidth) return;
      begun = true;
      begunAt = performance.now();
      fovBefore = look.fov;
      document.body.classList.add('through');
      over(true);
      fit();
      look.fov = look.widest;
    };
    // The picture turns with the phone. Some browsers know its shape only a little after it plays.
    picture.addEventListener('resize', () => {
      if (begun) fit();
      else if (!picture.paused) begin();
    });
    sky.prepend(picture);
    picture.play().then(begin).catch(() => {
      if (video !== picture) return;
      close();
      motion.say(PROBLEMS.busy);
    });
  }

  function fit(): void {
    if (!video?.videoWidth || !document.body.classList.contains('through')) return;
    const whole = look.fov >= look.widest;
    look.widest = fieldOver(...sizes(video), longSide);
    look.fov = whole ? look.widest : Math.min(look.fov, look.widest);
    over(true);
  }

  const sizes = ({ videoWidth, videoHeight }: HTMLVideoElement) =>
    [{ width: videoWidth, height: videoHeight }, { width: sky.clientWidth, height: sky.clientHeight }] as const;

  function measured(field: number): boolean {
    if (!video?.videoWidth) return false;
    const found = longSideOf(...sizes(video), field);
    if (found < 35 || found > 100) return false;
    longSide = found;
    fit();
    return true;
  }

  function draw(): void {
    if (!video) return;
    const size = enlarged(look.widest, look.fov);
    if (Math.abs(size - shown) < 0.001) return;
    shown = size;
    video.style.transform = `scale(${size.toFixed(3)})`;
  }

  /** Shuts the camera and takes its picture away. */
  function clear(): void {
    finder.close();
    if (video) {
      video.srcObject = null;
      video.remove();
      video = undefined;
      shown = 1;
    }
    if (document.body.classList.contains('through')) {
      document.body.classList.remove('through');
      look.widest = MAX_FOV;
      look.fov = fovBefore;
      over(false);
    }
  }

  function close(): void {
    if (!wanted) return;
    wanted = resting = false;
    clear();
    label();
    if (locked) motion.unlock();
  }

  function leave(): void {
    if (!wanted) return;
    resting = true;
    clear();
  }

  function back(): void {
    if (!resting || document.hidden) return;
    resting = false;
    if (motion.on()) motionChanged();
    else motion.lock();
  }

  function open(): void {
    wanted = true;
    locked = !motion.on();
    label();
    if (locked) motion.lock();
    else motionChanged();
  }

  function motionChanged(): void {
    if (!wanted || resting) return;
    // Without the phone's motion the sky could not follow the picture.
    if (!motion.on()) close();
    else if (motion.found() && !finder.on) finder.open();
  }

  byId('camera-open').addEventListener('click', () => {
    explained = true;
    closeDialog(dialog);
    open();
  });
  byId('camera-close').addEventListener('click', close);
  byId('camera-cancel').addEventListener('click', () => { closeDialog(dialog); });
  document.addEventListener('visibilitychange', () => {
    // While the browser asks, some phones count the page as hidden. The answer looks at that again.
    if (!document.hidden) back();
    else if (finder.stream) leave();
  });
  window.addEventListener('pagehide', close);

  return {
    toggle: () => {
      if (wanted) close();
      else if (explained) open();
      else showDialog(dialog);
    },
    leave, back, motionChanged, fit, draw, measured,
    isMeasured: () => longSide !== LONG_SIDE,
    unmeasure: () => {
      longSide = LONG_SIDE;
      fit();
    },
  };
}
