import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@phosphor-icons/react';
import { IconButton, SelectField, TextField } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { CataloguePicker, CatalogueSheet, unitIdsOf, useUnits, type CatalogueItem } from '@/features/catalogue';
import { nameOf } from '@/utils/names';
import { newKey, type IngredientDraft } from '../../utils/recipeDraft';

type IngredientLinesProps = { lines: IngredientDraft[]; onChange: (lines: IngredientDraft[]) => void };

const NEW_UNIT = 'new';

export function IngredientLines({ lines, onChange }: IngredientLinesProps) {
  const { t } = useTranslation('recipes');
  const { isAdmin } = useAuth();
  const { data: units = [] } = useUnits();
  /** The line that needs a unit which doesn't exist yet. */
  const [unitFor, setUnitFor] = useState<string | null>(null);

  const add = (ingredient: CatalogueItem) => {
    const usual = unitIdsOf(ingredient)[0] ?? units.find((unit) => unit.code === 'g')?.id ?? units[0]?.id ?? null;
    onChange([...lines, { key: newKey(), ingredientId: ingredient.id, name: nameOf(ingredient), quantity: '', unitId: usual }]);
  };
  const update = (key: string, change: Partial<IngredientDraft>) => onChange(lines.map((line) => (line.key === key ? { ...line, ...change } : line)));

  const unitOptions = [
    ...units.map((unit) => ({ value: String(unit.id), label: nameOf(unit) })),
    ...(isAdmin ? [{ value: NEW_UNIT, label: `+ ${t('catalogue:units.new')}` }] : []),
  ];

  return (
    <>
      {lines.map((line) => (
        <div key={line.key} className="ingredient-line">
          <b>{line.name}</b>
          <TextField
            label={t('form.quantityOf', { name: line.name })}
            hideLabel
            inputMode="decimal"
            value={line.quantity}
            onChange={(event) => update(line.key, { quantity: event.target.value })}
          />
          <SelectField
            label={t('form.unitOf', { name: line.name })}
            hideLabel
            value={line.unitId ?? ''}
            options={unitOptions}
            onChange={({ target }) => (target.value === NEW_UNIT ? setUnitFor(line.key) : update(line.key, { unitId: Number(target.value) }))}
          />
          <IconButton label={t('form.removeItem', { name: line.name })} onClick={() => onChange(lines.filter((item) => item.key !== line.key))}>
            <TrashIcon size={22} />
          </IconButton>
        </div>
      ))}
      <CataloguePicker table="ingredients" onSelect={add} />
      {unitFor !== null && (
        <CatalogueSheet table="units" submitLabel={t('catalogue:createAndChoose')} onSaved={(unit) => update(unitFor, { unitId: unit.id })} onClose={() => setUnitFor(null)} />
      )}
    </>
  );
}
