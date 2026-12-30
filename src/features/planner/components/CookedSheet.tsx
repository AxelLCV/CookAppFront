import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { CheckRow, ConfirmSheet } from '@/components/ui';
import { useHouseholdId } from '@/features/household';
import { useQuantity } from '@/features/recipe/hooks/useQuantity';
import { nameOf } from '@/utils/names';
import { getStockUse } from '../api/planner';
import { usePlanActions } from '../hooks/usePlanner';

type CookedSheetProps = { dishId: number; onDone: () => void; onClose: () => void };

/** Marks a planned dish as cooked, and takes what it used out of the food at home. */
export function CookedSheet({ dishId, onDone, onClose }: CookedSheetProps) {
  const { t } = useTranslation('plan');
  const quantity = useQuantity();
  const householdId = useHouseholdId();
  const { markCooked } = usePlanActions();
  const [kept, setKept] = useState<number[]>([]);
  const { data: used = [], isLoading } = useQuery({
    queryKey: ['stock-use', householdId, dishId],
    queryFn: () => getStockUse(householdId, dishId),
    gcTime: 0,
  });

  const save = () => {
    const stockUse = used
      .filter((item) => !kept.includes(item.ingredientId) && item.quantity > 0)
      .map(({ ingredientId, unitId, quantity: amount }) => ({ ingredientId, unitId, quantity: amount }));
    markCooked.mutate({ id: dishId, stockUse }, { onSuccess: onDone });
  };

  return (
    <ConfirmSheet
      title={t('cookedSheet.title')}
      confirmLabel={t('cookedSheet.confirm')}
      busy={markCooked.isPending || isLoading}
      error={markCooked.error}
      onConfirm={save}
      onClose={onClose}
    >
      {used.length > 0 && (
        <>
          <p>{t('cookedSheet.stock')}</p>
          <div>
            {used.map((item) => (
              <CheckRow
                key={item.ingredientId}
                label={nameOf(item.ingredient)}
                detail={quantity(item.quantity, item.unit)}
                checked={!kept.includes(item.ingredientId)}
                onChange={(isUsed) => setKept(isUsed ? kept.filter((id) => id !== item.ingredientId) : [...kept, item.ingredientId])}
              />
            ))}
          </div>
        </>
      )}
    </ConfirmSheet>
  );
}
