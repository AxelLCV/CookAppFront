/** Lower case and without accents, to compare what people type. */
export const normalize = (text: string): string => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** "Tarte aux pommes" gives "tarte-aux-pommes". */
export const slugify = (text: string): string =>
  normalize(text).replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
