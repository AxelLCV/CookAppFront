import { useTranslation } from 'react-i18next';
import { StarIcon } from '@phosphor-icons/react';
import type { Recipe } from '../types/recipes';
import { priceLevel } from '../utils/recipe';
import './RecipeFacts.css';

/** 4.6 · Easy · € */
export function RecipeFacts({ recipe }: { recipe: Recipe }) {
  const { t, i18n } = useTranslation('recipes');
  const rating = recipe.averageRating;
  const price = priceLevel(recipe);
  const facts = [recipe.difficulty && t(`difficulty.${recipe.difficulty}`), price && '€'.repeat(price)].filter(Boolean);
  if (rating === null && facts.length === 0) return null;
  return (
    <span className="recipe-facts">
      {rating !== null && (
        <>
          <StarIcon size={16} weight="fill" aria-label={t('rating')} />
          {new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(rating)}
          {facts.length > 0 && ' · '}
        </>
      )}
      {facts.join(' · ')}
    </span>
  );
}

/** Prep 10 · Cook 20 min */
export function RecipeTimes({ recipe }: { recipe: Pick<Recipe, 'preparationTime' | 'cookingTime'> }) {
  const { t } = useTranslation('recipes');
  const { preparationTime: prep, cookingTime: cook } = recipe;
  if (prep && cook) return <span>{t('times.both', { prep, cook })}</span>;
  if (prep) return <span>{t('times.prep', { prep })}</span>;
  return cook ? <span>{t('times.cook', { cook })}</span> : null;
}
