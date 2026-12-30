import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Segmented } from '@/components/ui';
import { ProfileLink, Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';

type ShoppingScreenProps = { shelf: 'toBuy' | 'atHome'; header: ReactNode; children: ReactNode };

/** What "To buy" and "At home" have in common. */
export function ShoppingScreen({ shelf, header, children }: ShoppingScreenProps) {
  const { t } = useTranslation('shopping');
  const navigate = useNavigate();
  return (
    <Screen
      title={t('title')}
      actions={<ProfileLink />}
      header={
        <>
          <Segmented
            label={t('title')}
            value={shelf}
            options={[{ value: 'toBuy', label: t('toBuy') }, { value: 'atHome', label: t('atHome') }]}
            onChange={(next) => navigate(next === 'toBuy' ? ROUTES.SHOPPING : ROUTES.FOOD_AT_HOME, { replace: true })}
          />
          {header}
        </>
      }
    >
      {children}
    </Screen>
  );
}
