import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@phosphor-icons/react';
import { IconButton, TextField } from '@/components/ui';
import { IngredientUnitField } from '@/features/catalogue';
import type { AmountDraft } from '../../utils/recipeDraft';

type IngredientRowProps = {
  line: AmountDraft;
  /** What is shown instead of its name alone. */
  title?: ReactNode;
  /** Said in the empty field of the quantity. */
  placeholder?: string;
  onChange: (change: Partial<AmountDraft>) => void;
  onRemove: () => void;
};

/** An ingredient with its quantity, in a unit that works with it. */
export function IngredientRow({ line, title, placeholder, onChange, onRemove }: IngredientRowProps) {
  const { t } = useTranslation('recipes');
  const { name } = line;
  return (
    <div className="ingredient-row">
      <div>{title ?? <b>{name}</b>}</div>
      <TextField
        label={t('form.quantityOf', { name })}
        hideLabel
        inputMode="decimal"
        placeholder={placeholder}
        value={line.quantity}
        onChange={(event) => onChange({ quantity: event.target.value })}
      />
      <IngredientUnitField
        ingredient={{ id: line.ingredientId, name }}
        label={t('form.unitOf', { name })}
        hideLabel
        value={line.unitId}
        onChange={(unitId) => onChange({ unitId })}
      />
      <IconButton label={t('form.removeItem', { name })} onClick={onRemove}>
        <TrashIcon size={22} />
      </IconButton>
    </div>
  );
}
