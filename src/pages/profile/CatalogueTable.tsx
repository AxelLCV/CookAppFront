import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';
import { PlusIcon } from '@phosphor-icons/react';
import { ChipGroup, IconButton, ListRow, QueryView, Tag, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { CatalogueSheet, isTableName, TABLES, useCatalogue, useOptionLabel, type CatalogueItem, type TableName } from '@/features/catalogue';
import { nameOf } from '@/utils/names';
import { normalize } from '@/utils/text';

/** For admins: one table of the catalogue, whichever it is. */
export function CatalogueTable() {
  const { table } = useParams();
  const { isAdmin } = useAuth();
  if (!isAdmin || !isTableName(table)) return <Navigate to={ROUTES.PROFILE} replace />;
  return <Items key={table} table={table} />;
}

/** What to write below a name: its department, its type... */
function useSummary(table: TableName) {
  const { summary, fields } = TABLES[table];
  const optionLabel = useOptionLabel();
  const field = fields.find(({ key }) => key === summary);
  const linked = field?.type === 'link' ? field.table : undefined;
  const { data: others = [] } = useCatalogue(linked ?? table, linked !== undefined);
  return (item: CatalogueItem): string => {
    if (!field) return '';
    const value = field.read ? field.read(item) : item[field.key];
    if (field.type === 'link') return nameOf(others.find((other) => other.id === value));
    return typeof value === 'string' ? optionLabel(field.key, value) : '';
  };
}

function Items({ table }: { table: TableName }) {
  const { t } = useTranslation('catalogue');
  const query = useCatalogue(table);
  const summaryOf = useSummary(table);
  const [search, setSearch] = useState('');
  const [isUnfinishedOnly, setIsUnfinishedOnly] = useState(false);
  const [open, setOpen] = useState<{ id?: number; initial?: { name: string } } | null>(null);
  const { isUnfinished } = TABLES[table];

  return (
    <Screen
      title={t(`${table}.title`)}
      back={{ to: ROUTES.CATALOGUE, label: t('title') }}
      actions={<IconButton label={t(`${table}.new`)} variant="primary" onClick={() => setOpen({ initial: { name: search.trim() } })}><PlusIcon size={24} weight="bold" /></IconButton>}
      header={<TextField label={t('search')} hideLabel type="search" placeholder={t('search')} value={search} onChange={(event) => setSearch(event.target.value)} />}
    >
      {isUnfinished && (isUnfinishedOnly || query.data?.some(isUnfinished)) && (
        <ChipGroup
          label={t('show')}
          options={[{ value: 'unfinished', label: t(`${table}.unfinished`) }]}
          selected={isUnfinishedOnly ? ['unfinished'] : []}
          onChange={(selected) => setIsUnfinishedOnly(selected.length > 0)}
        />
      )}
      <QueryView query={query}>
        {(items) => {
          const found = items.filter((item) => normalize(nameOf(item)).includes(normalize(search.trim())) && (!isUnfinishedOnly || isUnfinished?.(item)));
          if (found.length === 0) return <p className="muted">{t('nothingFound')}</p>;
          return (
            <div>
              {found.map((item) => (
                <ListRow
                  key={item.id}
                  title={nameOf(item)}
                  subtitle={summaryOf(item)}
                  detail={isUnfinished?.(item) && <Tag>{t('toCheck')}</Tag>}
                  onClick={() => setOpen({ id: item.id })}
                />
              ))}
            </div>
          );
        }}
      </QueryView>
      {open && <CatalogueSheet table={table} {...open} onClose={() => setOpen(null)} />}
    </Screen>
  );
}
