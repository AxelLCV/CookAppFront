import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, MediaRow, Message, Section, Tag, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useMealChange, useMealText, usePlanDraft, useSuggestions, type DraftMeal } from '@/features/planner';
import { totalTime } from '@/features/recipe';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';

export function SuggestedPlan() {
  const { t } = useTranslation('plan');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const { dayTitle, range } = useDateFormat();
  const { draft, setDraft } = usePlanDraft();
  const { adjust, keep } = useSuggestions();
  const [change, setChange] = useState('');
  if (!draft) return <Navigate to={ROUTES.PLAN} replace />;

  const days = [...new Set(draft.meals.map((meal) => meal.date))].sort();
  const first = days[0];
  const last = days[days.length - 1];
  const error = adjust.error ?? keep.error;

  return (
    <Screen
      tone="primary"
      title={t('suggested.title')}
      subtitle={first && last && t('suggested.subtitle', { range: range(first, last) })}
      back={{ to: ROUTES.PLAN_NEW, label: t('suggested.back') }}
      footer={
        <>
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              if (change.trim()) adjust.mutate(change.trim(), { onSuccess: () => setChange('') });
            }}
          >
            <b>{t('suggested.changeSeveral')}</b>
            <div className="row">
              <TextField label={t('suggested.changeSeveral')} hideLabel maxLength={500} placeholder={t('suggested.changePlaceholder')} value={change} onChange={(event) => setChange(event.target.value)} />
              <Button type="submit" size="sm" variant="soft" busy={adjust.isPending}>{adjust.isPending ? t('suggested.updating') : t('suggested.update')}</Button>
            </div>
          </form>
          {error && <Message tone="error">{errorMessage(error)}</Message>}
          <Button busy={keep.isPending || adjust.isPending} onClick={() => keep.mutate(undefined, { onSuccess: () => navigate(ROUTES.PLAN, { state: { day: first } }) })}>
            {t('suggested.keep')}
          </Button>
          <Button variant="plain" size="md" to={ROUTES.PLAN}>{t('suggested.later')}</Button>
        </>
      }
    >
      {draft.recipeCount === 0 && <Message>{t('suggested.noRecipe')}</Message>}
      {days.map((day) => (
        <Section key={day} title={dayTitle(day)}>
          {draft.meals.filter((meal) => meal.date === day).map((meal) => <SuggestedRow key={meal.mealTypeId} meal={meal} />)}
        </Section>
      ))}
      <Button variant="soft" size="md" onClick={() => { setDraft(null); navigate(ROUTES.PLAN); }}>{t('suggested.forget')}</Button>
    </Screen>
  );
}

function SuggestedRow({ meal }: { meal: DraftMeal }) {
  const { t } = useTranslation('plan');
  const { weekday } = useDateFormat();
  const { mealFor } = useMealText();
  const { start } = useMealChange();
  const { recipe, note, isNotNeeded, reason, cookedOn } = meal;
  const title = isNotNeeded ? t('notNeeded') : (note ?? nameOf(recipe, t('suggested.nothingFound')));
  const image = recipe?.images[0];
  const time = recipe && totalTime(recipe);

  return (
    <MediaRow
      title={title}
      image={image}
      isEmpty={!recipe}
      to={recipe ? ROUTES.RECIPE(recipe.slug) : undefined}
      overline={[mealFor(meal.mealTypeId, meal), time && t('minutes', { count: time })].filter(Boolean).join(' · ')}
      action={
        <Button size="sm" variant="soft" onClick={() => start({ source: 'draft', date: meal.date, mealTypeId: meal.mealTypeId, name: recipe || note ? title : undefined, image })}>
          {recipe || note ? t('change.button') : t('choose')}
        </Button>
      }
    >
      {reason && <Tag>{t(`reasons.${reason}`, { day: cookedOn ? weekday(cookedOn) : '' })}</Tag>}
    </MediaRow>
  );
}
