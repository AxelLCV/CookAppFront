import { createContext, useContext } from 'react';
import type { DraftMeal, PlanRequest } from '../types/planner';

export type PlanDraft = { request: PlanRequest; meals: DraftMeal[]; recipeCount: number };

type PlanDraftContextType = {
  draft: PlanDraft | null;
  setDraft: (draft: PlanDraft | null) => void;
  updateMeal: (date: string, mealTypeId: number, change: Partial<DraftMeal>) => void;
};

export const PlanDraftContext = createContext<PlanDraftContextType | undefined>(undefined);

/** The suggested meals, until the user keeps them or starts again. */
export function usePlanDraft() {
  const context = useContext(PlanDraftContext);
  if (!context) throw new Error('usePlanDraft must be used inside a PlanProvider');
  return context;
}
