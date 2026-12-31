import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@phosphor-icons/react';
import { CheckRow, ChipGroup, RoundPhoto, TextField } from '@/components/ui';
import { PhotoField } from '@/features/photo';
import { nameOf } from '@/utils/names';
import { useCatalogue } from '../api';
import { useOptionLabel } from '../hooks/useOptionLabel';
import { TABLES, type Field, type TableName } from '../tables';
import { CatalogueSheet } from './CatalogueSheet';

type CatalogueFieldProps = {
  table: TableName;
  field: Field;
  value: unknown;
  /** What was chosen in the field that narrows this one. */
  within?: number[];
  error?: string;
  onChange: (value: unknown) => void;
};

/** "French", in the language of the app. */
const languageName = (code: string, shownIn: string) => new Intl.DisplayNames([shownIn], { type: 'language' }).of(code.slice(0, 2)) ?? code;

/** One field of the window, whatever its kind. */
export function CatalogueField({ table, field, value, within, error, onChange }: CatalogueFieldProps) {
  const { t, i18n } = useTranslation('catalogue');
  const optionLabel = useOptionLabel();
  const label = field.language ? t('nameIn', { language: languageName(field.language.code, i18n.language) }) : t(`fields.${field.key}`);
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
          <LinkChips label={label} table={field.table} isMany={field.many ?? false} within={field.within && within ? { [field.within]: within } : undefined} selected={value as number[]} onChange={onChange} />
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

type LinkChipsProps = {
  label: string;
  table: TableName;
  isMany: boolean;
  /** Only the items with the same answer to this field, e.g. the country. */
  within?: Record<string, number[]>;
  selected: number[]; onChange: (ids: number[]) => void;
};

/** The items of another table. A missing one is created in a window above, then chosen. */
function LinkChips({ label, table, isMany, within, selected, onChange }: LinkChipsProps) {
  const { t } = useTranslation('catalogue');
  const { data = [] } = useCatalogue(table);
  const items = data.filter((item) =>
    Object.entries(within ?? {}).every(([key, ids]) => ids.includes(TABLES[table].fields.find((field) => field.key === key)?.read?.(item) as number))
  );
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
          initial={within}
          submitLabel={t('createAndChoose')}
          onSaved={(item) => onChange(isMany ? [...selected, item.id] : [item.id])}
          onClose={() => setIsCreating(false)}
        />
      )}
    </>
  );
}
