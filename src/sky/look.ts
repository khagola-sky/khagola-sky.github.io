import type { Direction } from './frame.ts';

const RAD = Math.PI / 180;
const MIN_FOV = 12;
/** The most of the sky that can be seen at once, unless a camera's picture sets another limit. */
export const MAX_FOV = 105;
const GLIDE_MS = 900;

const clamp = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));

/** Where the visitor is looking: drag, pinch, wheel and arrow keys, with a glide to a target. */
export class Look {
  azimuth = 180;
  altitude = 25;
  fov = 70;
  /** How far the view is tipped clockwise. Only the phone's own motion tips it. */
  roll = 0;
  /** Set while the phone's motion turns the view. It is told of sliding, in degrees, and answers whether sliding up counts too. */
  nudged: ((sideways: number, up: number) => boolean) | undefined;
  widest = MAX_FOV;
  private levelled = 0;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private velocity = { x: 0, y: 0 };
  private lastMove = 0;
  private lastStep = 0;
  /** Called when the sky is as wide as it goes and the visitor, in a new pinch, still pulls outwards. */
  onward: (() => void) | undefined;
  /** How much further this pinch has pulled, or undefined when it did not start at the widest. */
  private pull: number | undefined;
  private glide: { from: Direction & { fov: number }; to: Direction & { fov: number }; start: number } | undefined;

