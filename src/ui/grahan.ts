import './grahan.css';
import type { Eclipse, Method } from '../engine/index.ts';
import { areaCovered } from '../engine/eclipse.ts';
import { DEFAULT_METHOD } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import type { Grahan } from '../modern/both.ts';
import { agreement, grahans, middleOf } from '../modern/both.ts';
import type { RealEclipse } from '../modern/eclipse.ts';
import { asWatched } from '../modern/eclipse.ts';
import { drawEclipse, seenAt } from '../sky/shadow.ts';
import type { Card } from './card.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { civilDay, clock, day, fullDate, inZone, toMinute, zone } from './format.ts';
import { make } from './make.ts';
import { isDrik } from './system.ts';
import { digits, t } from './text.ts';

const MINUTE = 60_000;
const YEARS = 10 * 365.25 * 86_400_000;
const EARLIEST = Date.UTC(1600, 0, 2);
const LATEST = Date.UTC(2400, 11, 30);
/** A whole eclipse passes in this time. */
const PLAY_MS = 16_000;
/** vi. 13: so little of the Sun cannot be made out, in minutes of arc. */
const TOO_LITTLE = 3;

export interface Host {
  readonly place: () => Place;
  readonly method: () => Method;
  readonly show: (instant: number, face: 'sun' | 'moon', card: () => Card) => void;
}

export interface GrahanPage {
  readonly open: () => void;
  /** The next one in a line, for the button that leads here. */
  readonly next: () => string;
}

type Child = Node | string;
const SVG = 'http://www.w3.org/2000/svg';
function shape(tag: string, attributes: Readonly<Record<string, string | number>>, ...children: Node[]): SVGElement {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  element.append(...children);
  return element;
}

const nameOf = ({ of }: Pick<Grahan, 'of'>) => (of === 'moon' ? t('Eclipse of the Moon') : t('Eclipse of the Sun'));
const percent = (area: number) => digits(area > 0 && area < 0.01 ? '<1%' : area < 1 && area > 0.99 ? '99%' : `${String(Math.round(area * 100))}%`);
/** The moment to go by, which is the real one by Drik Siddhanta. */
const middleIn = (g: Grahan): number => (isDrik() ? g.real?.middle : undefined) ?? middleOf(g);
const lastOf = ({ text, real }: Grahan) => Math.max(text?.last ?? -Infinity, real && real.kind !== 'faint' ? real.last : -Infinity);

const whoFinds = (g: Grahan): string => ({
  both: t('Both have it'),
  text: t('Only by the Surya Siddhanta'),
  real: t('Real, but the Surya Siddhanta misses it'),
})[agreement(g)];

/** What can really be seen of it from the place. */
function fromHere(g: Grahan): string {
  const { of, real, elsewhere } = g;
  if (!real) return elsewhere ? t('That day the real Sun is eclipsed only for other parts of the Earth, not from here.') : of === 'sun' ? t('There is no real eclipse of the Sun that day.') : t('There is no real eclipse of the Moon that day.');
  if (real.kind === 'faint') return t('The real Moon meets only the faint outer shadow that day. The eye sees almost no change.');
  const up = real.heights.filter((h) => h > 0).length;
  if (up === 0) return t('It cannot be seen from here. The Moon is below the horizon.');
  if (up === 3) return t('It can be seen from here, from beginning to end.');
  const [first] = real.heights;
  if (of === 'sun') return first > 0 ? t('It can be seen from here in part. The Sun sets before it is over.') : t('It can be seen from here in part. It has begun when the Sun rises.');
  return first > 0 ? t('It can be seen from here in part. The Moon sets before it is over.') : t('It can be seen from here in part. It has begun when the Moon rises.');
}

/** A small drawing of the most that is covered. */
function picture({ of, text: ours, real }: Grahan): SVGElement {
  const text = isDrik() ? undefined : ours;
  // The covering circle comes from the upper left until so much of the width is left.
  const width = text ? Math.min(1, text.covered) : Math.sqrt(real?.area ?? 0);
  const size = of === 'moon' ? 20 : 11;
  const shift = (11 + size - 22 * width) / Math.SQRT2;
  const id = `cover-${String(Math.random()).slice(2)}`;
  return shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: of },
    shape('clipPath', { id }, shape('circle', { cx: 12, cy: 12, r: 11 })),
    shape('circle', { class: 'face', cx: 12, cy: 12, r: 11 }),
    shape('circle', { class: 'cover', cx: 12 - shift, cy: 12 - shift, r: size, 'clip-path': `url(#${id})` }));
}

