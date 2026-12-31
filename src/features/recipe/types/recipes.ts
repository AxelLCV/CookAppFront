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
      scale: number;
      ingredients: IngredientLine[];
      steps: RecipeStep[];
    };

export type RecipeDetail = Recipe & {
  steps: RecipeStep[];
  ingredients: IngredientLine[];
  ustensils: { ustensil: Named & { id: number } }[];
  beverages: { beverage: Named & { id: number } }[];
  tags: { tag: Named & { id: number } }[];
};

export type StepInput =
  | { type: 'text'; text: string; id?: number; timerSeconds?: number | null }
  | { type: 'recipe'; recipeId: number };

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
  stage: StepInput[];
  ingredients: { id?: number; section?: string | null; ingredientId: number; unitId: number; quantity: number }[];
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
  suitableForMe?: boolean;
  availableInHousehold?: string;
  makeableInHousehold?: string;
};

export type Page<T> = { data: T[]; meta: { total: number; page: number; totalPages: number } };
