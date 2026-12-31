/** Lower case and without accents, to compare what people type. */
export const normalize = (text: string): string => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Accepts "1,5" as well as "1.5". Null for anything that isn't a number. */
export function toNumber(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(value) ? null : value;
}

/** "Tarte aux pommes" gives "tarte-aux-pommes". */
export const slugify = (text: string): string =>
  normalize(text).replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
