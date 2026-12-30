import { useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { NetworkError } from '@/config/client';
import { useAuth } from '@/features/auth';
import { getMyHouseholds, getPlanner } from '../api/households';
import { getCurrentHouseholdId, saveCurrentHouseholdId } from '../utils/currentHousehold';
import { getCachedKitchens, saveCachedKitchens, type Kitchens } from '../utils/householdCache';
import { HouseholdContext } from './HouseholdContext';

async function loadKitchens(userId: string): Promise<Kitchens> {
  try {
    const households = await getMyHouseholds();
    const personalId = households.length > 0 ? null : (await getPlanner()).householdId;
    await saveCachedKitchens(userId, { households, personalId });
    return { households, personalId };
  } catch (error) {
    // The shopping list must open in a shop without network.
    const cached = error instanceof NetworkError ? await getCachedKitchens(userId) : null;
    if (cached) return cached;
    throw error;
  }
}

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['households', user?.id],
    queryFn: async () => ({ ...(await loadKitchens(user!.id)), savedId: await getCurrentHouseholdId() }),
    enabled: user !== null,
  });

  const households = data?.households ?? [];
  const find = (id: string | null | undefined) => households.find((household) => household.id === id);
  const currentHousehold = find(chosenId) ?? find(data?.savedId) ?? households[0] ?? null;

  return (
    <HouseholdContext.Provider
      value={{
        households,
        currentHousehold,
        householdId: currentHousehold?.id ?? data?.personalId ?? null,
        isLoading: user !== null && isPending,
        error,
        setCurrentHousehold: (id) => {
          setChosenId(id);
          void saveCurrentHouseholdId(id);
        },
        refresh: async () => {
          await refetch();
        },
      }}
    >
      {children}
    </HouseholdContext.Provider>
  );
}
