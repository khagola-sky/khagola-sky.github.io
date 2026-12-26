/**
 * The world of Srimad-Bhagavatam, Canto 5, as a view of its own over the sky.
 * It is fetched only when opened. Nothing in it is reckoned by the Surya Siddhanta.
 */
import './cosmos.css';
import type { Uniform } from '../sky/gl.ts';
import { Camera, Painter } from '../sky/gl.ts';
import { closeDialog, showDialog } from '../ui/dialog.ts';
import { Pace } from '../ui/pace.ts';
import { bengali, t } from '../ui/text.ts';
import type { CardId } from './cards.ts';
import { CARDS } from './cards.ts';
import { Drawing } from './drawing.ts';
import type { Screen, Stand } from './eye.ts';
import { Eye } from './eye.ts';
import { GOLD, hoursAt, JAMBUDVIPA, LOKALOKA, RINGS, SHELL, sunBearing } from './measures.ts';
import { LIST } from './list.ts';
import { FRAGMENT, VERTEX } from './shaders.ts';
import { nearestStop, STOPS } from './stops.ts';
import { measures } from './table.ts';

export interface Host {
  /** The longitude of the place in use, for the hour there. */
  readonly longitude: () => number;
  readonly instant: () => number;
  readonly calm: () => boolean;
  readonly closed: () => void;
}

