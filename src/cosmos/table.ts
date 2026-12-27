/** The measures as a table, for reading them all at once and where nothing can be drawn. */
import { digits, t } from '../ui/text.ts';
import { TENFOLD } from './cards.ts';
import type { Ring } from './measures.ts';
import { GOLD, LAYERS, LIGHTS, LOKALOKA, LOWER, LOWER_STEP, ANANTA_DEPTH, RINGS, SHELL, UPPER } from './measures.ts';
import { LAYER_NAMES, LIGHT_NAMES, LOWER_NAMES, RING_NAMES, UPPER_NAMES } from './names.ts';

/** Thousands of yojanas in words of lakh and crore, as the text counts. */
export function yojanas(thousands: number): string {
  const write = (value: number) => digits(value.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
  if (thousands >= 1e11) return t('{0} crore crore', write(thousands / 1e11));
  if (thousands >= 1e9) return t('{0} lakh crore', write(thousands / 1e9));
  if (thousands >= 10_000) return t('{0} crore', write(thousands / 10_000));
  return thousands >= 100 ? t('{0} lakh', write(thousands / 100)) : t('{0} thousand', write(thousands));
}

function table(head: readonly string[], rows: readonly (readonly string[])[]): HTMLTableElement {
  const made = document.createElement('table');
  const top = made.createTHead().insertRow();
  for (const text of head) top.append(Object.assign(document.createElement('th'), { scope: 'col', textContent: text }));
  const body = made.createTBody();
  for (const [name = '', ...values] of rows) {
    const row = body.insertRow();
    row.append(Object.assign(document.createElement('th'), { scope: 'row', textContent: name }));
    for (const value of values) row.insertCell().textContent = value;
  }
  return made;
}

const element = (tag: 'h3' | 'p', textContent: string, className = '') => Object.assign(document.createElement(tag), { textContent, className });
const width = ({ id, inner, outer }: Ring) => (id === 'jambu' ? outer * 2 : outer - inner);

export function measures(): HTMLElement[] {
  return [
    element('p', t('All in yojanas. The drawing keeps to these measures, from the mountains of Bharata to the outermost layer of the egg, each to scale with the rest. Lines, lights, names and paintings are drawn larger, so that they can be seen.')),
    element('h3', t('From Meru outwards')),
    table([t('Called'), t('Width'), t('Ends at')], [
      ...RINGS.map((ring) => [RING_NAMES[ring.id], yojanas(width(ring)), yojanas(ring.outer)]),
      [t('The golden land'), yojanas(GOLD.outer - GOLD.inner), yojanas(GOLD.outer)],
      [t('Lokaloka'), yojanas(LOKALOKA.outer - LOKALOKA.inner), yojanas(LOKALOKA.outer)],
      [t('The land without light'), yojanas(SHELL - LOKALOKA.outer), yojanas(SHELL)],
    ]),
    element('h3', t('Above the earth')),
    table([t('Called'), t('Height')], [
      ...[...UPPER].reverse().map(({ id, height }) => [UPPER_NAMES[id], yojanas(height)]),
      ...[...LIGHTS].reverse().map(({ id, height }) => [LIGHT_NAMES[id], yojanas(height)]),
    ]),
    element('p', t('The heights start from one lakh for the Sun, which is from the Vishnu Purana. Canto 5 gives the steps from there to Dhruva. Those above Dhruva are from the Vishnu Purana too.'), 'quiet'),
    element('h3', t('Beneath the earth')),
    table([t('Called'), t('Depth')], [...LOWER.map((id, i) => [LOWER_NAMES[id], yojanas((i + 1) * LOWER_STEP)]), [t('Ananta'), yojanas(ANANTA_DEPTH)]]),
    element('h3', t('The seven layers round the egg')),
    table([t('Called'), t('Thickness')], LAYERS.map(({ id, thick }) => [LAYER_NAMES[id], yojanas(thick)])),
    element('p', TENFOLD, 'quiet'),
    element('h3', t('Where this comes from')),
    element('p', t('The Sanskrit text of Srimad Bhagavatam, Canto 5, chapters 16 to 25, checked against Eugène Burnouf’s edition and translation of 1844. For Kailasa, Svarga, the worlds above Dhruva, the other eggs and Vishnu, verses from other cantos, one from the Brahma Samhita, and the Vishnu Purana, book 2, chapter 7, in H. H. Wilson’s translation of 1840. It is retold here, not quoted. The verse is on every card, and so is what the text leaves open.'), 'quiet'),
    element('p', t('The paintings were made between about 1675 and 1750, long after the text. The Cleveland Museum of Art gives them freely for any use. We cut them out and softened their edges.'), 'quiet'),
    element('p', t('This is a different picture of the world from the Surya Siddhanta’s, and from modern astronomy’s. The site does not mix them or choose between them.'), 'quiet'),
  ];
}
