import type { Method } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import type { Coming } from '../panjika/coming.ts';
import { comingUp } from '../panjika/coming.ts';
import { bestTime } from '../sky/best-time.ts';
import type { Card } from './card.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import type { GrahanPage } from './grahan.ts';
import { BENGALI_MONTHS, bengaliDateText, civilDay, clock, day, fullDate, inZone, shortDate, toMinute, zone } from './format.ts';
import { rashiName, tithiDevanagari, tithiName } from './names.ts';
import { nameOf as methodName, reckonedBy } from './system.ts';
import { bengali, t } from './text.ts';

const DAY = 86_400_000;
/** How far ahead the list looks at first, and how much each tap on "Show more" adds. */
const AHEAD = 62 * DAY;

interface Host {
  readonly place: () => Place;
  readonly method: () => Method;
  /** Shows the sky at a moment, facing the Sun or the Moon, with a card. */
  readonly show: (instant: number, face: 'sun' | 'moon', card: () => Card) => void;
}

export interface ComingUp {
  readonly open: () => void;
  /** Writes the next of them on its button, if anything has changed. */
  readonly draw: () => void;
}

const nameOf = (c: Coming) => (c.kind === 'tithi' ? tithiName(c.number) : t('{0} Sankranti', rashiName(c.rashi)));
const lastDayOf = (rashi: number) => t('The last day of {0}', BENGALI_MONTHS[(rashi + 10) % 12] ?? '');
/** A day is a number and has no zone, so it is written as in UTC. */
const dateOf = (on: number) => inZone('UTC', () => shortDate(on * DAY));

/** A time with its date. */
export function when(instant: number): string {
  const at = toMinute(instant);
  return `${day(at)}${bengali ? '' : ','} ${clock(at)}`;
}

function distance(c: Coming, today: number): string {
  const days = c.day - today;
  if (c.kind === 'tithi' && c.start <= Date.now() && Date.now() < c.end) return t('Now');
  return days <= 0 ? t('Today') : days === 1 ? t('Tomorrow') : t('In {0} days', days);
}

