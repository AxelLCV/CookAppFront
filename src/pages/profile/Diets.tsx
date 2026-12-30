import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { DietForm } from '@/features/preferences';

export function Diets() {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  return (
    <Screen title={t('diets.title')} back={{ to: ROUTES.PROFILE, label: t('title') }}>
      <DietForm submitLabel={t('common:save')} onSaved={() => navigate(ROUTES.PROFILE)} />
    </Screen>
  );
}
