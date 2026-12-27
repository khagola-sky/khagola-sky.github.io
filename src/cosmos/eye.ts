/** The eye that travels through the world of Canto 5: it circles a point, near or far. */
import type { Vector } from '../sky/frame.ts';
import { ANANTA_DEPTH, CELL, GIRDLE, LOKALOKA, MERU } from './measures.ts';
import { cross, dot, scale, unit } from '../sky/gl.ts';

const RAD = Math.PI / 180;
/** Half the angle seen across the shorter side of the free part of the screen. */
export const HALF_VIEW = 21 * RAD;
const NEAREST = 11;
const FARTHEST = CELL * 94;
/** In this many milliseconds a view that runs on loses two thirds of its speed. */
const SLOWING = 240;

const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));

/** How far x has gone from one value to another, from 0 to 1. */
export const between = (x: number, low: number, high: number) => clamp((x - low) / (high - low), 0, 1);

/** Where Lokaloka's inner face, going on inwards and down, comes nearest the middle. An eye closer than this never meets it. */
const SLOPE = LOKALOKA.height / ((LOKALOKA.outer - LOKALOKA.inner) / 2);
const REACH = (LOKALOKA.inner * SLOPE) / Math.hypot(1, SLOPE);

/** How far each scene that is not always there has come into view, from 0 to 1. */
export interface Scenes { readonly above: number; readonly kailasa: number; readonly vishnu: number; readonly vaikuntha: number; readonly shivaloka: number }
/** The distances at which the last scenes stand whole. Each gives way to the next as the eye goes on outwards. */
export const PAST = { vishnu: CELL * 8.2, vaikuntha: CELL * 26, shivaloka: CELL * 76 } as const;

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
  /** How the view still runs on after the fingers left it, for each millisecond: round, up and out. */
  private drift: { x: number; y: number; out: number; at: number; slide: boolean; zoom: (by: number) => void } | undefined;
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
    const d = this.ray(x, y);
    const from = this.place;
    const t = -from[2] / d[2];
    return t > 0 && Number.isFinite(t) ? { x: from[0] + d[0] * t, y: from[1] + d[1] * t } : undefined;
  }

  /** The way from the eye through a place on the screen, as long as it takes to go a distance of 1 inwards. */
  private ray(x: number, y: number): Vector {
    const { back, right, up } = this.axes;
    const [w, h, shift] = this.lens;
    const across = ((2 * x) / this.screen.width - 1 - this.aside) * w;
    const upward = (1 - (2 * y) / this.screen.height - shift) * h;
    return [0, 1, 2].map((i) => (right[i] ?? 0) * across + (up[i] ?? 0) * upward - (back[i] ?? 0)) as unknown as Vector;
  }

  /** What there is to see from here. `above` is the open egg with its fourteen worlds. It hangs on where the eye is alone, so that fingers and buttons lead to the same views. */
  get scenes(): Scenes {
    const { far } = this;
    const [x, y, z] = this.place;
    return {
      above: between(far, 180_000, 260_000) * (1 - between(far, 6_000_000, 9_000_000)),
      kailasa: 1 - between(Math.hypot(x + 2, y + GIRDLE.near, z - 3), 16, 26),
      vishnu: between(far, CELL * 4.1, CELL * 6.2),
      vaikuntha: between(far, CELL * 14, CELL * 21),
      shivaloka: between(far, CELL * 44, CELL * 62),
    };
  }

  /**
   * How far the near side of Lokaloka is cut away, from 0 to 1. Its inner face rises two for one from the golden
   * land, so an eye that comes down low is inside the mountain, or behind it, and would see nothing else.
   */
  get cut(): number {
    const [x, y, z] = this.place;
    const away = Math.hypot(x, y, z);
    // The egg is open from every side.
    const { above } = this.scenes;
    if (away <= REACH || above === 1) return above;
    const least = Math.min(48, (Math.atan(SLOPE) - Math.asin(REACH / away)) / RAD);
    return Math.max(above, 1 - between(Math.asin(z / away) / RAD, least, least + 1.5));
  }

  /** Whether the eye is inside Meru. */
  private get buried(): boolean {
    const [x, y, z] = this.place;
    return z > -MERU.root && z < MERU.height && Math.hypot(x, y) < MERU.foot + ((MERU.top - MERU.foot) * Math.max(0, z)) / MERU.height + 1;
  }

  /** What the eye comes to look at when it is moved by hand, or undefined where it may keep what it has. */
  private rest(): Vector | undefined {
    const { far, high, at } = this;
    if (far <= 1500) {
      if (high < 0) return [0, 0, -ANANTA_DEPTH / 2];
      // Going in from above leads to the cities on top of Meru.
      return at[2] < 0 || far > 300 || Math.hypot(at[0], at[1]) < 5 ? [0, 0, (MERU.height + 1.5) * (1 - between(far, 45, 300))] : undefined;
    }
    return [0, 0, 0];
  }

  private lean(share: number): void {
    const rest = this.rest();
    if (rest) this.at = [0, 1, 2].map((i) => (this.at[i] ?? 0) + ((rest[i] ?? 0) - (this.at[i] ?? 0)) * share) as unknown as Vector;
  }

  /** Moves by hand, but not into Meru. */
  private move(act: () => void): void {
    this.glide = this.drift = undefined;
    const { at, high, far, buried } = this;
    act();
    if (this.buried && !buried) Object.assign(this, { at, high, far });
  }

  turn(dx: number, dy: number): void {
    this.move(() => {
      this.round = (this.round + dx * 0.32 + 360) % 360;
      this.high = clamp(this.high + dy * 0.28, -88, 88);
      // Only where a turn brings the worlds below into view.
      if (this.far <= 1500 && (this.high < 0 || this.at[2] < 0)) this.lean(Math.min(1, Math.abs(dy) / 90));
    });
  }

  zoom(by: number): void {
    this.move(() => {
      this.far = clamp(this.far * by, NEAREST, FARTHEST);
      // Only what lies in an egg has a middle that all is drawn towards.
      if (this.far < CELL * 1.6) this.lean(1 - Math.exp(-2 * Math.abs(Math.log(by))));
    });
  }

  /**
   * Zooms on a place on the screen, which stays under the fingers. What is there lies this deep. `far` is how far
   * ahead the middle of the view is from then on.
   */
  zoomOn(x: number, y: number, by: number, deep: number, far: number): void {
    this.move(() => {
      const [way, from, go] = [this.ray(x, y), this.place, deep * (1 - by)];
      const { back } = this.axes;
      this.far = clamp(far, NEAREST, FARTHEST);
      this.at = [0, 1, 2].map((i) => (from[i] ?? 0) + (way[i] ?? 0) * go - (back[i] ?? 0) * this.far) as unknown as Vector;
    });
  }

  /** Moves the whole view along with the fingers. */
  slide(dx: number, dy: number): void {
    this.move(() => {
      const { right, up } = this.axes;
      const size = this.pixel * this.far;
      this.at = this.at.map((v, i) => v + ((up[i] ?? 0) * dy - (right[i] ?? 0) * dx) * size) as unknown as Vector;
    });
  }

  /** Turns the head: the eye stays where it is, and looks another way. */
  look(dx: number, dy: number): void {
    const { place } = this;
    this.turn(dx * 0.4, dy * 0.4);
    const back = scale(this.axes.back, this.far);
    this.at = [place[0] - back[0], place[1] - back[1], place[2] - back[2]];
  }

  /** Goes on the way it looks. */
  forward(by: number): void {
    const { back } = this.axes;
    this.at = [this.at[0] - back[0] * by, this.at[1] - back[1] * by, this.at[2] - back[2] * by];
  }

  /** Lets the view run on as the fingers last moved it, slower and slower. */
  fling(x: number, y: number, out: number, now: number, slide = false, zoom = (by: number): void => { this.zoom(by); }): void {
    const cap = (v: number, most: number) => clamp(v, -most, most);
    if (Math.hypot(x, y) > 0.06 || Math.abs(out) > 0.0004) this.drift = { x: cap(x, 2.5), y: cap(y, 2.5), out: cap(out, 0.006), at: now, slide, zoom };
  }

  /** A finger put down holds the view still. */
  hold(): void {
    this.drift = undefined;
  }

  get gliding(): boolean {
    return this.glide !== undefined;
  }

  get drifting(): boolean {
    return this.drift !== undefined;
  }

  private run(now: number): boolean {
    const { drift } = this;
    if (!drift) return false;
    const passed = clamp(now - drift.at, 0, 100);
    const left = Math.exp(-passed / SLOWING);
    const run = SLOWING * (1 - left);
    if (drift.out) drift.zoom(Math.exp(drift.out * run));
    if (drift.slide) this.slide(drift.x * run, drift.y * run);
    else this.turn(drift.x * run, drift.y * run);
    const [x, y, out] = [drift.x * left, drift.y * left, drift.out * left];
    // Turning by hand ends a drift, so it is set again here while there is any left.
    this.drift = Math.hypot(x, y) > 0.015 || Math.abs(out) > 0.0001 ? { x, y, out, at: Math.max(now, drift.at), slide: drift.slide, zoom: drift.zoom } : undefined;
    return true;
  }

  go(to: Stand, calm: boolean, now: number, length = Math.min(5200, 1900 + 200 * Math.max(0, Math.abs(Math.log(to.far / this.far)) - 2.5))): void {
    this.drift = undefined;
    if (calm) {
      this.glide = undefined;
      Object.assign(this, to);
      return;
    }
    this.glide = { from: { at: this.at, round: this.round, high: this.high, far: this.far }, to, start: now, length };
  }

  /** Moves on. Returns whether there is more to come. */
  step(now: number): boolean {
    if (!this.glide) return this.run(now);
    const { from, to, start, length } = this.glide;
    const t = clamp((now - start) / length, 0, 1);
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    // Each moment multiplies the distance alike, so every doubling of the islands takes as long as the last.
    this.far = from.far * (to.far / from.far) ** eased;
    // What is looked at moves as fast as the view widens, so that it never runs off the screen.
    // On the way in it comes to the middle well before the end.
    const left = Math.abs(to.far / from.far - 1) < 0.05 ? 1 - eased : (to.far - this.far) / (to.far - from.far);
    const grown = 1 - (to.far < from.far * 0.5 ? left * left : left);
    this.at = [0, 1, 2].map((i) => (from.at[i] ?? 0) + ((to.at[i] ?? 0) - (from.at[i] ?? 0)) * grown) as unknown as Vector;
    const swing = ((to.round - from.round + 540) % 360) - 180;
    this.round = (from.round + swing * eased + 360) % 360;
    this.high = from.high + (to.high - from.high) * eased;
    if (t === 1) this.glide = undefined;
    return t < 1;
  }
}
