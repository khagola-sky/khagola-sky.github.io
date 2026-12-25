import type { Method } from '../engine/index.ts';
import { tithiAt, tithiEnd, tithiName } from '../engine/index.ts';
import { clock, day, toMinute } from './format.ts';

const HOUR = 3_600_000;
const PX_PER_HOUR = 15;
const MS_PER_PX = HOUR / PX_PER_HOUR;

const LEAF = '#dcc391';
const LEAF_LATER = '#d2b67f';
const INK = '#2b1a0f';
const FAINT = 'rgba(43, 26, 15, 0.42)';
const VERMILION = '#c23a22';

interface Segment {
  readonly start: number;
  readonly end: number;
  readonly number: number;
}

/**
 * The time scrubber: a strip like a palm-leaf page, marked with hours and with
 * the tithis at their computed lengths. Drag it, or use the arrow keys.
 */
export class Tape {
  private readonly context: CanvasRenderingContext2D;
  private segments: Segment[] = [];
  private segmentsMethod: Method | undefined;
  private instant = 0;
  private velocity = 0;
  private lastMove = 0;
  private lastStep = 0;
  private lastX: number | undefined;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly calm: () => boolean,
    /** Called with a new time when the visitor moves the tape, or undefined for "now". */
    private readonly onTime: (instant: number | undefined) => void,
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No 2D canvas.');
    this.context = context;

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      this.lastX = e.clientX;
      this.velocity = 0;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.lastX === undefined) return;
      const dx = e.clientX - this.lastX;
      if (dx === 0) return;
      this.lastX = e.clientX;
      const elapsed = Math.max(1, e.timeStamp - this.lastMove);
      this.lastMove = e.timeStamp;
      this.velocity = dx / elapsed;
      this.shift(-dx * MS_PER_PX);
    });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      canvas.addEventListener(type, (e) => {
        if (this.lastX === undefined) return;
        this.lastX = undefined;
        if (type === 'pointercancel' || this.calm() || e.timeStamp - this.lastMove > 60) this.velocity = 0;
        this.lastStep = performance.now();
        if (this.velocity !== 0) this.onTime(this.instant);
      });
    }
    canvas.addEventListener('keydown', (e) => {
      const minutes: Record<string, number> = {
        ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10, PageDown: -1440, PageUp: 1440,
      };
      const step = minutes[e.key];
      if (step === undefined && e.key !== 'Home') return;
      e.preventDefault();
      this.velocity = 0;
      if (step === undefined) this.onTime(undefined);
      else this.shift(step * 60_000);
    });
  }

  private shift(ms: number): void {
    // Kept here as well, because several moves can arrive before the next draw.
    this.instant += ms;
    this.onTime(this.instant);
  }

  stop(): void {
    this.velocity = 0;
  }

  /** Lets a flicked tape run on. Returns true while it is still moving. */
  step(now: number): boolean {
    if (this.lastX !== undefined || Math.abs(this.velocity) < 0.01) return false;
    const elapsed = Math.max(0, Math.min(50, now - this.lastStep));
    this.lastStep = now;
    this.velocity *= Math.exp(-elapsed / 320);
    if (elapsed > 0) this.shift(-this.velocity * elapsed * MS_PER_PX);
    return true;
  }

  private tithis(from: number, to: number, method: Method): readonly Segment[] {
    const first = this.segments[0];
    const last = this.segments.at(-1);
    if (this.segmentsMethod === method && first && last && first.start <= from && last.end >= to) return this.segments;
    // Start well before the visible part, so that a drag seldom needs a new list.
    const segments: Segment[] = [];
    let t = tithiEnd(from - 60 * HOUR, method);
    while (t < to + 60 * HOUR) {
      const end = tithiEnd(t, method);
      segments.push({ start: t, end, number: tithiAt(t, method).number });
      t = end;
    }
    this.segments = segments;
    this.segmentsMethod = method;
    return segments;
  }

  draw(instant: number, method: Method): void {
    this.instant = instant;
    const { canvas, context: c } = this;
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (width === 0) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const middle = width / 2;
    const x = (t: number) => middle + (t - instant) / MS_PER_PX;
    const from = instant - middle * MS_PER_PX;
    const to = instant + middle * MS_PER_PX;
    const rule = 25;

    c.fillStyle = LEAF;
    c.fillRect(0, 0, width, height);
    c.textBaseline = 'middle';

    const segments = this.tithis(from, to, method);
    for (const s of segments) {
      const [left, right] = [x(s.start), x(s.end)];
      if (right < 0 || left > width) continue;
      if (s.number % 2 === 0) {
        c.fillStyle = LEAF_LATER;
        c.fillRect(left, rule, right - left, height - rule);
      }
      c.fillStyle = INK;
      // Keep the name in view while any good part of its tithi is.
      const [a, b] = [Math.max(left, 0) + 12, Math.min(right, width) - 12];
      c.save();
      c.beginPath();
      c.rect(left, rule, right - left, height - rule);
      c.clip();
      c.textAlign = 'left';
      c.font = '18px "Tiro Devanagari Sanskrit", serif';
      const name = tithiName(s.number);
      const at = Math.max(left + 12, Math.min(a, b - c.measureText(name).width));
      c.fillText(name, at, rule + 18);
      c.font = '12px Mukta, sans-serif';
      c.fillText(`ends ${clock(toMinute(s.end))}`, at, rule + 37);
      c.restore();
    }

    c.fillStyle = INK;
    for (const s of segments) c.fillRect(Math.round(x(s.end)), rule, 1.5, height - rule);

    // Hours, in the device's time zone.
    c.fillStyle = FAINT;
    c.fillRect(0, rule - 0.5, width, 1);
    const offset = new Date(instant).getTimezoneOffset() * 60_000;
    c.textAlign = 'center';
    for (let t = Math.ceil((from - HOUR - offset) / HOUR) * HOUR + offset; t <= to + HOUR; t += HOUR) {
      const hour = new Date(t).getHours();
      const major = hour % 6 === 0;
      c.fillStyle = major ? INK : FAINT;
      c.fillRect(Math.round(x(t)), rule - (major ? 7 : 4), 1, major ? 7 : 4);
      if (!major) continue;
      c.font = `${hour === 0 ? '600 ' : ''}12px Mukta, sans-serif`;
      c.fillText(hour === 0 ? day(t) : `${String(hour).padStart(2, '0')}:00`, x(t), 10);
    }

    c.fillStyle = VERMILION;
    c.fillRect(middle - 1, 0, 2, height);
    c.beginPath();
    c.moveTo(middle - 7, 0);
    c.lineTo(middle + 7, 0);
    c.lineTo(middle, 9);
    c.fill();
  }
}
