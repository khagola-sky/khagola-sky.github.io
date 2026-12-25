/**
 * The only code that listens to the phone's motion and compass. Rules: CLAUDE.md, "Motion".
 * It has no DOM code, so that the rules can be tested directly.
 */
import type { Vector } from './frame.ts';

const RAD = Math.PI / 180;
/** How long to wait for a first reading, and for one that knows north. */
const SILENT_MS = 4000;
const NORTH_MS = 800;
/** Turns smaller than this are not worth drawing. */
const STILL = 0.04;

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (x: number) => Math.max(-1, Math.min(1, x));
/** An angle brought between -180 and 180. */
const half = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const bearing = (east: number, north: number) => Math.atan2(east, north) / RAD;

/** Which way the back of the phone points, and which way is up on its screen, in world axes. */
export interface Pose { readonly ahead: Vector; readonly up: Vector }

/** Where the visitor looks. Roll is how far the screen is tipped clockwise. */
export interface Facing { readonly azimuth: number; readonly altitude: number; readonly roll: number }

/** The phone's own axes, x to the right of it, y to its top and z out of its screen, in east, north and up. */
function axes(alpha: number, beta: number, gamma: number): readonly [x: Vector, y: Vector, z: Vector] {
  const [sa, ca] = [Math.sin(alpha * RAD), Math.cos(alpha * RAD)];
  const [sb, cb] = [Math.sin(beta * RAD), Math.cos(beta * RAD)];
  const [sg, cg] = [Math.sin(gamma * RAD), Math.cos(gamma * RAD)];
  return [
    [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg],
    [-sa * cb, ca * cb, sb],
    [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg],
  ];
}

/** From the angles of a `deviceorientation` event, and the angle by which the page is turned on the screen. */
export function pose(alpha: number, beta: number, gamma: number, screen: number): Pose {
  const [x, y, z] = axes(alpha, beta, gamma);
  const [s, c] = [Math.sin(screen * RAD), Math.cos(screen * RAD)];
  const up: Vector = [y[0] * c + x[0] * s, y[1] * c + x[1] * s, y[2] * c + x[2] * s];
  return { ahead: [-z[0], -z[2], z[1]], up: [up[0], up[2], -up[1]] };
}

export function facing({ ahead, up }: Pose): Facing {
  const azimuth = Math.atan2(ahead[0], -ahead[2]);
  const right: Vector = [Math.cos(azimuth), 0, Math.sin(azimuth)];
  const altitude = Math.asin(clamp(ahead[1]));
  const level: Vector = [-Math.sin(azimuth) * Math.sin(altitude), Math.cos(altitude), Math.cos(azimuth) * Math.sin(altitude)];
  return { azimuth: azimuth / RAD, altitude: altitude / RAD, roll: Math.atan2(dot(up, right), dot(up, level)) / RAD };
}

/** Which way the top of the phone points along the ground. Held up, that is the way its back faces. */
function top(alpha: number, beta: number, gamma: number, flat: boolean): number {
  const [, y, z] = axes(alpha, beta, gamma);
  return flat ? bearing(y[0], y[1]) : bearing(y[0] - z[0], y[1] - z[1]);
}

/** Between two directions, a part of the way. */
function between(from: Vector, to: Vector, part: number): Vector {
  const v = [0, 1, 2].map((i) => (from[i] ?? 0) + ((to[i] ?? 0) - (from[i] ?? 0)) * part);
  const length = Math.hypot(...v) || 1;
  return [(v[0] ?? 0) / length, (v[1] ?? 0) / length, (v[2] ?? 0) / length];
}
const apart = (a: Vector, b: Vector) => Math.acos(clamp(dot(a, b))) / RAD;

/** `north` when a compass sets the direction, and `loose` when only the phone's turning is known. */
export type MotionState = 'off' | 'waiting' | 'north' | 'loose';
export type MotionProblem = 'refused' | 'silent';

interface Reading extends Event {
  readonly alpha?: number | null;
  readonly beta?: number | null;
  readonly gamma?: number | null;
  readonly absolute?: boolean;
  /** Safari's own: degrees from magnetic north to the top of the phone, and how sure, or -1 if not at all. */
  readonly webkitCompassHeading?: number;
  readonly webkitCompassAccuracy?: number;
}
const EVENTS = ['deviceorientationabsolute', 'deviceorientation'] as const;

export interface MotionHost {
  readonly events: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
  /** Some browsers ask the visitor, and only from a tap. */
  readonly request: (() => Promise<string>) | undefined;
  /** How far the page is turned on the screen, in degrees. */
  readonly screen: () => number;
  /** The way the sky faces now. A phone without a compass goes on from there. */
  readonly azimuth: () => number;
  readonly moved: (facing: Facing) => void;
  readonly changed: () => void;
}

