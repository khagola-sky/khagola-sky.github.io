import { byId } from './dom.ts';

/**
 * Says so when a part of the site cannot be fetched. Without these words a button just seems dead. The page may
 * have been open for so long that the site has changed since, and only loading it again helps then.
 */
export function unfetched(): void {
  const note = byId('unfetched');
  note.onclick = ({ target }) => {
    if (!(target instanceof HTMLButtonElement)) return;
    if (target.className) location.reload();
    else note.hidden = true;
  };
  // While a panel is open, only what is in it can be tapped.
  (document.querySelector('dialog[open]') ?? document.body).append(note);
  note.hidden = false;
}
