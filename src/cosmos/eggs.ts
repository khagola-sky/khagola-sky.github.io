/**
 * The eggs without number. The text says only that they are crores upon crores, drifting like dust (6.16.37, 10.87.41),
 * so their places are ours: a loose field without end or middle. Each is as large as the one that is open, and any can be entered.
 */
import type { Vector } from '../sky/frame.ts';
import type { Eye } from './eye.ts';
import { between } from './eye.ts';
import { CELL, EGG } from './measures.ts';

export type Cell = readonly [number, number, number];
export interface Egg { readonly cell: Cell; readonly at: Vector; readonly x: number; readonly y: number; /** Half its width in pixels. */ readonly size: number; readonly far: number; readonly alpha: number; readonly before: boolean }

/** How many places on each side of the middle of the view are looked at for eggs. */
const REACH = 6;

/** A number from 0 to 1 that is always the same for the same place. */
function chance([i, j, k]: Cell, salt: number): number {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(salt + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 15), 2654435761);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** About half the places hold an egg. */
const holds = (cell: Cell) => chance(cell, 0) < 0.55;
const placeOf = (cell: Cell): Vector => {
  const [x, y, z] = ([0, 1, 2] as const).map((i) => (cell[i] + (chance(cell, i + 1) - 0.5) * 0.7) * CELL);
  return [x ?? 0, y ?? 0, z ?? 0];
};

export class Eggs {
  /** The place of the egg that is open. All that is drawn is measured from its middle. */
  home: Cell = [0, 0, 0];

  constructor() {
    while (!holds(this.home)) this.home = [this.home[0] + 1, 0, 0];
  }

  /** The other eggs that can be seen, the farthest first. */
  seen(eye: Eye): Egg[] {
    const { far, screen } = eye;
    const shown = between(far, EGG * 1.4, EGG * 3) * (1 - eye.scenes.vishnu);
    if (shown <= 0) return [];
    const from = placeOf(this.home);
    const middle = eye.at.map((v, i) => Math.round((v + (from[i] ?? 0)) / CELL));
    const scale = (screen.height * 0.5) / eye.lens[1];
    const open = eye.project([0, 0, 0]);
    const eggs: Egg[] = [];
    for (let i = -REACH; i <= REACH; i++) for (let j = -REACH; j <= REACH; j++) for (let k = -REACH; k <= REACH; k++) {
      const cell: Cell = [(middle[0] ?? 0) + i, (middle[1] ?? 0) + j, (middle[2] ?? 0) + k];
      if (!holds(cell) || cell.every((v, n) => v === this.home[n])) continue;
      const place = placeOf(cell);
      const at: Vector = [place[0] - from[0], place[1] - from[1], place[2] - from[2]];
      const dot = eye.project(at);
      if (!dot) continue;
      const size = (EGG / dot.far) * scale;
      if (dot.x < -size || dot.x > screen.width + size || dot.y < -size || dot.y > screen.height + size) continue;
      const off = Math.hypot(at[0] - eye.at[0], at[1] - eye.at[1], at[2] - eye.at[2]) / CELL;
      const before = open !== undefined && dot.far < open.far;
      // One that stands between the eye and the open egg gives way, and so does one right at the eye.
      const aside = before ? between(Math.hypot(dot.x - open.x, dot.y - open.y) - size, 0, (EGG / open.far) * scale * 1.3) : 1;
      const alpha = shown * aside * (1 - between(off, REACH * 0.55, REACH * 0.92)) * between(dot.far, far * 0.5, far * 0.65);
      if (alpha > 0.02) eggs.push({ cell, at, ...dot, size, alpha, before });
    }
    return eggs.sort((a, b) => b.far - a.far);
  }

  /** The egg at or nearest a place on the screen, no farther from its edge than this many pixels. Undefined for the open one or none. */
  nearest(eye: Eye, x: number, y: number, within: number): Egg | undefined {
    const gap = (egg: { x: number; y: number; size: number }) => Math.hypot(egg.x - x, egg.y - y) - egg.size;
    const open = eye.project([0, 0, 0]);
    let least = Math.min(within, open ? gap({ ...open, size: (EGG / open.far / eye.lens[1]) * eye.screen.height * 0.5 }) : Infinity);
    let found: Egg | undefined;
    for (const egg of this.seen(eye)) {
      // What can hardly be seen is not what the visitor means.
      if (egg.alpha < 0.3 || gap(egg) >= least) continue;
      least = gap(egg);
      found = egg;
    }
    return found;
  }

  /** Makes another egg the open one. Nothing moves on the screen: only the point that all is measured from changes. */
  enter(eye: Eye, { cell, at }: Egg): void {
    eye.at = [eye.at[0] - at[0], eye.at[1] - at[1], eye.at[2] - at[2]];
    this.home = cell;
  }
}
