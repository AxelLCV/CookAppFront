import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/client';
import type { Named } from '@/utils/names';

export const DIETS = ['VEGETARIAN', 'VEGAN', 'PESCATARIAN', 'NO_PORK', 'NO_ALCOHOL'] as const;
export const ALLERGENS = [
  'GLUTEN', 'MILK', 'EGGS', 'NUTS', 'PEANUTS', 'SOYBEANS', 'FISH', 'CRUSTACEANS', 'MUSTARD', 'CELERY', 'SESAME', 'SULPHITES', 'LUPIN', 'MOLLUSCS',
] as const;

export type Diet = (typeof DIETS)[number];
export type Allergen = (typeof ALLERGENS)[number];

export type Preferences = {
  diets: Diet[];
  allergies: Allergen[];
  unsuitableRecipes: 'FLAG' | 'HIDE';
  dislikedIngredients: (Named & { id: number })[];
};
export type PreferencesInput = Partial<Pick<Preferences, 'diets' | 'allergies' | 'unsuitableRecipes'>> & { dislikedIngredientIds?: number[] };

const queryKey = ['preferences'];

export const usePreferences = () =>
  useQuery({ queryKey, queryFn: async () => (await api.get<{ result: Preferences }>('/me/preferences')).result });

export function useSavePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PreferencesInput) => (await api.patch<{ result: Preferences }>('/me/preferences', input)).result,
    onSuccess: (preferences) => {
      queryClient.setQueryData(queryKey, preferences);
      // Recipes and meals say whether they suit: they have to be asked again.
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      void queryClient.invalidateQueries({ queryKey: ['recipe'] });
      void queryClient.invalidateQueries({ queryKey: ['meals'] });
    },
  });
}
