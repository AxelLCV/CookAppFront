import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, MediaRow, Tag } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { totalTime } from '@/features/recipe/utils/recipe';
import { useMealChange } from '../context/MealChangeContext';
import { useMealText } from '../hooks/useMealText';
import { usePlanActions } from '../hooks/usePlanner';
import type { Meal, PlannedDay } from '../types/planner';
import { dishName } from '../utils/meals';
import { PeopleSheet } from './PeopleSheet';

type MealRowsProps = { day: PlannedDay; photoSize?: number };

/** The meals of one day, with what is planned for each. */
export function MealRows({ day, photoSize = 64 }: MealRowsProps) {
  const { t } = useTranslation('plan');
  const { start } = useMealChange();
  const { mealFor, mealOn } = useMealText();
  const { savePeople } = usePlanActions();
  const [edited, setEdited] = useState<Meal | null>(null);

  const change = (meal: Meal, dish?: Meal['dishes'][number]) =>
    start({
      source: 'plan',
      date: day.date,
      mealTypeId: meal.mealTypeId,
      dishId: dish?.id,
      name: dish && dishName(dish),
      image: dish?.recipe?.images[0],
    });

  const row = (meal: Meal) => {
    const overline = (
      <button type="button" className="link-button" aria-label={t('people.edit', { meal: mealFor(meal.mealTypeId, meal) })} onClick={() => setEdited(meal)}>
        {mealFor(meal.mealTypeId, meal)}
      </button>
    );
    if (meal.dishes.length === 0) {
      const isNeeded = meal.isNeeded !== false;
      return (
        <MediaRow
          key={meal.mealTypeId}
          isEmpty
          photoSize={photoSize}
          overline={overline}
          title={isNeeded ? t('nothingYet') : t('notNeeded')}
          action={isNeeded && <Button size="sm" variant="soft" onClick={() => change(meal)}>{t('choose')}</Button>}
        />
      );
    }
    return meal.dishes.map((dish) => {
      const time = dish.recipe && totalTime(dish.recipe);
      return (
        <MediaRow
          key={dish.id}
          title={dishName(dish)}
          image={dish.recipe?.images[0]}
          photoSize={photoSize}
          to={dish.recipe ? ROUTES.RECIPE(dish.recipe.slug) : undefined}
          overline={overline}
          action={!dish.cookedAt && <Button size="sm" variant="soft" onClick={() => change(meal, dish)}>{t('change.button')}</Button>}
        >
          {time ? <div>{t('minutes', { count: time })}</div> : null}
          {dish.cookedAt && <Tag>{t('cooked')}</Tag>}
          {dish.warnings.length > 0 && (
            <Tag tone="warning">{t('notSuitable', { names: dish.warnings.map((warning) => warning.user.username).join(', ') })}</Tag>
          )}
        </MediaRow>
      );
    });
  };

  return (
    <div className="stack">
      {day.meals.map(row)}
      {edited && (
        <PeopleSheet
          title={mealOn(day.date, edited.mealTypeId)}
          value={{ atHome: edited.atHome ?? 0, toGo: edited.toGo ?? 0 }}
          busy={savePeople.isPending}
          error={savePeople.error}
          onClose={() => setEdited(null)}
          onSave={(people) =>
            savePeople.mutate({ date: day.date, mealTypeId: edited.mealTypeId, people }, { onSuccess: () => setEdited(null) })
          }
        />
      )}
    </div>
  );
}
