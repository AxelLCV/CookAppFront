import type { Unit } from './api';
import { unitIdsOf, type CatalogueItem } from './tables';

// Measures that suit anything that can be weighed or poured. The other units
// ("a knob", "a handful", "a slice") only suit the ingredients that have them.
const WEIGHTS = ['g', 'kg', 'oz', 'lb'];
const VOLUMES = ['ml', 'cl', 'dl', 'l', 'tsp', 'tbsp', 'cup'];

/** The units that work with an ingredient, its usual ones first. */
export function unitsFor(ingredient: CatalogueItem, units: Unit[]): Unit[] {
  const own = unitIdsOf(ingredient).flatMap((id) => units.find((unit) => unit.id === id) ?? []);
  // Nothing is known about it: nothing can be ruled out.
  if (own.length === 0) return units;
  const canPour = Boolean(ingredient.density) || own.some((unit) => unit.type === 'VOLUME');
  const canCount = Boolean(ingredient.averageWeight) && !own.some((unit) => unit.type === 'QUANTITY');
  const codes = [...WEIGHTS, ...(canPour ? VOLUMES : []), ...(canCount ? ['piece'] : [])];
  const common = codes.flatMap((code) => units.find((unit) => unit.code === code) ?? []);
  return [...new Set([...own, ...common])];
}
