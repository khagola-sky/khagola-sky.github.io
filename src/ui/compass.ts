import './compass.css';
import type { Place } from '../location/session.ts';
import type { RealPlace, TargetId } from '../modern/targets.ts';
import type { Look } from '../sky/look.ts';
import type { Motion } from '../sky/motion.ts';
import { PARTS, TurnCheck } from '../sky/turn-check.ts';
import type { Sighting } from '../sky/viewfinder.ts';
import { fieldFrom } from '../sky/viewfinder.ts';
import type { CameraView } from './camera.ts';
import { closeDialog, showDialog } from './dialog.ts';
import { byId } from './dom.ts';
import { clock } from './format.ts';
import { make, makeCloser } from './make.ts';
import { POOR } from './motion.ts';
import { grahaName, pointName } from './names.ts';
import { isDrik } from './system.ts';
import { t } from './text.ts';

/** Without a reading to compare for this long, this phone or browser does not give both. */
const UNCOMPARED_MS = 3000;
/** A wish to line up is forgotten if the camera takes longer than this to open. */
const WISH_MS = 60_000;
/** Further than this from the height where it should be, it must be something else. */
const WRONG = 10;
/** Where the two rings of the last step stand, in parts of half the screen's height. The styles place them. */
const ASIDE = 0.6;

interface Host {
  readonly look: Look;
  readonly sensor: Motion;
  readonly place: () => Place;
  readonly calm: () => boolean;
  /** Whether the camera's picture shows. */
  readonly through: () => boolean;
  readonly camera: () => CameraView | undefined;
  readonly say: (text: string) => void;
  readonly changed: () => void;
}

export interface CompassPage {
  readonly open: () => void;
  /** The camera's picture came, or went. */
  readonly seen: (picture: boolean) => void;
}

