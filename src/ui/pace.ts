/** Slower than this, in milliseconds a frame, the sky is drawn with fewer pixels. 33 is 30 frames a second. */
const SLOW = 36;
/** Quick enough to try more pixels again. */
const QUICK = 21;
/** Frames to judge by, and how many quick judgements in a row it takes to step up. */
const ENOUGH = 12;
const SURE = 4;
/** The first frames wait for the graphics to be made ready, and say nothing of the drawing. */
const WARMING = 20;
/** Longer gaps are pauses, not slow drawing. */
const PAUSE = 400;
/** Frames closer together than this are movement. */
export const SETTLED = 250;

const STEPS = [2, 1.5, 1.15, 0.85];
/** With fewer pixels than this the picture looks made of blocks. A screen with few of its own can spare none. */
const LEAST = 1.15;

/** Finds the sharpest picture that this device can draw smoothly while it moves. Standing still, it is always the sharpest. */
export class Pace {
  private step = 0;
  /** The sharpest step not yet found too slow twice. */
  private best = 0;
  private readonly failed: number[] = [];
  private still = false;
  private quick = 0;
  private warming = WARMING;
  private last: number | undefined;
  private drawn = -Infinity;
  private times: number[] = [];

  /** The most device pixels to draw for each CSS pixel. */
  get limit(): number {
    return (this.still ? STEPS[0] : STEPS[this.step]) ?? 1;
  }

  /** Call before drawing a frame. Returns whether the limit changed because the picture began to move. */
  begin(now: number): boolean {
    const moving = now - this.drawn < SETTLED;
    this.drawn = now;
    if (!this.still || !moving) return false;
    this.still = false;
    return this.step > 0;
  }

  /** Call when nothing has been drawn for a while. Returns whether there is a sharper picture to draw. */
  settle(): boolean {
    if (this.still || this.step === 0) return false;
    this.still = true;
    this.drawn = -Infinity;
    return true;
  }

  /** Call once for every frame drawn, saying whether another follows straight after. Returns whether the limit changed. */
  frame(now: number, moving: boolean, screen: number): boolean {
    const gap = this.last === undefined ? Infinity : now - this.last;
    this.last = moving ? now : undefined;
    if (gap > PAUSE) return false;
    if (this.warming > 0) {
      this.warming--;
      return false;
    }
    this.times.push(gap);
    if (this.times.length < ENOUGH) return false;
    // The middle value, so that one hiccup does not count.
    const middle = this.times.sort((a, b) => a - b)[ENOUGH / 2] ?? 0;
    this.times = [];
    this.quick = middle <= QUICK ? this.quick + 1 : 0;
    const before = this.limit;
    if (middle > SLOW) this.down(screen);
    else if (this.quick >= SURE && this.step > this.best) {
      this.quick = 0;
      this.step--;
    }
    return this.limit !== before;
  }

  private down(screen: number): void {
    // Steps above what the screen has would change nothing.
    let next = this.step + 1;
    while (next < STEPS.length && (STEPS[next] ?? 0) >= screen) next++;
    if (next >= STEPS.length || (STEPS[next] ?? 0) < Math.min(LEAST, screen * 0.8)) return;
    this.failed[this.step] = (this.failed[this.step] ?? 0) + 1;
    if ((this.failed[this.step] ?? 0) >= 2) this.best = next;
    this.step = next;
  }
}
