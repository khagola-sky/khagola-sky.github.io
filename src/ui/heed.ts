import { make } from './make.ts';
import { t } from './text.ts';

const part = (className: string, textContent: string) => make('span', { className, textContent });

/** The notice about vrata and puja, as index.html has it. The styles show the words of the reckoning in use. */
export const heed = () => make('p', { className: 'heed' },
  part('by-text', t('Calculated by the Surya Siddhanta.')), part('by-drik', t('Calculated by Drik Siddhanta.')), ' ',
  part('by-text compared', t('Tithi times were within 8 minutes of a printed Gupta Press panjika (1989-90).')),
  part('by-drik', t('Tithi times were within 1 minute of India’s Rashtriya Panchang (2026-27).')), ' ',
  make('strong', { textContent: t('For vrata and puja, follow your own panjika.') }));
