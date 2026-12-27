import './birthday.css';
import type { GrahaId, Method } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import type { Birthday, BirthTithi, Kept } from '../panjika/tithi-birthday.ts';
import { birthdaysFrom, birthTithis } from '../panjika/tithi-birthday.ts';
import { bestTime } from '../sky/best-time.ts';
import type { Birth } from './birth-dialog.ts';
import type { Card } from './card.ts';
import { when } from './coming.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { BENGALI_MONTHS, bengaliDateText, civilDay, fullDate, inZone, onDay, zone } from './format.ts';
import { make, makeCloser } from './make.ts';
import { tithiName } from './names.ts';
import { digits, t } from './text.ts';

const DAY = 86_400_000;
const YEARS = 10;
/** Where a birth without a time gives more than one tithi, each gets fewer years. */
const FEWER = 5;

export interface Host {
  /** Where the visitor is now, not where the birth was. */
  readonly place: () => Place;
  readonly method: () => Method;
  readonly show: (instant: number, face: GrahaId, card: () => Card) => void;
  readonly back: (birth: Birth) => void;
}

export interface BirthdayPage {
  readonly open: (birth: Birth) => void;
}

/** One date in the list, with the months that lead to it. */
interface Entry {
  readonly kept: Kept;
  readonly of: BirthTithi;
  readonly lunar: Birthday['lunar'] | undefined;
  readonly bengali: boolean;
  readonly notes: readonly string[];
}

const monthName = (month: number) => BENGALI_MONTHS[month - 1] ?? '';
const byLunar = ({ number, lunar }: BirthTithi) => t('{0} of the lunar month {1}', tithiName(number), monthName(lunar.month));
const byBengali = ({ number, bengali }: BirthTithi) => t('{0} in the Bengali month {1}', tithiName(number), monthName(bengali));
/** A day is a number and has no zone, so it is written as in UTC. */
const dateOf = (day: number) => inZone('UTC', () => fullDate(day * DAY));

function entriesOf(of: BirthTithi, { year, lunar, bengali }: Birthday): Entry[] {
  const month = monthName(of.lunar.month);
  const own = monthName(of.bengali);
  const notes = [
    ...(lunar.twice ? [t('The lunar month {0} comes twice that year. This is in the second, the natural one, not in the extra (adhika) one.', month)] : []),
    ...(lunar.shared ? [t('That year the lunar month {0} is one with the month before it (kshaya).', month)] : []),
    ...(lunar.doubtful ? [t('That year the Sun changes rashi close to a new moon. Another panjika may count the months differently, and give a date about a month away.')] : []),
    ...(bengali.length === 0 ? [t('In the Bengali month {0} of {1} the tithi has no day, so only this date is given.', own, digits(String(year)))] : []),
  ];
  const other = ({ other: day }: Kept) => (day === undefined ? [] : [t('By the Dharmasindhu it is {0}.', dateOf(day))]);
  const again = bengali.length > 1 ? [t('The tithi comes twice in the Bengali month {0} that year.', own)] : [];
  const twice = ({ sunrises }: Kept) => (sunrises > 1 ? [t('It runs at two sunrises. The day is chosen by the Dharmasindhu.')] : []);
  const both = bengali.some(({ day }) => day === lunar.day);
  return [
    both ? { kept: lunar, of, lunar, bengali: true, notes: [...other(lunar), ...twice(lunar), ...again, ...notes] }
      : { kept: lunar, of, lunar, bengali: false, notes: [...other(lunar), ...twice(lunar), ...notes] },
    ...bengali.filter(({ day }) => day !== lunar.day).map((kept) => ({
      kept, of, lunar: undefined, bengali: true,
      notes: [...other(kept), ...twice(kept), ...again],
    })),
  ];
}

const wayOf = ({ lunar, bengali }: Entry) => (lunar && bengali ? t('By both months') : lunar ? t('By the lunar month') : t('By the Bengali month'));

