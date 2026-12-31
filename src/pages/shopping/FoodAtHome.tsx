import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ConfirmSheet, ListRow, QueryView, SearchSelect, Section, SelectField, TextField } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { useStock, useStockActions } from '@/features/household';
import { searchIngredients, useDepartments, useUnits } from '@/features/catalogue';
import { useQuantity } from '@/features/recipe';
import { groupBy } from '@/utils/groupBy';
import { nameOf } from '@/utils/names';
import { ShoppingScreen } from './ShoppingScreen';

type Edited = { ingredientId: number; name: string; quantity: string; unitId: number | null; isNew: boolean };

export function FoodAtHome() {
  const { t } = useTranslation('shopping');
  const query = useStock();
  const quantity = useQuantity();
  const { data: departments = [] } = useDepartments();
  const [edited, setEdited] = useState<Edited | null>(null);

  const edit = (ingredientId: number, name: string) => {
    const item = query.data?.find((other) => other.ingredientId === ingredientId);
    setEdited({ ingredientId, name, quantity: item ? String(item.quantity) : '', unitId: item?.unitId ?? null, isNew: !item });
  };

  return (
    <ShoppingScreen
      shelf="atHome"
      header={
        <SearchSelect
          label={t('addFood')}
          hideLabel
          placeholder={t('addFood')}
          searchKey="ingredients"
          search={searchIngredients}
          getKey={(item) => item.id}
          getLabel={(item) => nameOf(item)}
          onSelect={(item) => edit(item.id, nameOf(item))}
        />
      }
    >
      <QueryView query={query}>
        {(stock) =>
          stock.length === 0 ? (
            <p className="muted">{t('emptyHome')}</p>
          ) : (
            <>
              {groupBy(
                stock,
                (item) => nameOf(departments.find((department) => department.id === item.ingredient.departmentId), t('other')),
                (item) => nameOf(item.ingredient),
                t('other')
              ).map(([title, group]) => (
                <Section key={title} title={title}>
                  <div>
                    {group.map((item) => (
                      <ListRow key={item.ingredientId} title={nameOf(item.ingredient)} detail={<b>{quantity(item.quantity, item.unit)}</b>} onClick={() => edit(item.ingredientId, nameOf(item.ingredient))} />
                    ))}
                  </div>
                </Section>
              ))}
              <Button to={ROUTES.PLAN_NEW}>{t('planWithFood')}</Button>
            </>
          )
        }
      </QueryView>
      {edited && <FoodSheet key={edited.ingredientId} food={edited} onClose={() => setEdited(null)} />}
    </ShoppingScreen>
  );
}

function FoodSheet({ food, onClose }: { food: Edited; onClose: () => void }) {
  const { t } = useTranslation('shopping');
  const { data: units = [] } = useUnits();
  const { save, remove } = useStockActions();
  const [text, setText] = useState(food.quantity);
  const [unitId, setUnitId] = useState(food.unitId);
  const chosen = unitId ?? units.find((unit) => unit.code === 'g')?.id ?? units[0]?.id;
  const quantity = Number(text.replace(',', '.'));

  return (
    <ConfirmSheet
      title={food.name}
      confirmLabel={t('common:save')}
      disabled={!(quantity > 0) || chosen === undefined}
      busy={save.isPending || remove.isPending}
      error={save.error ?? remove.error}
      onConfirm={() => save.mutate({ ingredientId: food.ingredientId, unitId: chosen!, quantity }, { onSuccess: onClose })}
      onClose={onClose}
    >
      <div className="row">
        <TextField label={t('quantity')} inputMode="decimal" value={text} onChange={(event) => setText(event.target.value)} />
        <SelectField label={t('unit')} value={chosen ?? ''} options={units.map((unit) => ({ value: unit.id, label: nameOf(unit) }))} onChange={(event) => setUnitId(Number(event.target.value))} />
      </div>
      {!food.isNew && <Button variant="plain" size="md" onClick={() => remove.mutate(food.ingredientId, { onSuccess: onClose })}>{t('usedUp')}</Button>}
    </ConfirmSheet>
  );
}
