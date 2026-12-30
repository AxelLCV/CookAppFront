import { Preferences } from '@capacitor/preferences';
import type { Household } from '../types/household';

export type Kitchens = { households: Household[]; personalId: string | null };

const keyOf = (userId: string) => `kitchens_${userId}`;

export async function saveCachedKitchens(userId: string, kitchens: Kitchens): Promise<void> {
  await Preferences.set({ key: keyOf(userId), value: JSON.stringify(kitchens) });
}

export async function getCachedKitchens(userId: string): Promise<Kitchens | null> {
  const { value } = await Preferences.get({ key: keyOf(userId) });
  return value ? (JSON.parse(value) as Kitchens) : null;
}
