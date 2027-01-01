import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, ConfirmSheet, ListRow, Message, QueryView, RoundPhoto, Section, Stepper, Tag } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { useHouseholdUstensils } from '@/features/household';
import { AddToPlanSheet, useMealChange, useMealText } from '@/features/planner';
import {
  deleteRecipe, flattenSteps, portionStep, RecipeFacts, RecipeReviews, RecipeSteps, RecipeTimes, useQuantity, useRecipe, useSetFavorite, type RecipeDetail,
} from '@/features/recipe';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';

export function Recipe() {
  const { slug = '' } = useParams();
  return <RecipePage key={slug} slug={slug} />;
}

function RecipePage({ slug }: { slug: string }) {
  const { t } = useTranslation('recipes');
  const navigate = useNavigate();
  const [portions, setPortions] = useState<number>();
  const query = useRecipe(slug, portions);
  // Back to wherever the recipe was opened from: the list, the plan...
  const back = { label: t('common:back'), onClick: () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(ROUTES.RECIPES)) };
  if (query.data) return <Detail recipe={query.data} portions={portions ?? query.data.part} setPortions={setPortions} back={back} />;
  return <Screen back={back}><QueryView query={query}>{() => null}</QueryView></Screen>;
}

type DetailProps = { recipe: RecipeDetail; portions: number; setPortions: (portions: number) => void; back: { label: string; onClick: () => void } };

function Detail({ recipe, portions, setPortions, back }: DetailProps) {
  const { t } = useTranslation('recipes');
  const errorMessage = useErrorMessage();
  const quantity = useQuantity();
  const { user, isAdmin } = useAuth();
  const { target, chooseRecipe, isSaving, error } = useMealChange();
  const { mealOn } = useMealText();
  const setFavorite = useSetFavorite(recipe.slug);
  const [open, setOpen] = useState<'plan' | 'delete' | null>(null);

  const isAuthor = recipe.authorId === user?.id;
  const { allergens, diets, dislikedIngredientIds, status } = recipe.suitability;
  const disliked = recipe.totals.filter((line) => dislikedIngredientIds.includes(line.ingredientId)).map((line) => nameOf(line.ingredient));
  const reasons = [
    ...allergens.map((value) => t(`profile:diets.allergens.${value}`)),
    ...diets.map((value) => t(`profile:diets.names.${value}`)),
    ...disliked,
  ];
  const description = recipe.translations[0]?.description;

  return (
    <Screen
      back={back}
      actions={
        <Button size="sm" variant="soft" aria-pressed={recipe.isFavorited} onClick={() => setFavorite.mutate(!recipe.isFavorited)}>
          {recipe.isFavorited ? t('saved') : t('save')}
        </Button>
      }
      media={<div style={{ alignSelf: 'center' }}><RoundPhoto src={recipe.images[0]} size={230} /></div>}
      title={nameOf(recipe)}
      subtitle={
        <span className="wrap">
          <RecipeFacts recipe={recipe} />
          <RecipeTimes recipe={recipe} />
          {!recipe.isCompleteMeal && <span>{t('notCompleteMeal')}</span>}
        </span>
      }
      header={
        target ? (
          <div className="stack">
            <Button busy={isSaving} onClick={() => chooseRecipe(recipe)}>{t('useFor', { meal: mealOn(target.date, target.mealTypeId) })}</Button>
            <Button variant="soft" to={ROUTES.RECIPES}>{t('keepLooking')}</Button>
            {error != null && <Message tone="error">{errorMessage(error)}</Message>}
          </div>
        ) : (
          <div className="row">
            <Button grow to={ROUTES.RECIPE_COOK(recipe.slug, { portions })}>{t('cook')}</Button>
            <Button grow variant="outline" onClick={() => setOpen('plan')}>{t('addToPlan')}</Button>
          </div>
        )
      }
    >
      {status === 'UNSUITABLE' && <Message>{t('unsuitableBecause', { reasons: reasons.join(', ') })}</Message>}
      {description && <p>{description}</p>}
      <div className="row-between">
        <div>
          <h2>{t('portions')}</h2>
          {!recipe.isDivisible && <div className="muted">{t('madeWhole', { count: recipe.part })}</div>}
        </div>
        <Stepper label={t('portions')} min={portionStep(recipe)} max={1000} step={portionStep(recipe)} value={portions} onChange={setPortions} />
      </div>
      {recipe.totals.length > 0 && (
        <Section title={t('ingredients')}>
          <div>
            {recipe.totals.map(({ ingredientId, ingredient, amounts, notes, isOptional, substitutes }) => {
              const details = [...notes, ...substitutes.map((other) => t('orSubstitute', { name: nameOf(other.ingredient) })), ...(isOptional ? [t('optional')] : [])];
              return (
                <ListRow
                  key={ingredientId}
                  title={<>{nameOf(ingredient)}{details.length > 0 && <span className="muted"> {details.join(', ')}</span>}</>}
                  detail={<b>{amounts.map((amount) => quantity(amount.quantity, amount.unit)).join(' + ')}</b>}
                />
              );
            })}
          </div>
        </Section>
      )}
      {recipe.ustensils.length > 0 && <Ustensils items={recipe.ustensils.map((item) => item.ustensil)} />}
      {recipe.beverages.length > 0 && (
        <Section title={t('beverages')}>
          <div className="wrap">{recipe.beverages.map(({ beverage }) => <Tag key={beverage.id}>{nameOf(beverage)}</Tag>)}</div>
        </Section>
      )}
      <Section title={t('steps')}>
        <RecipeSteps steps={flattenSteps(recipe.steps, recipe.ingredients)} />
      </Section>
      <RecipeReviews slug={recipe.slug} canReview={!isAuthor} />
      {(isAuthor || isAdmin) && (
        <div className="row">
          <Button grow size="md" variant="soft" to={ROUTES.RECIPE_EDIT(recipe.slug)}>{t('common:edit')}</Button>
          <Button grow size="md" variant="soft" onClick={() => setOpen('delete')}>{t('common:delete')}</Button>
        </div>
      )}
      {open === 'plan' && <AddToPlanSheet recipeSlug={recipe.slug} onClose={() => setOpen(null)} />}
      {open === 'delete' && <DeleteSheet recipe={recipe} onClose={() => setOpen(null)} />}
    </Screen>
  );
}

function Ustensils({ items }: { items: RecipeDetail['ustensils'][number]['ustensil'][] }) {
  const { t } = useTranslation('recipes');
  const { data: owned = [] } = useHouseholdUstensils();
  const missing = items.filter((item) => !owned.includes(item.id));
  return (
    <Section title={t('ustensils')}>
      <div className="wrap">{items.map((item) => <Tag key={item.id}>{nameOf(item)}</Tag>)}</div>
      {/* Someone who hasn't listed their utensils isn't told that all are missing. */}
      {owned.length > 0 && (
        <p className="muted">{missing.length === 0 ? t('hasEverything') : t('missing', { names: missing.map((item) => nameOf(item)).join(', ') })}</p>
      )}
    </Section>
  );
}

function DeleteSheet({ recipe, onClose }: { recipe: RecipeDetail; onClose: () => void }) {
  const { t } = useTranslation('recipes');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: () => deleteRecipe(recipe.slug),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      navigate(ROUTES.RECIPES, { replace: true });
    },
  });
  return (
    <ConfirmSheet title={t('deleteTitle')} confirmLabel={t('common:delete')} busy={remove.isPending} error={remove.error} onConfirm={() => remove.mutate()} onClose={onClose}>
      <p>{t('deleteText', { name: nameOf(recipe) })}</p>
    </ConfirmSheet>
  );
}
