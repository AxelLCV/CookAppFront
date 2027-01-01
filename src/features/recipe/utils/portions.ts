type Portioned = { part: number; isDivisible: boolean };

/** What the + and − of a number of portions add: a pie is only made whole. */
export const portionStep = ({ part, isDivisible }: Portioned): number => (isDivisible ? 1 : Math.max(1, part));

/** How many portions are really made when this many are wanted. */
export const portionsMade = (recipe: Portioned, wanted: number): number => {
  const step = portionStep(recipe);
  return Math.max(1, Math.ceil(wanted / step)) * step;
};
