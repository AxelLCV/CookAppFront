import { nameOf, type Named } from '@/utils/names';
import type { Picked } from '@/features/catalogue';
import { slugify, toNumber } from '@/utils/text';
import type { Difficulty, IngredientInput, IngredientLine, RecipeDetail, RecipeInput, StepInput } from '../types/recipes';
import { portionsMade } from './portions';

// The recipe as it is being typed: numbers stay text until it is saved.
export type AmountDraft = { key: string; ingredientId: number; name: string; quantity: string; unitId: number | null };
export type IngredientDraft = AmountDraft & {
  id?: number;
  section?: string | null;
  /** What can replace it. Without a quantity, as much as the ingredient. */
  substitutes: AmountDraft[];
};
export type TextStepDraft = { key: string; id?: number; text: string; minutes: string; ingredients: IngredientDraft[] };
/** Another recipe, made as part of this one. */
export type RecipeStepDraft = { key: string; recipeId: number; name: string; part: number; isDivisible: boolean; portions: number };
export type StepDraft = TextStepDraft | RecipeStepDraft;

export type RecipeDraft = {
  name: string;
  image: string | null;
  portions: number;
  isCompleteMeal: boolean;
  isDivisible: boolean;
  steps: StepDraft[];
  /** Those of a recipe written before steps had their own ingredients. */
  looseIngredients: IngredientDraft[];
  description: string;
  preparationTime: string;
  cookingTime: string;
  restTime: string;
  price: string;
  difficulty: Difficulty | null;
  ustensils: Picked[];
  beverages: Picked[];
  tags: Picked[];
  isPortable: boolean;
  isPublished: boolean;
};

export const newKey = (): string => Math.random().toString(36).slice(2);
export const newStep = (): TextStepDraft => ({ key: newKey(), text: '', minutes: '', ingredients: [] });
export const isRecipeStep = (step: StepDraft): step is RecipeStepDraft => 'recipeId' in step;

type Insertable = Named & { id: number; part: number; isDivisible: boolean };
/** At first, enough of that recipe for everyone. */
export const newRecipeStep = (recipe: Insertable, portions: number): RecipeStepDraft => ({
  key: newKey(),
  recipeId: recipe.id,
  name: nameOf(recipe),
  part: recipe.part,
  isDivisible: recipe.isDivisible,
  portions: portionsMade(recipe, portions),
});

export const emptyDraft = (): RecipeDraft => ({
  name: '',
  image: null,
  portions: 4,
  isCompleteMeal: true,
  isDivisible: true,
  steps: [newStep()],
  looseIngredients: [],
  description: '',
  preparationTime: '',
  cookingTime: '',
  restTime: '',
  price: '',
  difficulty: null,
  ustensils: [],
  beverages: [],
  tags: [],
  isPortable: false,
  isPublished: true,
});

const toPicked = (item: Named & { id: number }): Picked => ({ id: item.id, name: nameOf(item) });
const textOf = (value: number | null) => (value === null ? '' : String(value));

const toMinutes = (text: string) => {
  const value = toNumber(text);
  return value === null ? null : Math.round(value);
};

const toIngredientDraft = (line: IngredientLine): IngredientDraft => ({
  key: newKey(),
  id: line.id,
  section: line.section,
  ingredientId: line.ingredientId,
  name: nameOf(line.ingredient),
  quantity: String(line.quantity),
  unitId: line.unitId,
  substitutes: (line.substitutes ?? []).map((other) => ({
    key: newKey(),
    ingredientId: other.ingredientId,
    name: nameOf(other.ingredient),
    quantity: textOf(other.quantity),
    unitId: other.unitId,
  })),
});

