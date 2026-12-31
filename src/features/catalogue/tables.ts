import { ALLERGENS } from '@/features/preferences/hooks/usePreferences';
import type { Named } from '@/utils/names';

// Everything recipes are made of. One window and one screen show all of these
// tables: to add a table or a field, describe it here and name it in
// i18n/locales/*/catalogue.json.

export type CatalogueItem = Named & { id: number } & Record<string, unknown>;
export type Values = Record<string, unknown>;

type FieldKind =
  | { type: 'text'; maxLength?: number }
  /** Written with a comma or a point. `suffix` is shown after it. */
  | { type: 'number'; suffix?: string; min?: number; max?: number; isWhole?: boolean }
  | { type: 'choice'; options: readonly (string | number)[]; many?: boolean }
  /** Something from another table, which can be created on the way. */
  | { type: 'link'; table: TableName; many?: boolean }
  | { type: 'yesNo' }
  | { type: 'check' }
  | { type: 'photo' };

export type Field = FieldKind & {
  /** Its name for the server. */
  key: string;
  isRequired?: boolean;
  /** Under "More details". */
  isExtra?: boolean;
  /** Next to the other half fields around it. */
  isHalf?: boolean;
  /** The number meant when nothing is typed. */
  whenEmpty?: number;
  /** Only makes sense with certain answers. */
  isShown?: (values: Values) => boolean;
  /** Where the server puts it, when it isn't simply `item[key]`. */
  read?: (item: CatalogueItem) => unknown;
};

type Table = {
  path: string;
  fields: Field[];
  /** The field that describes an item in a list. */
  summary?: string;
  /** Few enough to be shown before anything is typed. */
  isShort?: boolean;
  /** Something important is still missing. */
  isUnfinished?: (item: CatalogueItem) => boolean;
};

const name: Field = { key: 'name', type: 'text', maxLength: 200, isRequired: true, read: (item) => item.translations[0]?.name };
const photo: Field = { key: 'image', type: 'photo' };
const category = (table: TableName): Field => ({
  key: 'categoryId', type: 'link', table, isRequired: true, read: (item) => (item.category as { id: number } | undefined)?.id,
});
const written = (key: 'country' | 'region'): Field => ({
  key, type: 'text', maxLength: 100, isHalf: true, read: (item) => (item.translations[0] as Partial<Record<typeof key, string>> | undefined)?.[key],
});
const per100g = (key: string, suffix: string, max: number): Field => ({ key, type: 'number', suffix, min: 0, max, isExtra: true, isHalf: true });
const hasPrice = (values: Values) => Boolean(values.price);

type IngredientUnit = { unitId: number; isDefault: boolean };
/** The units to offer for an ingredient, the default one first. */
export const unitIdsOf = (item: CatalogueItem): number[] =>
  [...((item.units as IngredientUnit[] | undefined) ?? [])].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)).map((unit) => unit.unitId);

const define = <T extends string>(tables: Record<T, Table>) => tables;

export type TableName =
  | 'ingredients' | 'beverages' | 'ustensils' | 'tags' | 'units'
  | 'departments' | 'beverageCategories' | 'categories'
  | 'mealTypes';

export const TABLES = define<TableName>({
  ingredients: {
    path: '/ingredients',
    summary: 'departmentId',
    isUnfinished: (item) => item.allergensChecked === false,
    fields: [
      name,
      { key: 'departmentId', type: 'link', table: 'departments', isRequired: true },
      { key: 'origin', type: 'choice', options: ['PLANT', 'ANIMAL_PRODUCT', 'FISH', 'MEAT'] },
      { key: 'allergens', type: 'choice', options: ALLERGENS, many: true, isExtra: true },
      { key: 'allergensChecked', type: 'check', isExtra: true },
      // Unanswered isn't "no": a diet can depend on it.
      { key: 'containsPork', type: 'yesNo', isExtra: true, isShown: ({ origin }) => origin === 'MEAT' },
      { key: 'containsAlcohol', type: 'yesNo', isExtra: true },
      { key: 'seasonMonths', type: 'choice', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], many: true, isExtra: true },
      { key: 'unitIds', type: 'link', table: 'units', many: true, isExtra: true, read: unitIdsOf },
      { key: 'averageWeight', type: 'number', suffix: 'g', min: 0.001, isExtra: true, isHalf: true },
      { key: 'density', type: 'number', suffix: 'g', min: 0.001, isExtra: true, isHalf: true },
      per100g('calories', 'kcal', 1000),
      per100g('protein', 'g', 100),
      per100g('carbs', 'g', 100),
      per100g('fat', 'g', 100),
      { key: 'price', type: 'number', suffix: '€', min: 0, isExtra: true, isHalf: true },
      { key: 'priceQuantity', type: 'number', min: 0.001, isExtra: true, isHalf: true, whenEmpty: 1, isShown: hasPrice },
      { key: 'priceUnitId', type: 'link', table: 'units', isRequired: true, isExtra: true, isShown: hasPrice },
      { ...photo, isExtra: true },
    ],
  },
  beverages: { path: '/beverages', summary: 'categoryId', isShort: true, fields: [name, category('beverageCategories'), written('country'), written('region'), photo] },
  ustensils: { path: '/ustensils', isShort: true, fields: [name, photo] },
  tags: { path: '/tags', summary: 'categoryId', isShort: true, fields: [name, category('categories')] },
  units: {
    path: '/units',
    summary: 'type',
    isShort: true,
    fields: [
      name,
      { key: 'type', type: 'choice', options: ['WEIGHT', 'VOLUME', 'QUANTITY'], isRequired: true },
      { key: 'code', type: 'text', maxLength: 20 },
    ],
  },
  departments: { path: '/departments', isShort: true, fields: [name] },
  beverageCategories: { path: '/beverage-categories', isShort: true, fields: [name] },
  categories: { path: '/categories', isShort: true, fields: [name] },
  mealTypes: { path: '/meal-types', isShort: true, fields: [name, { key: 'position', type: 'number', min: 0, max: 1000, isWhole: true, isRequired: true }] },
});

export const isTableName = (value: string | undefined): value is TableName => value !== undefined && value in TABLES;
