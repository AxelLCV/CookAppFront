import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@phosphor-icons/react';
import { Button, CheckRow, ConfirmSheet, DayPicker, IconButton, Message, QueryView, SearchSelect, Section } from '@/components/ui';
import { useFillFromPlan, useShoppingList, type ShoppingListItem } from '@/features/household';
import { searchIngredients } from '@/features/catalogue';
import { useQuantity } from '@/features/recipe';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { addDays, listDays, today } from '@/utils/dates';
import { groupBy } from '@/utils/groupBy';
import { nameOf } from '@/utils/names';
import { ShoppingScreen } from './ShoppingScreen';

const itemName = (item: ShoppingListItem) => (item.ingredient ? nameOf(item.ingredient, item.customLabel ?? '') : (item.customLabel ?? ''));
const day = (date: string) => date.slice(0, 10);

export function ShoppingList() {
  const { t } = useTranslation('shopping');
  const errorMessage = useErrorMessage();
  const { range } = useDateFormat();
  const { query, isOnline, pendingCount, add, toggle, remove, clearChecked } = useShoppingList();
  const [isChoosingDays, setIsChoosingDays] = useState(false);

  const items = query.data ?? [];
  const planned = items.filter((item) => item.plannedFrom && item.plannedTo);
  const from = planned.map((item) => day(item.plannedFrom!)).sort()[0];
  const to = planned.map((item) => day(item.plannedTo!)).sort().reverse()[0];
  const error = add.error ?? remove.error ?? clearChecked.error;

  return (
    <ShoppingScreen
      shelf="toBuy"
      header={
        <>
          <div className="row-between">
            <b>{from && to ? t('mealsOf', { range: range(from, to) }) : t('noMeals')}</b>
            <Button size="sm" variant="soft" disabled={!isOnline} onClick={() => setIsChoosingDays(true)}>{t('dates')}</Button>
          </div>
          <SearchSelect
            label={t('add')}
            hideLabel
            placeholder={t('add')}
            searchKey="ingredients"
            search={searchIngredients}
            getKey={(item) => item.id}
            getLabel={(item) => nameOf(item)}
            onSelect={(item) => add.mutate({ input: { ingredientId: item.id }, name: nameOf(item) })}
            onCreate={(text) => add.mutate({ input: { customLabel: text } })}
            createLabel={(text) => t('addText', { text })}
          />
        </>
      }
    >
      {!isOnline && <Message>{t('offline')}</Message>}
      {isOnline && pendingCount > 0 && <Message>{t('pending', { count: pendingCount })}</Message>}
      {error && <Message tone="error">{errorMessage(error)}</Message>}
      <QueryView query={query}>
        {(all) => {
          const left = all.filter((item) => !item.isChecked);
          const done = all.filter((item) => item.isChecked);
          const row = (item: ShoppingListItem) => (
            <Row
              key={item.id}
              item={item}
              onToggle={(isChecked) => toggle.mutate({ id: item.id, isChecked })}
              onRemove={() => remove.mutate(item.id)}
            />
          );
          return (
            <>
              {all.length === 0 && <p className="muted">{t('empty')}</p>}
              {all.length > 0 && left.length === 0 && <p>{t('allDone')}</p>}
              {groupBy(left, (item) => nameOf(item.ingredient?.department, t('other')), itemName, t('other')).map(([title, group]) => (
                <Section key={title} title={title}><div>{group.map(row)}</div></Section>
              ))}
              {done.length > 0 && (
                <Section
                  title={t('inBasket')}
                  action={<Button size="sm" variant="soft" disabled={!isOnline} busy={clearChecked.isPending} onClick={() => clearChecked.mutate()}>{t('clear')}</Button>}
                >
                  <div>{done.map(row)}</div>
                </Section>
              )}
            </>
          );
        }}
      </QueryView>
      {isChoosingDays && <DatesSheet from={from} to={to} onClose={() => setIsChoosingDays(false)} />}
    </ShoppingScreen>
  );
}

function Row({ item, onToggle, onRemove }: { item: ShoppingListItem; onToggle: (isChecked: boolean) => void; onRemove: () => void }) {
  const { t } = useTranslation('shopping');
  const quantity = useQuantity();
  const name = itemName(item);
  // A shop doesn't sell a quarter of a courgette.
  const amount = item.unit?.code === 'piece' && item.quantity !== null ? Math.ceil(item.quantity) : item.quantity;
  return (
    <CheckRow
      strikes
      label={name}
      detail={quantity(amount, item.unit)}
      checked={item.isChecked}
      onChange={onToggle}
      action={<IconButton label={t('remove', { name })} variant="ghost" onClick={onRemove}><TrashIcon size={20} /></IconButton>}
    />
  );
}

/** The first and last day to shop for. A third press starts again. */
function DatesSheet({ from, to, onClose }: { from?: string; to?: string; onClose: () => void }) {
  const { t } = useTranslation('shopping');
  const { range } = useDateFormat();
  const fill = useFillFromPlan();
  const [days, setDays] = useState(() => {
    const start = from && from >= today() ? from : today();
    const end = to && to >= start ? to : addDays(start, 6);
    return { start, end };
  });

  const selected = listDays(days.start, 1 + Math.round((Date.parse(days.end) - Date.parse(days.start)) / 86_400_000));
  const pick = (next: string[]) => {
    const pressed = next.find((item) => !selected.includes(item)) ?? selected.find((item) => !next.includes(item));
    if (!pressed) return;
    if (days.start === days.end && pressed > days.start) setDays({ start: days.start, end: pressed });
    else setDays({ start: pressed, end: pressed });
  };

  return (
    <ConfirmSheet
      title={t('dates')}
      confirmLabel={t('makeList')}
      busy={fill.isPending}
      error={fill.error}
      onConfirm={() => fill.mutate({ from: days.start, to: days.end }, { onSuccess: onClose })}
      onClose={onClose}
    >
      <p>{t('datesHint')}</p>
      <DayPicker title={range(days.start, days.end)} selected={selected} max={62} onChange={pick} />
    </ConfirmSheet>
  );
}