const DAY = 86_400_000;
/** While a day passes, one second shows two hours. */
const PLAY_SPEED = 7200;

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
  private readonly pace = new Pace();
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
  private readonly hint = make('p', 'cosmos-hint', {}, t('Tap a name to read about it. Drag to turn. Pinch to go in or out.'));
  private readonly root: HTMLElement;
  private readonly dialog: HTMLDialogElement;

  private painter: Painter | undefined;
  private readonly drawing: Drawing;
  private readonly uniforms = {
    uEye: { value: [0, 0, 0] }, uRight: { value: [1, 0, 0] }, uUp: { value: [0, 0, 1] }, uBack: { value: [0, 1, 0] },
    uLens: { value: [1, 1, 0] }, uSun: { value: [0, 1, 0] }, uPixel: { value: 0 }, uFar: { value: 1 }, uAside: { value: 0 }, uOpen: { value: 0 }, uPast: { value: 0 }, uCut: { value: 0 },
  } satisfies Record<string, Uniform> as Record<'uEye' | 'uRight' | 'uUp' | 'uBack' | 'uLens' | 'uSun' | 'uPixel' | 'uFar' | 'uAside' | 'uOpen' | 'uPast' | 'uCut', Uniform>;
  private readonly camera = new Camera();
  private readonly shape = { kind: 'triangles', corners: { position: [3, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0])] } } as const;

  private at = 0;
  private card: CardId = 'bharata';
  private open = false;
  private scheduled = false;
  private stale = true;
  private settling: ReturnType<typeof setTimeout> | undefined;
  /** Whether the next frame is the one drawn with all the pixels. */
  private sharp = false;
  /** Frames in a row that came quickly enough to spare. */
  private quick = 0;
  private last = 0;
  /** How far the passing day has gone ahead of the clock, in milliseconds, and when it last moved. */
  private ahead = 0;
  private passing: number | undefined;
  private leaving: ReturnType<typeof setTimeout> | undefined;
  /** Whether the visitor has moved the eye since the last stop. */
  private strayed = false;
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
    this.drawing = new Drawing(this.sheet, this.eye, { display: style.getPropertyValue('--display'), text: style.getPropertyValue('--text') }, () => { this.schedule(); });
    try {
      this.painter = new Painter(this.ground, false);
      this.ground.addEventListener('webglcontextrestored', () => { this.schedule(); });
    } catch {
      this.noPicture();
    }
    this.back.addEventListener('click', () => { this.leave(); });
    this.fold.addEventListener('click', () => { this.slim(!this.folded); });
    this.title.addEventListener('click', () => { if (this.folded) this.slim(false); });
    this.nearer.addEventListener('click', () => { this.visit(this.at - (this.strayed && this.eye.far > this.stand().far * 1.15 ? 0 : 1)); });
    this.further.addEventListener('click', () => { this.visit(this.at + 1); });
    this.day.addEventListener('click', () => { this.pass(this.passing === undefined); });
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
    this.painter = undefined;
    this.ground.hidden = true;
  }

  enter(): void {
    clearTimeout(this.leaving);
    this.root.hidden = false;
    this.open = true;
    this.root.classList.remove('clear');
    this.ahead = 0;
    this.pass(false);
    this.resize();
    // It opens low over Bharata and draws back until the whole globe is in view, with every world in its place.
    this.at = STOPS.findIndex(({ card }) => card === 'shell');
    this.hint.hidden = false;
    this.show('shell');
    // Without a picture the words are all there is.
    this.slim(this.painter !== undefined);
    this.resize();
    this.eye.screen = this.room;
    this.eye.go({ at: [0, -46, 4], round: 180, high: 3, far: 46 }, true, 0);
    this.go(4200);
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
    if (!STOPS[at]?.sun) this.pass(false);
    this.show(STOPS[at]?.card ?? 'bharata');
    // Someone who has put the card away to look around does not want it back.
    this.root.classList.toggle('clear', clear);
    this.resize();
  }

  private go(length?: number): void {
    this.strayed = false;
    this.eye.go(this.stand(), this.host.calm(), performance.now(), length);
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
    this.go();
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
    this.day.hidden = !STOPS[this.at]?.sun || !this.painter;
    this.root.classList.remove('clear');
  }

  private pass(on: boolean): void {
    this.passing = on ? performance.now() : undefined;
    this.day.setAttribute('aria-pressed', String(on));
    this.dayName.textContent = on ? t('Stop the Sun') : t('Let a day pass');
    this.schedule();
  }

  private readonly resize = (): void => {
    if (!this.open) return;
    const { clientWidth: width, clientHeight: height } = this.root;
    const beside = this.low.offsetTop > 0 && this.low.offsetWidth < width * 0.8 && height <= 520;
    const { screen } = this.eye;
    // Folded and sideways, the card is only a small thing in the corner.
    this.room = {
      width, height, top: this.top.offsetHeight,
      low: beside ? 0 : this.low.offsetHeight, left: beside && !this.folded ? this.low.offsetWidth : 0,
    };
    const turned = screen.width !== width || screen.height !== height;
    this.eye.screen = turned || this.host.calm() ? this.room : { ...this.room, low: screen.low, left: screen.left };
    this.drawing.resize(Math.min(window.devicePixelRatio, 2));
    this.schedule();
  };

  /**
   * While the picture moves, a slow phone draws it with fewer pixels. Standing still it is drawn once more
   * with all of them, or on a plain screen that is quick enough with twice as many, to smooth the edges.
   */
  private size(still: boolean): boolean {
    const { width, height } = this.eye.screen;
    const full = Math.min(window.devicePixelRatio, 2);
    const ratio = still ? (this.quick >= 20 ? 2 : full) : Math.min(full, this.pace.limit);
    if (this.ground.width === Math.floor(width * ratio) && this.ground.height === Math.floor(height * ratio)) return false;
    this.painter?.resize(width * ratio, height * ratio);
    return true;
  }

  private settle(): void {
    clearTimeout(this.settling);
    this.settling = setTimeout(() => {
      if (!this.open || !this.painter || !this.size(true)) return;
      this.sharp = true;
      this.stale = true;
      this.request();
    }, 160);
  }

  /** Asks for the picture to be drawn afresh. */
  private schedule(): void {
    this.sharp = false;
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
    let more = this.eye.step(now);
    more = this.settleIn() || more;
    let changed = more || this.stale;
    this.stale = false;
    if (this.passing !== undefined) {
      const elapsed = now - this.passing;
      // With reduced motion the Sun moves in steps, twice a second.
      if (!this.host.calm() || elapsed >= 500) {
        this.passing = now;
        this.ahead += Math.max(0, Math.min(elapsed, 500)) * PLAY_SPEED;
        changed = true;
      }
      if (this.ahead >= DAY) {
        this.ahead = 0;
        this.pass(false);
      }
      more = true;
    }
    const gap = now - this.last;
    this.last = now;
    if (gap < 24) this.quick++;
    else if (gap < 400) this.quick = 0;
    if (more) this.sharp = false;
    if (changed) {
      if (!this.sharp) this.size(false);
      this.paint();
      if (!this.sharp && !more) this.settle();
    }
    if (this.pace.frame(now, more, window.devicePixelRatio)) {
      this.resize();
      more = true;
    }
    if (more) this.request();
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

  private paint(): void {
    const { eye, uniforms: u } = this;
    const sun = this.sun();
    if (this.painter) {
      const { back, right, up } = eye.axes;
      u.uEye.value = eye.place;
      u.uBack.value = back;
      u.uRight.value = right;
      u.uUp.value = up;
      u.uLens.value = eye.lens;
      u.uAside.value = eye.aside;
      u.uPixel.value = eye.pixel;
      u.uFar.value = eye.far;
      u.uOpen.value = eye.scenes.above;
      u.uPast.value = eye.scenes.vishnu;
      u.uCut.value = eye.cut;
      u.uSun.value = [Math.sin((sun * Math.PI) / 180), Math.cos((sun * Math.PI) / 180), 0];
      this.painter.paint([{ shape: this.shape, vertex: VERTEX, fragment: FRAGMENT, uniforms: u, place: () => ({ middle: [0, 0, 0], size: 1 }) }], this.camera);
      this.drawing.draw(sun, this.card);
    }
  }

  /** What stands at a place on the screen. */
  private find(x: number, y: number): { id: CardId; leads?: CardId | undefined } | undefined {
    const id = this.lying(x, y);
    return this.drawing.shown.find((s) => x > s.left - 6 && x < s.right + 6 && y > s.top - 11 && y < s.bottom + 11) ?? (id && { id });
  }

  /** The land or sea at a place on the screen. */
  private lying(x: number, y: number): CardId | undefined {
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
    const moved = () => {
      this.strayed = true;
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
      eye.turn((after.x - before.x) * share, (after.y - before.y) * share);
      if (other) {
        const span = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y));
        // The islands double again and again, so a pinch reaches further here than in the sky.
        eye.zoom((span(before) / span(after)) ** 2);
      }
      moved();
    });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      sheet.addEventListener(type, (e) => {
        fingers.delete(e.pointerId);
        const still = tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8 && e.timeStamp - tap.time < 350;
        tap = undefined;
        if (!still && fingers.size === 0) this.follow();
        if (!still || type !== 'pointerup') return;
        const box = sheet.getBoundingClientRect();
        const found = this.root.classList.contains('clear') ? undefined : this.find(e.clientX - box.left, e.clientY - box.top);
        if (found?.leads) {
          this.reach(found.id, found.leads);
        } else if (found) {
          this.show(found.id);
          this.slim(false);
        } else if (!this.folded) this.slim(true);
        else this.root.classList.toggle('clear');
        this.resize();
      });
    }
    sheet.addEventListener('wheel', (e) => {
      e.preventDefault();
      eye.zoom(Math.exp(Math.max(-100, Math.min(100, e.deltaY)) * 0.004));
      moved();
      rested();
    }, { passive: false });
    sheet.addEventListener('keydown', (e) => {
      const moves: Record<string, () => void> = {
        ArrowLeft: () => { eye.turn(30, 0); }, ArrowRight: () => { eye.turn(-30, 0); },
        ArrowUp: () => { eye.turn(0, 30); }, ArrowDown: () => { eye.turn(0, -30); },
        '+': () => { eye.zoom(0.7); }, '=': () => { eye.zoom(0.7); }, '-': () => { eye.zoom(1 / 0.7); },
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

