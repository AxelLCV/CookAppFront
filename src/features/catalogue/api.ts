import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, toQuery } from '@/config/client';
import { TABLES, type CatalogueItem, type TableName, type Values } from './tables';

// Everyone reads these tables, only admins change them.
export type UnitType = 'WEIGHT' | 'VOLUME' | 'QUANTITY';
export type Unit = CatalogueItem & { type: UnitType; code: string | null };

const list = async <T = CatalogueItem>(table: TableName, query: { search?: string; limit?: number } = {}) =>
  (await api.get<{ result: T[] }>(`${TABLES[table].path}${toQuery(query)}`)).result;

export const searchCatalogue = (table: TableName, search: string) => list(table, { search, limit: TABLES[table].isShort ? 200 : 20 });
export const searchIngredients = (search: string) => searchCatalogue('ingredients', search);

// These tables hardly ever change.
export const useCatalogue = <T = CatalogueItem>(table: TableName, isEnabled = true) =>
  useQuery({ queryKey: ['catalogue', table], queryFn: () => list<T>(table), staleTime: Infinity, enabled: isEnabled });

export const useUnits = () => useCatalogue<Unit>('units');
export const useDepartments = () => useCatalogue('departments');

/** One item with all its details, asked again each time it is opened. */
export const useCatalogueItem = (table: TableName, id: number | undefined) =>
  useQuery({
    queryKey: ['catalogue', table, id],
    queryFn: async () => (await api.get<{ result: CatalogueItem }>(`${TABLES[table].path}/${id}`)).result,
    enabled: id !== undefined,
    gcTime: 0,
  });

export function useCatalogueActions(table: TableName, id?: number) {
  const queryClient = useQueryClient();
  const { path } = TABLES[table];
  // A name shows up everywhere: in recipes, plans, shopping lists... Only the
  // item itself is left alone: it is closing, and may not exist any more.
  const refresh = () =>
    void queryClient.invalidateQueries({ predicate: ({ queryKey }) => id === undefined || queryKey[0] !== 'catalogue' || queryKey[1] !== table || queryKey[2] !== id });
  return {
    save: useMutation({
      mutationFn: async (input: Values) =>
        (await (id === undefined ? api.post<{ result: CatalogueItem }>(path, input) : api.patch<{ result: CatalogueItem }>(`${path}/${id}`, input))).result,
      onSuccess: (item) => {
        // Ready to be chosen at once, before the list has been loaded again.
        queryClient.setQueryData<CatalogueItem[]>(['catalogue', table], (items) => items && [...items.filter((other) => other.id !== item.id), item]);
        refresh();
      },
    }),
    remove: useMutation({ mutationFn: () => api.delete<void>(`${path}/${id}`), onSuccess: refresh }),
  };
}
