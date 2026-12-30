import { api } from '@/config/client';
import type { AddShoppingListItemInput, ShoppingListItem, StockItem, UpdateShoppingListItemInput } from '../types/shoppingList';

const list = (householdId: string) => `/households/${householdId}/shopping-list`;
const stock = (householdId: string) => `/households/${householdId}/ingredients`;

export const getShoppingList = async (householdId: string) => (await api.get<{ data: ShoppingListItem[] }>(list(householdId))).data;
export const addShoppingListItem = async (householdId: string, data: AddShoppingListItemInput) =>
  (await api.post<{ result: ShoppingListItem }>(list(householdId), data)).result;
export const updateShoppingListItem = (householdId: string, itemId: number, data: UpdateShoppingListItemInput) =>
  api.patch<unknown>(`${list(householdId)}/${itemId}`, data);
export const deleteShoppingListItem = (householdId: string, itemId: number) => api.delete<void>(`${list(householdId)}/${itemId}`);
export const deleteCheckedItems = (householdId: string) => api.delete<void>(`${list(householdId)}/checked`);

export type FromPlanResult = { from: string; to: string; added: number; notComparedIngredientIds: number[]; recipesWithoutIngredients: string[] };
/** Works out again what to buy for the meals of these days. */
export const fillFromPlan = async (householdId: string, from: string, to: string) =>
  (await api.post<{ result: FromPlanResult }>(`${list(householdId)}/from-plan`, { from, to })).result;

export type StockInput = { ingredientId: number; unitId: number; quantity: number };
export const getStock = async (householdId: string) => (await api.get<{ data: StockItem[] }>(stock(householdId))).data;
/** Also replaces the quantity of something already there. */
export const saveStockItem = (householdId: string, data: StockInput) => api.post<unknown>(stock(householdId), data);
export const deleteStockItem = (householdId: string, ingredientId: number) => api.delete<void>(`${stock(householdId)}/${ingredientId}`);
