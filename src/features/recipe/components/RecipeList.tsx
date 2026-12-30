import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, QueryView } from '@/components/ui';
import { useRecipeList } from '../hooks/useRecipes';
import type { RecipeFilters } from '../types/recipes';
import { RecipeRow } from './RecipeRow';

type RecipeListProps = { filters: RecipeFilters; empty: ReactNode };

export function RecipeList({ filters, empty }: RecipeListProps) {
  const { t } = useTranslation();
  const query = useRecipeList(filters);
  return (
    <QueryView query={query}>
      {({ pages }) => {
        const recipes = pages.flatMap((page) => page.data);
        if (recipes.length === 0) return <p className="muted">{empty}</p>;
        return (
          <>
            <ul className="stack-lg">
              {recipes.map((recipe) => (
                <li key={recipe.id}><RecipeRow recipe={recipe} /></li>
              ))}
            </ul>
            {query.hasNextPage && (
              <Button variant="soft" busy={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>{t('showMore')}</Button>
            )}
          </>
        );
      }}
    </QueryView>
  );
}
