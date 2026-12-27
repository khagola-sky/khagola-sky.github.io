import './returns.css';
import type { GrahaId, Method } from '../engine/index.ts';
import { GRAHAS } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import type { Counted, Rashis, Return } from '../panjika/returns.ts';
import { closest, findReturns, rashisAt, unsure } from '../panjika/returns.ts';
import { skyAt } from '../sky/frame.ts';
import type { Birth } from './birth-dialog.ts';
import type { Card } from './card.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { clock, fullDate, inZone, zone } from './format.ts';
import { grahaName, rashiName } from './names.ts';
import { t } from './text.ts';

const DAY = 86_400_000;
const EARLIEST = Date.UTC(1600, 0, 2);
const LATEST = Date.UTC(2400, 11, 30);
/** The search rests after this long, so that the sky can still be moved. */
const SLICE_MS = 8;

export interface Host {
  readonly place: () => Place;
  readonly method: () => Method;
  /** The sky on the screen, and the birth it is of, if any. */
  readonly sky: () => { readonly instant: number; readonly birth: Birth | undefined };
  readonly show: (instant: number, face: GrahaId, card: () => Card) => void;
  /** Goes back to the sky that was asked about. */
  readonly back: (instant: number, birth: Birth | undefined) => void;
}

export interface ReturnsPage {
  /** Asks about the sky on the screen. */
  readonly ask: () => void;
}