/** By how much the Surya Siddhanta differs from the real time. */
function gap(text: number, real: number): string {
  const minutes = Math.round((toMinute(text) - toMinute(real)) / MINUTE);
  return minutes === 0 ? t('the same') : minutes > 0 ? t('{0} min later', minutes) : t('{0} min earlier', -minutes);
}

/** A time, with its date when that is not the day of the greatest. */
const at = (instant: number, beside: number): Child[] => {
  const near = toMinute(instant);
  return civilDay(near) === civilDay(beside) ? [clock(near)] : [clock(near), make('small', { textContent: day(near) })];
};

function times(g: Grahan): HTMLTableElement {
  const { text } = g;
  const real = agreement(g) === 'text' ? undefined : g.real;
  const middle = middleIn(g);
  const row = (name: string, ours: number | undefined, theirs: number | undefined) => {
    const cells = [make('th', { scope: 'row', textContent: name })] as HTMLElement[];
    if (text) cells.push(make('td', {}, ...(ours === undefined ? ['–'] : at(ours, middle))));
    if (real) cells.push(make('td', {}, ...(theirs === undefined ? ['–'] : at(theirs, middle))));
    if (text && real) cells.push(make('td', { textContent: ours !== undefined && theirs !== undefined ? gap(ours, theirs) : '' }));
    return make('tr', {}, ...cells);
  };
  const whole = text?.whole ?? real?.whole;
  const covered = make('tr', {}, make('th', { scope: 'row', textContent: t('Most covered') }),
    ...(text ? [make('td', { textContent: percent(areaCovered(text, text.middle)) })] : []),
    ...(real ? [make('td', { textContent: percent(real.area) })] : []),
    ...(text && real ? [make('td')] : []));
  const heads = [make('td'), ...(text ? [t('Surya Siddhanta')] : []), ...(real ? [t('Real')] : []), ...(text && real ? [t('Difference')] : [])]
    .map((head) => (typeof head === 'string' ? make('th', { scope: 'col', textContent: head }) : head));
  return make('table', { id: 'grahan-times' },
    make('thead', {}, make('tr', {}, ...heads)),
    make('tbody', {},
      row(t('Begins'), text?.first, real?.first),
      ...(whole ? [row(g.of === 'moon' ? t('Wholly covered from') : t('Middle part from'), text?.whole?.[0], real?.whole?.[0])] : []),
      row(t('Greatest'), text?.middle, real?.middle),
      ...(whole ? [row(g.of === 'moon' ? t('Wholly covered until') : t('Middle part until'), text?.whole?.[1], real?.whole?.[1])] : []),
      row(t('Ends'), text?.last, real?.last),
      covered));
}

const eyes = () => make('p', { className: 'heed' }, make('strong', { textContent: t('Never look at the Sun with bare eyes, not even during an eclipse.') }),
  make('span', { textContent: t('Use proper eclipse glasses. Dark glasses, X-ray film and smoked glass do not protect the eyes.') }));

