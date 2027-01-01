import type { Allergen, Diet } from '@/features/preferences';
import type { Named } from '@/utils/names';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export const DIFFICULTIES: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];

type Times = { preparationTime: number | null; cookingTime: number | null; restTime: number | null };

/** Enough to show a recipe in a list or in a plan. */
export type RecipeSummary = Named &
  Times & { id: number; slug: string; images: string[]; part: number; difficulty: Difficulty | null };

export type Recipe = RecipeSummary & {
  price: number | null;
  /** The author's own rating; the two after it come from the reviews. */
  note: number | null;
  averageRating: number | null;
  reviewCount: number;
  isPublished: boolean;
  isPortable: boolean | null;
  /** Not a sauce, a side or a dessert: can be suggested as a meal. */
  isCompleteMeal: boolean;
  /** False when it can only be made whole, like a pie. */
  isDivisible: boolean;
  authorId: string | null;
  author: { id: string; username: string } | null;
  isFavorited: boolean;
  translations: { name: string; description: string | null }[];
  estimatedCost: { total: number; perPortion: number; isComplete: boolean } | null;
  seasonMonths: number[] | null;
  suitability: {
    status: 'SUITABLE' | 'UNSUITABLE' | 'UNKNOWN' | null;
    allergens: Allergen[];
    diets: Diet[];
    dislikedIngredientIds: number[];
  };
};

/** Without a quantity, as much as the ingredient it replaces. */
export type Substitute = {
  ingredientId: number;
  quantity: number | null;
  unitId: number | null;
  ingredient: Named & { id: number };
  unit: (Named & { id: number }) | null;
};

export type IngredientLine = {
  id?: number;
  section?: string | null;
  ingredientId: number;
  unitId: number;
  quantity: number;
  note?: string | null;
  isOptional?: boolean;
  ingredient: Named & { id: number };
  unit: Named & { id: number };
  substitutes?: Substitute[];
};

/** One ingredient, added up over all the steps and the recipes inserted in them. */
export type IngredientTotal = {
  ingredientId: number;
  ingredient: Named & { id: number };
  /** Several when they can't be added up: 2 and 100 g. */
  amounts: { unitId: number; unit: Named & { id: number }; quantity: number }[];
  isOptional: boolean;
  notes: string[];
  substitutes: Pick<Substitute, 'ingredientId' | 'ingredient'>[];
};

export type RecipeStep =
  | {
      type: 'text';
      id: number;
      translations: { text: string }[];
      timerSeconds: number | null;
      image: string | null;
      ingredientLineIds: number[];
    }
  | {
      type: 'recipe';
      recipe: Named & { id: number; slug: string };
      /** How many of its portions are made here. */
      portions: number;
      /** What its author wrote. Null: as many as the recipe around it. */
      portionsWritten: number | null;
      part: number;
      isDivisible: boolean;
      ingredients: IngredientLine[];
      steps: RecipeStep[];
    };

export type RecipeDetail = Recipe & {
  /** The quantities are for this many: what was asked, or more if it can only be made whole. */
  portions: number;
  totals: IngredientTotal[];
  steps: RecipeStep[];
  ingredients: IngredientLine[];
  ustensils: { ustensil: Named & { id: number } }[];
  beverages: { beverage: Named & { id: number } }[];
  tags: { tag: Named & { id: number } }[];
};

/** `ingredientLines` are places in the ingredients of the recipe, 0 being the first. */
export type StepInput =
  | { type: 'text'; text: string; id?: number; timerSeconds?: number | null; ingredientLines?: number[] }
  | { type: 'recipe'; recipeId: number; portions: number };

export type IngredientInput = {
  id?: number;
  section?: string | null;
  ingredientId: number;
  unitId: number;
  quantity: number;
  substitutes: { ingredientId: number; quantity: number | null; unitId: number | null }[];
};

export type RecipeInput = {
  name: string;
  slug: string;
  description?: string | null;
  images: string[];
  part: number;
  difficulty: Difficulty | null;
  price: number | null;
  preparationTime: number | null;
  cookingTime: number | null;
  restTime: number | null;
  isPublished: boolean;
  isPortable: boolean | null;
  isCompleteMeal: boolean;
  isDivisible: boolean;
  stage: StepInput[];
  ingredients: IngredientInput[];
  ustensils: { ustensilId: number }[];
  beverages: { beverageId: number }[];
  tags: { tagId: number }[];
};

export type RecipeFilters = {
  search?: string;
  authorId?: string;
  favoritedByMe?: boolean;
  difficulty?: Difficulty;
  maxTime?: number;
  inSeason?: number;
  isPortable?: boolean;
  isCompleteMeal?: boolean;
  suitableForMe?: boolean;
  availableInHousehold?: string;
  makeableInHousehold?: string;
};

export type Page<T> = { data: T[]; meta: { total: number; page: number; totalPages: number } };
