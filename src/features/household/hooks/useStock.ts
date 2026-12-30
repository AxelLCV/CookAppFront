import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteStockItem, getStock, saveStockItem, type StockInput } from '../api/shoppingList';
import { useHouseholdId } from './useHousehold';

export function useStock() {
  const householdId = useHouseholdId();
  return useQuery({ queryKey: ['stock', householdId], queryFn: () => getStock(householdId) });
}

export function useStockActions() {
  const householdId = useHouseholdId();
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ['stock', householdId] });
  return {
    save: useMutation({ mutationFn: (item: StockInput) => saveStockItem(householdId, item), onSuccess }),
    remove: useMutation({ mutationFn: (ingredientId: number) => deleteStockItem(householdId, ingredientId), onSuccess }),
  };
}