export function setUpGrahan({ place, method, show }: Host): GrahanPage {
  const closer = make('button', { type: 'button', className: 'close icon' },
    shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, shape('path', { d: 'M6.5 6.5l11 11M17.5 6.5l-11 11' })));
  closer.setAttribute('aria-label', t('Close'));
  const where = make('p', { className: 'quiet' });
  const list = make('div', { id: 'grahan-list' });
  const more = make('button', { type: 'button', id: 'grahan-more', textContent: t('Show 10 more years') });
  const turn = make('button', { type: 'button', id: 'grahan-past' });
  const about = make('details', {}, make('summary', { textContent: t('How these are reckoned, and how far they can be trusted') }),
    make('p', { className: 'quiet', textContent: t('The sizes of the Sun, the Moon and the Earth’s shadow, and the times, follow chapters 4 and 5 of the Surya Siddhanta. For an eclipse of the Sun it also reckons how the view shifts with your place.') }),
    make('p', { className: 'quiet compared', textContent: t('Compared with NASA’s catalogue for 1950 to 2049, the text finds 129 of the 143 real eclipses of the Moon and misses 14, none of which covered more than a quarter of its width. It adds 38 on days when the Moon met only the faint outer shadow. Its times were from 80 minutes early to 52 late.') }),
    make('p', { className: 'quiet compared', textContent: t('For the Sun, seen from Kanchrapara in the same years, it finds 36 of 42, misses 6 and adds 9. Its times were from 124 minutes early to 53 late.') }),
    make('p', { className: 'quiet', textContent: t('The real times are by modern astronomy, as is Drik Siddhanta.') }));
  const intro = make('p');
  const all = make('div', { id: 'grahan-all', className: 'sheet-part' },
    intro,
    where, make('p', { className: 'heed' }, make('strong', { textContent: t('For vrata and puja, follow your own panjika.') })), eyes(), list,
    make('div', { className: 'row' }, more, turn), about);
  const one = make('div', { id: 'grahan-one', hidden: true });
  const dialog = make('dialog', { id: 'grahan-dialog' },
    make('div', { className: 'sheet folio' }, make('header', {}, make('h2', { id: 'grahan-title', textContent: t('Eclipses') }), closer), all, one));
  dialog.setAttribute('aria-labelledby', 'grahan-title');
  document.body.append(dialog);

  let [past, reach] = [false, YEARS];
  let stop: (() => void) | undefined;

  const find = (from: number, to: number) => {
    const { latitude, longitude } = place();
    const drik = isDrik(method());
    const all = grahans(Math.max(EARLIEST, from), Math.min(LATEST, to), latitude, longitude, drik ? DEFAULT_METHOD : method());
    // By Drik Siddhanta there are only the real ones.
    return drik ? all.filter((g) => agreement(g) !== 'text').sort((a, b) => middleIn(a) - middleIn(b)) : all;
  };
  const wanted = () => {
    const now = Date.now();
    const day = 86_400_000;
    return past ? find(now - reach, now + day).filter((g) => lastOf(g) <= now).reverse() : find(now - day, now + reach).filter((g) => lastOf(g) > now);
  };

  function row(g: Grahan): HTMLElement {
    const middle = middleIn(g);
    const real = agreement(g) === 'text' ? undefined : g.real;
    const ours = g.text ? t('Surya Siddhanta {0}, {1} covered', clock(toMinute(g.text.middle)), percent(areaCovered(g.text, g.text.middle))) : '';
    const theirs = real ? t('Real {0}, {1} covered', clock(toMinute(real.middle)), percent(real.area)) : '';
    const words = make('span', { className: 'words' },
      make('strong', { textContent: nameOf(g) }), ' ', make('b', { textContent: fullDate(middle) }), ' ',
      ...(isDrik() ? [theirs, ours] : [ours, theirs]).filter(Boolean).flatMap((textContent) => [make('small', { textContent }), ' ']),
      make('small', { className: 'who', textContent: whoFinds(g) }), ' ',
      ...(real?.heights.every((h) => h <= 0) ? [make('small', { textContent: t('Not to be seen from here') }), ' '] : []),
      ...(g.of === 'sun' ? [make('small', { textContent: t('Do not look at the Sun with bare eyes.') })] : []));
    const button = make('button', { type: 'button' }, picture(g), words);
    button.addEventListener('click', () => { open(g, button); });
    return button;
  }

  function fill(): void {
    const { name, zone: clocks } = place();
    inZone(clocks, () => {
      const found = wanted();
      intro.textContent = isDrik()
        ? t('The real eclipses, with the Surya Siddhanta’s times beside them. Tap one to watch it.')
        : t('The Surya Siddhanta’s eclipses, with the real times beside them. Tap one to watch it.');
      where.textContent = t('At {0}. Times are {1}.', t(name), zone(Date.now()));
      list.replaceChildren(...found.map(row));
      turn.textContent = past ? t('Coming eclipses') : t('Past eclipses');
      more.hidden = past ? Date.now() - reach <= EARLIEST : Date.now() + reach >= LATEST;
    });
  }

  /** Back to the list, at the one that was opened. */
  function close(back?: HTMLElement): void {
    stop?.();
    stop = undefined;
    one.hidden = true;
    all.hidden = false;
    one.replaceChildren();
    back?.focus();
    back?.scrollIntoView({ block: 'center' });
  }

  function open(g: Grahan, from: HTMLElement): void {
    const here = place();
    inZone(here.zone, () => {
      const back = make('button', { type: 'button', id: 'grahan-back', textContent: t('All eclipses') });
      back.addEventListener('click', () => { close(from); });
      const middle = middleIn(g);
      const drik = isDrik(method());
      const text = drik && g.real ? asWatched(g.real, here.latitude, here.longitude) : g.text;
      const notes: string[] = [];
      if (!drik && text?.of === 'sun' && text.covered * text.other <= TOO_LITTLE) notes.push(t('By the Surya Siddhanta (vi. 13) so little of the Sun is covered that it cannot be made out.'));
      if (!text) notes.unshift(t('The Surya Siddhanta has no eclipse then, so there is nothing to play.'));
      if (!drik && agreement(g) !== 'text') notes.push(t('To watch it, go by the real times.'));
      if (text?.of === 'moon') notes.push(t('The colours are those of the Surya Siddhanta (vi. 23): dusky while less than half is covered, black when more is, dark copper as the Moon comes out, and tawny when all of it is covered.'));
      if (text) notes.push(t('The sizes are true to each other, and the top of the picture is the side towards overhead. The thin line or faint disc shows where the shadow or the Moon is. The eye cannot see it there.'));
      const player = text && play(text, here);
      const sky = make('button', { type: 'button', id: 'grahan-sky', textContent: t('See the whole sky then') });
      const up = text && seenAt(text, text.middle, here.latitude, here.longitude, method()).altitude > 0;
      if (text) sky.addEventListener('click', () => { shut(); show(toMinute(text.middle), text.of, () => cardOf(text, g.real)); });
      one.replaceChildren(
        make('div', { className: 'row' }, back),
        make('h3', {}, nameOf(g), make('span', { textContent: `${fullDate(middle)} · ${whoFinds(g)}` })),
        make('p', { textContent: fromHere(g) }),
        ...(g.of === 'sun' ? [eyes()] : []),
        ...(player ? [player.element] : []),
        times(g),
        make('div', { id: 'grahan-notes' }, ...notes.map((n) => make('p', { className: 'quiet', textContent: n }))),
        make('p', { className: 'heed' }, make('strong', { textContent: t('For vrata and puja, follow your own panjika.') })),
        ...(up ? [sky] : []));
      all.hidden = true;
      one.hidden = false;
      dialog.scrollTop = 0;
      back.focus({ preventScroll: true });
      stop = player?.start();
    });
  }

  /** The picture with its button and its slider. */
  function play(eclipse: Eclipse, here: Place): { readonly element: HTMLElement; readonly start: () => () => void } {
    const { latitude, longitude } = here;
    const reckoned = method();
    const canvas = make('canvas', { id: 'grahan-picture' });
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', nameOf(eclipse));
    const button = make('button', { type: 'button', className: 'main' });
    const margin = (eclipse.last - eclipse.first) * 0.05;
    const [from, to] = [eclipse.first - margin, eclipse.last + margin];
    const slider = make('input', { type: 'range', min: '0', max: '1000', step: '1', autocomplete: 'off' });
    slider.setAttribute('aria-label', t('Time of the eclipse'));
    const time = make('strong');
    const said = make('span');
    const moment = make('p', { id: 'grahan-moment' }, time, ' ', said);
    let instant = from;
    let running = false;
    let touched = false;
    let asked = 0;
    let before = 0;

    const draw = () => {
      const { clientWidth, clientHeight } = canvas;
      const on = canvas.getContext('2d');
      if (!on || clientWidth === 0) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [Math.round(clientWidth * ratio), Math.round(clientHeight * ratio)];
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      on.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawEclipse(on, clientWidth, clientHeight, eclipse, instant, latitude, longitude, reckoned);
      const { altitude, area } = seenAt(eclipse, instant, latitude, longitude, reckoned);
      inZone(here.zone, () => {
        const near = Math.abs(instant - eclipse.middle) < (to - from) / 300;
        time.textContent = clock(toMinute(instant));
        said.textContent = [
          instant < eclipse.first ? t('Not begun yet.') : instant > eclipse.last ? t('It is over.')
            : near ? t('The greatest: {0} covered.', percent(area)) : t('{0} covered.', percent(area)),
          ...(altitude < 0 ? [eclipse.of === 'moon' ? t('The Moon is below the horizon here.') : t('The Sun is below the horizon here.')] : []),
        ].join(' ');
        slider.setAttribute('aria-valuetext', `${time.textContent}. ${said.textContent}`);
      });
      slider.value = String(Math.round(((instant - from) / (to - from)) * 1000));
    };
    const label = () => { button.textContent = running ? t('Pause') : t('Play'); };
    const frame = (now: number) => {
      if (!running) return;
      instant = Math.min(to, instant + (Math.min(100, now - before) / PLAY_MS) * (to - from));
      before = now;
      draw();
      if (instant >= to) halt();
      else asked = requestAnimationFrame(frame);
    };
    const halt = () => {
      running = false;
      cancelAnimationFrame(asked);
      label();
    };
    const go = () => {
      if (instant >= to) instant = from;
      running = true;
      before = performance.now();
      label();
      asked = requestAnimationFrame(frame);
    };
    button.addEventListener('click', () => {
      touched = true;
      if (running) halt();
      else go();
    });
    slider.addEventListener('input', () => {
      touched = true;
      halt();
      instant = from + (Number(slider.value) / 1000) * (to - from);
      draw();
    });
    return {
      element: make('div', { id: 'grahan-play' }, canvas, button, slider, moment),
      start: () => {
        label();
        // With reduced motion it waits at the greatest, and runs only when asked.
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (still) instant = eclipse.middle;
        draw();
        window.addEventListener('resize', draw);
        // On a phone held sideways the picture is further down the page, so it begins once it is in sight.
        const sight = new IntersectionObserver((seen) => {
          if (!seen.some((s) => s.intersectionRatio >= 0.7)) return;
          sight.disconnect();
          if (!touched && !still) go();
        }, { threshold: 0.7 });
        sight.observe(canvas);
        return () => {
          sight.disconnect();
          halt();
          window.removeEventListener('resize', draw);
        };
      },
    };
  }

  /** The card under the whole sky. */
  function cardOf(eclipse: Eclipse, real: RealEclipse | undefined): Card {
    const shown = real && real.kind !== 'faint' ? real : undefined;
    const drik = isDrik(method());
    return {
      title: nameOf(eclipse), devanagari: '', kind: fullDate(eclipse.middle),
      lines: [
        eclipse.of === 'sun' ? t('Never look at the Sun with bare eyes, not even during an eclipse.') : t('The Moon stands opposite the Sun, in the shadow of the Earth.'),
        t('In the whole sky the Sun and Moon are drawn larger than they are, so the shadow is not drawn on them. It is in the page of eclipses.'),
      ],
      facts: {
        rows: [[drik ? t('Real') : t('Surya Siddhanta'), clock(toMinute(eclipse.middle))], ...(shown && !drik ? [[t('Real'), `${clock(toMinute(shown.middle))}, ${gap(eclipse.middle, shown.middle)}`] as const] : [])],
        source: t('Times of the greatest eclipse. The real ones are by modern astronomy.'),
      },
    };
  }

  function shut(): void {
    close();
    closeDialog(dialog);
  }
  closer.addEventListener('click', shut);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) shut(); });
  dialog.addEventListener('close', () => { close(); });
  // A page restored later has no location, so what was reckoned for it goes too.
  window.addEventListener('pagehide', () => {
    shut();
    list.replaceChildren();
  });
  more.addEventListener('click', () => {
    const before = list.childElementCount;
    reach += YEARS;
    fill();
    const next = list.children[before];
    if (next instanceof HTMLElement) next.focus();
  });
  turn.addEventListener('click', () => {
    [past, reach] = [!past, YEARS];
    fill();
    dialog.scrollTop = 0;
  });

  return {
    open: () => {
      [past, reach] = [false, YEARS];
      close();
      fill();
      showDialog(dialog);
      dialog.scrollTop = 0;
    },
    next: () => inZone(place().zone, () => {
      const now = Date.now();
      const [first] = find(now - 86_400_000, now + YEARS / 4).filter((g) => lastOf(g) > now);
      return first ? `${nameOf(first)}, ${fullDate(middleIn(first))}` : '';
    }),
  };
}
