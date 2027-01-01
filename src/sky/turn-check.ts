/**
 * Finds how far a compass goes wrong, from one slow turn all the way round. Metal in and on the phone pulls
 * the needle one way or another as the phone turns, while its own sense of turning is not touched by that. So
 * the two drift apart and together again, and the largest gap is the compass's error. An error that is the
 * same all round cannot be found in this way.
 */
import type { Comparison } from './motion.ts';

export const PARTS = 12;
/** Faster than this, in degrees a second, the compass lags behind. */
const FASTEST = 75;
/** Once round, and a little over, to see what the phone's own sense has drifted by. */
const OVER = 15;
const ROUND = 360 + OVER;

const half = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;

export type Hint = 'level' | 'slow';

export class TurnCheck {
  /** Which parts of the circle were seen, by the phone's own zero. */
  readonly seen: boolean[] = Array.from({ length: PARTS }, () => false);
  /** Which part the phone is in now. */
  part = 0;
  hint: Hint | undefined;
  /** In degrees, once the turn is done. */
  result: number | undefined;
  private last: { readonly bearing: number; readonly at: number } | undefined;
  private turned = 0;
  private reach: [least: number, most: number] = [0, 0];
  private first = 0;
  private readonly samples: { readonly turned: number; readonly part: number; readonly gap: number }[] = [];

  add({ bearing, offset, level, at }: Comparison): void {
    if (this.result !== undefined) return;
    const { last } = this;
    this.last = { bearing, at };
    const step = last ? half(bearing - last.bearing) : 0;
    this.turned += step;
    this.part = Math.floor((((bearing % 360) + 360) % 360) / (360 / PARTS)) % PARTS;
    this.hint = !level ? 'level' : last && Math.abs(step) > (FASTEST * Math.max(1, at - last.at)) / 1000 ? 'slow' : undefined;
    if (this.hint) return;
    if (this.samples.length === 0) {
      this.first = offset;
      this.reach = [this.turned, this.turned];
    }
    this.reach = [Math.min(this.reach[0], this.turned), Math.max(this.reach[1], this.turned)];
    this.samples.push({ turned: this.turned, part: this.part, gap: half(offset - this.first) });
    this.seen[this.part] = true;
    if (this.reach[1] - this.reach[0] >= ROUND && this.seen.every(Boolean)) this.result = this.error();
  }

  private error(): number {
    const [least, most] = this.reach;
    // The same directions, a whole turn apart. What differs there is drift.
    const gaps = (from: number, to: number) => this.samples.filter((s) => s.turned >= from && s.turned <= to).map((s) => s.gap);
    const [start, end] = [gaps(least, most - 360), gaps(least + 360, most)];
    const drift = start.length && end.length ? (mean(end) - mean(start)) / 360 : 0;
    const parts = this.seen.map((_, part) => mean(this.samples.filter((s) => s.part === part).map((s) => s.gap - drift * s.turned)));
    const middle = mean(parts);
    return Math.max(...parts.map((gap) => Math.abs(gap - middle)));
  }
}
