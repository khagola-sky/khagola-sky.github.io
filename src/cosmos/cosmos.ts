/**
 * The world of Srimad-Bhagavatam, Canto 5, as a view of its own over the sky.
 * It is fetched only when opened. Nothing in it is reckoned by the Surya Siddhanta.
 */
import './cosmos.css';
import { closeDialog, showDialog } from '../ui/dialog.ts';
import { bengali, t } from '../ui/text.ts';
import type { CardId } from './cards.ts';
import { CARDS } from './cards.ts';
import { Detail } from './detail.ts';
import type { Shown } from './drawing.ts';
import { Drawing } from './drawing.ts';
import type { Screen, Stand } from './eye.ts';
import { Eye } from './eye.ts';
import { Eggs } from './eggs.ts';
import type { Egg } from './eggs.ts';
import { CELL, EGG, GOLD, hoursAt, JAMBUDVIPA, LAYERS, LOKALOKA, RINGS, SHELL, sunBearing } from './measures.ts';
import { LIST } from './list.ts';
import type { Values } from './plate.ts';
import { Plate } from './plate.ts';
import { closer, nearestStop, STOPS } from './stops.ts';
import { measures } from './table.ts';

export interface Host {
  /** The longitude of the place in use, for the hour there. */
  readonly longitude: () => number;
  readonly instant: () => number;
  readonly calm: () => boolean;
  readonly closed: () => void;
}

const DAY = 86_400_000;
const TIP = t('Tap a name to read about it. Drag to turn. Pinch to go in or out.');
/** While a day passes, one second shows two hours. */
const PLAY_SPEED = 7200;
/** Flying among the eggs, about one is passed each second. */
const FLIGHT = CELL / 1100;

type Attributes = Readonly<Record<string, string>>;
function make<K extends keyof HTMLElementTagNameMap>(tag: K, id: string, attributes: Attributes = {}, ...content: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (id) element.id = id;
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...content);
  return element;
}
function icon(path: string): SVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', path);
  svg.append(line);
  return svg;
}

export class Cosmos {
  private readonly eye = new Eye();
  private readonly eggs = new Eggs();
  private readonly detail = new Detail();
  private readonly ground = make('canvas', 'cosmos-ground', { 'aria-hidden': 'true' });
  private readonly sheet = make('canvas', 'cosmos-names', {
    tabindex: '0', role: 'img',
    'aria-label': t('The world of Srimad Bhagavatam. Drag, or use the arrow keys, to look around. Tap a name to learn about it. Pinch, scroll, or press plus and minus to zoom.'),
  });
  private readonly back = make('button', 'cosmos-back', { type: 'button' }, icon('M14 6l-6 6 6 6'), t('Back to the sky'));
  private readonly title = make('h2', 'cosmos-title');
  private readonly verse = make('p', 'cosmos-verse');
  private readonly words = make('div', 'cosmos-words', { tabindex: '-1' });
  private readonly count = make('span', 'cosmos-count');
  private readonly all = make('button', 'cosmos-all', { type: 'button', 'aria-haspopup': 'dialog' }, make('span', '', {}, t('All worlds')), this.count);
  private readonly list: HTMLDialogElement;
  private readonly nearer = make('button', 'cosmos-nearer', { type: 'button' }, t('Zoom in'));
  private readonly further = make('button', 'cosmos-further', { type: 'button', class: 'main' }, t('Zoom out'));
  private readonly dayName = make('span', '');
  private readonly day = make('button', 'cosmos-day', { type: 'button', 'aria-pressed': 'false' }, icon('M8 5.5v13l10-6.5z'), this.dayName);
  private readonly top: HTMLElement;
  private readonly low: HTMLElement;
  /** Closes the card down to its title, or opens it again. */
  private readonly fold = make('button', 'cosmos-fold', { type: 'button', class: 'icon' });
  private readonly hint = make('p', 'cosmos-hint');
  private readonly root: HTMLElement;
  private readonly dialog: HTMLDialogElement;

  private plate: Plate | undefined;
  private readonly drawing: Drawing;

