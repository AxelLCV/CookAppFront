import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { Button } from '../Button/Button';
import { Message } from '../Message/Message';
import { Sheet } from '../Sheet/Sheet';

type ConfirmSheetProps = {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
  disabled?: boolean;
  error?: unknown;
  children?: ReactNode;
};

/** Asks before something that can't be undone, or takes a last piece of information. */
export function ConfirmSheet({ title, confirmLabel, onConfirm, onClose, busy, disabled, error, children }: ConfirmSheetProps) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  return (
    <Sheet title={title} onClose={onClose}>
      {children}
      {error != null && <Message tone="error">{errorMessage(error)}</Message>}
      <div className="stack">
        <Button busy={busy} disabled={disabled} onClick={onConfirm}>{confirmLabel}</Button>
        <Button variant="soft" onClick={onClose}>{t('cancel')}</Button>
      </div>
    </Sheet>
  );
}