export const toDraft = (recipe: RecipeDetail): RecipeDraft => {
  // Each line goes to the first step that uses it.
  const left = [...recipe.ingredients];
  const takeLines = (ids: number[]) =>
    ids.flatMap((id) => {
      const index = left.findIndex((line) => line.id === id);
      return index === -1 ? [] : left.splice(index, 1).map(toIngredientDraft);
    });
  const steps = recipe.steps.map((step): StepDraft =>
    step.type === 'recipe'
      ? { ...newRecipeStep({ ...step.recipe, part: step.part, isDivisible: step.isDivisible }, recipe.part), portions: step.portionsWritten ?? step.portions }
      : {
          key: newKey(),
          id: step.id,
          text: step.translations[0]?.text ?? '',
          minutes: step.timerSeconds ? String(Math.round((step.timerSeconds / 60) * 100) / 100) : '',
          ingredients: takeLines(step.ingredientLineIds),
        }
  );
  return {
    name: nameOf(recipe),
    image: recipe.images[0] ?? null,
    portions: recipe.part,
    isCompleteMeal: recipe.isCompleteMeal,
    isDivisible: recipe.isDivisible,
    steps,
    looseIngredients: left.map(toIngredientDraft),
    description: recipe.translations[0]?.description ?? '',
    preparationTime: textOf(recipe.preparationTime),
    cookingTime: textOf(recipe.cookingTime),
    restTime: textOf(recipe.restTime),
    price: textOf(recipe.price),
    difficulty: recipe.difficulty,
    ustensils: recipe.ustensils.map((item) => toPicked(item.ustensil)),
    beverages: recipe.beverages.map((item) => toPicked(item.beverage)),
    tags: recipe.tags.map((item) => toPicked(item.tag)),
    isPortable: recipe.isPortable ?? false,
    isPublished: recipe.isPublished,
  };
};

const linesOf = (step: StepDraft) => (isRecipeStep(step) ? [] : step.ingredients);
const isPositive = (text: string) => (toNumber(text) ?? 0) > 0;

export type DraftProblem = 'name' | 'ingredients' | 'steps' | 'stepText';

export function findProblems(draft: RecipeDraft): DraftProblem[] {
  const problems: DraftProblem[] = [];
  const lines = [...draft.steps.flatMap(linesOf), ...draft.looseIngredients];
  const isWrong = (line: IngredientDraft) =>
    line.unitId === null || !isPositive(line.quantity) || line.substitutes.some((other) => other.quantity.trim() && !isPositive(other.quantity));
  if (!slugify(draft.name)) problems.push('name');
  if (lines.some(isWrong)) problems.push('ingredients');
  if (!draft.steps.some((step) => isRecipeStep(step) || step.text.trim())) problems.push('steps');
  // Its ingredients would be lost along with the step.
  else if (draft.steps.some((step) => !isRecipeStep(step) && !step.text.trim() && step.ingredients.length > 0)) problems.push('stepText');
  return problems;
}

const toIngredientInput = ({ id, section, ingredientId, unitId, quantity, substitutes }: IngredientDraft): IngredientInput => ({
  id,
  section,
  ingredientId,
  unitId: unitId!,
  quantity: toNumber(quantity)!,
  substitutes: substitutes.map((other) => {
    const amount = toNumber(other.quantity);
    return { ingredientId: other.ingredientId, quantity: amount, unitId: amount === null ? null : other.unitId };
  }),
});

/** `images` holds every photo of a recipe being edited: the first one is the one shown. */
export const toInput = (draft: RecipeDraft, slug: string, images: string[] = []): RecipeInput => {
  // The server wants all the ingredients in one list, and their places in each step.
  const ingredients: IngredientInput[] = [];
  const stage = draft.steps.flatMap((step): StepInput[] => {
    if (isRecipeStep(step)) return [{ type: 'recipe', recipeId: step.recipeId, portions: step.portions }];
    if (!step.text.trim()) return [];
    const ingredientLines = step.ingredients.map((line) => ingredients.push(toIngredientInput(line)) - 1);
    const minutes = toNumber(step.minutes);
    return [{ type: 'text', id: step.id, text: step.text.trim(), timerSeconds: minutes ? Math.round(minutes * 60) : null, ingredientLines }];
  });
  return {
    name: draft.name.trim(),
    slug,
    description: draft.description.trim() || null,
    images: draft.image ? [draft.image, ...images.slice(1).filter((image) => image !== draft.image)] : [],
    part: draft.portions,
    isCompleteMeal: draft.isCompleteMeal,
    isDivisible: draft.isDivisible,
    difficulty: draft.difficulty,
    price: toNumber(draft.price),
    preparationTime: toMinutes(draft.preparationTime),
    cookingTime: toMinutes(draft.cookingTime),
    restTime: toMinutes(draft.restTime),
    isPublished: draft.isPublished,
    isPortable: draft.isPortable || null,
    stage,
    ingredients: [...ingredients, ...draft.looseIngredients.map(toIngredientInput)],
    ustensils: draft.ustensils.map(({ id }) => ({ ustensilId: id })),
    beverages: draft.beverages.map(({ id }) => ({ beverageId: id })),
    tags: draft.tags.map(({ id }) => ({ tagId: id })),
  };
};
