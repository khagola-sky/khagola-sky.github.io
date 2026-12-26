/** Every world in one list, from the highest to the lowest, for going straight to any of them. */
import { t } from '../ui/text.ts';
import type { CardId } from './cards.ts';
import { FOURTEEN } from './measures.ts';
import { WORLD_NAMES } from './names.ts';

export interface Entry { readonly id: CardId; readonly text: string; /** The stop from which it is seen. */ readonly stop: CardId }

const worlds = (from: number, to: number, stop: CardId): Entry[] => FOURTEEN.slice(from, to).reverse().map(({ id }) => ({ id, text: WORLD_NAMES[id], stop: id === 'svarga' ? 'svarga' : id === 'bhur' ? 'islands' : stop }));
const place = (id: CardId, text: string, stop = id): Entry => ({ id, text, stop });

export const LIST: readonly { readonly title: string; readonly entries: readonly Entry[] }[] = [
  { title: t('Outside our universe'), entries: [
    place('shivaloka', t('Shivaloka')), place('vaikuntha', t('Vaikuntha')), place('vishnu', t('Vishnu')), place('eggs', t('Other universes')),
  ] },
  { title: t('Our universe'), entries: [place('shell', t('The whole globe')), place('wrappings', t('Seven wrappings'), 'shell')] },
  { title: t('The seven upper worlds'), entries: worlds(7, 14, 'above') },
  { title: t('The seven lower worlds'), entries: [...worlds(0, 7, 'under'), place('ananta', t('Ananta'), 'under')] },
  { title: t('On the earth'), entries: [
    place('bharata', t('Bharata')), place('kailasa', t('Kailasa')), place('meru', t('Meru')), place('jambu', t('Jambudvipa')), place('islands', t('Seven islands, seven seas')),
    place('sun', t('The round of the Sun')), place('gold', t('The golden land')), place('lokaloka', t('Lokaloka')),
  ] },
];
