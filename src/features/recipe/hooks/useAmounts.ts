import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { nameOf } from '@/utils/names';
import type { IngredientLine } from '../types/recipes';
import { useQuantity } from './useQuantity';

/** "20 g Butter (or 15 g Margarine), 1 Egg" */
export function useAmounts() {
  const { t } = useTranslation('recipes');
  const quantity = useQuantity();
  return useCallback(
    (lines: IngredientLine[]): string =>
      lines
        .map(({ substitutes = [], ...line }) => {
          const amount = `${quantity(line.quantity, line.unit)} ${nameOf(line.ingredient)}`.trim();
          const others = substitutes.map((other) => t('orSubstitute', { name: `${quantity(other.quantity, other.unit)} ${nameOf(other.ingredient)}`.trim() }));
          return others.length > 0 ? `${amount} (${others.join(', ')})` : amount;
        })
        .join(', '),
    [quantity, t]
  );
}
