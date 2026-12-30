import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/logo.png';
import { Button, Loading } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import './Welcome.css';

export function Welcome() {
  const { t } = useTranslation('auth');
  const { isAuthenticated, isLoading } = useAuth();
  if (isAuthenticated) return <Navigate to={ROUTES.PLAN} replace />;
  if (isLoading) return <Loading>{t('common:loading')}</Loading>;
  return (
    <main className="welcome">
      <img src={logo} alt="Weekcook" />
      <h1>{t('welcome.title')}</h1>
      <div className="stack welcome-actions">
        <Button to={ROUTES.REGISTER}>{t('register.submit')}</Button>
        <Button to={ROUTES.LOGIN} variant="outline">{t('welcome.login')}</Button>
      </div>
    </main>
  );
}
