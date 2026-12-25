import { digits, t } from './text.ts';
import { twelveHours } from './format.ts';

export interface TimeFields {
  /** Minutes since midnight, or undefined while something is not picked. */
  get(): number | undefined;
  set(minutes: number | undefined): void;
  enable(on: boolean): void;
  /** Draws the fields again, for a clock of 12 or of 24 hours. */
  draw(): void;
}

/**
 * Lists to pick a time from. A browser's own time field follows the device's
 * settings, not the clock chosen on the page.
 */
export function timeFields(host: HTMLElement, changed: () => void, blank = false): TimeFields {
  const select = (name: string, label: string) => {
    const field = Object.assign(document.createElement('select'), { id: `${host.id}-${name}`, autocomplete: 'off' });
    field.setAttribute('aria-label', label);
    field.addEventListener('change', changed);
    return field;
  };
  const [hour, minute, half] = [select('hour', t('Hour')), select('minute', t('Minute')), select('half', t('am or pm'))];
  const fill = (field: HTMLSelectElement, options: readonly (readonly [text: string, value: number])[]) => {
    field.replaceChildren(...(blank ? [new Option('–', '')] : []), ...options.map(([text, value]) => new Option(digits(text), String(value))));
  };
  const get = () => {
    const parts = [hour, minute, ...(half.hidden ? [] : [half])].map(({ value }) => value);
    if (parts.includes('')) return undefined;
    const [h = 0, m = 0, later = 0] = parts.map(Number);
    return (h + later) * 60 + m;
  };
  const set = (minutes: number | undefined) => {
    const twelve = !half.hidden;
    const h = Math.floor((minutes ?? 0) / 60);
    hour.value = minutes === undefined ? '' : String(twelve ? h % 12 : h);
    minute.value = minutes === undefined ? '' : String(minutes % 60);
    half.value = minutes === undefined ? '' : String(h < 12 ? 0 : 12);
  };
  const draw = () => {
    const minutes = hour.options.length > 0 ? get() : undefined;
    const twelve = twelveHours();
    half.hidden = !twelve;
    fill(hour, Array.from({ length: twelve ? 12 : 24 }, (_, h) => [twelve ? String(h || 12) : String(h).padStart(2, '0'), h]));
    fill(minute, Array.from({ length: 60 }, (_, m) => [String(m).padStart(2, '0'), m]));
    fill(half, [[t('am'), 0], [t('pm'), 12]]);
    set(minutes);
  };
  host.replaceChildren(hour, minute, half);
  draw();
  return { get, set, draw, enable: (on) => { for (const field of [hour, minute, half]) field.disabled = !on; } };
}
