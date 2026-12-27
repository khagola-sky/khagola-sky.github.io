import { WORDS } from './words-bn.ts';

const word = (text: string) => WORDS[text];

/** Every piece of text in a page that a reader or a screen reader meets, as keys of the word list. */
export function textsOf(html: string): string[] {
  const found: string[] = [];
  replaceTexts(html, (text) => { found.push(text); return text; });
  return found;
}

function replaceTexts(html: string, change: (text: string) => string): string {
  return html
    // Text between tags, but not inside scripts. Pieces without a letter, such as digits, stay, except a full stop.
    .replace(/(<script[\s\S]*?<\/script>)|>([^<]+)(?=<)/g, (all, script: string | undefined, text: string | undefined) => {
      const inner = text?.trim() ?? '';
      if (script || !(/[A-Za-z]/.test(inner) || inner === '.')) return all;
      return `>${(text ?? '').replace(inner, () => change(inner))}`;
    })
    .replace(/( aria-label| name="description" content| property="og:(?:title|description|site_name|image:alt)" content)="([^"]+)"/g, (_, name: string, text: string) => `${name}="${change(text)}"`);
}

/** The Bengali page: the English one with its words changed, and the word list loaded before the code. */
export function bengaliPage(html: string, wordsUrl: string): string {
  const missing = textsOf(html).filter((text) => word(text) === undefined);
  if (missing.length > 0) throw new Error(`No Bengali for: ${missing.join(' | ')}`);
  return replaceTexts(html, (text) => word(text) ?? text)
    .replace('<html lang="en">', '<html lang="bn">')
    .replace(/((?:property="og:url" content|rel="canonical" href)="[^"]*\/)"/g, '$1bn/"')
    .replace('/share/en-2.jpg"', '/share/bn-2.jpg"')
    .replace(/<a id="language"[^>]*>[^<]*<\/a>/, '<a id="language" href="/" lang="en" hreflang="en">English</a>')
    .replace(/<([a-z]+)([^>]*) lang="sa"([^>]*)>खगोल</g, '<$1$2$3>খগোল<')
    // The Bengali fonts come with the styles. These would be fetched early for nothing.
    .replace(/<link rel="preload"[^>]*(?:wordmark|sanskrit-latin)[^>]*>\s*/g, '')
    .replace(/(<script type="module")/, `<script type="module" crossorigin src="${wordsUrl}"></script>\n    $1`);
}
