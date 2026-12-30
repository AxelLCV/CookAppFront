import { useMutation } from '@tanstack/react-query';
import { useHouseholdId } from '@/features/household';
import { suggestMeals } from '../api/planner';
import { usePlanDraft } from '../context/PlanDraftContext';
import { usePlanActions } from './usePlanner';
import type { DraftMeal, PlanRequest } from '../types/planner';

const isSettledByHand = (meal: DraftMeal) => Boolean(meal.note || meal.isNotNeeded);

export function useSuggestions() {
  const householdId = useHouseholdId();
  const { draft, setDraft } = usePlanDraft();
  const { addDish, savePeople } = usePlanActions();

  const create = useMutation({
    mutationFn: (request: PlanRequest) => suggestMeals(householdId, request),
    onSuccess: ({ meals, recipeCount }, request) => setDraft({ request, meals, recipeCount }),
  });

  /** "Less soup": the AI changes what this is about, and leaves the rest. */
  const adjust = useMutation({
    mutationFn: async (change: string) => {
      if (!draft) return;
      const { meals, recipeCount } = await suggestMeals(householdId, {
        ...draft.request,
        current: draft.meals.map(({ date, mealTypeId, recipe }) => ({ date, mealTypeId, recipeSlug: recipe?.slug ?? null })),
        change,
      });
      const byHand = draft.meals.filter(isSettledByHand);
      const merged = meals.map((meal) => byHand.find((item) => item.date === meal.date && item.mealTypeId === meal.mealTypeId) ?? meal);
      setDraft({ ...draft, meals: merged, recipeCount });
    },
  });

  /** Adds the suggested meals to the plan. */
  const keep = useMutation({
    mutationFn: async () => {
      if (!draft) return;
      let left = draft.meals;
      try {
        for (const meal of draft.meals) {
          const { date, mealTypeId, recipe, note, isNotNeeded } = meal;
          if (isNotNeeded) await savePeople.mutateAsync({ date, mealTypeId, people: { atHome: 0, toGo: 0 } });
          else if (recipe) await addDish.mutateAsync({ date, mealTypeId, recipeSlug: recipe.slug });
          else if (note) await addDish.mutateAsync({ date, mealTypeId, note });
          left = left.filter((item) => item !== meal);
        }
      } catch (error) {
        // Those already added must not be added again on the next try.
        setDraft({ ...draft, meals: left });
        throw error;
      }
      setDraft(null);
    },
  });

  return { create, adjust, keep };
}
