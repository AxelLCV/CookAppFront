import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as recipesApi from '../api/recipes';
import { getDepartments, getTags, getUnits } from '../api/catalogue';
import type { RecipeDetail, RecipeFilters } from '../types/recipes';

export const useRecipeList = (filters: RecipeFilters, isEnabled = true) =>
  useInfiniteQuery({
    queryKey: ['recipes', filters],
    queryFn: ({ pageParam }) => recipesApi.getRecipes(filters, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    enabled: isEnabled,
  });

export const useRecipe = (slug: string) => useQuery({ queryKey: ['recipe', slug], queryFn: () => recipesApi.getRecipe(slug) });

// These lists hardly ever change.
export const useUnits = () => useQuery({ queryKey: ['units'], queryFn: getUnits, staleTime: Infinity });
export const useDepartments = () => useQuery({ queryKey: ['departments'], queryFn: getDepartments, staleTime: Infinity });
export const useTags = () => useQuery({ queryKey: ['tags'], queryFn: getTags, staleTime: Infinity });

export function useSetFavorite(slug: string) {
  const queryClient = useQueryClient();
  const show = (isFavorited: boolean) =>
    queryClient.setQueryData<RecipeDetail>(['recipe', slug], (recipe) => recipe && { ...recipe, isFavorited });
  return useMutation({
    mutationFn: (isFavorite: boolean) => recipesApi.setFavorite(slug, isFavorite),
    onMutate: show,
    onError: (_error, isFavorite) => show(!isFavorite),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recipes'] }),
  });
}

export function useReviews(slug: string) {
  const queryClient = useQueryClient();
  const onSuccess = () => {
    void queryClient.invalidateQueries({ queryKey: ['reviews', slug] });
    void queryClient.invalidateQueries({ queryKey: ['recipe', slug] });
    void queryClient.invalidateQueries({ queryKey: ['recipes'] });
  };
  return {
    query: useQuery({ queryKey: ['reviews', slug], queryFn: () => recipesApi.getReviews(slug) }),
    save: useMutation({ mutationFn: (review: { note: number; description: string }) => recipesApi.saveReview(slug, review), onSuccess }),
    remove: useMutation({ mutationFn: () => recipesApi.deleteReview(slug), onSuccess }),
  };
}

export const useCooked = () =>
  useInfiniteQuery({
    queryKey: ['cooked'],
    queryFn: ({ pageParam }) => recipesApi.getCooked(pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
  });
