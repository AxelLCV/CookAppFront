import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addUstensil, getAllUstensils, getHouseholdUstensils, removeUstensil } from '../api/households';
import { useHouseholdId } from './useHousehold';

export const useAllUstensils = () => useQuery({ queryKey: ['ustensils'], queryFn: getAllUstensils, staleTime: Infinity });

/** The ids of the utensils in the household's kitchen. */
export function useHouseholdUstensils() {
  const householdId = useHouseholdId();
  return useQuery({ queryKey: ['household-ustensils', householdId], queryFn: () => getHouseholdUstensils(householdId) });
}

export function useToggleUstensil() {
  const householdId = useHouseholdId();
  const queryClient = useQueryClient();
  const queryKey = ['household-ustensils', householdId];
  return useMutation({
    mutationFn: ({ id, isOwned }: { id: number; isOwned: boolean }) => (isOwned ? addUstensil(householdId, id) : removeUstensil(householdId, id)),
    // Shown at once, and put right by the server's answer.
    onMutate: ({ id, isOwned }) => {
      queryClient.setQueryData<number[]>(queryKey, (ids = []) => (isOwned ? [...ids, id] : ids.filter((item) => item !== id)));
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });
}
