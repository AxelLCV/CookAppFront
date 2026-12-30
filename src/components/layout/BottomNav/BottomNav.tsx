import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BasketIcon, BookOpenIcon, CalendarBlankIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import './BottomNav.css';

const TABS = [
  { to: ROUTES.PLAN, label: 'tabs.plan', Icon: CalendarBlankIcon },
  { to: ROUTES.RECIPES, label: 'tabs.recipes', Icon: BookOpenIcon },
  { to: ROUTES.SHOPPING, label: 'tabs.shopping', Icon: BasketIcon },
] as const;

export function BottomNav() {
  const { t } = useTranslation();
  return (
    <nav className="bottom-nav" aria-label={t('tabs.label')}>
      <div className="screen-width">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <>
                <Icon size={26} weight={isActive ? 'fill' : 'regular'} />
                {t(label)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
