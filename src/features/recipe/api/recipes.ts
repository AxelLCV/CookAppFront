import { api, toQuery } from '@/config/client';
import type { Page, Recipe, RecipeDetail, RecipeFilters, RecipeInput } from '../types/recipes';
import type { ReviewsPage } from '../types/review';

const PAGE_SIZE = 20;

export const getRecipes = (filters: RecipeFilters, page = 1, limit = PAGE_SIZE) =>
  api.get<Page<Recipe>>(`/recipes${toQuery({ ...filters, page, limit })}`);
/** With the quantities for this many portions, or else for those of the recipe. */
export const getRecipe = async (slug: string, portions?: number) =>
  (await api.get<{ result: RecipeDetail }>(`/recipes/${slug}${toQuery({ portions })}`)).result;

export const createRecipe = async (data: RecipeInput) => (await api.post<{ result: { slug: string } }>('/recipes', data)).result;
export const updateRecipe = (slug: string, data: Partial<RecipeInput>) => api.patch<unknown>(`/recipes/${slug}`, data);
export const deleteRecipe = (slug: string) => api.delete<void>(`/recipes/${slug}`);

export const setFavorite = (slug: string, isFavorite: boolean) =>
  isFavorite ? api.put<unknown>(`/recipes/${slug}/favorite`) : api.delete<unknown>(`/recipes/${slug}/favorite`);

export const getReviews = (slug: string) => api.get<ReviewsPage>(`/recipes/${slug}/reviews`);
export const saveReview = (slug: string, data: { note: number; description: string }) => api.post<unknown>(`/recipes/${slug}/reviews`, data);
export const deleteReview = (slug: string) => api.delete<void>(`/recipes/${slug}/reviews`);

export type CookedEntry = {
  id: number;
  recipeName: string;
  cookedAt: string;
  portions: number | null;
  recipe: { slug: string; images: string[]; translations: { name: string }[] } | null;
};
export const getCooked = (page: number) => api.get<{ result: CookedEntry[]; meta: { page: number; totalPages: number } }>(`/me/cooked${toQuery({ page })}`);
/** Cooked without having been planned. */
export const addCooked = (slug: string, portions: number) => api.post<unknown>(`/recipes/${slug}/cooked`, { portions });
