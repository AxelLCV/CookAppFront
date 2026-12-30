import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/logo.png';
import { Button, Card, DayPicker, DayStrip, ListRow, Message, QueryView, Section, Sheet } from '@/components/ui';
import { ProfileLink, Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useFillFromPlan } from '@/features/household';
import { isPlanned, MealRows, useMealChange, useMealText, usePlan, usePlanDraft, type PlannedDay } from '@/features/planner';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { addDays, listDays, today } from '@/utils/dates';

const DAYS_SHOWN = 14;
const DAYS_BELOW = 6;
/** From this hour, "Cook" on the plan of today means the last meal rather than the first. */
const EVENING = 15;

function nextDish(day: PlannedDay) {
  const dishes = day.meals.flatMap((meal) => meal.dishes).filter((dish) => dish.recipe && !dish.cookedAt);
  const isEvening = day.date === today() && new Date().getHours() >= EVENING;
  return isEvening ? dishes[dishes.length - 1] : dishes[0];
}

export function Plan() {
  const { t } = useTranslation('plan');
  const asked = (useLocation().state as { day?: string } | null)?.day;
  const { dayTitle } = useDateFormat();
  const { draft } = usePlanDraft();
  const [day, setDay] = useState(asked ?? today());
  const [from, setFrom] = useState(() => (asked && asked >= addDays(today(), DAYS_SHOWN) ? asked : today()));
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const last = addDays(from, DAYS_SHOWN - 1);
  const plan = usePlan(from, last);

  const openDay = plan.data?.days.find((item) => item.date === day);
  const isEmpty = plan.data !== undefined && !plan.data.days.some(isPlanned);
  const dayName = day === today() ? t('todaysMeals') : dayTitle(day);

  return (
    <Screen
      media={
        <>
          <div className="row">
            <img src={logo} alt="Weekcook" width={76} />
            <span className="grow" />
            <Button size="sm" variant="soft" onClick={() => setIsCalendarOpen(true)}>{t('calendar')}</Button>
            <ProfileLink />
          </div>
          {!isEmpty && <DayStrip label={t('days')} days={listDays(from, DAYS_SHOWN)} value={day} onChange={setDay} />}
        </>
      }
      title={isEmpty ? t('empty.title') : dayName}
      header={isEmpty ? <EmptyPlan /> : openDay && <OpenDay day={openDay} />}
    >
      {draft && (
        <Card tone="soft">
          <div className="row-between">
            <b>{t('resume.text')}</b>
            <Button size="sm" to={ROUTES.PLAN_SUGGESTED}>{t('resume.open')}</Button>
          </div>
        </Card>
      )}
      <QueryView query={plan}>
        {({ days, membersNotSharingDiet }) =>
          isEmpty ? (
            <WhoEats days={days} />
          ) : (
            <>
              <ShoppingButton days={days} />
              {membersNotSharingDiet.length > 0 && <p className="muted">{t('dietsUnknown', { names: membersNotSharingDiet.map((user) => user.username).join(', ') })}</p>}
              {days.filter((item) => item.date > day).slice(0, DAYS_BELOW).map((item) => (
                <Section key={item.date} title={dayTitle(item.date)}>
                  {isPlanned(item) ? <MealRows day={item} /> : <EmptyDay day={item} />}
                </Section>
              ))}
            </>
          )
        }
      </QueryView>
      {isCalendarOpen && (
        <Sheet title={t('calendar')} onClose={() => setIsCalendarOpen(false)}>
          <DayPicker
            title={t('goToDay')}
            single
            weeks={4}
            selected={[day]}
            onChange={([next]) => {
              if (!next) return;
              setDay(next);
              if (next < from || next > last) setFrom(next);
              setIsCalendarOpen(false);
            }}
          />
          <Button to={ROUTES.PLAN_NEW}>{t('create.open')}</Button>
        </Sheet>
      )}
    </Screen>
  );
}

function OpenDay({ day }: { day: PlannedDay }) {
  const { t } = useTranslation('plan');
  const { mealName } = useMealText();
  if (!isPlanned(day)) return <EmptyDay day={day} />;
  const next = nextDish(day);
  return (
    <>
      <MealRows day={day} photoSize={92} />
      {next?.recipe && (
        <Button to={ROUTES.RECIPE_COOK(next.recipe.slug, { dishId: next.id, portions: next.portions ?? undefined })}>
          {t('cookMeal', { meal: mealName(next.mealTypeId).toLowerCase() })}
        </Button>
      )}
    </>
  );
}

function EmptyDay({ day }: { day: PlannedDay }) {
  const { t } = useTranslation('plan');
  const { start } = useMealChange();
  const { mealName } = useMealText();
  const [isChoosing, setIsChoosing] = useState(false);
  return (
    <>
      <p>{t('nothingYet')}</p>
      <div className="row">
        <Button grow size="md" variant="soft" onClick={() => setIsChoosing(true)}>{t('addMeal')}</Button>
        <Button grow size="md" to={ROUTES.PLAN_NEW}>{t('create.open')}</Button>
      </div>
      {isChoosing && (
        <Sheet title={t('whichMeal')} onClose={() => setIsChoosing(false)}>
          {day.meals.map(({ mealTypeId }) => (
            <Button key={mealTypeId} variant="outline" onClick={() => start({ source: 'plan', date: day.date, mealTypeId })}>{mealName(mealTypeId)}</Button>
          ))}
        </Sheet>
      )}
    </>
  );
}

function EmptyPlan() {
  const { t } = useTranslation('plan');
  return (
    <>
      <p>{t('empty.hint')}</p>
      <div className="stack">
        <Button to={ROUTES.PLAN_NEW}>{t('create.open')}</Button>
        <Button to={ROUTES.RECIPES} variant="outline">{t('empty.byHand')}</Button>
      </div>
    </>
  );
}

/** For an empty plan: the days to come, and how many people eat. */
function WhoEats({ days }: { days: PlannedDay[] }) {
  const { t } = useTranslation('plan');
  const { dayTitle } = useDateFormat();
  const { mealName, people } = useMealText();
  return (
    <div>
      {days.slice(0, 7).map((day) => (
        <ListRow
          key={day.date}
          title={<b>{day.date === today() ? t('todayIs', { day: dayTitle(day.date) }) : dayTitle(day.date)}</b>}
          detail={day.meals.filter((meal) => meal.atHome !== null).map((meal) => `${mealName(meal.mealTypeId)} ${people(meal).toLowerCase()}`).join(', ')}
        />
      ))}
    </div>
  );
}

function ShoppingButton({ days }: { days: PlannedDay[] }) {
  const { t } = useTranslation('plan');
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const fill = useFillFromPlan();
  const planned = days.filter((day) => day.date >= today() && isPlanned(day));
  const first = planned[0];
  const last = planned[planned.length - 1];
  if (!first || !last) return null;
  return (
    <>
      <Button variant="soft" busy={fill.isPending} onClick={() => fill.mutate({ from: first.date, to: last.date }, { onSuccess: () => navigate(ROUTES.SHOPPING) })}>
        {t('makeShoppingList')}
      </Button>
      {fill.error && <Message tone="error">{errorMessage(fill.error)}</Message>}
    </>
  );
}
