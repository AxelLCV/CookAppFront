import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { XIcon } from '@phosphor-icons/react';
import { SearchSelect } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { nameOf } from '@/utils/names';
import { searchCatalogue } from '../api';
import { TABLES, type CatalogueItem, type TableName } from '../tables';
import { CatalogueSheet } from './CatalogueSheet';

type CataloguePickerProps = { table: TableName; onSelect: (item: CatalogueItem) => void };

/** Finds an item of any table. An admin can create the one that doesn't exist. */
export function CataloguePicker({ table, onSelect }: CataloguePickerProps) {
  const { t } = useTranslation('catalogue');
  const { isAdmin } = useAuth();
  const [newName, setNewName] = useState<string | null>(null);
  return (
    <>
      <SearchSelect
        label={t(`${table}.add`)}
        hideLabel
        placeholder={t(`${table}.add`)}
        searchKey={table}
        search={(text) => searchCatalogue(table, text)}
        getKey={(item) => item.id}
        getLabel={(item) => nameOf(item)}
        onSelect={onSelect}
        showsAll={TABLES[table].isShort}
        emptyLabel={t('nothingFound')}
        isCreateForNewOnly
        onCreate={isAdmin ? setNewName : undefined}
        createLabel={(name) => t('createNamed', { name })}
        createHint={t('adminOnly')}
      />
      {newName !== null && (
        <CatalogueSheet table={table} initial={{ name: newName }} submitLabel={t('createAndAdd')} onSaved={onSelect} onClose={() => setNewName(null)} />
      )}
    </>
  );
}

export type Picked = { id: number; name: string };
type CatalogueMultiPickerProps = { table: TableName; selected: Picked[]; onChange: (selected: Picked[]) => void };

/** The chosen items, each with a cross, then the search. */
export function CatalogueMultiPicker({ table, selected, onChange }: CatalogueMultiPickerProps) {
  const { t } = useTranslation('catalogue');
  return (
    <>
      {selected.length > 0 && (
        <div className="wrap">
          {selected.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip chip-removable"
              aria-label={t('remove', { name: item.name })}
              onClick={() => onChange(selected.filter((other) => other.id !== item.id))}
            >
              {item.name}
              <XIcon size={16} weight="bold" />
            </button>
          ))}
        </div>
      )}
      <CataloguePicker
        table={table}
        onSelect={(item) => !selected.some((other) => other.id === item.id) && onChange([...selected, { id: item.id, name: nameOf(item) }])}
      />
    </>
  );
}
