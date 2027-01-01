import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sheet } from '@/components/ui';
import { CataloguePicker, unitIdsOf, useUnits, type CatalogueItem } from '@/features/catalogue';
import { nameOf } from '@/utils/names';
import { newKey, type AmountDraft, type IngredientDraft } from '../../utils/recipeDraft';
import { IngredientRow } from './IngredientRow';

const patch = <T extends { key: string }>(items: T[], key: string, change: Partial<T>) => items.map((item) => (item.key === key ? { ...item, ...change } : item));
const without = <T extends { key: string }>(items: T[], key: string) => items.filter((item) => item.key !== key);

/** An ingredient that was just chosen, in its usual unit. */
function useNewAmount() {
  const { data: units = [] } = useUnits();
  return (ingredient: CatalogueItem): AmountDraft => ({
    key: newKey(),
    ingredientId: ingredient.id,
    name: nameOf(ingredient),
    quantity: '',
    unitId: unitIdsOf(ingredient)[0] ?? units.find((unit) => unit.code === 'g')?.id ?? units[0]?.id ?? null,
  });
}

type IngredientLinesProps = { lines: IngredientDraft[]; onChange: (lines: IngredientDraft[]) => void };

/** Ingredients, each with what can replace it. */
export function IngredientLines({ lines, onChange }: IngredientLinesProps) {
  const newAmount = useNewAmount();
  return (
    <>
      {lines.map((line) => (
        <IngredientWithSubstitutes key={line.key} line={line} onChange={(change) => onChange(patch(lines, line.key, change))} onRemove={() => onChange(without(lines, line.key))} />
      ))}
      <CataloguePicker table="ingredients" onSelect={(ingredient) => onChange([...lines, { ...newAmount(ingredient), substitutes: [] }])} />
    </>
  );
}

type IngredientWithSubstitutesProps = { line: IngredientDraft; onChange: (change: Partial<IngredientDraft>) => void; onRemove: () => void };

export function IngredientWithSubstitutes({ line, onChange, onRemove }: IngredientWithSubstitutesProps) {
  const { t } = useTranslation('recipes');
  const newAmount = useNewAmount();
  const [isChoosing, setIsChoosing] = useState(false);
  const { name, substitutes } = line;

  const add = (ingredient: CatalogueItem) => {
    setIsChoosing(false);
    const isKnown = [line, ...substitutes].some((other) => other.ingredientId === ingredient.id);
    if (!isKnown) onChange({ substitutes: [...substitutes, newAmount(ingredient)] });
  };

  return (
    <div className="ingredient-line">
      <IngredientRow
        line={line}
        title={
          <>
            <b>{name}</b>
            <button type="button" className="ingredient-substitute" aria-label={t('form.substituteFor', { name })} onClick={() => setIsChoosing(true)}>
              + {t('form.substitute')}
            </button>
          </>
        }
        onChange={onChange}
        onRemove={onRemove}
      />
      {substitutes.map((other) => (
        <IngredientRow
          key={other.key}
          line={other}
          title={t('orSubstitute', { name: other.name })}
          placeholder={t('form.sameQuantity')}
          onChange={(change) => onChange({ substitutes: patch(substitutes, other.key, change) })}
          onRemove={() => onChange({ substitutes: without(substitutes, other.key) })}
        />
      ))}
      {isChoosing && (
        <Sheet title={t('form.substituteFor', { name })} onClose={() => setIsChoosing(false)}>
          <p className="muted">{t('form.substituteHint')}</p>
          <CataloguePicker table="ingredients" onSelect={add} />
        </Sheet>
      )}
    </div>
  );
}
