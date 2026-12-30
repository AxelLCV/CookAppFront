import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { TrashIcon } from '@phosphor-icons/react';
import { ConfirmSheet, IconButton, SearchSelect, SelectField, TextField } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { nameOf } from '@/utils/names';
import { createIngredient, searchIngredients, type CatalogueItem } from '../../api/catalogue';
import { useDepartments, useUnits } from '../../hooks/useRecipes';
import { newKey, type IngredientDraft } from '../../utils/recipeDraft';

type IngredientLinesProps = { lines: IngredientDraft[]; onChange: (lines: IngredientDraft[]) => void };

export function IngredientLines({ lines, onChange }: IngredientLinesProps) {
  const { t } = useTranslation('recipes');
  const { isAdmin } = useAuth();
  const { data: units = [] } = useUnits();
  const [newName, setNewName] = useState<string | null>(null);

  const add = (ingredient: CatalogueItem) =>
    onChange([...lines, { key: newKey(), ingredientId: ingredient.id, name: nameOf(ingredient), quantity: '', unitId: units.find((unit) => unit.code === 'g')?.id ?? units[0]?.id ?? null }]);
  const update = (key: string, change: Partial<IngredientDraft>) => onChange(lines.map((line) => (line.key === key ? { ...line, ...change } : line)));

  return (
    <>
      {lines.map((line) => (
        <div key={line.key} className="ingredient-line">
          <b>{line.name}</b>
          <IconButton label={t('form.removeItem', { name: line.name })} onClick={() => onChange(lines.filter((item) => item.key !== line.key))}>
            <TrashIcon size={22} />
          </IconButton>
          <div className="row">
            <TextField
              label={t('form.quantityOf', { name: line.name })}
              hideLabel
              placeholder={t('form.quantity')}
              inputMode="decimal"
              value={line.quantity}
              onChange={(event) => update(line.key, { quantity: event.target.value })}
            />
            <SelectField
              label={t('form.unitOf', { name: line.name })}
              hideLabel
              value={line.unitId ?? ''}
              options={units.map((unit) => ({ value: unit.id, label: nameOf(unit) }))}
              onChange={(event) => update(line.key, { unitId: Number(event.target.value) })}
            />
          </div>
        </div>
      ))}
      <SearchSelect
        label={t('form.addIngredient')}
        hideLabel
        placeholder={t('form.addIngredient')}
        searchKey="ingredients"
        search={searchIngredients}
        getKey={(item) => item.id}
        getLabel={(item) => nameOf(item)}
        onSelect={add}
        onCreate={isAdmin ? setNewName : undefined}
        createLabel={(name) => t('form.createIngredient', { name })}
      />
      {newName !== null && <NewIngredientSheet name={newName} onCreated={add} onClose={() => setNewName(null)} />}
    </>
  );
}

type NewIngredientSheetProps = { name: string; onCreated: (ingredient: CatalogueItem) => void; onClose: () => void };

function NewIngredientSheet({ name, onCreated, onClose }: NewIngredientSheetProps) {
  const { t } = useTranslation('recipes');
  const { data: departments = [] } = useDepartments();
  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const chosen = departmentId ?? departments[0]?.id;
  const create = useMutation({
    mutationFn: createIngredient,
    onSuccess: (ingredient) => {
      onCreated(ingredient);
      onClose();
    },
  });
  return (
    <ConfirmSheet
      title={name}
      confirmLabel={t('form.create')}
      disabled={chosen === undefined}
      busy={create.isPending}
      error={create.error}
      onConfirm={() => create.mutate({ name, departmentId: chosen! })}
      onClose={onClose}
    >
      <SelectField
        label={t('form.department')}
        value={chosen ?? ''}
        options={departments.map((item) => ({ value: item.id, label: nameOf(item) }))}
        onChange={(event) => setDepartmentId(Number(event.target.value))}
      />
    </ConfirmSheet>
  );
}
