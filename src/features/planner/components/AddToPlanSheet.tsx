import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChipGroup, ConfirmSheet, DayPicker, Message } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { nameOf } from '@/utils/names';
import { today } from '@/utils/dates';
import { useMealTypes, usePlan, usePlanActions } from '../hooks/usePlanner';
import { useMealText } from '../hooks/useMealText';

type AddToPlanSheetProps = { recipeSlug: string; onClose: () => void };

/** Puts a recipe on a day. A meal that already has a dish gets this one instead. */
export function AddToPlanSheet({ recipeSlug, onClose }: AddToPlanSheetProps) {
  const { t } = useTranslation('plan');
  const navigate = useNavigate();
  const { mealName } = useMealText();
  const { data: mealTypes = [] } = useMealTypes();
  const { addDish, updateDish } = usePlanActions();
  const [day, setDay] = useState(today());
  const [mealTypeId, setMealTypeId] = useState<number | null>(null);
  const { data: plan } = usePlan(day, day);

  const planned = plan?.days.find((item) => item.date === day)?.meals.find((meal) => meal.mealTypeId === mealTypeId)?.dishes[0];
  const onSuccess = () => navigate(ROUTES.PLAN, { state: { day } });
  const save = () => {
    if (mealTypeId === null) return;
    if (planned) updateDish.mutate({ id: planned.id, recipeSlug, note: null }, { onSuccess });
    else addDish.mutate({ date: day, mealTypeId, recipeSlug }, { onSuccess });
  };

  return (
    <ConfirmSheet
      title={t('add.title')}
      confirmLabel={planned ? t('add.replace') : t('add.confirm')}
      disabled={mealTypeId === null}
      busy={addDish.isPending || updateDish.isPending}
      error={addDish.error ?? updateDish.error}
      onConfirm={save}
      onClose={onClose}
    >
      <DayPicker title={t('add.day')} single selected={[day]} onChange={([next]) => next && setDay(next)} />
      <ChipGroup
        label={t('meal')}
        single
        options={mealTypes.map((type) => ({ value: type.id, label: mealName(type.id) }))}
        selected={mealTypeId === null ? [] : [mealTypeId]}
        onChange={([next]) => setMealTypeId(next ?? null)}
      />
      {planned && <Message>{t('add.alreadyPlanned', { name: planned.note ?? nameOf(planned.recipe, planned.recipeName ?? '') })}</Message>}
    </ConfirmSheet>
  );
}
