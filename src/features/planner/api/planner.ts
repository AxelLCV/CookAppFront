import { api, toQuery } from '@/config/client';
import type { DishInput, MealType, People, Plan, PlanRequest, StockUse, Suggestions, TypicalMeal } from '../types/planner';

const home = (householdId: string) => `/households/${householdId}`;

export const getMealTypes = async () => (await api.get<{ result: MealType[] }>('/meal-types')).result;

export const getPlan = async (householdId: string, from: string, to: string) =>
  (await api.get<{ result: Plan }>(`${home(householdId)}/meals${toQuery({ from, to })}`)).result;

export const getTypicalWeek = async (householdId: string) =>
  (await api.get<{ result: { isFilled: boolean; meals: TypicalMeal[] } }>(`${home(householdId)}/typical-week`)).result;
export const saveTypicalWeek = (householdId: string, meals: TypicalMeal[]) => api.put<unknown>(`${home(householdId)}/typical-week`, { meals });

/** Who eats at one meal of one date, whatever the typical week says. */
export const savePeople = (householdId: string, date: string, mealTypeId: number, people: People) =>
  api.put<unknown>(`${home(householdId)}/meals/${date}/${mealTypeId}`, { ...people, updatePortions: true });

export const addDish = (householdId: string, dish: DishInput) => api.post<unknown>(`${home(householdId)}/planned-meals`, dish);
export const updateDish = (householdId: string, id: number, dish: Partial<DishInput>) =>
  api.patch<unknown>(`${home(householdId)}/planned-meals/${id}`, dish);
export const deleteDish = (householdId: string, id: number) => api.delete<void>(`${home(householdId)}/planned-meals/${id}`);

export type SuggestInput = PlanRequest & {
  current?: { date: string; mealTypeId: number; recipeSlug: string | null }[];
  change?: string;
};
export const suggestMeals = async (householdId: string, input: SuggestInput) =>
  (await api.post<{ result: Suggestions }>(`${home(householdId)}/meals/suggestions`, input)).result;

export const getStockUse = async (householdId: string, dishId: number) =>
  (await api.get<{ result: StockUse[] }>(`${home(householdId)}/planned-meals/${dishId}/stock-use`)).result;
export const markCooked = (householdId: string, dishId: number, stockUse: Pick<StockUse, 'ingredientId' | 'unitId' | 'quantity'>[]) =>
  api.post<unknown>(`${home(householdId)}/planned-meals/${dishId}/cooked`, { stockUse });
