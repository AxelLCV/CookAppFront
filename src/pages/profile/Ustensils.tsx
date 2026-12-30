import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckRow, Message, QueryView, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAllUstensils, useHouseholdUstensils, useToggleUstensil } from '@/features/household';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';
import { normalize } from '@/utils/text';

export function Ustensils() {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const all = useAllUstensils();
  const owned = useHouseholdUstensils();
  const toggle = useToggleUstensil();
  const [search, setSearch] = useState('');
  return (
    <Screen
      title={t('ustensils.title')}
      subtitle={t('ustensils.hint')}
      back={{ to: ROUTES.PROFILE, label: t('title') }}
      header={<TextField label={t('ustensils.search')} hideLabel type="search" placeholder={t('ustensils.search')} value={search} onChange={(event) => setSearch(event.target.value)} />}
    >
      {toggle.error && <Message tone="error">{errorMessage(toggle.error)}</Message>}
      <QueryView query={all}>
        {(items) => {
          const found = items.filter((item) => normalize(nameOf(item)).includes(normalize(search.trim())));
          if (found.length === 0) return <p className="muted">{t('ustensils.notFound')}</p>;
          return (
            <QueryView query={owned}>
              {(ids) => (
                <div>
                  {found.map((item) => (
                    <CheckRow key={item.id} label={nameOf(item)} checked={ids.includes(item.id)} onChange={(isOwned) => toggle.mutate({ id: item.id, isOwned })} />
                  ))}
                </div>
              )}
            </QueryView>
          );
        }}
      </QueryView>
    </Screen>
  );
}
