import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmSheet, TextField } from '@/components/ui';

type NoteSheetProps = { onSave: (note: string) => void; onClose: () => void; busy?: boolean; error?: unknown };

/** For a meal that isn't a recipe: "leftovers", "at grandma's". */
export function NoteSheet({ onSave, ...sheet }: NoteSheetProps) {
  const { t } = useTranslation('plan');
  const [note, setNote] = useState('');
  return (
    <ConfirmSheet title={t('change.note')} confirmLabel={t('common:save')} disabled={!note.trim()} onConfirm={() => onSave(note.trim())} {...sheet}>
      <TextField label={t('change.noteLabel')} placeholder={t('change.notePlaceholder')} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
    </ConfirmSheet>
  );
}
