/**
 * The only code that opens the phone's camera. Rules: CLAUDE.md, "Camera".
 * The picture goes from the browser straight to the screen. Nothing here reads, records, keeps or sends it.
 */

const RAD = Math.PI / 180;
/** How wide the main camera of most phones sees along the long side of its picture, degrees. Browsers do not tell. */
export const LONG_SIDE = 66;

interface Size { readonly width: number; readonly height: number }

/**
 * How tall a piece of the world the screen shows, in degrees, when the picture is laid over it with the edges cut off.
 * A sky drawn just as tall falls on the picture at the same size.
 */
export function fieldOver(picture: Size, screen: Size, longSide = LONG_SIDE): number {
  const focal = Math.max(picture.width, picture.height) / 2 / Math.tan((longSide * RAD) / 2);
  return (2 * Math.atan(screen.height / 2 / (focal * grown(picture, screen)))) / RAD;
}
const grown = (picture: Size, screen: Size) => Math.max(screen.width / picture.width, screen.height / picture.height);

/** The other way round: how wide the camera sees along its long side, from the height of the world on the screen. */
export const longSideOf = (picture: Size, screen: Size, field: number) =>
  (2 * Math.atan((Math.max(picture.width, picture.height) * grown(picture, screen) * Math.tan((field * RAD) / 2)) / screen.height)) / RAD;

/** Where the middle of the view pointed when something was seen some way above it. Ways are parts of half the screen's height. */
export interface Sighting { readonly altitude: number; readonly roll: number; readonly above: number }

/**
 * How tall a piece of the world the screen shows, from one far thing seen high on it and then low on it. It did not
 * move, so the phone's tilt between the two tells the angle that lies between those places. Undefined if none fits.
 */
export function fieldFrom(high: Sighting, low: Sighting): number | undefined {
  const heightOf = ({ altitude, roll, above }: Sighting, field: number) => {
    const y = above * Math.tan((field * RAD) / 2);
    return Math.asin((Math.sin(altitude * RAD) + y * Math.cos(roll * RAD) * Math.cos(altitude * RAD)) / Math.hypot(1, y)) / RAD;
  };
  const gap = (field: number) => heightOf(high, field) - heightOf(low, field);
  let [narrow, wide] = [5, 130];
  if (gap(narrow) > 0 || gap(wide) < 0) return undefined;
  while (wide - narrow > 0.01) {
    const middle = (narrow + wide) / 2;
    if (gap(middle) < 0) narrow = middle;
    else wide = middle;
  }
  return narrow;
}

/** How much larger the picture must be shown when the sky is zoomed in from its widest. */
export const enlarged = (widest: number, fov: number) => Math.tan((widest * RAD) / 2) / Math.tan((fov * RAD) / 2);

export type CameraProblem = 'refused' | 'missing' | 'busy';

/** Enough for a phone's screen. More would only heat the phone. */
const WANTED: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } },
};

const problemOf = (error: unknown): CameraProblem => {
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'refused';
  return name === 'NotFoundError' || name === 'OverconstrainedError' ? 'missing' : 'busy';
};

export class Viewfinder {
  stream: MediaStream | undefined;
  private opening = false;
  private attempt = 0;

  constructor(
    private readonly devices: Pick<MediaDevices, 'getUserMedia'>,
    /** Called when the picture is there, and when it has gone other than by close. */
    private readonly changed: (problem?: CameraProblem) => void,
  ) {}

  /** Whether the camera is open, or about to be. */
  get on(): boolean {
    return this.opening || this.stream !== undefined;
  }

  open(): void {
    if (this.on) return;
    const attempt = ++this.attempt;
    this.opening = true;
    this.devices.getUserMedia(WANTED).then((stream) => {
      const [track] = stream.getVideoTracks();
      const away = attempt !== this.attempt;
      // A sky behind the visitor's own face is of no use.
      const wrong = !track || track.getSettings().facingMode === 'user';
      if (away || wrong) {
        stop(stream);
        if (!away) this.fail('missing');
        return;
      }
      this.opening = false;
      this.stream = stream;
      track.addEventListener('ended', () => { if (this.stream === stream) this.fail('busy'); });
      this.changed();
    }).catch((error: unknown) => {
      if (attempt === this.attempt) this.fail(problemOf(error));
    });
  }

  close(): void {
    this.attempt++;
    this.opening = false;
    if (this.stream) stop(this.stream);
    this.stream = undefined;
  }

  private fail(problem: CameraProblem): void {
    this.close();
    this.changed(problem);
  }
}

function stop(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}
