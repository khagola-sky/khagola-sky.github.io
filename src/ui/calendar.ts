import type { Place } from '../location/session.ts';
import { bengaliDate, monthLength, monthStart } from '../panjika/bengali-date.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import {
  BENGALI_MONTHS, bengaliDateText, civilDay, clock, ENGLISH_MONTHS, fullDate, inZone, onDay, showTwelveHours, twelveHours,
} from './format.ts';
import { weekdayName } from './names.ts';
import { method } from './system.ts';
import { bengali, digits, plainDigits, t } from './text.ts';
import { timeFields } from './time-fields.ts';

/** What the calendar is opened for: a day of the panjika, or a day and a time of the sky. */
export interface Question {
  readonly place: Place;
  readonly day: number;
  /** Minutes since midnight. Without them only the day is asked, and picking it is the answer. */
  readonly minutes: number | undefined;
  readonly picked: (day: number, minutes: number) => void;
}

const DAY = 86_400_000;
const dayNumber = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / DAY;
const [FIRST, LAST] = [dayNumber(1600, 1, 2), dayNumber(2400, 12, 30)];

type Lead = 'english' | 'bengali';

/** The two calendars, each as a way to count months and the days in them. */
const CALENDARS = {
  english: {
    months: ENGLISH_MONTHS,
    of: (day: number) => {
      const date = new Date(day * DAY);
      return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
    },
    start: (year: number, month: number) => dayNumber(year, month, 1),
    length: (year: number, month: number) => dayNumber(year, month + 1, 1) - dayNumber(year, month, 1),
  },
  bengali: {
    months: BENGALI_MONTHS,
    of: (day: number) => bengaliDate(day, method()),
    start: (year: number, month: number) => monthStart(year, month, method()),
    length: (year: number, month: number) => monthLength(year, month, method()),
  },
};

const dialog = byId('calendar-dialog');
const month = byId('calendar-month', HTMLSelectElement);
const year = byId('calendar-year', HTMLInputElement);
const grid = byId('calendar-grid');
let question: Question | undefined;
let lead: Lead = bengali ? 'bengali' : 'english';
let day = 0;
/** The month on show, counted from the year 0 of the calendar that leads. */
let shown = 0;
let clockChanged: () => void = () => undefined;

const time = timeFields(byId('calendar-time'), () => { drawChosen(); });

function drawChosen(): void {
  if (!question) return;
  const { place, minutes } = question;
  const picked = time.get();
  if (minutes === undefined || picked === undefined) return;
  const instant = onDay(day, picked);
  byId('calendar-chosen').textContent =
    `${fullDate(instant)}, ${clock(instant)}\n${bengaliDateText(dayBySunrise(instant, place.latitude, place.longitude))}`;
}

function draw(): void {
  const calendar = CALENDARS[lead];
  const other = CALENDARS[lead === 'english' ? 'bengali' : 'english'];
  const [y, m] = [Math.floor(shown / 12), (shown % 12) + 1];
  const [start, length] = [calendar.start(y, m), calendar.length(y, m)];
  for (const button of byId('calendar-lead').querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.value === lead));
  for (const button of byId('calendar-clock').querySelectorAll('button')) button.setAttribute('aria-pressed', String((button.value === '12') === twelveHours()));
  month.replaceChildren(...calendar.months.map((name, i) => new Option(name, String(i + 1))));
  month.value = String(m);
  if (document.activeElement !== year) year.value = digits(String(y));

  // The months of the other calendar that this one runs through.
  const name = (on: number) => {
    const date = other.of(on);
    return `${other.months[date.month - 1] ?? ''} ${digits(String(date.year))}`;
  };
  byId('calendar-span').textContent = t('Small figures: {0} and {1}', name(start), name(start + length - 1));

  const today = civilDay(Date.now());
  const heads = Array.from({ length: 7 }, (_, i) => Object.assign(document.createElement('span'), { className: 'weekday', textContent: [...weekdayName(i)].slice(0, bengali ? undefined : 2).join('').replace('বার', '') }));
  const days = Array.from({ length }, (_, i) => {
    const on = start + i;
    const small = other.of(on).day;
    const button = Object.assign(document.createElement('button'), { type: 'button', disabled: on < FIRST || on > LAST });
    button.append(digits(String(i + 1)), Object.assign(document.createElement('small'), { textContent: digits(String(small)), className: small === 1 ? 'first' : '' }));
    button.setAttribute('aria-label', `${inZone('UTC', () => fullDate(on * DAY))}, ${bengaliDateText(on)}`);
    button.setAttribute('aria-pressed', String(on === day));
    if (on === today) button.setAttribute('aria-current', 'date');
    // 1 January 1970 was a Thursday.
    if (i === 0) button.classList.add(`from-${String((((start + 4) % 7) + 7) % 7)}`);
    button.addEventListener('click', () => {
      day = on;
      if (question?.minutes === undefined) {
        const { picked } = question ?? {};
        close();
        picked?.(on, 720);
        return;
      }
      draw();
      grid.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    });
    return button;
  });
  grid.replaceChildren(...heads, ...days);
  drawChosen();
}

/** Moves to a month, but not beyond the years the sky can show. */
function turn(to: number): void {
  const { of } = CALENDARS[lead];
  const [first, last] = [of(FIRST), of(LAST)];
  shown = Math.max(first.year * 12 + first.month - 1, Math.min(last.year * 12 + last.month - 1, to));
  draw();
}

function face(on: number): void {
  const date = CALENDARS[lead].of(on);
  turn(date.year * 12 + date.month - 1);
}

function close(): void {
  closeDialog(dialog);
}

for (const button of byId('calendar-lead').querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const { of, start } = CALENDARS[lead];
    const before = start(Math.floor(shown / 12), (shown % 12) + 1);
    const chosen = of(day);
    const visible = chosen.year * 12 + chosen.month - 1 === shown;
    lead = button.value as Lead;
    face(visible ? day : before + 14);
  });
}
for (const button of byId('calendar-clock').querySelectorAll('button')) {
  button.addEventListener('click', () => {
    showTwelveHours(button.value === '12');
    time.draw();
    draw();
    clockChanged();
  });
}
byId('calendar-back').addEventListener('click', () => { turn(shown - 1); });
byId('calendar-forward').addEventListener('click', () => { turn(shown + 1); });
month.addEventListener('change', () => { turn(Math.floor(shown / 12) * 12 + Number(month.value) - 1); });
year.addEventListener('input', () => {
  const typed = Number(plainDigits(year.value).trim());
  if (Number.isInteger(typed) && typed >= 1000) turn(typed * 12 + (shown % 12));
});
year.addEventListener('blur', () => { setTimeout(draw); });
byId('calendar-show').addEventListener('click', () => {
  const minutes = time.get();
  const { picked } = question ?? {};
  close();
  if (minutes !== undefined) picked?.(day, minutes);
});
// The month of a birth must not stay behind when the page is left.
window.addEventListener('pagehide', () => {
  question = undefined;
  if (dialog.hasAttribute('open')) close();
  grid.replaceChildren();
  year.value = '';
  for (const id of ['calendar-span', 'calendar-chosen']) byId(id).textContent = '';
});

export function openCalendar(asked: Question, changed: () => void): void {
  question = asked;
  clockChanged = changed;
  ({ day } = asked);
  const whole = asked.minutes !== undefined;
  for (const id of ['calendar-time', 'calendar-chosen', 'calendar-show']) byId(id).hidden = !whole;
  time.draw();
  if (asked.minutes !== undefined) time.set(asked.minutes);
  showDialog(dialog);
  face(day);
}
