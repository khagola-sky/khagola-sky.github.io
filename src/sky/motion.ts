/**
 * The only code that listens to the phone's motion and compass. Rules: CLAUDE.md, "Motion".
 * It has no DOM code, so that the rules can be tested directly.
 */
import type { Vector } from './frame.ts';

const RAD = Math.PI / 180;
/** How long to wait for a first reading, and for one that knows north. */
const SILENT_MS = 4000;
const NORTH_MS = 800;
/** A turn smaller than this does not wake a sky at rest, and this near to its goal it rests again. */
const STILL = 0.05;
const ARRIVED = 0.01;
/** The cosine of how far a phone that lies flat may be tipped. */
const LEVEL = 0.85;
/** Sliding the sky further than this undoes what was lined up. */
const LINED = 3;
/** How quickly the compass steers the phone's own turning, in milliseconds. */
const STEADY_MS = 1500;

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

/** The view tipped up on the screen, for a camera or a tilt sensor that is not square to the phone. */
function raise({ ahead, up }: Pose, degrees: number): Pose {
  const [s, c] = [Math.sin(degrees * RAD), Math.cos(degrees * RAD)];
  const mix = (a: Vector, b: Vector, p: number, q: number): Vector => [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  return { ahead: mix(ahead, up, c, s), up: mix(up, ahead, c, -s) };
}

/** Between two directions, a part of the way. */
function between(from: Vector, to: Vector, part: number): Vector {
  const v = [0, 1, 2].map((i) => (from[i] ?? 0) + ((to[i] ?? 0) - (from[i] ?? 0)) * part);
  const length = Math.hypot(...v) || 1;
  return [(v[0] ?? 0) / length, (v[1] ?? 0) / length, (v[2] ?? 0) / length];
}
/** Between two poses. Exact for the smallest turns too, where a cosine no longer tells them apart. */
const apart = (a: Vector, b: Vector) => 2 * Math.asin(clamp(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2)) / RAD;
const turned = (a: Pose, b: Pose) => Math.max(apart(a.ahead, b.ahead), apart(a.up, b.up));

/** How far a pose must be turned about the vertical, towards the east, to come nearest to another. */
export function yawBetween(from: Pose, to: Pose): number {
  let [along, across] = [0, 0];
  const right = ({ ahead: a, up: u }: Pose): Vector => [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
  for (const [a, b] of [[from.ahead, to.ahead], [from.up, to.up], [right(from), right(to)]] as const) {
    along += a[0] * b[0] + a[2] * b[2];
    across += a[0] * b[2] - a[2] * b[0];
  }
  return Math.atan2(across, along) / RAD;
}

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
/** The compass beside the phone's own sense of turning, at one moment. */
export interface Comparison {
  /** Which way the top of the phone points by its own turning, from a zero of its own. */
  readonly bearing: number;
  /** From there to what the compass says. It would stay the same if the compass were perfect. */
  readonly offset: number;
  /** Whether the phone lies flat. */
  readonly level: boolean;
  readonly at: number;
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
  /** There is something to draw. It answers by calling step for each frame. */
  readonly wake: () => void;
  readonly changed: () => void;
}

export class Motion {
  state: MotionState = 'off';
  problem: MotionProblem | undefined;
  /** How far east of true north the compass points. */
  declination = 0;
  /** How sure an iPhone says its compass is, in degrees. Other phones do not tell. */
  given: number | undefined;
  /** The same as found by turning the phone round, and when. */
  measured: { readonly degrees: number; readonly at: number } | undefined;
  /** What the sky was last lined up with. */
  lined: string | undefined;
  /** Told of each reading that can be compared, while a check runs. */
  compared: ((comparison: Comparison) => void) | undefined;
  /** Added by the visitor to line the sky up: to the compass, which stays, and to a phone that has none. */
  private nudges = { north: 0, loose: 0 };
  /** How far the view is tipped up, and how the page was turned when that was set. It belongs to the phone, not to the page. */
  private raised = { by: 0, screen: 0 };
  private slid = 0;
  /** From the phone's own zero to magnetic north, or to where the sky faced. */
  private offset: number | undefined;
  /** The offset as drawn, which glides to the offset. */
  private drawnOffset = 0;
  /** Where the phone was last said to point, and where the view has got to on its way there. */
  private goal: Pose | undefined;
  private halfway: Pose | undefined;
  private smooth: Pose | undefined;
  private stepped = -Infinity;
  private resting = true;
  /** The phone's own turning, without north but free of the compass's trembling, if it is given. */
  private own: { readonly pose: Pose; readonly bearing: number; readonly at: number } | undefined;
  private steered = 0;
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

  /** Slid by hand, sideways and up. */
  nudge(sideways: number, up = 0): void {
    this.nudges[this.state === 'loose' ? 'loose' : 'north'] += sideways;
    if (up) this.raiseTo(this.height + up);
    this.slid += Math.abs(sideways) + Math.abs(up);
    if (this.slid > LINED) this.lined = undefined;
  }

  /** Whether anything was set right by hand. */
  get corrected(): boolean {
    return Math.abs(half(this.nudges[this.state === 'loose' ? 'loose' : 'north'])) > 0.01 || this.raised.by !== 0;
  }

  /** Forgets what was set right by hand. */
  straighten(): void {
    this.nudges = { north: 0, loose: 0 };
    this.raised = { by: 0, screen: 0 };
    this.lined = undefined;
    this.stir();
  }

  /** Where the middle of the view points now. */
  get facing(): Facing | undefined {
    return this.smooth && this.turnedTo(this.smooth);
  }

  /** Something known stands in the middle of the view. The sky is set right by it, sideways and in height. */
  lineUp(name: string, { azimuth, altitude }: { readonly azimuth: number; readonly altitude: number }): void {
    // A tipped phone turns a little sideways as it is raised, so it takes a few rounds.
    for (let i = 0; i < 4; i++) {
      const { facing: now } = this;
      if (!now) return;
      this.raiseTo(this.height + (altitude - now.altitude));
      this.nudges[this.state === 'loose' ? 'loose' : 'north'] += half(azimuth - (this.facing ?? now).azimuth);
    }
    this.lined = name;
    this.slid = 0;
    this.stir();
  }

  /** What was set upright does nothing to the height once the phone lies on its side. */
  private get height(): number {
    return this.raised.by * Math.cos((this.host.screen() - this.raised.screen) * RAD);
  }

  private raiseTo(by: number): void {
    this.raised = { by: Math.max(-30, Math.min(30, by)), screen: this.host.screen() };
  }

  /** Draws again, though the phone has not moved. */
  private stir(): void {
    if (!this.goal) return;
    this.resting = false;
    this.host.wake();
  }

  private listen(): void {
    if (this.paused) return;
    this.startedAt = performance.now();
    for (const type of EVENTS) this.host.events.addEventListener(type, this.hear);
    this.timer = setTimeout(() => { this.stop('silent'); }, SILENT_MS);
  }

  private deafen(): void {
    clearTimeout(this.timer);
    for (const type of EVENTS) this.host.events.removeEventListener(type, this.hear);
    this.forget();
  }

  private forget(): void {
    this.offset = this.goal = this.halfway = this.smooth = this.own = undefined;
    this.resting = true;
  }

  private readonly hear = (event: Event): void => {
    const { type, alpha, beta, gamma, absolute, webkitCompassHeading: heading, webkitCompassAccuracy: sure = 0 } = event as Reading;
    // A device without sensors sends one empty reading.
    if (typeof beta !== 'number' || typeof gamma !== 'number') return;
    const now = performance.now();
    const angle = typeof alpha === 'number' ? alpha : 0;
    const at = pose(angle, beta, gamma, this.host.screen());

    if (typeof alpha === 'number' && (type === 'deviceorientationabsolute' || absolute === true)) {
      // The compass trembles, so where the phone also gives its own turning, this only tells that where north is.
      if (this.own) {
        if (now - this.own.at < 200) {
          const offset = yawBetween(this.own.pose, at);
          this.steer(offset, now);
          this.compared?.({ bearing: this.own.bearing, offset, level: Math.cos(beta * RAD) * Math.cos(gamma * RAD) > LEVEL, at: now });
        }
        this.goal = this.own.pose;
      } else {
        this.offset = this.drawnOffset = 0;
        this.goal = at;
      }
      this.heard('north');
      return;
    }
    if (typeof heading === 'number' && sure >= 0) {
      const flat = Math.cos(beta * RAD) > 0.6;
      // Held up, the top of the phone points at the sky and hardly any way along the ground.
      if (flat || this.offset === undefined) this.steer(heading - top(angle, beta, gamma, flat), now);
      this.goal = at;
      this.given = sure;
      this.heard('north');
      return;
    }
    const first = !this.own;
    this.own = { pose: at, bearing: top(angle, beta, gamma, true), at: now };
    if (first && this.goal) {
      // It takes over from the compass, facing the same way.
      this.offset = this.drawnOffset = yawBetween(at, this.goal);
      this.halfway = this.smooth = undefined;
    } else if (this.offset === undefined) {
      // A compass may still be coming.
      if (now - this.startedAt < NORTH_MS) return;
      this.offset = this.drawnOffset = this.host.azimuth() - facing(at).azimuth;
      // Any sliding is already in the way the sky faces.
      this.nudges.loose = 0;
      this.lined = undefined;
    }
    this.goal = at;
    this.heard(this.state === 'north' ? 'north' : 'loose');
  };

  private steer(goal: number, now: number): void {
    const { offset } = this;
    // The first reading of north is taken as it comes, and later ones only little by little.
    if (offset === undefined || this.state !== 'north') this.offset = this.drawnOffset = goal;
    else {
      const elapsed = Math.min(200, Math.max(0, now - this.steered));
      this.offset = offset + half(goal - offset) * (1 - Math.exp(-elapsed / STEADY_MS));
    }
    this.steered = now;
  }

  private heard(state: 'north' | 'loose'): void {
    clearTimeout(this.timer);
    if (this.state !== state) {
      this.state = state;
      this.host.changed();
    }
    const { goal, smooth, offset = 0, drawnOffset } = this;
    if (goal && this.resting && (!smooth || turned(smooth, goal) > STILL || Math.abs(offset - drawnOffset) > 2 * STILL)) {
      this.resting = false;
      this.host.wake();
    }
  }

  /**
   * Moves the view a frame further towards where the phone points. Readings come at their own times, in small jumps;
   * gliding between them frame by frame is what makes it smooth. Returns whether there is more to come.
   */
  step(now: number): boolean {
    const { goal, smooth: from, offset = 0 } = this;
    if (!this.on || !goal || this.resting) return false;
    const elapsed = Math.max(4, Math.min(100, now - this.stepped));
    this.stepped = now;
    let smooth = goal;
    if (from) {
      const far = turned(from, goal);
      // Tremors are smoothed away, and large turns followed closely.
      const part = far > 60 ? 1 : 1 - Math.exp(-elapsed / (32 + 50 * Math.exp(-far / 1.5)));
      // In two stages, so that a new reading changes the speed and never makes a jump.
      const towards = (a: Pose, b: Pose): Pose => ({ ahead: between(a.ahead, b.ahead, part), up: between(a.up, b.up, part) });
      this.halfway = towards(this.halfway ?? from, goal);
      if (far > ARRIVED) smooth = towards(from, this.halfway);
      this.resting = far <= ARRIVED && Math.abs(offset - this.drawnOffset) < ARRIVED;
    }
    this.smooth = smooth;
    this.drawnOffset += (offset - this.drawnOffset) * (1 - Math.exp(-elapsed / 120));
    this.host.moved(this.turnedTo(smooth));
    return !this.resting;
  }

  /** From the phone's own pose to the sky, with all that corrects it. */
  private turnedTo(smooth: Pose): Facing {
    const at = facing(this.raised.by ? raise(smooth, this.height) : smooth);
    const by = this.state === 'loose' ? this.nudges.loose : this.declination + this.nudges.north;
    return { ...at, azimuth: (((at.azimuth + this.drawnOffset + by) % 360) + 360) % 360 };
  }
}