const SVG = 'http://www.w3.org/2000/svg';
function shape(tag: string, attributes: Readonly<Record<string, string | number>>): SVGElement {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

/** The Moon as it is lit at the middle of the tithi, seen from India, or the Sun. */
function picture(c: Coming): SVGElement {
  const svg = shape('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  if (c.kind === 'sankranti') {
    svg.append(shape('circle', { cx: 12, cy: 12, r: 4.4 }), shape('path', { d: 'M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8' }));
    return svg;
  }
  svg.append(shape('circle', { cx: 12, cy: 12, r: 8.5 }));
  if (c.number === 30) return svg;
  const angle = c.number === 15 ? 180 : c.number * 12 - 6;
  const waxing = angle <= 180;
  // The edge of the lit part is half an ellipse, on one side of the middle or the other.
  const across = 8.5 * Math.cos((angle * Math.PI) / 180);
  const bulges = across < 0;
  svg.append(shape('path', {
    class: 'lit',
    d: `M12 3.5A8.5 8.5 0 0 ${waxing ? 1 : 0} 12 20.5A${Math.abs(across).toFixed(2)} 8.5 0 0 ${bulges === waxing ? 1 : 0} 12 3.5z`,
  }));
  return svg;
}

const line = (tag: 'strong' | 'span' | 'small' | 'p' | 'b', textContent: string, className = '') => Object.assign(document.createElement(tag), { textContent, className });

/** The card that stands under the sky of the day. Its times are by the clock on the screen. */
function cardOf(c: Coming, shown: number): Card {
  const rows: (readonly [string, string])[] = [];
  const lines: string[] = [];
  if (c.kind === 'tithi') {
    rows.push([t('Begins'), when(c.start)], [t('Ends'), when(c.end)]);
    lines.push(
      c.number === 15 ? t('It ends at full moon.')
      : c.number === 30 ? t('The Moon stands beside the Sun, so it cannot be seen. It ends at new moon.')
      : c.number < 15 ? t('Shukla is the bright half of the month, while the Moon grows.')
      : t('Krishna is the dark half of the month, while the Moon shrinks.'),
    );
  } else {
    rows.push([t('The Sun enters {0}', rashiName(c.rashi)), when(c.start)]);
    lines.push(`${t('{0}.', lastDayOf(c.rashi))} ${t('{0} begins the next morning.', BENGALI_MONTHS[c.rashi - 1] ?? '')}`);
  }
  lines.push(t('The sky is shown as at {0} ({1}).', when(shown), zone(shown)));
  return {
    title: nameOf(c),
    devanagari: c.kind === 'tithi' ? tithiDevanagari(c.number) : '',
    kind: `${inZone('UTC', () => fullDate(c.day * DAY))}, ${bengaliDateText(c.day)}`,
    lines,
    facts: { rows, source: reckonedBy() },
  };
}

export function setUpComing({ place, method, show }: Host): ComingUp {
  const dialog = byId('coming-dialog');
  const list = byId('coming-list');
  let until = 0;

  const find = (to: number) => {
    const { latitude, longitude } = place();
    return comingUp(Date.now(), to, latitude, longitude, method());
  };

  function row(c: Coming, today: number): HTMLElement {
    const button = Object.assign(document.createElement('button'), { type: 'button' });
    const words = document.createElement('span');
    const dates = c.kind === 'tithi' && c.twice ? t('{0} and {1}', dateOf(c.day), dateOf(c.day + 1)) : dateOf(c.day);
    words.append(
      line('strong', nameOf(c)), ' ',
      line('b', dates), ' ',
      line('small', c.kind === 'tithi' ? t('{0} to {1}', when(c.start), when(c.end)) : `${t('The Sun enters {0}', rashiName(c.rashi))}: ${when(c.start)}`), ' ',
      ...(c.kind === 'sankranti' ? [line('small', lastDayOf(c.rashi))] : []),
    );
    button.append(picture(c), words, line('span', distance(c, today), 'far'));
    button.addEventListener('click', () => {
      closeDialog(dialog);
      const { latitude, longitude } = place();
      const shown = bestTime(c, latitude, longitude, method());
      show(shown, c.kind === 'sankranti' ? 'sun' : 'moon', () => cardOf(c, shown));
    });
    return button;
  }

  function fill(): void {
    const at = place();
    // The days belong to the place, so its own clocks tell them.
    inZone(at.zone, () => {
      const now = Date.now();
      byId('coming-where').textContent = t('At {0}. Times are {1}.', t(at.name), zone(now));
      list.replaceChildren(...find(until).map((c) => row(c, civilDay(now))));
    });
  }

  /** The eclipses have a page of their own, which brings the real ones with it. It is fetched once this list is open. */
  let eclipses: GrahanPage | undefined;
  const fetchEclipses = () => import('./grahan.ts').then(({ setUpGrahan }) => (eclipses ??= setUpGrahan({ place, method, show })));
  byId('grahan-button').addEventListener('click', () => {
    void fetchEclipses().then((page) => {
      closeDialog(dialog);
      page.open();
    }).catch(() => {
      // Without a connection it cannot be fetched. The button stays, to try again.
    });
  });

  byId('coming-more').addEventListener('click', () => {
    const before = list.childElementCount;
    until += AHEAD;
    fill();
    const next = list.children[before];
    if (next instanceof HTMLElement) next.focus();
  });

  let written = '';
  return {
    open: () => {
      until = Date.now() + AHEAD;
      fill();
      showDialog(dialog);
      dialog.scrollTop = 0;
      void fetchEclipses().then((page) => { byId('grahan-next').textContent = page.next(); }).catch(() => undefined);
    },
    draw: () => {
      const { latitude, longitude, zone: clocks } = place();
      // A live location changes every second, by too little to matter here.
      const key = `${latitude.toFixed(2)} ${longitude.toFixed(2)} ${methodName(method())} ${String(Math.floor(Date.now() / 60_000))}`;
      if (key === written) return;
      written = key;
      const next = find(Date.now() + 20 * DAY)[0];
      if (!next) return;
      byId('coming-next').textContent = inZone(clocks, () => {
        const far = distance(next, civilDay(Date.now()));
        return `${nameOf(next)}, ${next.day - civilDay(Date.now()) > 1 ? inZone('UTC', () => day(next.day * DAY)) : far.toLowerCase()}`;
      });
    },
  };
}
