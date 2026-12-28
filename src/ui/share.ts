import type { Method } from '../engine/index.ts';
import { moonRashiAt, nakshatraAt, tithiAt } from '../engine/index.ts';
import type { Place } from '../location/session.ts';
import { dayBySunrise } from '../panjika/risen.ts';
import { spans } from '../panjika/spans.ts';
import type { LimbKind } from '../panjika/spans.ts';
import { direction, skyAt } from '../sky/frame.ts';
import type { Look } from '../sky/look.ts';
import type { SkyScene, View } from '../sky/scene.ts';
import { darkTime } from '../sky/tonight.ts';
import type { Birth } from './birth-dialog.ts';
import type { Card } from './card.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import { bengaliDateText, civilDay, clock, fullDate, onDay } from './format.ts';
import { nakshatraName, rashiName, tithiName } from './names.ts';
import { isDrik } from './system.ts';
import { bengali, t } from './text.ts';

const SITE = `https://khagola-sky.github.io/${bengali ? 'bn/' : ''}`;
/** The picture in the units its words are set in, and how many pixels each has: 1080x1350 in all, which chats show whole. */
const [WIDTH, HEIGHT, SCALE] = [432, 540, 2.5];
/** The leaf at the foot of the picture, with its margin. It is always the light one, as it leaves this device. */
const LEAF = { x: 10, height: 201, ink: '#2a1c12', red: '#8e2a1c', paper: '#ecdcb6', muted: '#6a5136', rule: 'rgb(142 42 28 / .42)' };

interface Shown {
  readonly instant: number;
  readonly method: Method;
  readonly place: Place;
  readonly birth: Birth | undefined;
  /** What the card tells of, if it is a day that is coming. */
  readonly title: string | undefined;
  /** What to write in place of the title, the time and the place. */
  readonly picture: Card['picture'];
}

interface Host {
  readonly scene: SkyScene;
  readonly look: Look;
  readonly shown: () => Shown;
  /** Draws the sky of the page again, at once. */
  readonly redraw: () => void;
}

export interface SharePicture {
  readonly open: () => void;
}

interface Words {
  readonly title: string;
  readonly lines: readonly string[];
  readonly readings: readonly (readonly [label: string, value: string])[];
  /** By what it is calculated, and how that compares with a printed panjika, if it was compared. */
  readonly by: string;
}

/** What the leaf says. A place read from the device, or typed as numbers, is never named. */
function wordsOf({ instant, method, place, birth, title, picture }: Shown, tonight: boolean, born: boolean): Words {
  const lines: string[] = [...(picture?.lines ?? [])];
  if (!picture && (!birth || born)) {
    const timed = !birth || birth.timeKnown;
    lines.push(timed ? `${fullDate(instant)}, ${clock(instant)}` : fullDate(instant));
    const named = place.source !== 'device' && place.name !== 'Typed coordinates';
    lines.push([bengaliDateText(timed ? dayBySunrise(instant, place.latitude, place.longitude) : civilDay(instant)), ...(named ? [t(place.name)] : [])].join(' · '));
  }
  const reading = (kind: LimbKind, at: typeof tithiAt, name: (n: number) => string) => {
    if (!birth || birth.timeKnown) return name(at(instant, method).number);
    // With no time known, every one that ran during that day.
    const day = civilDay(instant);
    return spans(kind, onDay(day, 0), onDay(day + 1, 0), method).map(({ number }) => name(number)).join(' / ');
  };
  return {
    title: birth ? t('The sky at this birth') : picture?.title ?? title ?? (tonight ? t('Tonight’s sky') : t('The sky')),
    lines,
    readings: [
      [t('Tithi'), reading('tithi', tithiAt, tithiName)],
      [t('Nakshatra'), reading('nakshatra', nakshatraAt, nakshatraName)],
      ...(birth ? [[t('Moon’s rashi'), reading('rashi', moonRashiAt, rashiName)] as const] : []),
    ],
    by: isDrik(method)
      ? `${t('Calculated by Drik Siddhanta.')} ${t('Tithi times were within 1 minute of India’s Rashtriya Panchang (2026-27).')}`
      : [t('Calculated by the Surya Siddhanta.'), ...(method.fromSunrise ? [t('Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).')] : [])].join(' '),
  };
}

/** When tonight's sky is at its best: dark, and before midnight with the Moon well up, if it is up by then. */
function eveningTime({ method, place: { latitude, longitude } }: Shown): number {
  const dark = darkTime(Date.now(), latitude, longitude, method);
  const midnight = onDay(civilDay(dark) + 1, 0);
  for (let at = dark; at < midnight; at += 10 * 60_000) {
    if (direction(skyAt(at, latitude, longitude, method).bodies.moon.vector).altitude > 20) return at;
  }
  return dark;
}

