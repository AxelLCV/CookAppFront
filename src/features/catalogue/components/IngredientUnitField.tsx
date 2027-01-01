import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Message, SelectField, Sheet } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';
import { useAddIngredientUnit, useIngredientUnits, useUnits } from '../api';
import { CataloguePicker } from './CataloguePicker';

type IngredientUnitFieldProps = {
  ingredient: { id: number; name: string };
  label: string;
  hideLabel?: boolean;
  /** Without one, the usual unit of the ingredient is shown. */
  value: number | null;
  onChange: (unitId: number) => void;
};

const ADD_UNIT = 'add';

/** Only offers the units that work with the ingredient. An admin can add one. */
export function IngredientUnitField({ ingredient, label, hideLabel, value, onChange }: IngredientUnitFieldProps) {
  const { t } = useTranslation('catalogue');
  const { isAdmin } = useAuth();
  const { data: allUnits = [] } = useUnits();
  const units = useIngredientUnits(ingredient.id);
  const [isAdding, setIsAdding] = useState(false);

  // A unit chosen before stays, even if it is no longer one of them.
  const chosen = allUnits.find((unit) => unit.id === value);
  const offered = chosen && !units.includes(chosen) ? [chosen, ...units] : units;

  return (
    <>
      <SelectField
        label={label}
        hideLabel={hideLabel}
        value={value ?? units[0]?.id ?? ''}
        options={[
          ...offered.map((unit) => ({ value: String(unit.id), label: nameOf(unit) })),
          ...(isAdmin ? [{ value: ADD_UNIT, label: `+ ${t('units.add')}` }] : []),
        ]}
        onChange={({ target }) => (target.value === ADD_UNIT ? setIsAdding(true) : onChange(Number(target.value)))}
      />
      {isAdding && <AddUnitSheet ingredient={ingredient} onAdded={onChange} onClose={() => setIsAdding(false)} />}
    </>
  );
}

type AddUnitSheetProps = { ingredient: { id: number; name: string }; onAdded: (unitId: number) => void; onClose: () => void };

/** Any unit, or a new one: from now on, it is offered for this ingredient. */
function AddUnitSheet({ ingredient, onAdded, onClose }: AddUnitSheetProps) {
  const { t } = useTranslation('catalogue');
  const errorMessage = useErrorMessage();
  const add = useAddIngredientUnit(ingredient.id);
  return (
    <Sheet title={t('unitFor', { name: ingredient.name })} onClose={onClose}>
      <p className="muted">{t('unitForHint')}</p>
      <CataloguePicker
        table="units"
        onSelect={(unit) =>
          add.mutate(unit.id, {
            onSuccess: () => {
              onAdded(unit.id);
              onClose();
            },
          })
        }
      />
      {add.error && <Message tone="error">{errorMessage(add.error)}</Message>}
    </Sheet>
  );
}