  private at = 0;
  private card: CardId = 'bharata';
  private open = false;
  private scheduled = false;
  private stale = true;
  private settling: ReturnType<typeof setTimeout> | undefined;
  /** Whether what is on the screen was drawn in a hurry. */
  private rough = false;
  /** Whether the sharp picture is being drawn, a strip each frame. */
  private sharpening = false;
  /** Whether the way in is still to begin, once the graphics are ready. */
  private opening = false;
  /** Frames let by before the graphics were asked for. */
  private waited = 0;
  /** When the picture was last drawn in a movement that goes on, and when a finger last moved it. */
  private drawn: number | undefined;
  private touched = -Infinity;
  /** How far the passing day has gone ahead of the clock, in milliseconds, and when it last moved. */
  private ahead = 0;
  private passing: number | undefined;
  private leaving: ReturnType<typeof setTimeout> | undefined;
  /** Whether the visitor has moved the eye since the last stop. */
  private strayed = false;
  /** Whether the last move of the fingers took the view along among the eggs. */
  private sliding = false;
  /** Whether the card is closed down to its title. It stays so until the visitor asks for words again. */
  private folded = false;
  /** What the bars and the card leave free. The eye's own idea of it follows smoothly. */
  private room: Screen = { width: 1, height: 1, top: 0, low: 0, left: 0 };

