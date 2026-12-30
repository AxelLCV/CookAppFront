import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Button, Card, Message, TextField } from '@/components/ui';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { createHousehold } from '../api/households';
import { useHousehold } from '../hooks';

export function CreateHouseholdCard({ onCreated }: { onCreated?: () => void }) {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const { refresh, setCurrentHousehold } = useHousehold();
  const [name, setName] = useState('');
  const create = useMutation({
    mutationFn: async () => {
      const household = await createHousehold(name.trim());
      setCurrentHousehold(household.id);
      await refresh();
    },
    onSuccess: onCreated,
  });
  return (
    <Card>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          create.mutate();
        }}
      >
        <TextField label={t('household.create')} placeholder={t('household.namePlaceholder')} required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
        {create.error && <Message tone="error">{errorMessage(create.error)}</Message>}
        <Button type="submit" busy={create.isPending} disabled={!name.trim()}>{t('household.createButton')}</Button>
      </form>
    </Card>
  );
}