  constructor(
    private readonly element: HTMLElement,
    private readonly calm: () => boolean,
    private readonly changed: () => void,
    private readonly tapped: (x: number, y: number) => void,
  ) {
    let tap: { x: number; y: number; time: number } | undefined;
    let tappedAt: { x: number; y: number } | undefined;
    element.addEventListener('pointerdown', (e) => {
      tap = this.pointers.size === 0 ? { x: e.clientX, y: e.clientY, time: e.timeStamp } : undefined;
      element.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.pull = this.pointers.size === 2 && this.fov >= MAX_FOV - 0.5 ? 1 : undefined;
      this.velocity = { x: 0, y: 0 };
      this.glide = undefined;
    });
    element.addEventListener('pointermove', (e) => { this.move(e); });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      element.addEventListener(type, (e) => {
        this.release(e, type === 'pointerup');
        const still = tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8 && e.timeStamp - tap.time < 350;
        tap = undefined;
        tappedAt = still && type === 'pointerup' ? { x: e.clientX, y: e.clientY } : undefined;
      });
    }
    // The browser sends the click last, to whatever is under the finger by then. Answering any sooner
    // would let a card slide in between, and its buttons take the click.
    element.addEventListener('click', () => {
      if (!tappedAt) return;
      const box = element.getBoundingClientRect();
      this.tapped(tappedAt.x - box.left, tappedAt.y - box.top);
      tappedAt = undefined;
    });
    element.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(Math.exp(clamp(e.deltaY, -100, 100) * 0.0022));
    }, { passive: false });
    element.addEventListener('keydown', (e) => { this.key(e); });
  }

  /** Degrees per CSS pixel at the middle of the view. */
  private get scale(): number {
    return this.fov / this.element.clientHeight;
  }

  private turn(dx: number, dy: number): void {
    const sideways = (-dx * this.scale) / Math.max(0.25, Math.cos(this.altitude * RAD));
    this.azimuth = (this.azimuth + sideways + 720) % 360;
    if (this.nudged && !this.nudged(sideways, dy * this.scale)) return;
    this.altitude = clamp(this.altitude + dy * this.scale, -89, 89);
  }

  private zoom(factor: number): void {
    this.fov = clamp(this.fov * factor, MIN_FOV, this.widest);
    this.changed();
  }

  private move(e: PointerEvent): void {
    const before = this.pointers.get(e.pointerId);
    if (!before) return;
    const after = { x: e.clientX, y: e.clientY };
    const other = [...this.pointers].find(([id]) => id !== e.pointerId)?.[1];
    this.pointers.set(e.pointerId, after);
    const [dx, dy] = [after.x - before.x, after.y - before.y];
    if (other) {
      const distance = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y));
      // A pinch only zooms while the phone turns the view, or it would spoil what was lined up.
      if (!this.nudged) this.turn(dx / 2, dy / 2);
      const wider = distance(before) / distance(after);
      this.zoom(wider);
      if (this.pull !== undefined) {
        this.pull *= wider;
        if (this.pull > 1.7) {
          this.pull = undefined;
          this.pointers.clear();
          this.onward?.();
        }
      }
      return;
    }
    this.turn(dx, dy);
    const elapsed = Math.max(1, e.timeStamp - this.lastMove);
    this.lastMove = e.timeStamp;
    this.velocity = this.nudged ? { x: 0, y: 0 } : { x: dx / elapsed, y: dy / elapsed };
    this.changed();
  }

  private release(e: PointerEvent, coast: boolean): void {
    this.pointers.delete(e.pointerId);
    if (!coast || this.pointers.size > 0 || this.calm() || e.timeStamp - this.lastMove > 60) {
      this.velocity = { x: 0, y: 0 };
    }
    this.lastStep = performance.now();
    this.changed();
  }

  private key(e: KeyboardEvent): void {
    const step = 60;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => { this.turn(step, 0); },
      ArrowRight: () => { this.turn(-step, 0); },
      ArrowUp: () => { this.turn(0, step); },
      ArrowDown: () => { this.turn(0, -step); },
      '+': () => { this.zoom(0.85); },
      '=': () => { this.zoom(0.85); },
      '-': () => { this.zoom(1 / 0.85); },
    };
    const act = moves[e.key];
    if (!act || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    this.glide = undefined;
    act();
    this.changed();
  }

  /** Faces where the phone points. Called while a frame is being drawn. */
  follow({ azimuth, altitude, roll }: Direction & { readonly roll: number }): void {
    this.glide = undefined;
    // Straight up there is no telling left from right.
    Object.assign(this, { azimuth, altitude: clamp(altitude, -89.9, 89.9), roll });
  }

  /** Turns to a direction, and zooms if given a field of view. The phone's motion comes first. */
  goTo(target: Direction, fov = this.fov): void {
    if (this.nudged) return;
    this.velocity = { x: 0, y: 0 };
    const to = { azimuth: target.azimuth, altitude: clamp(target.altitude, -80, 80), fov: clamp(fov, MIN_FOV, MAX_FOV) };
    if (this.calm()) {
      Object.assign(this, to);
    } else {
      this.glide = { from: { azimuth: this.azimuth, altitude: this.altitude, fov: this.fov }, to, start: performance.now() };
    }
    this.changed();
  }

  /** Advances any movement. Returns true while there is more to come. */
  step(now: number): boolean {
    const tipped = this.level(now);
    return this.travel(now) || tipped;
  }

  /** Once the motion lets go, the view comes level again. */
  private level(now: number): boolean {
    const elapsed = clamp(now - this.levelled, 0, 50);
    this.levelled = now;
    if (this.nudged || this.roll === 0) return false;
    this.roll *= this.calm() ? 0 : Math.exp(-elapsed / 160);
    if (Math.abs(this.roll) < 0.05) this.roll = 0;
    return this.roll !== 0;
  }

  private travel(now: number): boolean {
    if (this.glide) {
      const { from, to, start } = this.glide;
      const t = clamp((now - start) / GLIDE_MS, 0, 1);
      const eased = t * t * (3 - 2 * t);
      const swing = ((to.azimuth - from.azimuth + 540) % 360) - 180;
      this.azimuth = (from.azimuth + swing * eased + 360) % 360;
      this.altitude = from.altitude + (to.altitude - from.altitude) * eased;
      this.fov = from.fov * (to.fov / from.fov) ** eased;
      if (t === 1) this.glide = undefined;
      return t < 1;
    }
    if (this.pointers.size > 0 || Math.hypot(this.velocity.x, this.velocity.y) < 0.01) return false;
    const elapsed = clamp(now - this.lastStep, 0, 50);
    this.lastStep = now;
    this.turn(this.velocity.x * elapsed, this.velocity.y * elapsed);
    const slow = Math.exp(-elapsed / 260);
    this.velocity = { x: this.velocity.x * slow, y: this.velocity.y * slow };
    return true;
  }
}
