/**
 * Which reckoning the page goes by: the Surya Siddhanta, or Drik Siddhanta,
 * the places really seen. Everything on the page follows it at once, so it is
 * kept in one place. It lasts until it is changed or the page is left.
 */
import type { Method } from '../engine/index.ts';
import { DEFAULT_METHOD } from '../engine/index.ts';
import { t } from './text.ts';

let current: Method = DEFAULT_METHOD;

export const method = (): Method => current;
export const isDrik = (method = current): boolean => method.ephemeris !== undefined;

export function goBy(next: Method): void {
  current = next;
  document.body.classList.toggle('drik', isDrik(next));
  document.body.classList.toggle('plain', !next.fromSunrise);
}

/** The name of the numbers in use. */
export const nameOf = ({ ephemeris, revolutions }: Method): string => ephemeris?.name ?? revolutions.name;

/** Under facts that a panjika gives too. */
export const reckonedBy = () => (isDrik() ? t('Reckoned by Drik Siddhanta. Another panjika may differ.') : t('Reckoned by the Surya Siddhanta. Another panjika may differ.'));
