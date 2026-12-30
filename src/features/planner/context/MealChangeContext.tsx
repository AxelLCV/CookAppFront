import { createContext, useContext } from 'react';
import type { RecipeSummary } from '@/features/recipe/types/recipes';

/** The meal being changed, in the plan itself or in suggestions not kept yet. */
export type MealTarget = {
  source: 'plan' | 'draft';
  date: string;
  mealTypeId: number;
  /** What is planned now, if anything. */
  dishId?: number;
  name?: string;
  image?: string;
};

type MealChangeContextType = {
  target: MealTarget | null;
  /** Opens the recipes, with a reminder of the meal until it is settled. */
  start: (target: MealTarget) => void;
  cancel: () => void;
  chooseRecipe: (recipe: RecipeSummary) => void;
  writeNote: (note: string) => void;
  markNotNeeded: () => void;
  isSaving: boolean;
  error: unknown;
};

export const MealChangeContext = createContext<MealChangeContextType | undefined>(undefined);

export function useMealChange() {
  const context = useContext(MealChangeContext);
  if (!context) throw new Error('useMealChange must be used inside a PlanProvider');
  return context;
}
