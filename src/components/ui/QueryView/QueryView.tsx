import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { Button } from '../Button/Button';
import { Loading, Message } from '../Message/Message';

type QueryViewProps<T> = {
  query: Pick<UseQueryResult<T>, 'data' | 'error' | 'refetch' | 'isFetching'>;
  children: (data: T) => ReactNode;
};

/** Shows what was loaded, or that it is loading, or why it failed with a way to try again. */
export function QueryView<T>({ query, children }: QueryViewProps<T>) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.error) {
    return (
      <div className="stack">
        <Message tone="error">{errorMessage(query.error)}</Message>
        <Button variant="soft" size="md" busy={query.isFetching} onClick={() => query.refetch()}>{t('retry')}</Button>
      </div>
    );
  }
  return <Loading>{t('loading')}</Loading>;
}
