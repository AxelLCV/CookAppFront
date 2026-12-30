import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { ReminderBar } from '@/components/layout';
import { useMealChange } from '../context/MealChangeContext';
import { useMealText } from '../hooks/useMealText';

/** Reminds which meal is being changed, on every screen inside, until it is settled. */
export function MealChangeLayout() {
  const { t } = useTranslation('plan');
  const { target, cancel } = useMealChange();
  const { mealOn } = useMealText();
  return (
    <>
      {target && (
        <ReminderBar
          overline={target.name ? t('change.changing') : t('change.choosing')}
          title={mealOn(target.date, target.mealTypeId)}
          detail={target.name}
          image={target.image}
          action={<Button size="sm" variant="soft" onClick={cancel}>{t('common:cancel')}</Button>}
        />
      )}
      <Outlet />
    </>
  );
}
