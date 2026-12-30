import { createContext } from 'react';
import type { Household } from '../types/household';

export type HouseholdContextType = {
  /** Those shared with others. Empty for someone who only has a plan of their own. */
  households: Household[];
  currentHousehold: Household | null;
  /** What the plan, the shopping list and the kitchen belong to. Null only while loading. */
  householdId: string | null;
  isLoading: boolean;
  error: Error | null;
  setCurrentHousehold: (householdId: string) => void;
  refresh: () => Promise<void>;
};

export const HouseholdContext = createContext<HouseholdContextType | undefined>(undefined);
