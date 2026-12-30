import { useTranslation } from 'react-i18next';
import { Button, MediaRow, QueryView } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useCooked } from '@/features/recipe';
import { useDateFormat } from '@/hooks/useDateFormat';
import { nameOf } from '@/utils/names';

export function History() {
  const { t } = useTranslation('profile');
  const { longDay } = useDateFormat();
  const query = useCooked();
  return (
    <Screen title={t('history.title')} back={{ to: ROUTES.PROFILE, label: t('title') }}>
      <QueryView query={query}>
        {({ pages }) => {
          const entries = pages.flatMap((page) => page.result);
          if (entries.length === 0) return <p className="muted">{t('history.empty')}</p>;
          return (
            <>
              <div className="stack">
                {entries.map((entry) => (
                  <MediaRow
                    key={entry.id}
                    title={nameOf(entry.recipe, entry.recipeName)}
                    image={entry.recipe?.images[0]}
                    to={entry.recipe ? ROUTES.RECIPE(entry.recipe.slug) : undefined}
                    overline={longDay(entry.cookedAt.slice(0, 10))}
                  >
                    {entry.portions && <span className="muted">{t('history.portions', { count: entry.portions })}</span>}
                  </MediaRow>
                ))}
              </div>
              {query.hasNextPage && <Button variant="soft" busy={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>{t('common:showMore')}</Button>}
            </>
          );
        }}
      </QueryView>
    </Screen>
  );
}
