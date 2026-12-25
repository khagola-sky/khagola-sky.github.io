import type { Method } from '../engine/index.ts';
import { nakshatraAt, nakshatraEnd, tithiAt, tithiEnd } from '../engine/index.ts';
import { clock, day, offsetAt, toMinute } from './format.ts';
import { nakshatraName, tithiName } from './names.ts';
import { digits, t as text } from './text.ts';

const HOUR = 3_600_000;
const PX_PER_HOUR = 15;
const MS_PER_PX = HOUR / PX_PER_HOUR;
/** Height of the hours at the top. The two lanes share the rest. */
const RULE = 24;

// Text on a canvas does not follow the style sheet. The Bengali fonts are fetched only where Bengali is drawn.
const DISPLAY = '17px "Tiro Devanagari Sanskrit", "Tiro Bangla", serif';
const SMALL = '12px Mukta, "Hind Siliguri", sans-serif';

const DAY = { leaf: '#ecdcb6', later: '#e2cd9f', ink: '#2a1c12', name: '#2a1c12', soft: 'rgba(43, 26, 15, 0.8)', faint: 'rgba(43, 26, 15, 0.42)', mark: '#b23420' };
const NIGHT = { leaf: '#1c110b', later: '#2a1911', ink: '#e6d3b3', name: '#f0866c', soft: 'rgba(230, 211, 179, 0.8)', faint: 'rgba(230, 211, 179, 0.36)', mark: '#ff6a47' };

export type Kind = 'tithi' | 'nakshatra';

export interface Segment {
  readonly kind: Kind;
  readonly number: number;
  readonly start: number;
  readonly end: number;
}

const LANES = [
  { kind: 'tithi', at: tithiAt, end: tithiEnd, name: tithiName },
  { kind: 'nakshatra', at: nakshatraAt, end: nakshatraEnd, name: nakshatraName },
] as const;

export interface TapeEvents {
  /** The visitor moved the tape to this time, or asked for now. */
  readonly time: (instant: number | undefined) => void;
  /** The visitor tapped a tithi or nakshatra. */
  readonly chosen: (segment: Segment) => void;
}

/**
 * The time scrubber: a strip like a palm-leaf page, marked with hours, and with
 * the tithis and the Moon's nakshatras at their computed lengths. Drag it, use
 * the arrow keys, or tap a part of it.
 */
export class Tape {
  private readonly context: CanvasRenderingContext2D;
  private segments: Segment[][] = [];
  private segmentsMethod: Method | undefined;
  private instant = 0;
  private velocity = 0;
  private lastMove = 0;
  private lastStep = 0;
  private lastX: number | undefined;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly calm: () => boolean,
    private readonly events: TapeEvents,
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No 2D canvas.');
    this.context = context;

