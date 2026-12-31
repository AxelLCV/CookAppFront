import { toNumber } from '@/utils/text';
import { TABLES, type CatalogueItem, type Field, type TableName, type Values } from './tables';

// From an item to what is typed in the window, and back. Numbers stay text
// while they are typed, choices are always lists.

const isList = (field: Field) => field.type === 'choice' || field.type === 'link';
const listOf = (value: unknown) => (value as (string | number)[] | undefined) ?? [];
const textOf = (value: unknown) => (value as string | undefined) ?? '';

export function toValues(table: TableName, item?: CatalogueItem): Values {
  return Object.fromEntries(
    TABLES[table].fields.map((field) => {
      const value = item && (field.read ? field.read(item) : item[field.key]);
      if (isList(field)) return [field.key, Array.isArray(value) ? value : value === undefined || value === null ? [] : [value]];
      if (field.type === 'check') return [field.key, value === true];
      if (field.type === 'yesNo' || field.type === 'photo') return [field.key, value ?? null];
      return [field.key, value === undefined || value === null ? '' : String(value)];
    })
  );
}

/** Single choices as one value, which is easier to ask questions about. */
const simplify = (table: TableName, values: Values): Values =>
  Object.fromEntries(TABLES[table].fields.map((field) => [field.key, isList(field) && !('many' in field && field.many) ? listOf(values[field.key])[0] : values[field.key]]));

export function shownFields(table: TableName, values: Values): Field[] {
  const simple = simplify(table, values);
  return TABLES[table].fields.filter((field) => field.isShown?.(simple) ?? true);
}

export type Problem = 'required' | 'number';

export function findProblem(field: Field, value: unknown): Problem | null {
  if (field.type === 'number' && textOf(value).trim()) {
    const number = toNumber(textOf(value));
    const isRight = number !== null && number >= (field.min ?? -Infinity) && number <= (field.max ?? Infinity) && (!field.isWhole || Number.isInteger(number));
    return isRight ? null : 'number';
  }
  if (!field.isRequired) return null;
  const isEmpty = isList(field) ? listOf(value).length === 0 : !textOf(value).trim();
  return isEmpty ? 'required' : null;
}

/** What to send. When editing, a text is only sent if it changed: it may be shown in another language than the user's. */
export function toInput(table: TableName, values: Values, before?: Values): Values {
  const input: Values = {};
  const shown = shownFields(table, values);
  for (const field of TABLES[table].fields) {
    const value = values[field.key];
    if (!shown.includes(field)) {
      // An answer that no longer makes sense must not stay behind.
      if (field.type === 'yesNo') input[field.key] = null;
    } else if (field.type === 'text') {
      if (!before || value !== before[field.key]) input[field.key] = textOf(value).trim() || null;
    } else if (field.type === 'number') {
      input[field.key] = toNumber(textOf(value)) ?? field.whenEmpty ?? null;
    } else if (field.type === 'choice' || field.type === 'link') {
      input[field.key] = field.many ? value : (listOf(value)[0] ?? null);
    } else {
      input[field.key] = value;
    }
  }
  return input;
}
