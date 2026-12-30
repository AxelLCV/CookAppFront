import type { Named } from '@/utils/names';

export type ShoppingListItem = {
  id: number;
  householdId: string;
  ingredientId: number | null;
  customLabel: string | null;
  quantity: number | null;
  unitId: number | null;
  isChecked: boolean;
  createdAt: string;
  /** The planned days it is for. Empty when it was added by hand. */
  plannedFrom?: string | null;
  plannedTo?: string | null;
  ingredient: (Named & { id: number; department?: Named & { id: number } }) | null;
  unit: (Named & { id: number; code?: string | null }) | null;
};

export type AddShoppingListItemInput = { ingredientId?: number; customLabel?: string; quantity?: number; unitId?: number };
export type UpdateShoppingListItemInput = { quantity?: number; unitId?: number; isChecked?: boolean };

/** Food the household has at home. */
export type StockItem = {
  ingredientId: number;
  unitId: number;
  quantity: number;
  ingredient: Named & { id: number; departmentId: number };
  unit: Named & { id: number };
};
