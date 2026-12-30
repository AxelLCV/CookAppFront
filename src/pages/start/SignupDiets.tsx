import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { DietForm } from '@/features/preferences';

export function SignupDiets() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  return (
    <Screen tone="primary" title={t('signup.dietsTitle')} subtitle={t('signup.step', { step: 3, total: 3 })} back={{ label: t('common:back'), onClick: () => navigate(-1) }}>
      <DietForm submitLabel={t('signup.createPlan')} onSaved={() => navigate(ROUTES.PLAN_NEW)}>
        <Button variant="soft" to={ROUTES.PLAN}>{t('signup.skip')}</Button>
      </DietForm>
    </Screen>
  );
}
