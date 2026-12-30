import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { XIcon } from '@phosphor-icons/react';
import { Button, ConfirmSheet, ProgressBars, QueryView } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { CookedSheet } from '@/features/planner';
import { addCooked, flattenSteps, useQuantity, useRecipe, useTimers, type RecipeDetail } from '@/features/recipe';
import { nameOf } from '@/utils/names';
import './Cook.css';

/** The phone lies on the worktop: its screen must stay on. */
function useAwakeScreen() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      lock = await navigator.wakeLock?.request('screen').catch(() => undefined);
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, []);
}

const clock = (seconds: number) => {
  const [hours, minutes, rest] = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  const two = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`;
};

export function Cook() {
  const { slug = '' } = useParams();
  const [params] = useSearchParams();
  const query = useRecipe(slug);
  useAwakeScreen();
  return (
    <main className="cook on-colour">
      <div className="screen-width cook-content">
        <QueryView query={query}>
          {(recipe) => <Steps recipe={recipe} portions={Number(params.get('portions')) || recipe.part} dishId={Number(params.get('dish')) || null} />}
        </QueryView>
      </div>
    </main>
  );
}

type StepsProps = { recipe: RecipeDetail; portions: number; dishId: number | null };

function Steps({ recipe, portions, dishId }: StepsProps) {
  const { t } = useTranslation('recipes');
  const quantity = useQuantity();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const timers = useTimers();

  const steps = flattenSteps(recipe.steps, recipe.ingredients);
  const step = steps[index];
  if (!step) return null;
  const close = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(ROUTES.RECIPE(recipe.slug), { replace: true }));
  const isLast = index === steps.length - 1;
  const scale = portions / recipe.part;
  // Steps that don't say what they use: everything is shown before starting.
  const lines = step.ingredients.length > 0 ? step.ingredients : index === 0 ? recipe.ingredients : [];

  return (
    <>
      <div className="row-between">
        <button type="button" className="screen-back" onClick={close}><XIcon size={20} weight="bold" /> {t('common:close')}</button>
        <span className="cook-name">{nameOf(recipe)}</span>
      </div>
      <ProgressBars label={t('stepOf', { step: index + 1, total: steps.length })} total={steps.length} done={index + 1} />
      <div className="stack" aria-live="polite">
        {step.recipeName && <b>{step.recipeName}</b>}
        <h1>{step.text}</h1>
        {lines.length > 0 && (
          <p>{lines.map((line) => `${quantity(line.quantity, line.unit, scale)} ${nameOf(line.ingredient)}`.trim()).join(', ')}</p>
        )}
      </div>
      {step.timerSeconds && (
        <div className="cook-timer">
          <div role="timer">{clock(timers.leftOf(index, step.timerSeconds))}</div>
          <Button size="sm" variant="accent" onClick={() => timers.toggle(index, step.timerSeconds!)}>
            {timers.isRunning(index) ? t('pause') : timers.leftOf(index, step.timerSeconds) === 0 ? t('restart') : t('start')}
          </Button>
        </div>
      )}
      {timers.running.filter((other) => other !== index).map((other) => (
        <Button key={other} size="sm" variant="soft" onClick={() => setIndex(other)}>
          {t('otherTimer', { step: other + 1, left: clock(timers.leftOf(other, steps[other]?.timerSeconds ?? 0)) })}
        </Button>
      ))}
      <div className="row push-down">
        {index > 0 && <Button grow variant="outline" onClick={() => setIndex(index - 1)}>{t('common:back')}</Button>}
        <Button grow onClick={() => (isLast ? setIsDone(true) : setIndex(index + 1))}>{isLast ? t('finish') : t('nextStep')}</Button>
      </div>
      {isDone &&
        (dishId !== null ? (
          <CookedSheet dishId={dishId} onDone={() => navigate(ROUTES.PLAN, { replace: true })} onClose={() => setIsDone(false)} />
        ) : (
          <NotPlannedSheet slug={recipe.slug} portions={portions} onDone={close} onClose={() => setIsDone(false)} />
        ))}
    </>
  );
}

/** Cooked without having been planned: only kept in the history. */
function NotPlannedSheet({ slug, portions, onDone, onClose }: { slug: string; portions: number; onDone: () => void; onClose: () => void }) {
  const { t } = useTranslation('plan');
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: () => addCooked(slug, portions),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cooked'] });
      onDone();
    },
  });
  return (
    <ConfirmSheet title={t('cookedSheet.title')} confirmLabel={t('cookedSheet.confirm')} busy={save.isPending} error={save.error} onConfirm={() => save.mutate()} onClose={onClose}>
      <p>{t('cookedSheet.history')}</p>
    </ConfirmSheet>
  );
}
