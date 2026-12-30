import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { CreateHouseholdCard, InvitationsCard } from '@/features/household';

export function SignupHousehold() {
  const { t } = useTranslation('auth');
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <Screen tone="primary" title={t('signup.householdTitle')} subtitle={t('signup.step', { step: 1, total: 3 })}>
      <p>{t('signup.householdHint')}</p>
      <CreateHouseholdCard onCreated={() => navigate(ROUTES.SIGNUP_PEOPLE)} />
      {/* The household already said who eats, so that step is skipped. */}
      <InvitationsCard username={user?.username ?? ''} onJoined={() => navigate(ROUTES.SIGNUP_DIETS)} />
      <div className="push-down stack">
        <Button variant="soft" to={ROUTES.SIGNUP_PEOPLE}>{t('signup.alone')}</Button>
      </div>
    </Screen>
  );
}