/** Lays the words on the leaf. */
function drawLeaf(pen: CanvasRenderingContext2D, { title, lines, readings, by }: Words): void {
  const style = getComputedStyle(document.documentElement);
  const [display, plain] = ['--display', '--text'].map((name) => style.getPropertyValue(name));
  const { x, height, ink, red, paper, muted, rule } = LEAF;
  const width = WIDTH - 2 * x;
  const top = HEIGHT - x - height;
  const [left, right] = [x + 20, x + width - 20];

  /** Writes a line, made smaller if it would not fit. */
  const write = (words: string, at: number, y: number, size: number, family: string | undefined, color: string, room = right - left, weight = 400) => {
    const set = (px: number) => { pen.font = `${String(weight)} ${px.toFixed(2)}px ${family ?? 'serif'}`; };
    set(size);
    const long = pen.measureText(words).width;
    if (long > room) set((size * room) / long);
    pen.fillStyle = color;
    pen.fillText(words, at, y);
  };

  pen.shadowColor = 'rgb(0 0 0 / .5)';
  pen.shadowBlur = 14 * SCALE;
  pen.fillStyle = paper;
  pen.beginPath();
  const [r, b] = [10, top + height];
  pen.moveTo(x + r, top);
  pen.arcTo(x + width, top, x + width, b, r);
  pen.arcTo(x + width, b, x, b, r);
  pen.arcTo(x, b, x, top, r);
  pen.arcTo(x, top, x + width, top, r);
  pen.fill();
  pen.shadowColor = 'transparent';
  // The margin rules of a manuscript.
  pen.fillStyle = rule;
  for (const at of [x + 8, x + width - 9]) pen.fillRect(at, top, 1, height);

  pen.textAlign = 'left';
  pen.textBaseline = 'alphabetic';
  write(title, left, top + 33, 25, display, ink, lines.length > 0 ? right - left : right - left);
  lines.forEach((line, i) => { write(line, left, top + 54 + i * 19, 14.5, plain, muted); });
  const below = top + 60 + lines.length * 19;
  const share = (right - left) / readings.length;
  readings.forEach(([label, value], i) => {
    write(label, left + i * share, below + 8, 12, plain, red, share - 14);
    write(value, left + i * share, below + 28, 18, display, ink, share - 14);
  });
  pen.fillStyle = rule;
  pen.fillRect(left, b - 60, right - left, 1);
  write(SITE.replace(/^https:\/\/|\/$/g, ''), left, b - 43, 13, plain, red, 260, 600);
  write(by, left, b - 27, 10.5, plain, muted);
  write(t('For vrata and puja, follow your own panjika.'), left, b - 11, 13, plain, ink, right - left, 600);
  pen.textAlign = 'right';
  write(bengali ? 'খগোল' : 'खगोल', right, b - 40, 20, `"Khagola Wordmark", ${display ?? 'serif'}`, ink, 80);
}

/** Writes the names on the sky as the page does, in the style it gives them. */
function drawNames(pen: CanvasRenderingContext2D, names: ReturnType<SkyScene['snapshot']>['names']): void {
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.shadowColor = 'rgb(0 0 0 / .8)';
  pen.shadowBlur = 4 * SCALE;
  const bodies = names.filter(({ element }) => element.classList.contains('body'));
  for (const { element, x, y } of names) {
    // Nobody can turn a picture to part a name from the body it runs across. The leaf names the Moon's nakshatra.
    if (element.classList.contains('nakshatra') && bodies.some((b) => Math.abs(b.x - x) < 70 && y - b.y > -48 && y - b.y < 16)) continue;
    const { fontWeight, fontSize, fontFamily, color, opacity } = getComputedStyle(element);
    pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    pen.fillStyle = color;
    pen.globalAlpha = Number(opacity);
    pen.fillText(element.textContent, x, y);
  }
  pen.globalAlpha = 1;
}

