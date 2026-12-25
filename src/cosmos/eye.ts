/** The eye that travels through the world of Canto 5: it circles a point, near or far. */
import type { Vector } from '../sky/frame.ts';
import { LOKALOKA } from './measures.ts';
import { cross, dot, scale, unit } from '../sky/gl.ts';

const RAD = Math.PI / 180;
/** Half the angle seen across the shorter side of the free part of the screen. */
export const HALF_VIEW = 21 * RAD;
const NEAREST = 11;
const FARTHEST = 9_000_000;
/** Past this distance the eye stays above the earth, where alone there is something to see. */
const UNDER_LIMIT = 700;

const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));

/**
 * The least height of the eye, in degrees, at a distance. Lokaloka's inner face rises two for one
 * from the edge of the golden land, and the eye must not sink into it. From far outside it may come down again.
 */
export function lowestAt(far: number): number {
  if (far <= UNDER_LIMIT) return -30;
  const slope = LOKALOKA.height / ((LOKALOKA.outer - LOKALOKA.inner) / 2);
  const reach = (LOKALOKA.inner * slope) / Math.hypot(1, slope);
  const above = far > reach ? Math.atan(slope) / RAD - Math.asin(reach / far) / RAD + 3 : 2;
  const outside = clamp((far - 230_000) / 200_000, 0, 1);
  return Math.max(2, above * (1 - outside));
}

export interface Stand {
  /** What is looked at, in thousands of yojanas: east, north, up. */
  readonly at: Vector;
  /** How far round the eye stands, clockwise from the north, and how high, in degrees. */
  readonly round: number;
  readonly high: number;
  readonly far: number;
}
export interface Screen { readonly width: number; readonly height: number; /** Pixels covered at the top, bottom and left. */ readonly top: number; readonly low: number; readonly left: number }
export interface Seen { readonly x: number; readonly y: number; readonly far: number }

/** How far off the eye must be for a round of this radius to fit. */
export const toFit = (radius: number, { width, height, top, low, left }: Screen) => {
  const free = Math.max(120, height - top - low);
  // The narrower of the two decides, but a tall screen may show a flat round a little cropped.
  return (radius / Math.tan(HALF_VIEW)) * Math.max(1, free / Math.max(120, width - left));
};

export class Eye {
  at: Vector = [0, 0, 0];
  round = 180;
  high = 20;
  far = 200;
  screen: Screen = { width: 1, height: 1, top: 0, low: 0, left: 0 };
  private glide: { from: Stand; to: Stand; start: number; length: number } | undefined;

  /** Towards the eye, to its right, and up. */
  get axes(): { back: Vector; right: Vector; up: Vector } {
    const [round, high] = [this.round * RAD, this.high * RAD];
    const back: Vector = [Math.sin(round) * Math.cos(high), Math.cos(round) * Math.cos(high), Math.sin(high)];
    const right = unit(cross([0, 0, 1], back));
    return { back, right, up: cross(back, right) };
  }

  get place(): Vector {
    const back = scale(this.axes.back, this.far);
    return [this.at[0] + back[0], this.at[1] + back[1], this.at[2] + back[2]];
  }

  /** Half the width and height seen at a distance of 1, and how far the middle is moved up, from -1 to 1. */
  get lens(): Vector {
    const { width, height, top, low } = this.screen;
    const half = Math.tan(HALF_VIEW) / Math.max(120, height - top - low);
    return [half * width, half * height, (low - top) / height];
  }

  /** How far the middle is moved to the right, from -1 to 1. */
  get aside(): number {
    return this.screen.left / this.screen.width;
  }

  /** Size of a pixel at a distance of 1. */
  get pixel(): number {
    return (2 * this.lens[1]) / this.screen.height;
  }

  project(point: Vector): Seen | undefined {
    const { back, right, up } = this.axes;
    const from = this.place;
    const v: Vector = [point[0] - from[0], point[1] - from[1], point[2] - from[2]];
    const far = -dot(v, back);
    if (far < this.far * 0.02) return undefined;
    const [x, y, shift] = this.lens;
    const { width, height } = this.screen;
    return { x: (dot(v, right) / far / x + this.aside + 1) * 0.5 * width, y: (1 - dot(v, up) / far / y - shift) * 0.5 * height, far };
  }

  /** Where on the ground a place on the screen is, or undefined above the horizon. */
  ground(x: number, y: number): { x: number; y: number } | undefined {
    const { back, right, up } = this.axes;
    const [w, h, shift] = this.lens;
    const across = ((2 * x) / this.screen.width - 1 - this.aside) * w;
    const upward = (1 - (2 * y) / this.screen.height - shift) * h;
    const d = [0, 1, 2].map((i) => (right[i] ?? 0) * across + (up[i] ?? 0) * upward - (back[i] ?? 0));
    const from = this.place;
    const t = -from[2] / (d[2] ?? 0);
    return t > 0 && Number.isFinite(t) ? { x: from[0] + (d[0] ?? 0) * t, y: from[1] + (d[1] ?? 0) * t } : undefined;
  }

  private keep(): void {
    this.far = clamp(this.far, NEAREST, FARTHEST);
    this.high = clamp(this.high, lowestAt(this.far), 88);
  }

  turn(dx: number, dy: number): void {
    this.glide = undefined;
    this.round = (this.round + dx * 0.32 + 360) % 360;
    this.high += dy * 0.28;
    this.keep();
  }

  zoom(by: number): void {
    this.glide = undefined;
    this.far *= by;
    this.keep();
  }

  go(to: Stand, calm: boolean, now: number, length = 1900): void {
    if (calm) {
      this.glide = undefined;
      Object.assign(this, to);
      return;
    }
    this.glide = { from: { at: this.at, round: this.round, high: this.high, far: this.far }, to, start: now, length };
  }

  /** Moves on. Returns whether there is more to come. */
  step(now: number): boolean {
    if (!this.glide) return false;
    const { from, to, start, length } = this.glide;
    const t = clamp((now - start) / length, 0, 1);
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    // Each moment multiplies the distance alike, so every doubling of the islands takes as long as the last.
    this.far = from.far * (to.far / from.far) ** eased;
    // What is looked at moves as fast as the view widens, so that it never runs off the screen.
    const grown = Math.abs(to.far / from.far - 1) < 0.05 ? eased : (this.far - from.far) / (to.far - from.far);
    this.at = [0, 1, 2].map((i) => (from.at[i] ?? 0) + ((to.at[i] ?? 0) - (from.at[i] ?? 0)) * grown) as unknown as Vector;
    const swing = ((to.round - from.round + 540) % 360) - 180;
    this.round = (from.round + swing * eased + 360) % 360;
    this.high = from.high + (to.high - from.high) * eased;
    if (t === 1) this.glide = undefined;
    return t < 1;
  }
}
