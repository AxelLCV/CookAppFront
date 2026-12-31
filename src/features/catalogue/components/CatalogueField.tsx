import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@phosphor-icons/react';
import { CheckRow, ChipGroup, RoundPhoto, TextField } from '@/components/ui';
import { PhotoField } from '@/features/photo';
import { nameOf } from '@/utils/names';
import { useCatalogue } from '../api';
import { useOptionLabel } from '../hooks/useOptionLabel';
import type { Field, TableName } from '../tables';
import { CatalogueSheet } from './CatalogueSheet';

type CatalogueFieldProps = { table: TableName; field: Field; value: unknown; error?: string; onChange: (value: unknown) => void };

/** One field of the window, whatever its kind. */
export function CatalogueField({ table, field, value, error, onChange }: CatalogueFieldProps) {
  const { t, i18n } = useTranslation('catalogue');
  const optionLabel = useOptionLabel();
  const label = t(`fields.${field.key}`);
  const hintKey = [`hints.${table}.${field.key}`, `hints.${field.key}`].find((key) => i18n.exists(`catalogue:${key}`));
  const hint = hintKey && t(hintKey);

  switch (field.type) {
    case 'text':
      return <TextField label={label} hint={hint} error={error} maxLength={field.maxLength} value={value as string} onChange={(event) => onChange(event.target.value)} />;
    case 'number':
      return (
        <TextField
          label={field.suffix ? `${label} (${field.suffix})` : label}
          hint={hint}
          error={error}
          inputMode={field.isWhole ? 'numeric' : 'decimal'}
          value={value as string}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case 'choice':
      return (
        <Group label={label} hint={hint} error={error}>
          <ChipGroup
            label={label}
            single={!field.many}
            options={field.options.map((option) => ({ value: option, label: optionLabel(field.key, option) }))}
            selected={value as (string | number)[]}
            onChange={onChange}
          />
        </Group>
      );
    case 'link':
      return (
        <Group label={label} hint={hint} error={error}>
          <LinkChips label={label} table={field.table} isMany={field.many ?? false} selected={value as number[]} onChange={onChange} />
        </Group>
      );
    case 'yesNo':
      return (
        <Group label={label} hint={hint} error={error}>
          <ChipGroup
            label={label}
            single
            options={[{ value: 'yes', label: t('yes') }, { value: 'no', label: t('no') }]}
            selected={value === null ? [] : [value ? 'yes' : 'no']}
            onChange={([answer]) => onChange(answer === undefined ? null : answer === 'yes')}
          />
        </Group>
      );
    case 'check':
      return <CheckRow label={label} hint={hint} checked={value as boolean} onChange={onChange} />;
    case 'photo':
      return (
        <div className="row">
          <PhotoField label={label} onChange={onChange}>
            {value ? <RoundPhoto src={value as string} size={72} /> : <span className="photo-empty"><PlusIcon size={24} weight="bold" /></span>}
          </PhotoField>
          <b>{label}</b>
        </div>
      );
  }
}

function Group({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <span className="field-label" aria-hidden="true">{label}</span>
      {hint && <span className="field-hint">{hint}</span>}
      {children}
      {error && <span role="alert" className="field-error">{error}</span>}
    </div>
  );
}

type LinkChipsProps = { label: string; table: TableName; isMany: boolean; selected: number[]; onChange: (ids: number[]) => void };

/** The items of another table. A missing one is created in a window above, then chosen. */
function LinkChips({ label, table, isMany, selected, onChange }: LinkChipsProps) {
  const { t } = useTranslation('catalogue');
  const { data: items = [] } = useCatalogue(table);
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <ChipGroup
        label={label}
        single={!isMany}
        options={items.map((item) => ({ value: item.id, label: nameOf(item) }))}
        selected={selected}
        onChange={onChange}
        addLabel={t(`${table}.new`)}
        onAdd={() => setIsCreating(true)}
      />
      {isCreating && (
        <CatalogueSheet
          table={table}
          submitLabel={t('createAndChoose')}
          onSaved={(item) => onChange(isMany ? [...selected, item.id] : [item.id])}
          onClose={() => setIsCreating(false)}
        />
      )}
    </>
  );
}
