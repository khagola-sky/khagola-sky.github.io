/** Phones with iOS older than 15.4 know nothing of dialogs. There, one is shown as an ordinary box on top. */
const known = typeof HTMLDialogElement === 'function';

export function showDialog(dialog: HTMLElement): void {
  if (known && dialog instanceof HTMLDialogElement) {
    if (!dialog.open) dialog.showModal();
    return;
  }
  dialog.setAttribute('open', '');
  dialog.querySelector<HTMLElement>('.close')?.focus();
}

export function closeDialog(dialog: HTMLElement): void {
  if (known && dialog instanceof HTMLDialogElement) dialog.close();
  else dialog.removeAttribute('open');
}
