import { useTranslation } from 'react-i18next';
import { MediaRow, Tag } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { monthOf, today } from '@/utils/dates';
import { nameOf } from '@/utils/names';
import type { Recipe } from '../types/recipes';
import { RecipeFacts, RecipeTimes } from './RecipeFacts';

/** A recipe in a list: round photo on the left, description on the right. */
export function RecipeRow({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation('recipes');
  const isInSeason = recipe.seasonMonths !== null && recipe.seasonMonths.length < 12 && recipe.seasonMonths.includes(monthOf(today()));
  return (
    <MediaRow title={nameOf(recipe)} image={recipe.images[0]} photoSize={108} to={ROUTES.RECIPE(recipe.slug)}>
      <RecipeFacts recipe={recipe} />
      <span className="muted"><RecipeTimes recipe={recipe} /></span>
      {recipe.suitability.status === 'UNSUITABLE' ? (
        <Tag tone="warning">{t('unsuitable')}</Tag>
      ) : recipe.isFavorited ? (
        <Tag>{t('favourite')}</Tag>
      ) : (
        isInSeason && <Tag>{t('inSeason')}</Tag>
      )}
    </MediaRow>
  );
}