/** Fills the page of tithi birthdays. Fetched when it is first asked for. */
export function setUpBirthdays({ place, method, show, back }: Host): BirthdayPage {
  const closer = makeCloser();
  const where = make('p', { id: 'birthday-where', className: 'quiet' });
  const list = make('div', { id: 'birthday-list' });
  const again = make('button', { type: 'button', id: 'birthday-back', textContent: t('Back to the birth sky') });
  const dialog = make('dialog', { id: 'birthday-dialog' }, make('div', { className: 'sheet folio' },
    make('header', {}, make('h2', { id: 'birthday-title', textContent: t('Tithi birthday') }), closer),
    where,
    make('p', { className: 'heed' },
      make('span', { textContent: t('Calculated by the Surya Siddhanta.') }), ' ',
      make('span', { className: 'compared', textContent: t('Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).') }), ' ',
      make('strong', { textContent: t('For vrata and puja, follow your own panjika.') })),
    list, again,
    make('details', {}, make('summary', { textContent: t('How the day is chosen') }),
      make('p', { className: 'quiet', textContent: t('A tithi birthday is the day on which the tithi of the birth comes round again. Some families count it by the lunar month, and some by the Bengali month, so both are given.') }),
      make('p', { className: 'quiet', textContent: t('The lunar month runs from new moon to new moon. When a month comes twice in a year, the birthday is kept in the natural month, not in the extra (adhika) one.') }),
      make('p', { className: 'quiet', textContent: t('The date is the day at whose sunrise the tithi is running, at your place now, not at the place of birth. This is the rule of the Nirnayasindhu. If the tithi runs at no sunrise, it is the day in which it begins.') }),
      make('p', { className: 'quiet', textContent: t('Another old book, the Dharmasindhu, first looks for the day that has the nakshatra of the birth as well. Otherwise it takes the day before, if the tithi ends within 96 minutes of sunrise. Where that gives another day, it is shown too.') }),
      make('p', { className: 'quiet', textContent: t('We found no old rule for a tithi that comes twice in a Bengali month, or has no day in it. The page shows both days, or says that there is none.') }))));
  dialog.setAttribute('aria-labelledby', 'birthday-title');
  document.body.append(dialog);
  let asked: Birth | undefined;

  /** The card under the sky of the day. Nothing in it or in its picture tells when the birth was. */
  function cardOf(entry: Entry, shown: number): Card {
    const { kept, of, lunar, bengali, notes } = entry;
    const names = [...(lunar ? [byLunar(of)] : []), ...(bengali ? [byBengali(of)] : [])];
    const date = t('{0}, {1}', dateOf(kept.day), bengaliDateText(kept.day));
    return {
      title: t('Tithi birthday'), devanagari: '', kind: date,
      lines: [...names.map((name) => t('{0}.', name)), ...notes, t('The sky is shown as at {0} ({1}).', when(shown), zone(shown))],
      facts: { rows: [[t('Begins'), when(kept.start)], [t('Ends'), when(kept.end)]], source: t('Reckoned by the Surya Siddhanta. Another panjika may differ.') },
      action: { label: t('All tithi birthdays'), run: () => { again.hidden = false; showDialog(dialog); } },
      picture: { title: t('Tithi birthday'), lines: [date, names.length > 1 ? t('{0}: lunar {1}, Bengali {2}', tithiName(of.number), monthName(of.lunar.month), monthName(of.bengali)) : names[0] ?? ''] },
    };
  }

  function row(entry: Entry, today: number): HTMLElement {
    const { kept, notes } = entry;
    const days = kept.day - today;
    const button = make('button', { type: 'button' },
      make('strong', { textContent: dateOf(kept.day) }), ' ',
      make('span', { className: 'far', textContent: days < 0 ? '' : days === 0 ? t('Today') : days === 1 ? t('Tomorrow') : days < 400 ? t('In {0} days', days) : '' }), ' ',
      make('b', { textContent: `${wayOf(entry)} · ${bengaliDateText(kept.day)}` }), ' ',
      make('small', { textContent: t('{0} to {1}', when(kept.start), when(kept.end)) }),
      ...notes.flatMap((textContent) => [' ', make('small', { className: 'note', textContent })]));
    button.addEventListener('click', () => {
      closeDialog(dialog);
      const { latitude, longitude } = place();
      const { number } = entry.of;
      const shown = bestTime({ kind: 'tithi', number, start: kept.start, end: kept.end, day: kept.day, twice: false }, latitude, longitude, method());
      show(shown, 'moon', () => cardOf(entry, shown));
    });
    return button;
  }

  function part(of: BirthTithi, today: number, years: number): Node[] {
    const { past, coming } = birthdaysFrom(of, today, years, place(), method());
    const sorted = (all: readonly Birthday[]) => all.flatMap((b) => entriesOf(of, b)).sort((a, b) => a.kept.day - b.kept.day);
    const entries = sorted(coming);
    const gone = [...sorted(past ? [past] : []), ...entries.filter(({ kept }) => kept.day < today)];
    const rows = (some: readonly Entry[]) => make('div', { className: 'rows' }, ...some.map((e) => row(e, today)));
    return [
      make('p', { className: 'names' }, make('strong', { textContent: byLunar(of) }), ' ', make('strong', { textContent: byBengali(of) }),
        ...(of.lunar.adhika ? [' ', make('span', { className: 'quiet', textContent: t('The birth was in an extra (adhika) month. In other years the birthday is kept in the natural month of that name.') })] : [])),
      rows(entries.filter(({ kept }) => kept.day >= today)),
      make('h3', { textContent: t('Already past') }), rows(gone.slice(-2)),
    ];
  }

  function fill(birth: Birth): void {
    const { instant, timeKnown, place: born } = birth;
    const found = timeKnown
      ? birthTithis(instant, instant, dayBySunrise(instant, born.latitude, born.longitude), method())
      : inZone(born.zone, () => {
        const day = civilDay(instant);
        return birthTithis(onDay(day, 0), onDay(day + 1, 0), day, method());
      });
    const at = place();
    inZone(at.zone, () => {
      const now = Date.now();
      // Its own day lasts until sunrise.
      const today = dayBySunrise(now, at.latitude, at.longitude);
      where.textContent = t('At {0}. Times are {1}.', t(at.name), zone(now));
      list.replaceChildren(
        ...(found.length > 1 ? [make('p', { textContent: t('The time of birth is not known, and more than one tithi ran that day. Each is given with its dates.') })] : []),
        ...found.flatMap((of) => part(of, today, found.length > 1 ? FEWER : YEARS)));
    });
  }

  closer.addEventListener('click', () => { closeDialog(dialog); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(dialog); });
  again.addEventListener('click', () => {
    if (!asked) return;
    closeDialog(dialog);
    back(asked);
  });
  // A birth leaves with the page, and so do its days.
  window.addEventListener('pagehide', () => {
    closeDialog(dialog);
    asked = undefined;
    list.replaceChildren();
  });

  return {
    open: (birth) => {
      asked = birth;
      again.hidden = true;
      fill(birth);
      showDialog(dialog);
      dialog.scrollTop = 0;
    },
  };
}
