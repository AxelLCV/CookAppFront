import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Message, QueryView } from '@/components/ui';
import { Screen } from '@/components/layout';
import { PeopleSheet, useMealText, useMealTypes, usePlanActions, useTypicalWeek, type MealType, type People, type TypicalMeal } from '@/features/planner';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { addDays, startOfWeek, today } from '@/utils/dates';
import './TypicalWeek.css';

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

export function TypicalWeek() {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const week = useTypicalWeek();
  const mealTypes = useMealTypes();
  const goBack = () => navigate(-1);
  return (
    <Screen title={t('week.title')} subtitle={t('week.hint')} back={{ label: t('common:back'), onClick: goBack }}>
      <QueryView query={mealTypes}>
        {(types) => <QueryView query={week}>{({ meals }) => <WeekForm mealTypes={types} saved={meals} onSaved={goBack} />}</QueryView>}
      </QueryView>
    </Screen>
  );
}

function WeekForm({ mealTypes, saved, onSaved }: { mealTypes: MealType[]; saved: TypicalMeal[]; onSaved: () => void }) {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const { weekday: weekdayName } = useDateFormat();
  const { mealName, people } = useMealText();
  const { saveTypicalWeek } = usePlanActions();
  const [meals, setMeals] = useState(saved);
  const [edited, setEdited] = useState<{ weekday: number; mealTypeId: number } | null>(null);

  const dayName = (weekday: number) => weekdayName(addDays(startOfWeek(today()), weekday - 1));
  const find = (weekday: number, mealTypeId: number) => meals.find((meal) => meal.weekday === weekday && meal.mealTypeId === mealTypeId);
  const tone = (meal?: People) => (!meal ? 'unknown' : meal.atHome + meal.toGo === 0 ? 'nobody' : meal.toGo > 0 ? 'to-go' : 'home');

  return (
    <>
      <table className="week-table">
        <thead>
          <tr>
            <td />
            {mealTypes.map((type) => <th key={type.id} scope="col">{mealName(type.id)}</th>)}
          </tr>
        </thead>
        <tbody>
          {WEEKDAYS.map((weekday) => (
            <tr key={weekday}>
              <th scope="row">{dayName(weekday)}</th>
              {mealTypes.map(({ id }) => {
                const meal = find(weekday, id);
                const text = meal ? people(meal) : '?';
                return (
                  <td key={id}>
                    <button type="button" className={`week-cell week-cell-${tone(meal)}`} aria-label={`${dayName(weekday)}, ${mealName(id)}: ${text}`} onClick={() => setEdited({ weekday, mealTypeId: id })}>
                      {text}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">{t('week.help')}</p>
      {saveTypicalWeek.error && <Message tone="error">{errorMessage(saveTypicalWeek.error)}</Message>}
      <div className="push-down stack">
        <Button busy={saveTypicalWeek.isPending} onClick={() => saveTypicalWeek.mutate(meals, { onSuccess: onSaved })}>{t('common:save')}</Button>
      </div>
      {edited && (
        <PeopleSheet
          title={`${dayName(edited.weekday)}, ${mealName(edited.mealTypeId).toLowerCase()}`}
          value={find(edited.weekday, edited.mealTypeId) ?? { atHome: 0, toGo: 0 }}
          onClose={() => setEdited(null)}
          onSave={({ atHome, toGo }) => {
            setMeals([...meals.filter((meal) => meal !== find(edited.weekday, edited.mealTypeId)), { ...edited, atHome, toGo }]);
            setEdited(null);
          }}
        />
      )}
    </>
  );
}