interface Asked {
  readonly instant: number;
  readonly birth: Birth | undefined;
  readonly zone: string | undefined;
  readonly rashis: Rashis;
  /** Not known, for want of a time of birth. Ketu goes with Rahu. */
  readonly leftOut: readonly GrahaId[];
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, properties: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

const names = (ids: readonly GrahaId[]) => ids.map(grahaName).join(', ');
const withKetu = (ids: readonly Counted[]): GrahaId[] => (ids.includes('rahu') ? [...ids, 'ketu'] : [...ids]);

/** Fills the page of returns. Fetched when it is first asked for. */
export function setUpReturns({ place, method, sky, show, back }: Host): ReturnsPage {
  const closer = make('button', { type: 'button', className: 'close icon' });
  closer.setAttribute('aria-label', t('Close'));
  const cross = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  cross.setAttribute('viewBox', '0 0 24 24');
  cross.setAttribute('aria-hidden', 'true');
  const strokes = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  strokes.setAttribute('d', 'M6.5 6.5l11 11M17.5 6.5l-11 11');
  cross.append(strokes);
  closer.append(cross);
  const which = make('p', { id: 'returns-which' });
  const said = make('p', { id: 'returns-said', role: 'status' });
  const list = make('div', { id: 'returns-list' });
  const again = make('button', { type: 'button', id: 'returns-back', textContent: t('Back to the sky you asked about') });
  const dialog = make('dialog', { id: 'returns-dialog' }, make('div', { className: 'sheet folio' },
    make('header', {}, make('h2', { id: 'returns-title', textContent: t('When will this sky return?') }), closer),
    which,
    make('p', { className: 'heed', textContent: t('This tells only where the grahas stand. It is not a prediction.') }),
    said, list, again,
    make('details', {}, make('summary', { textContent: t('What counts as a return') }),
      make('p', { className: 'quiet', textContent: t('Brihaspati and Shani are the slowest, so a sky counts as back when both stand in the same rashis again. That is about once in 60 years. Within that time, the day on which most of the other grahas match is taken.') }),
      make('p', { className: 'quiet', textContent: t('Each day is looked at, at the same hour, from 1600 to 2400. Where days match equally well, Rahu counts first, then Mangala, Surya, Shukra, Budha and Chandra. This rule is the site’s own, not from an old book. The places are by the Surya Siddhanta.') }))));
  dialog.setAttribute('aria-labelledby', 'returns-title');
  document.body.append(dialog);

  let asked: Asked | undefined;
  let search = 0;

  const elsewhere = ({ rashis, leftOut }: Asked, found: Return) => {
    const same = withKetu(found.same);
    const then = rashisAt(found.instant, method());
    return GRAHAS.filter((id) => !same.includes(id) && !leftOut.includes(id)).map((id) => ({ id, was: rashis[id], now: then[id] }));
  };
  const count = ({ leftOut }: Asked, { same }: Return) => t('{0} of {1} grahas in the same rashis', withKetu(same).length, GRAHAS.length - leftOut.length);
  const inOrder = (ids: readonly GrahaId[]) => GRAHAS.filter((id) => ids.includes(id));
  const far = (from: number, to: number) => {
    const years = Math.round(Math.abs(to - from) / DAY / 365.25);
    return to < from ? t('{0} years before', years) : t('{0} years after', years);
  };

  function cardOf(of: Asked, found: Return): Card {
    const away = elsewhere(of, found);
    return {
      title: t('A return of this sky'), devanagari: '', kind: fullDate(found.instant),
      lines: [`${count(of, found)}. ${far(of.instant, found.instant)}.`, t('The sky is shown as at {0} ({1}).', clock(found.instant), zone(found.instant))],
      facts: {
        rows: [
          [t('Same rashi'), names(inOrder(withKetu(found.same)))],
          ...away.map(({ id, was, now }) => [grahaName(id), t('{0}, not {1}', rashiName(now), rashiName(was))] as const),
        ],
        source: t('Reckoned by the Surya Siddhanta. Another panjika may differ.'),
      },
      action: { label: t('All returns'), run: reopen },
    };
  }

  function row(of: Asked, found: Return): HTMLElement {
    const away = elsewhere(of, found).map(({ id, now }) => t('{0} in {1}', grahaName(id), rashiName(now)));
    const button = make('button', { type: 'button' },
      make('strong', { textContent: fullDate(found.instant) }), ' ',
      make('b', { textContent: `${count(of, found)} · ${far(of.instant, found.instant)}` }), ' ',
      make('small', { textContent: t('Same rashi: {0}', names(inOrder(withKetu(found.same)))) }), ' ',
      ...(away.length > 0 ? [make('small', { className: 'away', textContent: t('Elsewhere: {0}', away.join(', ')) })] : []));
    button.addEventListener('click', () => {
      closeDialog(dialog);
      const { latitude, longitude } = place();
      const { bodies } = skyAt(found.instant, latitude, longitude, method());
      // One of the matching grahas that is up, the brighter first. If none is, the Moon.
      const face = (['moon', 'sun', 'venus', 'jupiter', 'saturn', 'mars', 'mercury'] as const).find((id) => bodies[id].vector[1] > 0.1 && (found.same as readonly GrahaId[]).includes(id)) ?? 'moon';
      show(found.instant, face, () => cardOf(of, found));
    });
    return button;
  }

  function fill(of: Asked, found: readonly Return[]): void {
    const before = closest(found.filter((r) => r.instant < of.instant), of.instant);
    const after = closest(found.filter((r) => r.instant > of.instant), of.instant);
    const part = (title: string, some: readonly Return[]) => [make('h3', { textContent: title }), make('div', { className: 'rows' }, ...some.map((r) => row(of, r)))];
    list.replaceChildren(
      ...(after ? part(t('The closest match after it'), [after]) : []),
      ...(before ? part(t('The closest match before it'), [before]) : []),
      ...(found.length > 2 ? part(t('All of them, by date'), found) : []));
    const all = GRAHAS.length - of.leftOut.length;
    said.textContent = found.some((r) => withKetu(r.same).length === all)
      ? t('All of its grahas come back to the same rashis together, which is rare.')
      : t('From 1600 to 2400 its grahas never all stand in the same rashis together again. These are the times that come closest.');
  }

  /** Looks a little at a time, and gives up when something else is asked. */
  function look(of: Asked): void {
    const mine = ++search;
    list.replaceChildren();
    said.textContent = t('Looking through 800 years…');
    const steps = findReturns(of.instant, method(), EARLIEST, LATEST, of.leftOut.filter((id): id is Counted => id !== 'ketu'));
    const slice = () => {
      if (mine !== search) return;
      const until = performance.now() + SLICE_MS;
      while (performance.now() < until) {
        const step = steps.next();
        if (!step.done) continue;
        inZone(of.zone, () => { fill(of, step.value); });
        return;
      }
      setTimeout(slice, 0);
    };
    setTimeout(slice, 0);
  }

  function reopen(): void {
    again.hidden = false;
    showDialog(dialog);
  }

  closer.addEventListener('click', () => { closeDialog(dialog); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(dialog); });
  again.addEventListener('click', () => {
    if (!asked) return;
    closeDialog(dialog);
    back(asked.instant, asked.birth);
  });
  // A birth leaves with the page, and so does what was asked about it.
  window.addEventListener('pagehide', () => {
    closeDialog(dialog);
    search++;
    asked = undefined;
    which.textContent = '';
    list.replaceChildren();
  });

  return {
    ask: () => {
      const { instant, birth } = sky();
      const leftOut = birth && !birth.timeKnown ? withKetu(unsure(instant, method())) : [];
      asked = { instant, birth, zone: birth ? birth.place.zone : place().zone, rashis: rashisAt(instant, method()), leftOut };
      const { rashis } = asked;
      inZone(asked.zone, () => {
        const known = GRAHAS.filter((id) => !leftOut.includes(id));
        which.replaceChildren(
          make('strong', { textContent: birth ? t('The sky at this birth') : `${fullDate(instant)}, ${clock(instant)}` }), ' ',
          make('span', { className: 'quiet', textContent: known.map((id) => t('{0} in {1}', grahaName(id), rashiName(rashis[id]))).join(', ') }),
          ...(leftOut.length > 0 ? [' ', make('span', { className: 'quiet', textContent: t('{0} changed rashi that day. Without a time of birth, it is left out.', names(leftOut)) })] : []));
      });
      again.hidden = true;
      look(asked);
      showDialog(dialog);
      dialog.scrollTop = 0;
    },
  };
}
