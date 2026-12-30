import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { deleteCheckedItems, fillFromPlan } from '../api/shoppingList';
import type { AddShoppingListItemInput, ShoppingListItem } from '../types/shoppingList';
import { addItemOffline, deleteItemOffline, getPendingCount, loadShoppingList, syncShoppingList, toggleItemOffline } from '../utils/shoppingListOffline';
import { useHouseholdId } from './useHousehold';

/** The shopping list, which keeps working without a connection. */
export function useShoppingList() {
  const householdId = useHouseholdId();
  const queryClient = useQueryClient();
  const isOnline = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const queryKey = ['shopping-list', householdId];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      if (navigator.onLine) await syncShoppingList(householdId);
      const { items } = await loadShoppingList(householdId);
      setPendingCount(await getPendingCount(householdId));
      return items;
    },
  });

  // Back online: send what was changed meanwhile.
  const { refetch } = query;
  useEffect(() => {
    if (isOnline) void refetch({ cancelRefetch: false });
  }, [isOnline, refetch]);

  const show = (change: (items: ShoppingListItem[]) => ShoppingListItem[]) =>
    queryClient.setQueryData<ShoppingListItem[]>(queryKey, (items = []) => change(items));
  const afterChange = useCallback(async () => setPendingCount(await getPendingCount(householdId)), [householdId]);
  const onError = () => queryClient.invalidateQueries({ queryKey });

  const add = useMutation({
    mutationFn: ({ input, name }: { input: AddShoppingListItemInput; name?: string }) => addItemOffline(householdId, input, name),
    onSuccess: (item) => {
      show((items) => [item, ...items]);
      void afterChange();
    },
  });
  const toggle = useMutation({
    mutationFn: ({ id, isChecked }: { id: number; isChecked: boolean }) => toggleItemOffline(householdId, id, isChecked),
    onMutate: ({ id, isChecked }) => show((items) => items.map((item) => (item.id === id ? { ...item, isChecked } : item))),
    onSuccess: afterChange,
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: number) => deleteItemOffline(householdId, id),
    onMutate: (id) => show((items) => items.filter((item) => item.id !== id)),
    onSuccess: afterChange,
    onError,
  });
  const clearChecked = useMutation({
    mutationFn: () => deleteCheckedItems(householdId),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  return { query, isOnline, pendingCount, add, toggle, remove, clearChecked };
}

export function useFillFromPlan() {
  const householdId = useHouseholdId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ from, to }: { from: string; to: string }) => fillFromPlan(householdId, from, to),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['shopping-list', householdId] }),
  });
}
