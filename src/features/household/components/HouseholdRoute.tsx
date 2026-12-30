import { Fragment } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Loading, Message } from '@/components/ui';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useHousehold } from '../hooks';

/** Lets the screens inside count on a household: see useHouseholdId. */
export function HouseholdRoute() {
  const { householdId, error, refresh } = useHousehold();
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  // Another household is another plan: nothing half done is carried over.
  if (householdId !== null) return <Fragment key={householdId}><Outlet /></Fragment>;
  if (!error) return <Loading>{t('loading')}</Loading>;
  return (
    <div className="stack" style={{ padding: 20 }}>
      <Message tone="error">{errorMessage(error)}</Message>
      <Button onClick={refresh}>{t('retry')}</Button>
    </div>
  );
}
