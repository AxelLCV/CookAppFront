import type { Named } from '@/utils/names';
import type { RecipeSummary } from '@/features/recipe/types/recipes';

export type MealType = Named & { id: number; code: string | null };

/** Who eats: at home, and with food to take away. */
export type People = { atHome: number; toGo: number };

export type TypicalMeal = People & { weekday: number; mealTypeId: number };

export type Dish = {
  id: number;
  date: string;
  mealTypeId: number;
  recipeName: string | null;
  portions: number | null;
  note: string | null;
  cookedAt: string | null;
  /** Null for a note, or when the recipe was deleted since. */
  recipe: (Named & { id: number; slug: string; images: string[]; preparationTime: number | null; cookingTime: number | null; restTime: number | null }) | null;
  warnings: { user: { id: string; username: string } }[];
};

export type Meal = {
  mealTypeId: number;
  /** Null: nobody has said who eats. */
  atHome: number | null;
  toGo: number | null;
  isNeeded: boolean | null;
  isChanged: boolean;
  dishes: Dish[];
};

export type PlannedDay = { date: string; weekday: number; meals: Meal[] };
export type Plan = { mealTypes: MealType[]; days: PlannedDay[]; membersNotSharingDiet: { id: string; username: string }[] };

export type DishInput = { date: string; mealTypeId: number; recipeSlug?: string | null; note?: string | null; portions?: number };

export const WISHES = ['QUICK', 'BATCH_COOKING', 'LOW_BUDGET', 'LESS_MEAT', 'FAVORITES', 'NEW_RECIPES'] as const;
export type Wish = (typeof WISHES)[number];

/** What the user asks for when creating a plan. */
export type PlanRequest = { dates: string[]; prompt: string; wishes: Wish[]; useStock: boolean };

export type SuggestedMeal = {
  date: string;
  mealTypeId: number;
  atHome: number | null;
  toGo: number | null;
  recipe: RecipeSummary | null;
  reason: 'ALREADY_COOKED' | 'USES_STOCK' | 'FAVORITE' | 'IN_SEASON' | null;
  cookedOn: string | null;
};
export type Suggestions = { meals: SuggestedMeal[]; recipeCount: number };

/** A suggestion, as the user may have changed it. Nothing is saved until they keep the plan. */
export type DraftMeal = SuggestedMeal & { note?: string; isNotNeeded?: boolean };

export type StockUse = {
  ingredientId: number;
  unitId: number;
  quantity: number;
  inStock: number;
  ingredient: Named;
  unit: Named;
};
