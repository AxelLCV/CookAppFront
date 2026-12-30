import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError, NetworkError } from '@/config/client';

/** What to tell the user about an error, in their language. */
export function useErrorMessage() {
  const { t } = useTranslation('errors');
  return useCallback(
    (error: unknown): string => {
      if (error instanceof NetworkError) return t('NETWORK');
      if (error instanceof ApiError) return t([error.code, 'UNKNOWN']);
      return t('UNKNOWN');
    },
    [t]
  );
}
