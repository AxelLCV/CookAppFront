import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ConfirmSheet, Message, QueryView, Sheet } from '@/components/ui';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';
import { useCatalogueActions, useCatalogueItem } from '../api';
import { findProblem, shownFields, toInput, toValues } from '../form';
import type { CatalogueItem, Field, TableName } from '../tables';
import { CatalogueField } from './CatalogueField';
import './CatalogueSheet.css';

type CatalogueSheetProps = {
  table: TableName;
  /** The item to edit. Without it, a new one is created. */
  id?: number;
  /** What was already typed for a new item. */
  name?: string;
  submitLabel?: string;
  onSaved?: (item: CatalogueItem) => void;
  onClose: () => void;
};

/** The one window that adds or edits an item, in any table of the catalogue. */
export function CatalogueSheet(props: CatalogueSheetProps) {
  const { table, id, onClose } = props;
  const { t } = useTranslation('catalogue');
  const query = useCatalogueItem(table, id);
  return (
    <Sheet title={t(`${table}.${id === undefined ? 'new' : 'edit'}`)} onClose={onClose}>
      {id === undefined ? <Form {...props} /> : <QueryView query={query}>{(item) => <Form {...props} item={item} />}</QueryView>}
    </Sheet>
  );
}

function Form({ table, id, item, name = '', submitLabel, onSaved, onClose }: CatalogueSheetProps & { item?: CatalogueItem }) {
  const { t } = useTranslation('catalogue');
  const errorMessage = useErrorMessage();
  const { save, remove } = useCatalogueActions(table, id);
  const [before] = useState(() => (item ? toValues(table, item) : { ...toValues(table), name }));
  const [values, setValues] = useState(before);
  const [hasTried, setHasTried] = useState(false);
  const [isExtraOpen, setIsExtraOpen] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fields = shownFields(table, values);
  const extras = fields.filter((field) => field.isExtra);
  const hasProblem = (list: Field[]) => list.some((field) => findProblem(field, values[field.key]) !== null);

  const submit = () => {
    setHasTried(true);
    if (hasProblem(extras)) setIsExtraOpen(true);
    if (hasProblem(fields)) {
      // The window can be long: show what is missing.
      requestAnimationFrame(() => form.current?.querySelector('.field-error')?.scrollIntoView({ block: 'center' }));
      return;
    }
    save.mutate(toInput(table, values, item && before), {
      onSuccess: (saved) => {
        onSaved?.(saved);
        onClose();
      },
    });
  };

  const show = (list: Field[]) => (
    <div className="catalogue-fields">
      {list.map((field) => {
        const problem = hasTried ? findProblem(field, values[field.key]) : null;
        return (
          <div key={field.key} className={field.isHalf ? 'catalogue-half' : undefined}>
            <CatalogueField
              table={table}
              field={field}
              value={values[field.key]}
              error={problem ? t(`problems.${problem}`) : undefined}
              onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <form
      ref={form}
      className="stack-lg"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        // This window can be open above another form.
        event.stopPropagation();
        submit();
      }}
    >
      {show(fields.filter((field) => !field.isExtra))}
      {extras.length > 0 && (
        <details className="catalogue-extra" open={isExtraOpen} onToggle={(event) => event.target === event.currentTarget && setIsExtraOpen(event.currentTarget.open)}>
          <summary>
            <b>{t('more')}</b>
            <span className="muted">{t('moreHint')}</span>
          </summary>
          {show(extras)}
        </details>
      )}
      {save.error && <Message tone="error">{errorMessage(save.error)}</Message>}
      <div className="stack">
        <Button type="submit" busy={save.isPending}>{submitLabel ?? t(item ? 'common:save' : 'create')}</Button>
        {item && <Button variant="soft" onClick={() => setIsDeleting(true)}>{t('common:delete')}</Button>}
      </div>
      {item && isDeleting && (
        <ConfirmSheet
          title={t('deleteTitle', { name: nameOf(item) })}
          confirmLabel={t('common:delete')}
          busy={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(undefined, { onSuccess: onClose })}
          onClose={() => setIsDeleting(false)}
        >
          <p>{t('deleteText')}</p>
        </ConfirmSheet>
      )}
    </form>
  );
}
