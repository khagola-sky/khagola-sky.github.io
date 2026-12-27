/**
 * The eggs without number. The text says only that they are crores upon crores, in heaps, drifting like dust
 * (3.11.41, 6.16.37, 10.87.41), so their places are ours. Each place is worked out from its own number when it comes into
 * view and forgotten when it is left behind, so the field has no edge, and an egg is where it was when one comes back.
 */
import type { Vector } from '../sky/frame.ts';
import { dot } from '../sky/gl.ts';
import type { Eye } from './eye.ts';
import { between } from './eye.ts';
import { CELL, EGG } from './measures.ts';

export type Cell = readonly [number, number, number];
export interface Egg { readonly cell: Cell; readonly at: Vector; readonly x: number; readonly y: number; /** Half its width in pixels. */ readonly size: number; readonly far: number; readonly alpha: number; readonly open: boolean }

/** How many places on each side of the middle of the view are looked at for eggs. */
const REACH = 8;
/** Among the eggs the middle of the view stays at least this far ahead, so that there are always many to be seen. */
const AHEAD = CELL * 2.6;
const ACROSS = 2 * REACH + 1;
/** How many places a heap of eggs, or a gap between heaps, is wide. */
const HEAP = 7;

/** A number from 0 to 1 that is always the same for the same place. */
function chance(i: number, j: number, k: number, salt: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(salt + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 15), 2654435761);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** How thick the eggs lie round a place, from 0 to 1, changing slowly from heap to gap. */
function thick(cell: Cell): number {
  const [x, y, z] = cell.map((v) => v / HEAP) as unknown as Cell;
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const ease = (v: number) => v * v * (3 - 2 * v);
  const [a, b, c] = [ease(x - i), ease(y - j), ease(z - k)];
  const mix = (from: number, to: number, share: number) => from + (to - from) * share;
  const row = (dj: number, dk: number) => mix(chance(i, j + dj, k + dk, 9), chance(i + 1, j + dj, k + dk, 9), a);
  return mix(mix(row(0, 0), row(1, 0), b), mix(row(0, 1), row(1, 1), b), c);
}
/** Whether a place holds an egg: few in the gaps, most in the heaps. */
export const holds = (cell: Cell): boolean => chance(...cell, 0) < 0.12 + 0.86 * between(thick(cell), 0.2, 0.8);
/** How far an egg stands from the middle of its place. */
const aside = (cell: Cell, i: 0 | 1 | 2) => (chance(...cell, i + 1) - 0.5) * 0.7;
/** The way from one egg to another. Taken apart so, it stays exact however far out they are. */
const way = (from: Cell, to: Cell): Vector => {
  const along = (i: 0 | 1 | 2) => (to[i] - from[i] + aside(to, i) - aside(from, i)) * CELL;
  return [along(0), along(1), along(2)];
};

export class Eggs {
  /** The place of the egg that is open. All that is drawn is measured from its middle. */
  home: Cell = [0, 0, 0];
  /** Whether the eye flies on. Then eggs come close before they fade. */
  flying = false;
  /** Whether the visitor has moved among them by hand. Then too eggs come close before they fade. */
  roaming = false;
  /** How far that has taken hold, from 0 to 1. */
  private swift = 0;
  private near: readonly { readonly cell: Cell; readonly at: Vector }[] = [];
  private known = '';
  /** Which places round the last middle hold an egg: 0 where not yet known, 1 for none, 2 for one. */
  private map: { readonly middle: Cell; readonly held: Uint8Array } | undefined;

  constructor() {
    while (!holds(this.home)) this.home = [this.home[0] + 1, 0, 0];
  }

  /** The eggs round the middle of the view, worked out afresh only when it has come to another place. */
  private round(eye: Eye): readonly { readonly cell: Cell; readonly at: Vector }[] {
    const { home } = this;
    const middle = ([0, 1, 2] as const).map((i) => home[i] + Math.round(eye.at[i] / CELL + aside(home, i))) as unknown as Cell;
    const key = [...home, ...middle].join();
    if (key === this.known) return this.near;
    this.known = key;
    const near: { cell: Cell; at: Vector }[] = [];
    // Only the places that have just come within reach are new.
    const [old, held] = [this.map, new Uint8Array(ACROSS ** 3)];
    const by = old ? [middle[0] - old.middle[0], middle[1] - old.middle[1], middle[2] - old.middle[2]] as const : undefined;
    const spot = (i: number, j: number, k: number) => ((i + REACH) * ACROSS + j + REACH) * ACROSS + k + REACH;
    const was = (i: number, j: number, k: number) => (old && Math.abs(i) <= REACH && Math.abs(j) <= REACH && Math.abs(k) <= REACH ? old.held[spot(i, j, k)] ?? 0 : 0);
    this.map = { middle, held };
    for (let i = -REACH; i <= REACH; i++) for (let j = -REACH; j <= REACH; j++) for (let k = -REACH; k <= REACH; k++) {
      if (i * i + j * j + k * k > REACH * REACH) continue;
      const cell: Cell = [middle[0] + i, middle[1] + j, middle[2] + k];
      const here = (by && was(i + by[0], j + by[1], k + by[2])) || (holds(cell) ? 2 : 1);
      held[spot(i, j, k)] = here;
      if (here === 2) near.push({ cell, at: way(home, cell) });
    }
    return this.near = near;
  }

  /** Half the width of the open egg, as a share of the narrower side of the free screen. */
  private share(eye: Eye): number {
    const { width, height, top, low, left } = eye.screen;
    return EGG / eye.far / eye.pixel / Math.min(width - left, height - top - low);
  }

