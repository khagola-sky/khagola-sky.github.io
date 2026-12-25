/** Slower than this, in milliseconds a frame, the sky is drawn with fewer pixels. 33 is 30 frames a second. */
const SLOW = 36;
/** Frames to judge by. */
const ENOUGH = 12;
/** Longer gaps are pauses, not slow drawing. */
const PAUSE = 400;

const STEPS = [2, 1.5, 1.15, 0.85];

/** Finds the sharpest picture that this device can draw smoothly. It only ever steps down. */
export class Pace {
  private step = 0;
  private last: number | undefined;
  private times: number[] = [];

  /** The most device pixels to draw for each CSS pixel. */
  get limit(): number {
    return STEPS[this.step] ?? 1;
  }

  /** Call once for every frame drawn, saying whether another follows straight after. Returns whether the limit changed. */
  frame(now: number, moving: boolean, screen: number): boolean {
    const gap = this.last === undefined ? Infinity : now - this.last;
    this.last = moving ? now : undefined;
    if (gap > PAUSE) return false;
    this.times.push(gap);
    if (this.times.length < ENOUGH) return false;
    // The middle value, so that one hiccup does not count.
    const middle = this.times.sort((a, b) => a - b)[ENOUGH / 2] ?? 0;
    this.times = [];
    if (middle <= SLOW) return false;
    // Steps above what the screen has would change nothing.
    let next = this.step + 1;
    while (next < STEPS.length && (STEPS[next] ?? 0) >= screen) next++;
    if (next >= STEPS.length) return false;
    this.step = next;
    return true;
  }
}