  constructor(private readonly host: Host) {
    this.top = make('header', 'cosmos-top', {},
      this.back,
      make('p', 'cosmos-what', {}, make('strong', '', {}, t('Srimad Bhagavatam')), make('span', '', {}, t('Another picture of the world, not the sky of the Surya Siddhanta'))),
      make('button', 'cosmos-measures', { type: 'button', 'aria-haspopup': 'dialog' }, t('Measures')));
    const card = make('article', 'cosmos-card', { class: 'folio' },
      make('div', 'cosmos-head', {}, make('div', '', { 'aria-live': 'polite' }, this.title, this.verse), this.fold), this.hint, this.words,
      make('footer', 'cosmos-steps', {}, this.nearer, this.all, this.further));
    this.low = make('div', 'cosmos-low', {}, this.day, card);
    this.root = make('section', 'cosmos', { class: 'away', 'aria-label': t('The world of Srimad Bhagavatam') }, this.ground, this.sheet, this.top, this.low);
    this.root.hidden = true;
    this.dialog = this.sheetOf('cosmos-measures', t('The measures of the world'), measures());
    this.list = this.sheetOf('cosmos-list', t('All worlds, from the highest down'), LIST.flatMap(({ title, entries }) => [
      make('h3', '', {}, title),
      make('div', '', { class: 'worlds' }, ...entries.map(({ id, text, stop }) => {
        const button = make('button', '', { type: 'button', 'data-world': id }, text);
        button.addEventListener('click', () => {
          closeDialog(this.list);
          this.reach(id, stop);
        });
        return button;
      })),
    ]));
    document.body.append(this.root, this.dialog, this.list);
    this.all.addEventListener('click', () => { showDialog(this.list); });
    this.top.querySelector('#cosmos-measures')?.addEventListener('click', () => { showDialog(this.dialog); });

    const style = getComputedStyle(document.documentElement);
    this.drawing = new Drawing(this.sheet, this.eye, this.eggs, { display: style.getPropertyValue('--display'), text: style.getPropertyValue('--text') }, () => { this.schedule(); });
    try {
      this.plate = new Plate(this.ground, () => { this.schedule(); });
    } catch {
      this.noPicture();
    }
    this.back.addEventListener('click', () => { this.leave(); });
    this.fold.addEventListener('click', () => { this.slim(!this.folded); });
    this.title.addEventListener('click', () => { if (this.folded) this.slim(false); });
    this.nearer.addEventListener('click', () => { if (!this.onward()) this.visit(this.at - (this.strayed && this.eye.far > this.stand().far * 1.15 ? 0 : 1)); });
    this.further.addEventListener('click', () => { this.visit(this.at + 1); });
    this.day.addEventListener('click', () => { 
      const on = this.passing === undefined;
      this.pass(on);
      // Whoever flies wants the view, not the words.
      if (on && this.eggs.flying) this.slim(true);
    });
    this.listen();
    const observer = new ResizeObserver(() => { this.resize(); });
    for (const part of [this.root, this.top, this.low]) observer.observe(part);
    document.addEventListener('visibilitychange', () => {
      if (this.passing !== undefined) this.passing = performance.now();
      this.schedule();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.open && !this.dialog.hasAttribute('open') && !this.list.hasAttribute('open')) this.leave();
    });
    const faces = bengali ? ['17px "Tiro Bangla"', '14px "Hind Siliguri"'] : ['17px "Tiro Devanagari Sanskrit"', '14px Mukta'];
    void Promise.all(faces.map((face) => document.fonts.load(face, bengali ? 'বাংলা' : undefined))).then(() => { this.schedule(); });
  }

  private sheetOf(id: string, title: string, content: readonly HTMLElement[]): HTMLDialogElement {
    const close = make('button', '', { type: 'button', class: 'close icon', 'aria-label': t('Close') }, icon('M6.5 6.5l11 11M17.5 6.5l-11 11'));
    const dialog = make('dialog', `${id}-dialog`, { 'aria-labelledby': `${id}-title` },
      make('div', '', { class: 'sheet folio' }, make('header', '', {}, make('h2', `${id}-title`, {}, title), close), ...content));
    close.addEventListener('click', () => { closeDialog(dialog); });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(dialog); });
    return dialog;
  }

  /** Without WebGL the measures and the journey's words still tell it. */
  private noPicture(): void {
    this.plate = undefined;
    this.ground.hidden = true;
  }

  /** Whether the graphics are ready, or were found not to work here. */
  private made(plate: Plate): boolean {
    // Some browsers hold the page still while they make them ready, so the words that say so are let through first.
    if (this.waited++ < 3) return false;
    try {
      const ready = plate.ready();
      if (ready) this.hint.textContent = TIP;
      return ready;
    } catch {
      this.fail();
      return true;
    }
  }

  /** The graphics said yes and then drew nothing. Then the words are all there is. */
  private fail(): void {
    this.hint.textContent = '';
    this.noPicture();
    this.slim(false);
  }

  enter(): void {
    clearTimeout(this.leaving);
    this.root.hidden = false;
    this.open = true;
    this.root.classList.remove('clear');
    this.ahead = 0;
    this.pass(false);
    this.resize();
    // It opens low over Bharata and draws back until the whole egg is in view, with every world in its place.
    this.at = STOPS.findIndex(({ card }) => card === 'shell');
    this.hint.hidden = false;
    if (this.waited === 0) this.hint.textContent = t('Getting the picture ready. The first time can take a few seconds.');
    this.show('shell');
    // Without a picture the words are all there is.
    this.slim(this.plate !== undefined);
    this.resize();
    this.eye.screen = this.room;
    this.eye.go({ at: [0, -46, 4], round: 180, high: 3, far: 46 }, true, 0);
    this.opening = true;
    this.resize();
    // The styles must know the starting state before it changes.
    void this.root.offsetWidth;
    this.root.classList.remove('away');
    this.back.focus({ preventScroll: true });
  }

  leave(): void {
    if (!this.open) return;
    this.open = false;
    this.pass(false);
    this.root.classList.add('away');
    this.host.closed();
    this.leaving = setTimeout(() => { this.root.hidden = true; }, this.host.calm() ? 0 : 700);
  }

  private sun(): number {
    return sunBearing(hoursAt(this.host.instant() + this.ahead, this.host.longitude()));
  }

  private stand(): Stand {
    const stop = STOPS[this.at];
    if (!stop) throw new Error('No such stop');
    return stop.stand(this.room, this.sun());
  }

  /** Once the fingers rest, the card tells of what they have led to. */
  private follow(): void {
    const at = nearestStop(this.eye, this.sun(), this.at);
    if (!this.open || at === this.at) return;
    this.at = at;
    const clear = this.root.classList.contains('clear');
    const flying = this.eggs.flying && STOPS[at]?.card === 'eggs';
    if (!STOPS[at]?.sun && !flying) this.pass(false);
    this.show(STOPS[at]?.card ?? 'bharata');
    // Someone who has put the card away to look around does not want it back.
    this.root.classList.toggle('clear', clear);
    this.resize();
  }

  private go(length?: number, to = this.stand()): void {
    this.strayed = this.opening = this.eggs.roaming = false;
    this.eye.go(to, this.host.calm(), performance.now(), length);
    this.schedule();
  }

  private visit(at: number): void {
    const next = Math.max(0, Math.min(STOPS.length - 1, at));
    this.at = next;
    this.pass(false);
    this.show(STOPS[next]?.card ?? 'bharata');
    // The card's height decides how much of the screen is free.
    this.resize();
    this.go();
  }

  /** Goes to the stop that shows a world, and tells of that world. */
  private reach(id: CardId, stop: CardId): void {
    this.visit(STOPS.findIndex(({ card }) => card === stop));
    if (id !== stop) this.show(id);
    // Whoever picks a world wants to read of it. Its card may leave more or less room.
    this.slim(false);
    this.go(undefined, closer(id, this.room));
  }

  /** Once the visitor has moved among the eggs, the button too goes straight ahead, not to an egg. Returns whether it did. */
  private onward(): boolean {
    if (!this.strayed || !this.among) return false;
    if (this.host.calm()) {
      this.zoom(0.5, ...this.middle);
      this.follow();
    } else this.eye.fling(0, 0, -0.0045, performance.now(), false, (by) => { this.zoom(by, ...this.middle); });
    this.schedule();
    return true;
  }

  /** Goes into an egg, through all its layers, until it stands open. */
  private into(egg: Egg): void {
    this.eggs.enter(this.eye, egg);
    this.visit(STOPS.findIndex(({ card }) => card === 'shell'));
  }

  /** Folds the card down to its title, or opens it. */
  private slim(folded: boolean): void {
    this.folded = folded;
    this.root.classList.toggle('slim', folded);
    this.root.classList.remove('clear');
    this.fold.setAttribute('aria-expanded', String(!folded));
    this.fold.setAttribute('aria-label', folded ? t('Read about this') : t('Close'));
    this.fold.replaceChildren(icon(folded ? 'M6 15l6-6 6 6' : 'M6.5 6.5l11 11M17.5 6.5l-11 11'));
    if (!folded) this.hint.hidden = true;
    this.resize();
  }

  private show(id: CardId): void {
    this.card = id;
    const { title, text, note, verse = '', source, art } = CARDS[id];
    this.title.textContent = title;
    this.verse.textContent = source ?? t('Srimad Bhagavatam 5.{0}', verse.replace(/, /g, ', 5.'));
    this.words.replaceChildren(...[text, ...(note ? [note] : []), ...(art ? [art] : [])].map((p) => make('p', '', {}, p)));
    this.words.scrollTop = 0;
    this.count.textContent = t('{0} of {1}', this.at + 1, STOPS.length);
    this.nearer.disabled = this.at === 0;
    this.further.disabled = this.at === STOPS.length - 1;
    this.day.hidden = !(STOPS[this.at]?.sun || STOPS[this.at]?.card === 'eggs') || !this.plate;
    this.label();
    this.root.classList.remove('clear');
  }

  private pass(on: boolean): void {
    this.passing = on ? performance.now() : undefined;
    this.eggs.flying = on && STOPS[this.at]?.card === 'eggs';
    this.day.setAttribute('aria-pressed', String(on));
    this.label();
    this.schedule();
  }

  /** The same button lets the Sun go round, or among the eggs lets the eye fly on. */
  private label(): void {
    const on = this.passing !== undefined;
    if (STOPS[this.at]?.card === 'eggs') this.dayName.textContent = on ? t('Stop here') : t('Fly on through the eggs');
    else this.dayName.textContent = on ? t('Stop the Sun') : t('Let a day pass');
  }

  private readonly resize = (): void => {
    if (!this.open) return;
    const { clientWidth: width, clientHeight: height } = this.root;
    const beside = this.low.offsetTop > 0 && this.low.offsetWidth < width * 0.8 && height <= 520;
    const { screen } = this.eye;
    this.room = {
      width, height, top: this.top.offsetHeight,
      low: beside ? 0 : this.low.offsetHeight, left: beside ? this.low.offsetWidth : 0,
    };
    const turned = screen.width !== width || screen.height !== height;
    this.eye.screen = turned || this.host.calm() ? this.room : { ...this.room, low: screen.low, left: screen.left };
    this.drawing.resize(this.dots);
    this.plate?.resize(width, height, this.dots);
    this.schedule();
  };

  /** Pixels of the screen used for each of the page. */
  private get dots(): number {
    return Math.min(window.devicePixelRatio, 2);
  }

  /** Once nothing moves, the picture is drawn once more with all its pixels. */
  private settle(): void {
    clearTimeout(this.settling);
    this.settling = setTimeout(() => {
      if (!this.open || !this.plate) return;
      this.sharpening = true;
      this.request();
    }, 120);
  }

  /** Asks for the picture to be drawn afresh. */
  private schedule(): void {
    this.stale = true;
    this.request();
  }

  private request(): void {
    if (this.scheduled || !this.open || document.hidden) return;
    this.scheduled = true;
    requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    this.scheduled = false;
    if (!this.open) return;
    if (this.plate && !this.made(this.plate)) {
      this.request();
      return;
    }
    if (this.opening) this.go(4200);
    const drifting = this.eye.drifting;
    let more = this.eye.step(now);
    if (this.sliding && drifting) this.eggs.settle(this.eye);
    if (drifting && !this.eye.drifting) this.follow();
    // Going into an egg, or out past them all, ends the flight.
    if (this.eggs.flying && !this.among) this.pass(false);
    more = this.settleIn() || more;
    more = this.eggs.step() || more;
    let changed = more || this.stale;
    this.stale = false;
    if (this.passing !== undefined) {
      const elapsed = now - this.passing;
      // With reduced motion the Sun moves in steps, twice a second.
      if (!this.host.calm() || elapsed >= 500) {
        this.passing = now;
        const passed = Math.max(0, Math.min(elapsed, 500));
        if (!this.eggs.flying) this.ahead += passed * PLAY_SPEED;
        else if (!this.eye.gliding) {
          this.strayed = true;
          this.eye.forward(passed * FLIGHT);
          this.eggs.settle(this.eye);
        }
        changed = true;
      }
      if (this.ahead >= DAY) {
        this.ahead = 0;
        this.pass(false);
      }
      more = true;
    }
    // Between two moves of a finger the frames go on, so that the time each takes is known.
    more ||= now - this.touched < 100;
    if (this.drawn !== undefined) this.detail.took(now - this.drawn, this.dots);
    this.drawn = undefined;
    if (changed) {
      clearTimeout(this.settling);
      this.sharpening = false;
      this.paint();
      if (more) this.drawn = now;
    }
    if (this.sharpening && !more) {
      this.sharpening = this.plate?.strip(this.values()) ?? false;
      this.rough = this.sharpening;
    } else if (!more && this.rough) this.settle();
    if (more || this.sharpening) this.request();
  };

  /** Lets the view slide into the room there is. Returns whether it is still sliding. */
  private settleIn(): boolean {
    const { screen } = this.eye;
    const { low, left } = this.room;
    if (screen.low === low && screen.left === left) return false;
    const near = (from: number, to: number) => (Math.abs(to - from) < 1 ? to : from + (to - from) * 0.16);
    this.eye.screen = { ...this.room, low: near(screen.low, low), left: near(screen.left, left) };
    return true;
  }

  private values(): Values {
    const { eye } = this;
    const { back, right, up } = eye.axes;
    const sun = (this.sun() * Math.PI) / 180;
    return {
      uEye: eye.place, uBack: back, uRight: right, uUp: up, uLens: eye.lens, uAside: eye.aside, uPixel: eye.pixel, uFar: eye.far,
      uOpen: eye.scenes.above, uCut: eye.cut, uSun: [Math.sin(sun), Math.cos(sun), 0],
    };
  }

  private paint(): void {
    if (!this.plate) return;
    // The gold of the last places covers everything, so nothing is worked out behind it.
    this.rough = this.eye.scenes.vaikuntha < 1;
    if (this.rough) {
      try {
        this.plate.quick(this.values(), this.detail.of(this.dots));
      } catch {
        this.fail();
        return;
      }
    }
    this.drawing.draw(this.sun(), this.card);
  }

  /** What stands at a place on the screen. */
  private find(x: number, y: number): { id: CardId; leads?: CardId | undefined } | undefined {
    const id = this.lying(x, y);
    // Names stand close together, so the nearest to the finger is meant.
    const off = (s: Shown) => Math.abs(y - (s.top + s.bottom) / 2);
    const [name] = this.drawing.shown.filter((s) => x > s.left - 6 && x < s.right + 6 && y > s.top - 11 && y < s.bottom + 11).sort((a, b) => off(a) - off(b));
    return name ?? (id && { id });
  }

  /** Whether the many eggs are what is seen. */
  private get among(): boolean {
    return this.eggs.many(this.eye) > 0.5 && this.eye.scenes.vishnu < 0.5;
  }

  /** Zooms on a place on the screen. */
  private zoom(by: number, x: number, y: number): void {
    if (this.eggs.free(this.eye, x, y)) {
      this.eggs.roaming = true;
      this.eggs.zoom(this.eye, x, y, by);
    } else this.eye.zoom(by);
  }

  /** The middle of what the bars and the card leave free. */
  private get middle(): readonly [number, number] {
    const { width, height, top, low, left } = this.eye.screen;
    return [(width + left) / 2, (top + height - low) / 2];
  }

  /** The egg at a place on the screen, from where they are many. */
  private egg(x: number, y: number): Egg | undefined {
    return this.among ? this.eggs.nearest(this.eye, x, y, 24) : undefined;
  }

  /** The land, sea or layer at a place on the screen. */
  private lying(x: number, y: number): CardId | undefined {
    const middle = this.eye.project([0, 0, 0]);
    if (middle && this.eye.far > 2_600_000 && !this.among && this.eye.far < EGG * 9) {
      const from = Math.hypot(middle.x - x, middle.y - y) * middle.far * this.eye.pixel;
      const layer = LAYERS.find(({ outer }) => from < outer);
      return from < SHELL ? 'shell' : layer && `layer-${layer.id}`;
    }
    if (this.eye.place[2] < 0 || this.eye.far > 180_000) return undefined;
    const at = this.eye.ground(x, y);
    if (!at) return undefined;
    const r = Math.hypot(at.x, at.y);
    if (r < 17) return 'meru';
    if (r < JAMBUDVIPA && this.eye.far < 700) return at.y < -39 ? 'bharata' : 'lands';
    const ring = RINGS.find((one) => r < one.outer);
    if (ring) return ring.id;
    if (r < GOLD.outer) return 'gold';
    if (r < LOKALOKA.outer) return 'lokaloka';
    return r < SHELL ? 'dark' : undefined;
  }

  private listen(): void {
    const { sheet, eye } = this;
    const fingers = new Map<number, { x: number; y: number }>();
    let tap: { x: number; y: number; time: number } | undefined;
    /** The last moves of the fingers, from which the view runs on. */
    let trail: { time: number; x: number; y: number; out: number }[] = [];
    /** Between the two fingers, and where the picture begins on the page. */
    let pinched: readonly [number, number] = [0, 0];
    let corner = { left: 0, top: 0 };
    const moved = () => {
      this.strayed = true;
      this.opening = false;
      this.touched = performance.now();
      // Whoever looks around wants the view, not the words.
      if (!this.folded) this.slim(true);
      this.hint.hidden = true;
      this.schedule();
    };
    let resting: ReturnType<typeof setTimeout> | undefined;
    /** Wheels and keys do not say when they are done. */
    const rested = () => {
      clearTimeout(resting);
      resting = setTimeout(() => { this.follow(); }, 350);
    };
    sheet.addEventListener('pointerdown', (e) => {
      tap = fingers.size === 0 ? { x: e.clientX, y: e.clientY, time: e.timeStamp } : undefined;
      sheet.setPointerCapture(e.pointerId);
      eye.hold();
      corner = sheet.getBoundingClientRect();
      trail = [];
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    sheet.addEventListener('pointermove', (e) => {
      const before = fingers.get(e.pointerId);
      if (!before) return;
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 6) return;
      const after = { x: e.clientX, y: e.clientY };
      const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
      fingers.set(e.pointerId, after);
      const share = other ? 0.5 : 1;
      const [x, y] = [(after.x - before.x) * share, (after.y - before.y) * share];
      let out = 0;
      const among = this.among;
      // Among the eggs one finger moves along with them, and two turn the view. In flight one finger steers.
      this.sliding = among && !other && !this.eggs.flying && !e.shiftKey && (e.buttons & 2) === 0;
      if (this.sliding) {
        this.eggs.roaming = true;
        eye.slide(x, y);
        this.eggs.settle(eye);
      } else if (this.eggs.flying) eye.look(x, y);
      else eye.turn(x, y);
      if (other) {
        const span = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y));
        // The islands double again and again, so a pinch reaches further here than in the sky.
        pinched = [(after.x + other.x) / 2 - corner.left, (after.y + other.y) / 2 - corner.top];
        // Among the eggs it reaches just as far as the fingers, so that what is under them stays there.
        out = (this.eggs.free(eye, ...pinched) ? 1 : 2) * Math.log(span(before) / span(after));
        this.zoom(Math.exp(out), ...pinched);
      }
      trail = [...trail.filter(({ time }) => e.timeStamp - time < 90), { time: e.timeStamp, x, y, out }];
      moved();
    });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      sheet.addEventListener(type, (e) => {
        fingers.delete(e.pointerId);
        const still = tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8 && e.timeStamp - tap.time < 350;
        tap = undefined;
        if (!still && fingers.size === 0) {
          const [first, last] = [trail[0], trail.at(-1)];
          if (first && last && last.time > first.time && e.timeStamp - last.time < 60 && !this.host.calm()) {
            const each = (of: 'x' | 'y' | 'out') => trail.slice(1).reduce((sum, one) => sum + one[of], 0) / (last.time - first.time);
            if (!this.eggs.flying) eye.fling(each('x'), each('y'), each('out'), performance.now(), this.sliding, (by) => { this.zoom(by, ...pinched); });
          }
          // The card waits until the view has come to rest.
          if (eye.drifting) this.request();
          else this.follow();
        }
        if (!still || type !== 'pointerup') return;
        const box = sheet.getBoundingClientRect();
        const [x, y] = [e.clientX - box.left, e.clientY - box.top];
        const one = this.egg(x, y);
        const found = this.root.classList.contains('clear') ? undefined : this.find(x, y);
        if (one) this.into(one);
        else if (found?.leads) {
          this.reach(found.id, found.leads);
        } else if (found) {
          this.show(found.id);
          this.slim(false);
        } else if (!this.folded) this.slim(true);
        else this.root.classList.toggle('clear');
        this.resize();
      });
    }
    // The other button of a mouse turns the view among the eggs.
    sheet.addEventListener('contextmenu', (e) => { e.preventDefault(); });
    sheet.addEventListener('wheel', (e) => {
      e.preventDefault();
      const box = sheet.getBoundingClientRect();
      this.zoom(Math.exp(Math.max(-100, Math.min(100, e.deltaY)) * 0.004), e.clientX - box.left, e.clientY - box.top);
      moved();
      rested();
    }, { passive: false });
    sheet.addEventListener('keydown', (e) => {
      const step = (x: number, y: number) => {
        if (this.eggs.flying) eye.look(x, y);
        else if (this.among && !e.shiftKey) {
          eye.slide(x * 2, y * 2);
          this.eggs.settle(eye);
        } else eye.turn(x, y);
      };
      const moves: Record<string, () => void> = {
        ArrowLeft: () => { step(30, 0); }, ArrowRight: () => { step(-30, 0); },
        ArrowUp: () => { step(0, 30); }, ArrowDown: () => { step(0, -30); },
        '+': () => { this.zoom(0.7, ...this.middle); }, '=': () => { this.zoom(0.7, ...this.middle); }, '-': () => { this.zoom(1 / 0.7, ...this.middle); },
      };
      const act = moves[e.key];
      if (!act || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      act();
      moved();
      rested();
    });
  }
}

