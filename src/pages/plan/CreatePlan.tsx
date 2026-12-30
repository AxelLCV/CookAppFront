import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, CheckRow, ChipGroup, DayPicker, Loading, Message, TextArea } from '@/components/ui';
import { Screen } from '@/components/layout';
import { isApiError } from '@/config/client';
import { ROUTES } from '@/config/routes';
import { useStock } from '@/features/household';
import { isToFill, useMealText, usePlan, usePlanDraft, useSuggestions, WISHES, type PlannedDay, type PlanRequest } from '@/features/planner';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { addDays, listDays, today } from '@/utils/dates';
import { nameOf } from '@/utils/names';

const DEFAULT_DAYS = 6;
const DAYS_AHEAD = 14;
const FOOD_NAMED = 3;

export function CreatePlan() {
  const { t } = useTranslation('plan');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const { draft } = usePlanDraft();
  const { create } = useSuggestions();
  const { data: stock = [] } = useStock();
  // "My choices" brings back what was asked before.
  const [choices, setChoices] = useState<Partial<PlanRequest>>(draft?.request ?? {});
  const set = (change: Partial<PlanRequest>) => setChoices({ ...choices, ...change });

  // Until the user picks days: the next ones that still need a meal.
  const { data: ahead } = usePlan(today(), addDays(today(), DAYS_AHEAD - 1));
  const free = ahead?.days.filter((day) => day.meals.some(isToFill)).map((day) => day.date) ?? listDays(today(), DEFAULT_DAYS);
  const request: PlanRequest = { dates: free.slice(0, DEFAULT_DAYS), prompt: '', wishes: [], useStock: true, ...choices };
  const { dates } = request;
  const { data: plan } = usePlan(dates[0] ?? today(), dates[dates.length - 1] ?? today(), dates.length > 0);
  const chosen = plan?.days.filter((day) => dates.includes(day.date)) ?? [];
  const mealCount = chosen.flatMap((day) => day.meals).filter(isToFill).length;

  if (create.isPending) {
    return (
      <Screen tone="primary" title={t('create.waiting')}>
        <Loading>{t('create.waitingHint')}</Loading>
      </Screen>
    );
  }

  const food = stock.map((item) => nameOf(item.ingredient));
  return (
    <Screen
      tone="primary"
      title={t('create.title')}
      back={{ to: ROUTES.PLAN, label: t('common:back') }}
      header={
        <TextArea
          label={t('create.title')}
          hideLabel
          rows={3}
          maxLength={1000}
          placeholder={t('create.placeholder')}
          value={request.prompt}
          onChange={(event) => set({ prompt: event.target.value })}
        />
      }
    >
      <ChipGroup label={t('create.wishes')} options={WISHES.map((value) => ({ value, label: t(`wishes.${value}`) }))} selected={request.wishes} onChange={(wishes) => set({ wishes })} />
      <DayPicker title={t('create.days')} selected={dates} onChange={(next) => set({ dates: next })} />
      <div className="row-between">
        <div>
          <b>
            {dates.length === 0
              ? t('create.noDay')
              : plan && mealCount === 0
                ? t('create.nothingToFill')
                : `${t('create.dayCount', { count: dates.length })}, ${t('create.mealCount', { count: mealCount })}`}
          </b>
          <PeopleSummary days={chosen} />
        </div>
        <Button size="sm" variant="soft" to={ROUTES.TYPICAL_WEEK}>{t('common:edit')}</Button>
      </div>
      {food.length > 0 && (
        <CheckRow
          label={<b>{t('create.useStock')}</b>}
          hint={
            food.length > FOOD_NAMED + 1
              ? t('create.foodAndMore', { names: food.slice(0, FOOD_NAMED).join(', '), count: food.length - FOOD_NAMED })
              : food.join(', ')
          }
          checked={request.useStock}
          onChange={(useStock) => set({ useStock })}
        />
      )}
      {create.error && (
        <>
          <Message tone="error">{errorMessage(create.error)}</Message>
          {isApiError(create.error, 'AI_NOT_CONFIGURED') && <Button variant="soft" to={ROUTES.RECIPES}>{t('empty.byHand')}</Button>}
        </>
      )}
      <div className="push-down stack">
        <Button disabled={dates.length === 0 || mealCount === 0} onClick={() => create.mutate(request, { onSuccess: () => navigate(ROUTES.PLAN_SUGGESTED) })}>
          {t('create.submit')}
        </Button>
      </div>
    </Screen>
  );
}

/** "Lunch for 2, dinner for 2 to 4" over the chosen days. */
function PeopleSummary({ days }: { days: PlannedDay[] }) {
  const { t } = useTranslation('plan');
  const { mealName } = useMealText();
  const mealTypeIds = days[0]?.meals.map((meal) => meal.mealTypeId) ?? [];
  const parts = mealTypeIds.flatMap((id) => {
    const counts = days
      .flatMap((day) => day.meals)
      .filter((meal) => meal.mealTypeId === id && meal.atHome !== null)
      .map((meal) => (meal.atHome ?? 0) + (meal.toGo ?? 0))
      .filter((count) => count > 0);
    if (counts.length === 0) return [];
    const [least, most] = [Math.min(...counts), Math.max(...counts)];
    return [t('mealFor', { meal: mealName(id), people: least === most ? least : t('create.between', { least, most }) })];
  });
  return <div className="muted">{parts.map((part, index) => (index === 0 ? part : part.toLowerCase())).join(', ') || t('create.peopleUnknown')}</div>;
}
