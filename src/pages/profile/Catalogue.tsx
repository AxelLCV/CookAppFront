import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import { ListRow, Section } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import type { TableName } from '@/features/catalogue';

const GROUPS: [string, TableName[]][] = [
  ['inRecipes', ['ingredients', 'beverages', 'ustensils', 'tags', 'units']],
  ['toSort', ['departments', 'beverageCategories', 'countries', 'regions', 'categories']],
  ['inPlan', ['mealTypes']],
];

/** For admins: every table recipes are made of. */
export function Catalogue() {
  const { t } = useTranslation('catalogue');
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to={ROUTES.PROFILE} replace />;
  return (
    <Screen title={t('title')} subtitle={t('intro')} back={{ to: ROUTES.PROFILE, label: t('profile:title') }}>
      {GROUPS.map(([group, tables]) => (
        <Section key={group} title={t(`groups.${group}`)}>
          <div>
            {tables.map((table) => (
              <ListRow key={table} to={ROUTES.CATALOGUE_TABLE(table)} title={t(`${table}.title`)} subtitle={t(`${table}.about`)} />
            ))}
          </div>
        </Section>
      ))}
    </Screen>
  );
}
