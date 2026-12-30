import { useContext } from 'react';
import { HouseholdContext } from '../context/HouseholdContext';

export function useHousehold() {
  const context = useContext(HouseholdContext);
  if (context === undefined) {
    throw new Error('useHousehold must be used inside a HouseholdProvider');
  }
  return context;
}

/** For the screens behind HouseholdRoute, where it is always known. */
export function useHouseholdId(): string {
  const { householdId } = useHousehold();
  if (householdId === null) {
    throw new Error('useHouseholdId must be used behind HouseholdRoute');
  }
  return householdId;
}
