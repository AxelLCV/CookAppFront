import { useTranslation } from 'react-i18next';
import { SearchSelect, Sheet } from '@/components/ui';
import { nameOf } from '@/utils/names';
import { getRecipes } from '../../api/recipes';
import type { Recipe } from '../../types/recipes';

type RecipePickerSheetProps = {
  /** The recipe being edited: it can't be a part of itself. */
  exceptId?: number;
  onSelect: (recipe: Recipe) => void;
  onClose: () => void;
};

/** Finds a recipe to use as part of another: a dough, a sauce... */
export function RecipePickerSheet({ exceptId, onSelect, onClose }: RecipePickerSheetProps) {
  const { t } = useTranslation('recipes');
  return (
    <Sheet title={t('form.useRecipe')} onClose={onClose}>
      <p className="muted">{t('form.useRecipeHint')}</p>
      <SearchSelect
        label={t('search')}
        hideLabel
        placeholder={t('search')}
        searchKey="recipes"
        search={async (search) => (await getRecipes({ search })).data}
        getKey={(recipe) => recipe.id}
        getLabel={nameOf}
        isHidden={(recipe) => recipe.id === exceptId}
        emptyLabel={t('form.noRecipeFound')}
        onSelect={(recipe) => {
          onSelect(recipe);
          onClose();
        }}
      />
    </Sheet>
  );
}
