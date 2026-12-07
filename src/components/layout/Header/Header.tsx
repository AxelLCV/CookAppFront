import { Link } from 'react-router-dom';
import { UserCircleIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/config/routes';
import { useHousehold } from '@/features/household';
import './Header.css';

export function Header() {
  const { t } = useTranslation('common');
  const { currentHousehold } = useHousehold();

  return (
    <header className="app-header">
      <span className="app-header-household">
        {currentHousehold?.name ?? t('header.noHousehold')}
      </span>

      <Link to={ROUTES.PROFILE} className="app-header-profile" aria-label={t('header.settings')}>
        <UserCircleIcon size={28} weight="light" />
      </Link>
    </header>
  );
}
