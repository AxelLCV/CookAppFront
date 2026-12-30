import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Card, Message, QueryView, Stepper } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useMealText, useMealTypes, usePlanActions, type MealType } from '@/features/planner';
import { useErrorMessage } from '@/hooks/useErrorMessage';

const WORK_DAYS = [1, 2, 3, 4, 5];
const WEEKEND = [6, 7];
const DEFAULT_PEOPLE = 2;

export function SignupPeople() {
  const { t } = useTranslation('auth');
  const mealTypes = useMealTypes();
  return (
    <Screen tone="primary" title={t('signup.peopleTitle')} subtitle={t('signup.step', { step: 2, total: 3 })} back={{ to: ROUTES.SIGNUP_HOUSEHOLD, label: t('common:back') }}>
      <QueryView query={mealTypes}>{(types) => <PeopleForm mealTypes={types} />}</QueryView>
    </Screen>
  );
}

/** One question per meal on work days, and one for the whole weekend. */
function PeopleForm({ mealTypes }: { mealTypes: MealType[] }) {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { mealName } = useMealText();
  const { saveTypicalWeek } = usePlanActions();
  const [counts, setCounts] = useState<Record<string, number>>({});

  const all = mealTypes.map((type) => type.id);
  const rows = [
    ...all.map((id) => ({ key: `work-${id}`, days: WORK_DAYS, meals: [id], label: t('signup.weekdayMeal', { meal: mealName(id) }), hint: t('signup.mondayToFriday') })),
    { key: 'weekend', days: WEEKEND, meals: all, label: t('signup.weekend'), hint: all.map(mealName).join(', ') },
  ];
  const countOf = (key: string) => counts[key] ?? DEFAULT_PEOPLE;

  const save = () =>
    saveTypicalWeek.mutate(
      rows.flatMap(({ key, days, meals }) =>
        days.flatMap((weekday) => meals.map((mealTypeId) => ({ weekday, mealTypeId, atHome: countOf(key), toGo: 0 })))
      ),
      { onSuccess: () => navigate(ROUTES.SIGNUP_DIETS) }
    );

  return (
    <>
      {rows.map(({ key, label, hint }) => (
        <Card key={key}>
          <div className="row-between">
            <div>
              <b>{label}</b>
              <div>{hint}</div>
            </div>
            <Stepper label={label} on="accent" value={countOf(key)} onChange={(count) => setCounts({ ...counts, [key]: count })} />
          </div>
        </Card>
      ))}
      <p className="muted">{t('signup.peopleHint')}</p>
      {saveTypicalWeek.error && <Message tone="error">{errorMessage(saveTypicalWeek.error)}</Message>}
      <div className="push-down stack">
        <Button busy={saveTypicalWeek.isPending} onClick={save}>{t('signup.continue')}</Button>
      </div>
    </>
  );
}