/** The panel that makes a picture of the sky and hands it to the phone, or saves it. */
export function setUpShare({ scene, look, shown, redraw }: Host): SharePicture {
  const dialog = byId('share-dialog');
  const canvas = byId('share-picture', HTMLCanvasElement);
  const send = byId('share-send');
  const save = byId('share-save');
  const problem = byId('share-problem');
  const born = byId('share-born', HTMLInputElement);
  let tonight = false;
  /** The finished picture. It must be ready before the tap, since a browser shares only at a tap. */
  let file: File | undefined;
  let attempt = 0;

  function viewOf({ instant, method, place }: Shown): View {
    // Turned to the ground, as when the Moon of a birth has set, a picture would show little.
    if (!tonight && look.altitude > 5) {
      const wide = canvas.ownerDocument.documentElement.clientWidth > canvas.ownerDocument.documentElement.clientHeight;
      return { azimuth: look.azimuth, altitude: look.altitude, roll: 0, fov: Math.max(12, Math.min(95, look.fov * (wide ? 1.1 : 0.85))) };
    }
    // The Moon if it is up, or else the Sun by day, or else a planet.
    const { bodies } = skyAt(instant, place.latitude, place.longitude, method);
    const up = (['moon', 'sun', 'jupiter', 'venus', 'saturn', 'mars', 'mercury'] as const).map((id) => direction(bodies[id].vector));
    const found = up.find(({ altitude }) => altitude > 12);
    return { azimuth: found?.azimuth ?? 180, altitude: Math.max(22, Math.min(66, found?.altitude ?? 30)), roll: 0, fov: 72 };
  }

  async function draw(): Promise<void> {
    const mine = ++attempt;
    file = undefined;
    for (const button of [send, save]) button.setAttribute('disabled', '');
    problem.hidden = true;
    const now = shown();
    const { latitude, longitude } = now.place;
    const subject: Shown = tonight ? { ...now, instant: eveningTime(now), title: undefined, picture: undefined } : now;
    for (const button of byId('share-which').querySelectorAll('button')) button.setAttribute('aria-pressed', String((button.value === 'tonight') === tonight));
    const words = wordsOf(subject, tonight, born.checked);

    // A canvas does not wait for its fonts.
    const style = getComputedStyle(document.documentElement);
    const said = [words.title, ...words.lines, ...words.readings.flat(), 'aA'].join(' ');
    await Promise.all([
      document.fonts.load(`20px ${style.getPropertyValue('--display')}`, said),
      document.fonts.load(`20px ${style.getPropertyValue('--text')}`, said),
      document.fonts.load(`600 20px ${style.getPropertyValue('--text')}`, said),
      document.fonts.load('20px "Khagola Wordmark"', 'खगोलখগোল'),
    ].map((loading) => loading.catch(() => [])));
    if (mine !== attempt) return;

    canvas.width = WIDTH * SCALE;
    canvas.height = HEIGHT * SCALE;
    const pen = canvas.getContext('2d');
    if (!pen) return;
    if (tonight) scene.setSky(skyAt(subject.instant, latitude, longitude, subject.method), nakshatraAt(subject.instant, subject.method).number);
    const { names } = scene.snapshot(pen, viewOf(subject), WIDTH, HEIGHT, LEAF.height + LEAF.x);
    pen.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    drawNames(pen, names);
    drawLeaf(pen, words);
    redraw();
    canvas.setAttribute('aria-label', [words.title, ...words.lines, ...words.readings.map((r) => r.join(': ')), t('For vrata and puja, follow your own panjika.').replace(/[.।]$/, '')].join('. '));

    canvas.toBlob((blob) => {
      if (mine !== attempt || !blob) return;
      // The name of the file tells nothing of a birth.
      file = new File([blob], 'khagola-sky.jpg', { type: 'image/jpeg' });
      send.hidden = !canShare(file);
      save.classList.toggle('main', Boolean(send.hidden));
      for (const button of [send, save]) button.removeAttribute('disabled');
    }, 'image/jpeg', 0.9);
  }

  function canShare(picture: File): boolean {
    return 'canShare' in navigator && navigator.canShare({ files: [picture] });
  }

  send.addEventListener('click', () => {
    if (!file) return;
    navigator.share({ files: [file], text: t('See the sky for yourself: {0}', SITE) }).catch((error: unknown) => {
      // Closing the phone's own list is no failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      problem.hidden = false;
      problem.textContent = t('The picture could not be shared. Save it, and send it from your photos.');
    });
  });
  save.addEventListener('click', () => {
    if (!file) return;
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
    link.click();
    // Some browsers read it only after a while.
    setTimeout(() => { URL.revokeObjectURL(link.href); }, 60_000);
  });
  for (const button of byId('share-which').querySelectorAll('button')) {
    button.addEventListener('click', () => {
      tonight = button.value === 'tonight';
      void draw();
    });
  }
  born.addEventListener('change', () => { void draw(); });
  // A birth must not stay behind when the page is left.
  window.addEventListener('pagehide', () => {
    attempt++;
    file = undefined;
    canvas.width = 0;
    canvas.removeAttribute('aria-label');
    for (const button of [send, save]) button.setAttribute('disabled', '');
    if (dialog.hasAttribute('open')) closeDialog(dialog);
  });

  return {
    open: () => {
      const { birth } = shown();
      tonight = false;
      // They are shown only to those the visitor chooses.
      born.checked = false;
      byId('share-which').hidden = birth !== undefined;
      byId('share-details').hidden = !birth;
      showDialog(dialog);
      void draw();
    },
  };
}
