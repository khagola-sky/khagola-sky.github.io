import { t } from './text.ts';
import type { TithiTradition, Tradition } from '../data/traditions.ts';

/** Short labelled lines, with the book they come from. */
export interface Facts {
  readonly rows: readonly (readonly [label: string, value: string])[];
  readonly source: string;
}

export const nakshatraFacts = ({ deity, figure, name, source }: Tradition): Facts => ({
  rows: [[t('Deity'), deity], [t('Symbol'), figure], ...(name ? [[t('Name'), name] as const] : [])],
  source,
});

export const tithiFacts = ({ deity, group, source }: TithiTradition): Facts => ({
  rows: [[t('Deity'), deity], [t('Group'), group]],
  source,
});

/** Fills an element with the facts, or hides it. */
export function showFacts(element: HTMLElement, facts: Facts | undefined): void {
  element.hidden = !facts;
  if (!facts) return;
  const list = document.createElement('dl');
  for (const [label, value] of facts.rows) {
    list.append(
      Object.assign(document.createElement('dt'), { textContent: label }),
      Object.assign(document.createElement('dd'), { textContent: value }),
    );
  }
  element.replaceChildren(list, Object.assign(document.createElement('p'), { textContent: facts.source }));
}