type Step = 'about' | 'eight' | 'turn' | 'line' | 'shadow' | 'lens';
const SVG = 'http://www.w3.org/2000/svg';
function draw(tag: string, attributes: Readonly<Record<string, string>>, ...children: Element[]): SVGElement {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

const quiet = (textContent: string) => make('p', { className: 'quiet', textContent });
const line = (textContent: string) => make('p', { textContent });
const degrees = (value: number) => Math.max(1, Math.ceil(value));

/** The panel of the compass and its guide. Fetched when it is first opened. */
export function setUpCompass({ look, sensor, place, calm, through, camera, say, changed }: Host): CompassPage {
  const title = make('h2', { id: 'compass-title' });
  const body = make('div', { id: 'compass-body' });
  const closer = makeCloser();
  const dialog = make('dialog', { id: 'compass-dialog' }, make('div', { className: 'sheet folio' }, make('header', {}, title, closer), body));
  dialog.setAttribute('aria-labelledby', 'compass-title');
  document.body.append(dialog);

  const ring = make('div', { id: 'aim-ring' });
  const aimText = make('p', { id: 'aim-text', role: 'status' });
  const aimDone = make('button', { type: 'button', id: 'aim-done', className: 'main', textContent: t('It is in the ring') });
  const aimStop = make('button', { type: 'button', id: 'aim-cancel', textContent: t('Cancel') });
  const aim = make('div', { id: 'aim', hidden: true }, ring, make('div', { id: 'aim-bar' }, aimText, make('div', { className: 'row' }, aimDone, aimStop)));
  byId('app').append(aim);

  let timer: ReturnType<typeof setTimeout> | undefined;
  /** What to begin once the camera is open. */
  let wish: { readonly begin: () => void; readonly at: number } | undefined;
  let fovBefore: number | undefined;
  let done: (() => void) | undefined;

  const button = (textContent: string, act: () => void, main = false) => {
    const element = make('button', { type: 'button', textContent, className: main ? 'main' : '' });
    element.addEventListener('click', act);
    return element;
  };
  const row = (...buttons: HTMLElement[]) => make('div', { className: 'row' }, ...buttons);
  const rest = () => {
    clearTimeout(timer);
    sensor.compared = undefined;
  };
  const close = () => {
    rest();
    closeDialog(dialog);
    changed();
  };
  closer.addEventListener('click', close);
  dialog.addEventListener('close', rest);

  /** How sure the compass is, in words. */
  function standing(): HTMLElement[] {
    const { given, measured, lined, state } = sensor;
    const strong = (text: string) => make('p', { id: 'compass-state', textContent: text });
    if (lined) return [strong(t('The sky is lined up with {0}.', lined)), quiet(t('It stays so until you change it or leave the site.'))];
    if (state === 'loose') return [strong(t('This phone gives no compass.')), quiet(t('The sky turns with the phone, but does not know where north is. Step 3 can tell it.'))];
    if (given !== undefined) return [strong(t('Your compass may be off by up to about {0}°.', degrees(given))), quiet(t('Your phone says so itself.'))];
    if (measured) return [strong(t('Your compass is off by up to about {0}°.', degrees(measured.degrees))), quiet(t('Found at {0} by turning round once.', clock(measured.at)))];
    return [strong(t('The compass is not checked yet.')), quiet(t('Phones like yours do not tell a website how sure their compass is. Step 2 finds out.'))];
  }

  function about(): HTMLElement[] {
    const undo = button(t('Undo all corrections'), () => {
      sensor.straighten();
      camera()?.unmeasure();
      show('about');
      changed();
    });
    undo.id = 'compass-undo';
    undo.hidden = !sensor.corrected && !camera()?.isMeasured();
    return [
      ...standing(),
      line(t('Metal nearby, a magnetic case or holder, cars and loudspeakers pull a compass aside.')),
      make('h3', { textContent: t('Make it fit better') }),
      make('ol', { id: 'compass-steps' }, ...([
        ['eight', t('Wave the phone in a figure of eight')],
        ['turn', t('Turn round once to check the compass')],
        ['line', t('Line up with the real sky')],
        ['lens', t('Measure your camera')],
      ] as const).map(([step, words]) => make('li', {}, button(words, () => { show(step); })))),
      row(button(t('Begin'), () => { show('eight'); }, true), undo),
      quiet(t('What is set right here is kept only until you leave the site. Nothing of it is stored or sent.')),
    ];
  }

  function eight(): HTMLElement[] {
    const path = 'M60 40C80 10 110 10 110 40S80 70 60 40S10 10 10 40S40 70 60 40Z';
    const phone = draw('rect', { class: 'phone', x: '-6', y: '-11', width: '12', height: '22', rx: '2' });
    const picture = draw('svg', { id: 'eight', viewBox: '0 0 120 80', 'aria-hidden': 'true' }, draw('path', { d: path }), phone);
    if (calm()) phone.setAttribute('transform', 'translate(60 40)');
    else phone.append(draw('animateMotion', { dur: '4s', repeatCount: 'indefinite', rotate: 'auto', path }));
    const holder = make('div', {});
    holder.append(picture);
    return [
      holder,
      line(t('Stand away from metal and take off a magnetic case. Then wave the phone in a large figure of eight a few times, turning your wrist as you go.')),
      quiet(t('This makes most phones set their compass right by themselves. A website cannot see whether yours did.')),
      row(button(t('Next'), () => { show('turn'); }, true), button(t('Back'), () => { show('about'); })),
    ];
  }

  function turn(): HTMLElement[] {
    const next = (main: boolean) => button(main ? t('Next') : t('Skip'), () => { show('line'); }, main);
    const back = () => button(t('Back'), () => { show('eight'); });
    if (sensor.state === 'loose') return [line(t('This phone gives no compass, so there is nothing to check.')), row(next(true), back())];
    if (sensor.given !== undefined) return [line(t('Your phone tells how sure its compass is, so there is nothing to check: up to about {0}° off.', degrees(sensor.given))), row(next(true), back())];
    const check = new TurnCheck();
    const parts = Array.from({ length: PARTS }, (_, i) => {
      const at = (angle: number) => `${(50 + 40 * Math.sin(angle)).toFixed(2)} ${(50 - 40 * Math.cos(angle)).toFixed(2)}`;
      const [from, to] = [((i + 0.08) * 2 * Math.PI) / PARTS, ((i + 0.92) * 2 * Math.PI) / PARTS];
      return draw('path', { d: `M${at(from)}A40 40 0 0 1 ${at(to)}` });
    });
    const said = make('p', { id: 'turn-said', role: 'status', textContent: t('Hold the phone flat in front of you, like a plate, and turn slowly all the way round, in about 20 seconds.') });
    const buttons = row(next(false), back());
    const holder = make('div', {});
    holder.append(draw('svg', { id: 'turn', viewBox: '0 0 100 100', 'aria-hidden': 'true' }, ...parts));
    timer = setTimeout(() => {
      sensor.compared = undefined;
      said.textContent = t('This browser does not tell enough to check the compass. Steps 3 and 4 still work.');
      buttons.replaceChildren(next(true), back());
    }, UNCOMPARED_MS);
    sensor.compared = (comparison) => {
      clearTimeout(timer);
      check.add(comparison);
      parts.forEach((part, i) => { part.setAttribute('class', `${check.seen[i] ? 'seen' : ''}${i === check.part ? ' now' : ''}`); });
      if (check.result === undefined) {
        said.textContent = check.hint === 'level' ? t('Hold the phone flat, like a plate.')
          : check.hint === 'slow' ? t('A little slower.')
            : check.seen.every(Boolean) ? t('Almost done. Turn a little further.') : t('Good. Go on turning the same way until the ring is full.');
        return;
      }
      rest();
      sensor.measured = { degrees: check.result, at: Date.now() };
      const off = degrees(check.result);
      const poor = off > POOR;
      said.textContent = `${t('Your compass is off by up to about {0}°.', off)} ${poor
        ? t('That is a lot. Move away from metal and do the figure of eight again.')
        : off > 5 ? t('That is usual for a phone. The next step sets it right.') : t('That is good for a phone.')}`;
      buttons.replaceChildren(...(poor ? [button(t('Do step 1 again'), () => { show('eight'); }, true), next(false)] : [next(true), button(t('Check again'), () => { show('turn'); })]));
    };
    return [holder, said, quiet(t('This finds an error that changes as you turn. One that is the same all round shows only in step 3.')), buttons];
  }

  function lineUp(): HTMLElement[] {
    const here = place();
    const skip = () => row(button(t('Skip'), () => { show('lens'); }), button(t('Back'), () => { show('turn'); }));
    if (here.source === 'default') {
      return [
        line(t('Set your own place first. The real Moon stands elsewhere in the sky for someone in another town.')),
        row(button(t('Set my place'), () => {
          close();
          byId('place-button').click();
        }, true)),
        skip(),
      ];
    }
    const found = make('div', { id: 'compass-targets', role: 'status' });
    void import('../modern/targets.ts').then(({ targets }) => {
      const list = targets(Date.now(), here.latitude, here.longitude);
      found.replaceChildren(...(list.length === 0
        ? [line(t('The Sun, Moon, Venus and Jupiter are not in a good place now. Try again later, or slide the sky with a finger until it fits.'))]
        : [
          line(t('Put it in the ring on the camera’s picture, and the sky moves to fit. Choose one:')),
          ...list.map((target) => {
            const choice = button('', () => { if (target.id === 'sun') show('shadow'); else withCamera(() => { aimAt(target); }); }, true);
            choice.append(make('b', { textContent: grahaName(target.id) }), ' ', make('span', { textContent: target.id === 'sun' ? t('by your phone’s shadow') : t('{0}° up in the {1}', Math.round(target.altitude), pointName(target.azimuth)) }));
            return choice;
          }),
        ]));
    }).catch(() => { found.replaceChildren(line(t('This needs a connection the first time. Try again.'))); });
    return [found, quiet(t('This goes by where they really stand, also while the sky shows the Surya Siddhanta.')), skip()];
  }

  /** The Sun is never faced. Its light, past the phone, points the way as well. */
  function shadow(): HTMLElement[] {
    // Someone seen from the side, and then the floor as they see it: their own shadow, with that of the phone in its hand.
    const side = draw('svg', { viewBox: '0 0 150 110', 'aria-hidden': 'true' },
      draw('path', { class: 'ray', d: 'M24 18L136 101' }),
      draw('circle', { class: 'sun', cx: '16', cy: '12', r: '8' }),
      draw('path', { class: 'ground', d: 'M4 102H146' }),
      draw('path', { class: 'body', d: 'M56 102L59 80V67M62 102L59 80M59 70L78 60' }),
      draw('circle', { class: 'head', cx: '59', cy: '59', r: '5' }),
      draw('path', { class: 'phone', d: 'M77 63L81 54' }),
      draw('path', { class: 'dark', d: 'M64 104H124' }),
      draw('path', { class: 'phone', d: 'M131 104H139' }));
    const floor = draw('svg', { viewBox: '0 0 150 110', 'aria-hidden': 'true' },
      draw('path', { class: 'ground', d: 'M4 40H146M4 78H146M48 4V106M104 4V106' }),
      draw('path', { class: 'shade', d: 'M50 110L53 68Q54 58 63 57H72Q80 58 81 66L79 110H69L67 88L62 110Z' }),
      draw('path', { class: 'dark', d: 'M78 62L100 44' }),
      draw('circle', { class: 'shade', cx: '67', cy: '46', r: '9' }),
      draw('rect', { class: 'shade', x: '93', y: '17', width: '15', height: '29', rx: '2' }),
      draw('circle', { class: 'ring', cx: '100.5', cy: '21', r: '12' }));
    const holder = make('div', { id: 'shadow' });
    holder.append(side, floor);
    return [
      holder,
      make('p', { id: 'sun-warning', textContent: t('Never look at the Sun, and never point the phone at it, not even for a moment. It can harm your eyes for good.') }),
      make('ol', {}, ...[
        t('Stand in direct sunshine with your back to the Sun, so that your shadow falls in front of you. Soft light in a room is not enough.'),
        t('Hold the phone up as if to take a photo, a little to one side. Your shadow now holds a small dark rectangle: that is the phone’s shadow.'),
        t('Bring the top of that rectangle, where the camera is, into the ring on the screen. No photo is taken.'),
      ].map((words) => make('li', { textContent: words }))),
      row(button(t('My back is to the Sun'), () => { withCamera(aimAtShadow); }, true), button(t('Back'), () => { show('line'); })),
    ];
  }

  function lens(): HTMLElement[] {
    return [
      line(t('A browser does not tell how wide a camera sees, so we assume the usual. To measure yours, choose something far off that stands still, such as a treetop or a tower. Not the Sun.')),
      line(t('You will put the same thing in a ring near the top of the screen, and then in one near the bottom.')),
      row(button(t('Measure'), () => { withCamera(aimHigh); }, true), button(t('Finish'), close), button(t('Back'), () => { show('line'); })),
    ];
  }

  const STEPS: Readonly<Record<Step, readonly [title: string, fill: () => HTMLElement[]]>> = {
    about: [t('Compass'), about],
    eight: [t('Step 1 of 4: figure of eight'), eight],
    turn: [t('Step 2 of 4: turn round'), turn],
    line: [t('Step 3 of 4: line up'), lineUp],
    shadow: [t('Step 3 of 4: by your phone’s shadow'), shadow],
    lens: [t('Step 4 of 4: your camera'), lens],
  };

  function show(step: Step, first?: string): void {
    rest();
    const [name, fill] = STEPS[step];
    title.textContent = name;
    dialog.dataset['step'] = step;
    body.replaceChildren(...(first ? [make('p', { className: 'result', role: 'status', textContent: first })] : []), ...fill());
    showDialog(dialog);
    dialog.scrollTop = 0;
  }

  function withCamera(begin: () => void): void {
    close();
    const opener = byId('camera-button');
    if (through()) begin();
    else if (opener.hidden) say(t('This needs a camera.'));
    else {
      wish = { begin, at: Date.now() };
      opener.click();
    }
  }

  /** Clears the screen for the ring. The drawn sky goes too, so that nobody lines up with the drawn Moon. */
  function begin(where: 'middle' | 'high' | 'low', words: string, then: () => void): void {
    if (aim.hidden) {
      fovBefore = look.fov;
      // The rings are placed on the whole picture.
      look.fov = look.widest;
      changed();
    }
    aim.className = where;
    aimText.textContent = words;
    done = then;
    aim.hidden = false;
    document.body.classList.add('aiming');
  }
  function end(): void {
    if (aim.hidden) return;
    aim.hidden = true;
    done = undefined;
    document.body.classList.remove('aiming');
    look.fov = Math.min(fovBefore ?? look.widest, look.widest);
    changed();
  }
  aimDone.addEventListener('click', () => { done?.(); });
  aimStop.addEventListener('click', end);

  function aimAt({ id }: RealPlace): void {
    const name = grahaName(id);
    begin('middle', t('Turn the phone until the real {0} is in the ring. Hold still, then tap.', name), () => { void fitTo(id, name); });
  }

  function aimAtShadow(): void {
    begin('middle', t('Keep your back to the Sun. Put the camera end of the phone’s dark shadow in the ring, hold still and tap. No clear shadow? Go where the Sun shines directly.'), () => { void fitTo('sun', grahaName('sun')); });
  }

  async function fitTo(id: TargetId, name: string): Promise<void> {
    const { latitude, longitude } = place();
    const { placeOf, shadowOf } = await import('../modern/targets.ts');
    const { facing } = sensor;
    if (aim.hidden || !facing) return;
    const body = placeOf(id, Date.now(), latitude, longitude);
    const real = id === 'sun' ? shadowOf(body) : body;
    if (Math.abs(real.altitude - facing.altitude) > WRONG) {
      aimText.textContent = id === 'sun' ? t('That cannot be the phone’s shadow. Keep your back to the Sun and point the camera {0}° down.', Math.round(body.altitude)) : t('That does not look like {0}. It should be {1}° up, and the phone points {2}° up.', name, Math.round(real.altitude), Math.round(facing.altitude));
      return;
    }
    sensor.lineUp(name, real);
    end();
    const fits = t('The sky is lined up with {0}.', name);
    show('lens', isDrik() ? fits : `${fits} ${t('The Surya Siddhanta’s own {0} may still be drawn some degrees away.', name)}`);
  }

  const sighting = (above: number): Sighting | undefined => sensor.facing && { altitude: sensor.facing.altitude, roll: sensor.facing.roll, above };

  function aimHigh(): void {
    begin('high', t('Put something far off in the ring. Hold still, then tap.'), () => {
      const high = sighting(ASIDE);
      if (high) aimLow(high);
    });
  }
  function aimLow(high: Sighting): void {
    begin('low', t('Now tip the phone up until the same thing is in this ring. Hold still, then tap.'), () => {
      const low = sighting(-ASIDE);
      const field = low && fieldFrom(high, low);
      if (field === undefined || !camera()?.measured(field)) {
        aimHigh();
        aimText.textContent = t('That did not work out. Begin again with something far off that stands still.');
        return;
      }
      end();
      say(t('Your camera is measured. The sky now fits its picture from edge to edge.'));
    });
  }

  return {
    open: () => { show('about'); },
    seen: (picture) => {
      if (!picture) {
        end();
        return;
      }
      const wished = wish;
      wish = undefined;
      // The camera is still setting up its view in this very moment.
      if (wished && Date.now() - wished.at < WISH_MS) setTimeout(() => { if (through()) wished.begin(); }, 0);
    },
  };
}