export class Motion {
  state: MotionState = 'off';
  problem: MotionProblem | undefined;
  /** How far east of true north the compass points. */
  declination = 0;
  /** Added by the visitor's own sliding, to line the sky up. */
  private nudged = 0;
  /** From the phone's own zero to magnetic north, or to where the sky faced. */
  private offset: number | undefined;
  private smooth: (Pose & { at: number }) | undefined;
  private shown: Pose | undefined;
  private attempt = 0;
  private startedAt = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private paused = false;

  constructor(private readonly host: MotionHost) {}

  get on(): boolean {
    return this.state !== 'off';
  }

  /** Call it only from a tap. */
  start(): void {
    if (this.on) return;
    const attempt = ++this.attempt;
    this.state = 'waiting';
    this.problem = undefined;
    this.nudged = 0;
    this.host.changed();
    if (!this.host.request) {
      this.listen();
      return;
    }
    this.host.request().catch(() => 'denied').then((answer) => {
      if (attempt !== this.attempt) return;
      if (answer === 'granted') this.listen();
      else this.stop('refused');
    }).catch(() => undefined);
  }

  stop(problem?: MotionProblem): void {
    if (!this.on) return;
    this.attempt++;
    this.deafen();
    this.state = 'off';
    this.problem = problem;
    this.host.changed();
  }

  /** While the page is hidden nothing is listened to. */
  pause(paused: boolean): void {
    if (paused === this.paused) return;
    this.paused = paused;
    if (!this.on) return;
    if (paused) this.deafen();
    else this.listen();
  }

  nudge(degrees: number): void {
    this.nudged += degrees;
  }

  private listen(): void {
    if (this.paused) return;
    this.startedAt = performance.now();
    // Without a compass it goes on from where the sky faces, with any sliding already in that.
    if (this.state === 'loose') this.nudged = 0;
    for (const type of EVENTS) this.host.events.addEventListener(type, this.hear);
    this.timer = setTimeout(() => { this.stop('silent'); }, SILENT_MS);
  }

  private deafen(): void {
    clearTimeout(this.timer);
    for (const type of EVENTS) this.host.events.removeEventListener(type, this.hear);
    this.offset = this.smooth = this.shown = undefined;
  }

  private readonly hear = (event: Event): void => {
    const { type, alpha, beta, gamma, absolute, webkitCompassHeading: heading, webkitCompassAccuracy: sure = 0 } = event as Reading;
    // A device without sensors sends one empty reading.
    if (typeof beta !== 'number' || typeof gamma !== 'number') return;
    const now = performance.now();
    const turned = typeof alpha === 'number' ? alpha : 0;
    let north = typeof alpha === 'number' && (type === 'deviceorientationabsolute' || absolute === true);
    if (north) this.offset = 0;
    else if (typeof heading === 'number' && sure >= 0) {
      north = true;
      // The heading comes late and in steps, so it only steers the phone's own quick turning.
      const flat = Math.cos(beta * RAD) > 0.6;
      const goal = heading - top(turned, beta, gamma, flat);
      this.offset ??= goal;
      // Held up, the top of the phone points at the sky and hardly any way along the ground.
      if (flat) this.offset += half(goal - this.offset) * 0.04;
    } else {
      // The same phone may also send readings that know north. They come first.
      if (this.state === 'north' || now - this.startedAt < NORTH_MS) return;
      this.offset ??= this.host.azimuth() - facing(pose(turned, beta, gamma, this.host.screen())).azimuth;
    }
    clearTimeout(this.timer);
    const state = north ? 'north' : 'loose';
    // When north becomes known late, what was lined up by hand no longer counts.
    if (north && this.state === 'loose') this.nudged = 0;
    if (this.state !== state) {
      this.state = state;
      this.host.changed();
    }
    this.follow(pose(turned, beta, gamma, this.host.screen()), now);
  };

  /** Small tremors are smoothed away, and large turns followed at once. */
  private follow(to: Pose, now: number): void {
    const from = this.smooth;
    if (from) {
      const far = Math.max(apart(from.ahead, to.ahead), apart(from.up, to.up));
      const part = far > 60 ? 1 : 1 - Math.exp(-Math.max(0, now - from.at) / (35 + 165 * Math.exp(-far / 2)));
      this.smooth = { ahead: between(from.ahead, to.ahead, part), up: between(from.up, to.up, part), at: now };
    } else this.smooth = { ...to, at: now };
    const { ahead, up } = this.smooth;
    const { offset = 0, shown } = this;
    // Safari's offset moves by itself, so there every reading counts.
    if (shown && offset === 0 && apart(shown.ahead, ahead) < STILL && apart(shown.up, up) < STILL) return;
    this.shown = { ahead, up };
    const at = facing(this.shown);
    const magnetic = this.state === 'north' ? this.declination : 0;
    this.host.moved({ ...at, azimuth: (((at.azimuth + offset + magnetic + this.nudged) % 360) + 360) % 360 });
  }
}
