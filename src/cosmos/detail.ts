/** Frames that take longer than this, in milliseconds, are felt under the finger. */
const SLOW = 22;
/** What a frame should take. */
const AIM = 14;
/** Frames to judge by, and good ones in a row before more detail is tried. */
const ENOUGH = 4;
const SURE = 40;
/** Fewer points than this to a pixel of the page look coarse even in movement. */
const LEAST = 0.8;
const FIRST = 1.25;

/** Finds how much detail this device can draw while the picture moves. It learns within a few frames, since views differ much in work. */
export class Detail {
  private now = FIRST;
  private good = 0;
  /** What was found too much, and how many good frames ago. */
  private most = Infinity;
  private gaps: number[] = [];

  /** Points to a pixel of the page, on a screen that has so many. */
  of(screen: number): number {
    return Math.min(this.now, screen);
  }

  /** Call with the time from one drawn frame of a movement to the next. */
  took(gap: number, screen: number): void {
    this.gaps.push(gap);
    if (gap <= SLOW) this.good++;
    if (this.gaps.length < ENOUGH) return;
    // Not the longest, so that one hiccup does not count.
    const middle = this.gaps.sort((a, b) => a - b)[ENOUGH - 2] ?? 0;
    this.gaps = [];
    if (middle > SLOW) {
      this.most = this.now;
      this.good = 0;
      this.now = Math.max(LEAST, Math.min(this.now, screen) * Math.max(0.6, Math.sqrt(AIM / middle)));
    } else if (this.good >= SURE && this.now < screen) {
      // Another view may be easier, so what was too much once is tried again after a while.
      if (this.now * 1.15 < this.most || this.good >= SURE * 8) {
        this.now *= 1.15;
        this.good = 0;
      }
    }
  }
}
