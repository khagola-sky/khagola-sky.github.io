import { t } from './text.ts';

/** An element with its properties and what it holds. */
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, properties: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children);
  return element;
}

/** The cross that closes a panel. */
export function makeCloser(): HTMLButtonElement {
  const cross = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  cross.setAttribute('viewBox', '0 0 24 24');
  cross.setAttribute('aria-hidden', 'true');
  const strokes = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  strokes.setAttribute('d', 'M6.5 6.5l11 11M17.5 6.5l-11 11');
  cross.append(strokes);
  const closer = make('button', { type: 'button', className: 'close icon' }, cross);
  closer.setAttribute('aria-label', t('Close'));
  return closer;
}