    let tap: { x: number; time: number } | undefined;
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      this.lastX = e.clientX;
      // A touch that stops a running tape is not a tap.
      tap = Math.abs(this.velocity) < 0.01 ? { x: e.clientX, time: e.timeStamp } : undefined;
      this.velocity = 0;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.lastX === undefined) return;
      // Hold still until the finger has clearly moved, so that a tap does not shift the time.
      if (tap && Math.abs(e.clientX - tap.x) < 6) return;
      tap = undefined;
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
        if (this.velocity !== 0) this.events.time(this.instant);
        if (type === 'pointerup' && tap && e.timeStamp - tap.time < 500) {
          const box = canvas.getBoundingClientRect();
          this.choose(e.clientX - box.left, e.clientY - box.top);
        }
        tap = undefined;
      });
    }
    canvas.addEventListener('keydown', (e) => {
      const minutes: Record<string, number> = {
        ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10, PageDown: -1440, PageUp: 1440,
      };
      const step = minutes[e.key];
      if (step === undefined && e.key !== 'Home' && e.key !== 'Enter') return;
      e.preventDefault();
      this.velocity = 0;
      if (e.key === 'Enter') this.choose(canvas.clientWidth / 2, RULE);
      else if (step === undefined) this.events.time(undefined);
      else this.shift(step * 60_000);
    });
  }

  private shift(ms: number): void {
    // Kept here as well, because several moves can arrive before the next draw.
    this.instant += ms;
    this.events.time(this.instant);
  }

  private choose(x: number, y: number): void {
    const t = this.instant + (x - this.canvas.clientWidth / 2) * MS_PER_PX;
    const lane = this.segments[y < RULE + (this.canvas.clientHeight - RULE) / 2 ? 0 : 1];
    const segment = lane?.find((s) => s.start <= t && t < s.end);
    if (segment) this.events.chosen(segment);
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

  private list(from: number, to: number, method: Method): readonly (readonly Segment[])[] {
    const covers = (lane: readonly Segment[]) => {
      const [first, last] = [lane[0], lane[lane.length - 1]];
      return first !== undefined && last !== undefined && first.start <= from && last.end >= to;
    };
    if (this.segmentsMethod === method && this.segments.length > 0 && this.segments.every(covers)) return this.segments;
    // Start well before the visible part, so that a drag seldom needs a new list.
    this.segments = LANES.map(({ kind, at, end }) => {
      const lane: Segment[] = [];
      let start = end(from - 60 * HOUR, method);
      while (start < to + 60 * HOUR) {
        const next = end(start, method);
        lane.push({ kind, number: at(start, method).number, start, end: next });
        start = next;
      }
      return lane;
    });
    this.segmentsMethod = method;
    return this.segments;
  }

  draw(instant: number, method: Method, dark: boolean): void {
    this.instant = instant;
    const { canvas, context: c } = this;
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (width === 0) return;
    const colors = dark ? NIGHT : DAY;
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
    const laneHeight = (height - RULE) / LANES.length;

    c.fillStyle = colors.leaf;
    c.fillRect(0, 0, width, height);
    c.textBaseline = 'middle';

    this.list(from, to, method).forEach((segments, i) => {
      const top = RULE + i * laneHeight;
      const visible = segments.filter((s) => s.end > from && s.start < to);
      for (const s of visible) {
        const [left, right] = [x(s.start), x(s.end)];
        // The two lanes are shaded in opposite steps, so that they read apart.
        if ((s.number + i) % 2 === 0) {
          c.fillStyle = colors.later;
          c.fillRect(left, top, right - left, laneHeight);
        }
        const name = LANES[i]?.name(s.number) ?? '';
        const times = text('{0} to {1}', clock(toMinute(s.start)), clock(toMinute(s.end)));
        c.save();
        c.beginPath();
        c.rect(left, top, right - left, laneHeight);
        c.clip();
        c.textAlign = 'left';
        c.font = DISPLAY;
        const nameWidth = c.measureText(name).width;
        c.font = SMALL;
        const both = nameWidth + 9 + c.measureText(times).width;
        // Keep the text in view while any good part of its segment is.
        const at = Math.max(left + 10, Math.min(Math.max(left, 0) + 10, right - 10 - both));
        c.fillStyle = colors.soft;
        c.fillText(times, at + nameWidth + 9, top + laneHeight / 2 + 1);
        c.fillStyle = colors.name;
        c.font = DISPLAY;
        c.fillText(name, at, top + laneHeight / 2);
        c.restore();
      }
      c.fillStyle = colors.ink;
      for (const s of visible) c.fillRect(Math.round(x(s.end)), top, 1.5, laneHeight);
      c.fillStyle = colors.faint;
      c.fillRect(0, top - 0.5, width, 1);
    });

    // Hours, in the time zone shown.
    const offset = -offsetAt(instant);
    c.textAlign = 'center';
    for (let t = Math.ceil((from - HOUR - offset) / HOUR) * HOUR + offset; t <= to + HOUR; t += HOUR) {
      const hour = new Date(t - offset).getUTCHours();
      const major = hour % 6 === 0;
      c.fillStyle = major ? colors.ink : colors.faint;
      c.fillRect(Math.round(x(t)), RULE - (major ? 6 : 4), 1, major ? 6 : 4);
      if (!major) continue;
      c.font = `${hour === 0 ? '600 ' : ''}${SMALL}`;
      c.fillText(hour === 0 ? day(t) : digits(`${String(hour).padStart(2, '0')}:00`), x(t), 10);
    }

    c.fillStyle = colors.mark;
    c.fillRect(middle - 1, 0, 2, height);
    c.beginPath();
    c.moveTo(middle - 7, 0);
    c.lineTo(middle + 7, 0);
    c.lineTo(middle, 9);
    c.fill();
  }
}