  /** How far the view has gone over from the one open egg to the many, which all look alike, from 0 to 1. */
  many(eye: Eye): number {
    return 1 - between(this.share(eye), 0.17, 0.27);
  }

  /** The eggs that can be seen, the farthest first. */
  seen(eye: Eye): Egg[] {
    const { far, screen, pixel, place } = eye;
    const shown = between(far, EGG * 1.4, EGG * 3) * (1 - eye.scenes.vishnu);
    if (shown <= 0) return [];
    const many = this.many(eye);
    const { back, right, up } = eye.axes;
    const [x0, y0] = [(eye.aside + 1) * 0.5 * screen.width, (1 - eye.lens[2]) * 0.5 * screen.height];
    const open = eye.project([0, 0, 0]);
    const [close, clear] = [far * (0.5 - 0.36 * this.swift), far * (0.65 - 0.35 * this.swift)];
    const eggs: Egg[] = [];
    for (const { cell, at } of this.round(eye)) {
      const from: Vector = [at[0] - place[0], at[1] - place[1], at[2] - place[2]];
      const deep = -dot(from, back);
      const home = at[0] === 0 && at[1] === 0 && at[2] === 0;
      if (deep < (home ? far * 0.02 : close)) continue;
      const size = EGG / deep / pixel;
      const [x, y] = [x0 + dot(from, right) / deep / pixel, y0 - dot(from, up) / deep / pixel];
      if (x < -size || x > screen.width + size || y < -size || y > screen.height + size) continue;
      const off = Math.hypot(at[0] - eye.at[0], at[1] - eye.at[1], at[2] - eye.at[2]) / CELL;
      // Close to the open egg, one that stands between it and the eye gives way.
      const free = !home && open && deep < open.far ? Math.max(many, between(Math.hypot(x - open.x, y - open.y) - size, 0, (EGG / open.far / pixel) * 1.3)) : 1;
      const alpha = shown * (home ? many : free * (1 - between(off, REACH * 0.5, REACH * 0.9)) * between(deep, close, clear));
      if (home || alpha > 0.02) eggs.push({ cell, at, x, y, size, far: deep, alpha, open: home });
    }
    return eggs.sort((a, b) => b.far - a.far);
  }

  /** Goes over into flight, or out of it, bit by bit. Returns whether there is more to come. */
  step(): boolean {
    const [to, from] = [Number(this.flying || this.roaming), this.swift];
    this.swift = Math.abs(to - from) < 0.02 ? to : from + (to - from) * 0.12;
    return this.swift !== from;
  }

  /** The egg at or nearest a place on the screen, no farther from its edge than this many pixels. */
  nearest(eye: Eye, x: number, y: number, within: number): Egg | undefined {
    let [least, found]: [number, Egg | undefined] = [within, undefined];
    for (const egg of this.seen(eye)) {
      const gap = Math.max(0, Math.hypot(egg.x - x, egg.y - y) - egg.size);
      // What can hardly be seen is not what the visitor means. Where two overlap, the nearer to the eye is meant.
      if ((egg.alpha < 0.3 && !egg.open) || gap > least) continue;
      [least, found] = [gap, egg];
    }
    return found;
  }

  /** Whether the zoom is free at a place on the screen. It is not on an egg that already fills most of the view, since all there is in it lies at its middle. */
  free(eye: Eye, x: number, y: number): boolean {
    if (eye.far < EGG * 1.4 || eye.scenes.vishnu >= 0.5) return false;
    return this.share(eye) < 0.45 || !this.nearest(eye, x, y, 0)?.open;
  }

  /**
   * Zooms on a place among the eggs, and on nothing else. On an egg it goes into that egg. On a gap it goes on into the
   * gap, past the eggs beside it, for as long as one likes.
   */
  zoom(eye: Eye, x: number, y: number, by: number): void {
    const { far } = eye;
    const all = this.many(eye) === 1;
    const egg = by < 1 ? this.nearest(eye, x, y, 0) : undefined;
    // While the open egg is still seen as itself, it is left behind first.
    const apart = Math.min(Math.max(far, AHEAD), far / by);
    if (egg && (all || egg.open)) {
      this.enter(eye, egg);
      // The middle of the view comes to be as far as the egg.
      const deep = egg.far * by;
      eye.zoomOn(x, y, by, egg.far, deep > far ? far : Math.max(deep, far * by * by));
      return;
    }
    if (egg) eye.zoomOn(x, y, by, egg.far, apart);
    else if (by < 1) eye.zoomOn(x, y, by, far, far > AHEAD ? Math.max(AHEAD, far * by) : apart);
    else eye.zoomOn(x, y, by, far, far * by);
    this.settle(eye);
  }

  /** Makes another egg the open one. Nothing moves on the screen: only the point that all is measured from changes. */
  enter(eye: Eye, { cell }: { readonly cell: Cell }): void {
    const by = way(this.home, cell);
    eye.at = [eye.at[0] - by[0], eye.at[1] - by[1], eye.at[2] - by[2]];
    this.home = cell;
  }

  /** While the eye moves among them, the egg nearest the middle of the view becomes the one that would open. */
  settle(eye: Eye): void {
    if (this.many(eye) < 1) return;
    const off = (at: Vector) => Math.hypot(at[0] - eye.at[0], at[1] - eye.at[1], at[2] - eye.at[2]);
    let [least, found]: [number, { readonly cell: Cell } | undefined] = [off([0, 0, 0]) - CELL * 0.2, undefined];
    for (const egg of this.round(eye)) {
      if (off(egg.at) >= least) continue;
      [least, found] = [off(egg.at), egg];
    }
    if (found) this.enter(eye, found);
  }
}
