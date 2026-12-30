import type { IngredientLine, Recipe, RecipeStep, RecipeSummary } from '../types/recipes';

/** Preparation, cooking and rest, in minutes. */
export const totalTime = (recipe: Pick<RecipeSummary, 'preparationTime' | 'cookingTime' | 'restTime'>): number =>
  (recipe.preparationTime ?? 0) + (recipe.cookingTime ?? 0) + (recipe.restTime ?? 0);

// Per person, in euros: up to 3 is cheap, up to 6 is average.
const PRICE_LIMITS = [3, 6];

/** 1 to 3, or null when nobody knows. */
export function priceLevel({ price, part, estimatedCost }: Pick<Recipe, 'price' | 'part' | 'estimatedCost'>): number | null {
  const perPerson = price !== null ? price / part : estimatedCost?.isComplete ? estimatedCost.perPortion : null;
  if (perPerson === null) return null;
  return 1 + PRICE_LIMITS.filter((limit) => perPerson > limit).length;
}

export type CookingStep = { text: string; timerSeconds: number | null; ingredients: IngredientLine[]; recipeName?: string };

/** One step after the other, those of the inserted recipes included. */
export function flattenSteps(steps: RecipeStep[], lines: IngredientLine[], recipe?: string): CookingStep[] {
  return steps.flatMap((step) =>
    step.type === 'recipe'
      ? flattenSteps(step.steps, step.ingredients, step.recipe.translations[0]?.name)
      : [{
          text: step.translations[0]?.text ?? '',
          timerSeconds: step.timerSeconds,
          ingredients: lines.filter((line) => line.id !== undefined && step.ingredientLineIds.includes(line.id)),
          recipeName: recipe,
        }]
  );
}
