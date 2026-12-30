import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDateFormat } from '@/hooks/useDateFormat';
import { nameOf } from '@/utils/names';
import { useMealTypes } from './usePlanner';

type PeopleCount = { atHome: number | null; toGo: number | null };

/** How a meal and the people who eat it are written, everywhere in the app. */
export function useMealText() {
  const { t } = useTranslation('plan');
  const { weekday } = useDateFormat();
  const { data: mealTypes } = useMealTypes();

  return useMemo(() => {
    const mealName = (mealTypeId: number) => nameOf(mealTypes?.find((item) => item.id === mealTypeId), t('meal'));
    const people = ({ atHome, toGo }: PeopleCount) => {
      if (atHome === null || toGo === null) return '';
      if (atHome + toGo === 0) return t('nobody');
      if (toGo === 0) return String(atHome);
      return atHome === 0 ? t('toGoCount', { count: toGo }) : t('atHomeAndToGo', { atHome, toGo });
    };
    return {
      mealName,
      people,
      /** Lunch for 2 */
      mealFor: (mealTypeId: number, count: PeopleCount) => {
        const text = people(count);
        if (!text || (count.atHome ?? 0) + (count.toGo ?? 0) === 0) return mealName(mealTypeId);
        return t('mealFor', { meal: mealName(mealTypeId), people: text });
      },
      /** Tuesday dinner */
      mealOn: (date: string, mealTypeId: number) => t('mealOn', { day: weekday(date), meal: mealName(mealTypeId).toLowerCase() }),
    };
  }, [mealTypes, t, weekday]);
}
