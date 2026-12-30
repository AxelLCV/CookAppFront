import { Navigate, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loading } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { useAuth } from '../hooks';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation();
  if (isAuthenticated) return <Outlet />;
  return isLoading ? <Loading>{t('loading')}</Loading> : <Navigate to={ROUTES.WELCOME} replace />;
}
