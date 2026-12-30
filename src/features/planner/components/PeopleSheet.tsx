import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmSheet, Stepper } from '@/components/ui';
import type { People } from '../types/planner';

type PeopleSheetProps = {
  title: string;
  value: People;
  onSave: (people: People) => void;
  onClose: () => void;
  busy?: boolean;
  error?: unknown;
};

/** Who eats at a meal: used for one date and for the typical week. */
export function PeopleSheet({ title, value, onSave, onClose, busy, error }: PeopleSheetProps) {
  const { t } = useTranslation('plan');
  const [people, setPeople] = useState(value);
  const row = (key: keyof People, hint: string) => (
    <div className="row-between">
      <div>
        <b>{t(`people.${key}`)}</b>
        <div className="muted">{hint}</div>
      </div>
      <Stepper label={t(`people.${key}`)} value={people[key]} onChange={(count) => setPeople({ ...people, [key]: count })} />
    </div>
  );
  return (
    <ConfirmSheet title={title} confirmLabel={t('common:save')} busy={busy} error={error} onConfirm={() => onSave(people)} onClose={onClose}>
      {row('atHome', t('people.atHomeHint'))}
      {row('toGo', t('people.toGoHint'))}
    </ConfirmSheet>
  );
}
