import { useMutation } from '@tanstack/react-query';
import { Outlet, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { useSessionState } from '@/hooks/useSessionState';
import { useHouseholdId } from '@/features/household';
import { usePlanActions } from '../hooks/usePlanner';
import type { DraftMeal, DishInput } from '../types/planner';
import { MealChangeContext, type MealTarget } from './MealChangeContext';
import { PlanDraftContext, type PlanDraft } from './PlanDraftContext';

const NOBODY = { atHome: 0, toGo: 0 };

/** Holds what the user has started but not finished: suggestions, a meal being changed. */
export function PlanProvider() {
  const navigate = useNavigate();
  const householdId = useHouseholdId();
  const [draft, setDraft] = useSessionState<PlanDraft | null>(`plan-draft-${householdId}`, null);
  const [target, setTarget] = useSessionState<MealTarget | null>(`meal-change-${householdId}`, null);
  const { addDish, updateDish, deleteDish, savePeople } = usePlanActions();

  const updateMeal = (date: string, mealTypeId: number, change: Partial<DraftMeal>) => {
    if (!draft) return;
    const meals = draft.meals.map((meal) => (meal.date === date && meal.mealTypeId === mealTypeId ? { ...meal, ...change } : meal));
    setDraft({ ...draft, meals });
  };

  const finish = () => {
    if (!target) return;
    setTarget(null);
    navigate(target.source === 'draft' ? ROUTES.PLAN_SUGGESTED : ROUTES.PLAN);
  };

  // The three ways to settle a meal, each for the plan and for the suggestions.
  const settle = useMutation({
    mutationFn: async (change: { inPlan: (target: MealTarget) => Promise<unknown>; inDraft: Partial<DraftMeal> }) => {
      if (!target) return;
      if (target.source === 'plan') await change.inPlan(target);
      else updateMeal(target.date, target.mealTypeId, { reason: null, cookedOn: null, recipe: null, note: undefined, isNotNeeded: false, ...change.inDraft });
    },
    onSuccess: finish,
  });

  const saveDish = ({ dishId, date, mealTypeId }: MealTarget, content: Pick<DishInput, 'recipeSlug' | 'note'>) =>
    dishId ? updateDish.mutateAsync({ id: dishId, ...content }) : addDish.mutateAsync({ date, mealTypeId, ...content });

  return (
    <PlanDraftContext.Provider value={{ draft, setDraft, updateMeal }}>
      <MealChangeContext.Provider
        value={{
          target,
          start: (next) => {
            settle.reset();
            setTarget(next);
            navigate(ROUTES.RECIPES);
          },
          cancel: finish,
          chooseRecipe: (recipe) =>
            settle.mutate({ inPlan: (meal) => saveDish(meal, { recipeSlug: recipe.slug, note: null }), inDraft: { recipe } }),
          writeNote: (note) => settle.mutate({ inPlan: (meal) => saveDish(meal, { recipeSlug: null, note }), inDraft: { note } }),
          markNotNeeded: () =>
            settle.mutate({
              inPlan: async ({ dishId, date, mealTypeId }) => {
                if (dishId) await deleteDish.mutateAsync(dishId);
                await savePeople.mutateAsync({ date, mealTypeId, people: NOBODY });
              },
              inDraft: { isNotNeeded: true },
            }),
          isSaving: settle.isPending,
          error: settle.error,
        }}
      >
        <Outlet />
      </MealChangeContext.Provider>
    </PlanDraftContext.Provider>
  );
}
