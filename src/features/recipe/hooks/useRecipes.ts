import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as recipesApi from '../api/recipes';
import type { RecipeDetail, RecipeFilters } from '../types/recipes';

export const useRecipeList = (filters: RecipeFilters, isEnabled = true) =>
  useInfiniteQuery({
    queryKey: ['recipes', filters],
    queryFn: ({ pageParam }) => recipesApi.getRecipes(filters, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    enabled: isEnabled,
  });

/** The quantities shown stay until those for the new number of portions are there. */
export const useRecipe = (slug: string, portions?: number) =>
  useQuery({
    queryKey: ['recipe', slug, portions],
    queryFn: () => recipesApi.getRecipe(slug, portions),
    placeholderData: (previous, query) => (query?.queryKey[1] === slug ? previous : undefined),
  });

export function useSetFavorite(slug: string) {
  const queryClient = useQueryClient();
  const show = (isFavorited: boolean) =>
    queryClient.setQueriesData<RecipeDetail>({ queryKey: ['recipe', slug] }, (recipe) => recipe && { ...recipe, isFavorited });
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
