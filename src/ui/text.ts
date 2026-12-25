/**
 * The words of the page. English is written where it is used, and is the key
 * to its translation. The Bengali page loads src/text/bn.ts before the rest,
 * which leaves its words here. It keeps the English page free of them.
 */
type Words = Readonly<Record<string, string>>;
declare global {
  var khagolaWords: Words | undefined;
}
const words = globalThis.khagolaWords;

/** Whether this is the Bengali page. */
export const bengali = words !== undefined;

/** Writes the digits in the page's script. */
export const digits = (text: string) => (bengali ? text.replace(/\d/g, (d) => String.fromCharCode(0x9e6 + Number(d))) : text);

/** Reads digits typed in Bengali as well. */
export const plainDigits = (text: string) => text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x9e6));

/** The words in the page's language, with each {0}, {1} and so on filled in. */
export function t(english: string, ...values: readonly (string | number)[]): string {
  return (words?.[english] ?? english).replace(/\{(\d)\}/g, (_, i: string) => digits(String(values[Number(i)] ?? '')));
}

/** A name that Bengali writes in different ways for different things, such as Shukla the yoga and Shukla the half of a month, or Sun the body and Sun the day. */
export const named = (kind: 'yoga' | 'tithi' | 'date' | 'month', name: string) => words?.[`${kind}: ${name}`] ?? name;

const ROMAN: Readonly<Record<string, number>> = { i: 1, ii: 2, iii: 3, iv: 4, viii: 8, xii: 12 };
/** Chapter and verse, such as "ii. 46". Bengali writes both as figures. */
export const verseNumber = (verse: string) =>
  bengali ? digits(verse.replace(/^([ivx]+)\. /, (_, chapter: string) => `${String(ROMAN[chapter] ?? chapter)}.`)) : verse;
