import { useTranslation } from 'react-i18next';
import { ListRow } from '@/components/ui';
import { Avatar, Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { useHousehold, useHouseholdUstensils } from '@/features/household';
import { useTypicalWeek } from '@/features/planner';
import { usePreferences } from '@/features/preferences';

export function Profile() {
  const { t } = useTranslation('profile');
  const { user, isAdmin } = useAuth();
  const { currentHousehold } = useHousehold();
  const { data: ustensils } = useHouseholdUstensils();
  const { data: week } = useTypicalWeek();
  const { data: preferences } = usePreferences();

  const mealCount = week?.meals.filter((meal) => meal.atHome + meal.toGo > 0).length;
  const diets = preferences && [
    ...preferences.diets.map((value) => t(`diets.names.${value}`)),
    ...preferences.allergies.map((value) => t('diets.no', { name: t(`diets.allergens.${value}`).toLowerCase() })),
  ];

  return (
    <Screen
      back={{ to: ROUTES.PLAN, label: t('common:close') }}
      header={
        <div className="row">
          <Avatar name={user?.username ?? '?'} image={user?.avatar} size={76} />
          <div className="grow">
            <h1>{user?.username}</h1>
            <b>{currentHousehold ? t('householdIs', { name: currentHousehold.name }) : t('alone')}</b>
          </div>
        </div>
      }
    >
      <div>
        <ListRow to={ROUTES.HOUSEHOLD} title={t('household.title')} subtitle={currentHousehold ? t('household.count', { count: currentHousehold.members.length }) : t('household.none')} />
        <ListRow to={ROUTES.USTENSILS} title={t('ustensils.title')} subtitle={ustensils?.length ? t('ustensils.count', { count: ustensils.length }) : t('ustensils.none')} />
        <ListRow to={ROUTES.TYPICAL_WEEK} title={t('week.title')} subtitle={week?.isFilled ? t('week.count', { count: mealCount }) : t('week.none')} />
        <ListRow to={ROUTES.DIETS} title={t('diets.title')} subtitle={diets?.length ? diets.join(', ') : t('diets.none')} />
        <ListRow to={ROUTES.HISTORY} title={t('history.title')} subtitle={t('history.hint')} />
        <ListRow to={ROUTES.ACCOUNT} title={t('account.title')} subtitle={t('account.hint')} />
        {isAdmin && <ListRow to={ROUTES.CATALOGUE} title={t('catalogue:title')} subtitle={t('catalogue:hint')} />}
      </div>
    </Screen>
  );
}
