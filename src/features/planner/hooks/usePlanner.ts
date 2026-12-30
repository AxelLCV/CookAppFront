import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useHouseholdId } from '@/features/household';
import * as plannerApi from '../api/planner';
import type { DishInput, People, TypicalMeal } from '../types/planner';

export const useMealTypes = () => useQuery({ queryKey: ['meal-types'], queryFn: plannerApi.getMealTypes, staleTime: Infinity });

export function usePlan(from: string, to: string, isEnabled = true) {
  const householdId = useHouseholdId();
  return useQuery({
    queryKey: ['meals', householdId, from, to],
    queryFn: () => plannerApi.getPlan(householdId, from, to),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
}

export function useTypicalWeek() {
  const householdId = useHouseholdId();
  return useQuery({ queryKey: ['typical-week', householdId], queryFn: () => plannerApi.getTypicalWeek(householdId) });
}

/** Everything that changes the plan. The screens showing it follow by themselves. */
export function usePlanActions() {
  const householdId = useHouseholdId();
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ['meals', householdId] });
  return {
    addDish: useMutation({ mutationFn: (dish: DishInput) => plannerApi.addDish(householdId, dish), onSuccess }),
    updateDish: useMutation({
      mutationFn: ({ id, ...dish }: Partial<DishInput> & { id: number }) => plannerApi.updateDish(householdId, id, dish),
      onSuccess,
    }),
    deleteDish: useMutation({ mutationFn: (id: number) => plannerApi.deleteDish(householdId, id), onSuccess }),
    savePeople: useMutation({
      mutationFn: ({ date, mealTypeId, people }: { date: string; mealTypeId: number; people: People }) =>
        plannerApi.savePeople(householdId, date, mealTypeId, people),
      onSuccess,
    }),
    saveTypicalWeek: useMutation({
      mutationFn: (meals: TypicalMeal[]) => plannerApi.saveTypicalWeek(householdId, meals),
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['typical-week', householdId] });
        return onSuccess();
      },
    }),
    markCooked: useMutation({
      mutationFn: ({ id, stockUse }: { id: number; stockUse: Parameters<typeof plannerApi.markCooked>[2] }) =>
        plannerApi.markCooked(householdId, id, stockUse),
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ['stock', householdId] });
        void queryClient.invalidateQueries({ queryKey: ['cooked'] });
        return onSuccess();
      },
    }),
  };
}
