import { nameOf } from '@/utils/names';
import { slugify } from '@/utils/text';
import type { Difficulty, RecipeDetail, RecipeInput, StepInput } from '../types/recipes';

// The recipe as it is being typed: numbers stay text until it is saved.
export type IngredientDraft = { key: string; id?: number; section?: string | null; ingredientId: number; name: string; quantity: string; unitId: number | null };
export type StepDraft = { key: string; id?: number; text: string; minutes: string } | { key: string; recipeId: number; name: string };

export type RecipeDraft = {
  name: string;
  image: string | null;
  portions: number;
  ingredients: IngredientDraft[];
  steps: StepDraft[];
  description: string;
  preparationTime: string;
  cookingTime: string;
  restTime: string;
  price: string;
  difficulty: Difficulty | null;
  ustensilIds: number[];
  tagIds: number[];
  isPortable: boolean;
  isPublished: boolean;
};

export const newKey = (): string => Math.random().toString(36).slice(2);
export const newStep = (): StepDraft => ({ key: newKey(), text: '', minutes: '' });

export const emptyDraft = (): RecipeDraft => ({
  name: '',
  image: null,
  portions: 4,
  ingredients: [],
  steps: [newStep()],
  description: '',
  preparationTime: '',
  cookingTime: '',
  restTime: '',
  price: '',
  difficulty: null,
  ustensilIds: [],
  tagIds: [],
  isPortable: false,
  isPublished: true,
});

const textOf = (value: number | null) => (value === null ? '' : String(value));

/** Accepts "1,5" as well as "1.5". Null for anything that isn't a number. */
export function toNumber(text: string): number | null {
  const value = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(value) ? null : value;
}
const toMinutes = (text: string) => {
  const value = toNumber(text);
  return value === null ? null : Math.round(value);
};

export const toDraft = (recipe: RecipeDetail): RecipeDraft => ({
  name: nameOf(recipe),
  image: recipe.images[0] ?? null,
  portions: recipe.part,
  ingredients: recipe.ingredients.map((line) => ({
    key: newKey(),
    id: line.id,
    section: line.section,
    ingredientId: line.ingredientId,
    name: nameOf(line.ingredient),
    quantity: String(line.quantity),
    unitId: line.unitId,
  })),
  steps: recipe.steps.map((step) =>
    step.type === 'recipe'
      ? { key: newKey(), recipeId: step.recipe.id, name: nameOf(step.recipe) }
      : {
          key: newKey(),
          id: step.id,
          text: step.translations[0]?.text ?? '',
          minutes: step.timerSeconds ? String(Math.round((step.timerSeconds / 60) * 100) / 100) : '',
        }
  ),
  description: recipe.translations[0]?.description ?? '',
  preparationTime: textOf(recipe.preparationTime),
  cookingTime: textOf(recipe.cookingTime),
  restTime: textOf(recipe.restTime),
  price: textOf(recipe.price),
  difficulty: recipe.difficulty,
  ustensilIds: recipe.ustensils.map((item) => item.ustensil.id),
  tagIds: recipe.tags.map((item) => item.tag.id),
  isPortable: recipe.isPortable ?? false,
  isPublished: recipe.isPublished,
});

export type DraftProblem = 'name' | 'ingredients' | 'steps';

export function findProblems(draft: RecipeDraft): DraftProblem[] {
  const problems: DraftProblem[] = [];
  if (!slugify(draft.name)) problems.push('name');
  if (draft.ingredients.some((line) => line.unitId === null || !((toNumber(line.quantity) ?? 0) > 0))) problems.push('ingredients');
  if (!draft.steps.some((step) => 'recipeId' in step || step.text.trim())) problems.push('steps');
  return problems;
}

/** `images` holds every photo of a recipe being edited: the first one is the one shown. */
export const toInput = (draft: RecipeDraft, slug: string, images: string[] = []): RecipeInput => ({
  name: draft.name.trim(),
  slug,
  description: draft.description.trim() || null,
  images: draft.image ? [draft.image, ...images.slice(1).filter((image) => image !== draft.image)] : [],
  part: draft.portions,
  difficulty: draft.difficulty,
  price: toNumber(draft.price),
  preparationTime: toMinutes(draft.preparationTime),
  cookingTime: toMinutes(draft.cookingTime),
  restTime: toMinutes(draft.restTime),
  isPublished: draft.isPublished,
  isPortable: draft.isPortable || null,
  stage: draft.steps.flatMap((step): StepInput[] => {
    if ('recipeId' in step) return [{ type: 'recipe', recipeId: step.recipeId }];
    if (!step.text.trim()) return [];
    const minutes = toNumber(step.minutes);
    return [{ type: 'text', id: step.id, text: step.text.trim(), timerSeconds: minutes ? Math.round(minutes * 60) : null }];
  }),
  ingredients: draft.ingredients.map(({ id, section, ingredientId, unitId, quantity }) => ({
    id,
    section,
    ingredientId,
    unitId: unitId!,
    quantity: toNumber(quantity)!,
  })),
  ustensils: draft.ustensilIds.map((ustensilId) => ({ ustensilId })),
  tags: draft.tagIds.map((tagId) => ({ tagId })),
});
