import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { Avatar } from './Avatar';

/** In the top corner of each tab. */
export function ProfileLink() {
  const { user } = useAuth();
  const { t } = useTranslation();
  return (
    <Link to={ROUTES.PROFILE} aria-label={t('tabs.profile')}>
      <Avatar name={user?.username ?? '?'} image={user?.avatar} />
    </Link>
  );
}
