import { useTranslation } from 'react-i18next';
import { SelectField } from '@/components/ui';
import { isRecipeStep, type IngredientDraft, type RecipeDraft } from '../../utils/recipeDraft';
import { IngredientWithSubstitutes } from './IngredientLines';

type LooseIngredientsProps = { draft: RecipeDraft; onChange: (change: Partial<RecipeDraft>) => void };

/** The ingredients that no step uses yet, each to put in one. */
export function LooseIngredients({ draft: { looseIngredients: lines, steps }, onChange }: LooseIngredientsProps) {
  const { t } = useTranslation('recipes');
  const without = (line: IngredientDraft) => lines.filter((other) => other !== line);
  const textSteps = steps.flatMap((step, index) => (isRecipeStep(step) ? [] : [{ value: step.key, label: t('form.step', { number: index + 1 }) }]));

  return (
    <>
      {lines.map((line) => (
        <div key={line.key} className="stack">
          <IngredientWithSubstitutes
            line={line}
            onChange={(change) => onChange({ looseIngredients: lines.map((other) => (other === line ? { ...line, ...change } : other)) })}
            onRemove={() => onChange({ looseIngredients: without(line) })}
          />
          <SelectField
            label={t('form.moveToStep', { name: line.name })}
            hideLabel
            value=""
            options={[{ value: '', label: t('form.chooseStep') }, ...textSteps]}
            onChange={({ target }) =>
              onChange({
                looseIngredients: without(line),
                steps: steps.map((step) => (step.key === target.value && !isRecipeStep(step) ? { ...step, ingredients: [...step.ingredients, line] } : step)),
              })
            }
          />
        </div>
      ))}
    </>
  );
}
