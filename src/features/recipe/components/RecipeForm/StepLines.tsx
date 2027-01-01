import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton, StepNumber, Stepper, TextArea, TextField } from '@/components/ui';
import { portionStep } from '../../utils/portions';
import { isRecipeStep, newRecipeStep, newStep, type RecipeStepDraft, type StepDraft, type TextStepDraft } from '../../utils/recipeDraft';
import { IngredientLines } from './IngredientLines';
import { RecipePickerSheet } from './RecipePickerSheet';

type StepLinesProps = {
  steps: StepDraft[];
  /** How many portions the recipe makes. */
  portions: number;
  recipeId?: number;
  onChange: (steps: StepDraft[]) => void;
};

/** What to do, one step after the other, each with the ingredients it uses. */
export function StepLines({ steps, portions, recipeId, onChange }: StepLinesProps) {
  const { t } = useTranslation('recipes');
  const [isChoosing, setIsChoosing] = useState(false);
  const replace = (next: StepDraft) => onChange(steps.map((step) => (step.key === next.key ? next : step)));

  return (
    <>
      {steps.map((step, index) => (
        <section key={step.key} className="step-line" aria-label={t('form.step', { number: index + 1 })}>
          <div className="row-between">
            <div className="row">
              <StepNumber value={index + 1} />
              <b>{isRecipeStep(step) ? step.name : t('form.step', { number: index + 1 })}</b>
            </div>
            <IconButton label={t('form.removeStep', { number: index + 1 })} disabled={steps.length === 1} onClick={() => onChange(steps.filter((item) => item.key !== step.key))}>
              <TrashIcon size={22} />
            </IconButton>
          </div>
          {isRecipeStep(step) ? <RecipeStep step={step} onChange={replace} /> : <TextStep step={step} number={index + 1} onChange={replace} />}
        </section>
      ))}
      <div className="row">
        <Button grow variant="soft" size="md" onClick={() => onChange([...steps, newStep()])}>{t('form.addStep')}</Button>
        <Button grow variant="soft" size="md" onClick={() => setIsChoosing(true)}>{t('form.useRecipe')}</Button>
      </div>
      {isChoosing && (
        <RecipePickerSheet
          exceptId={recipeId}
          onClose={() => setIsChoosing(false)}
          onSelect={(recipe) => {
            // A first step nobody has filled in makes way for the recipe.
            const kept = steps.filter((step) => isRecipeStep(step) || step.text.trim() || step.minutes || step.ingredients.length > 0);
            onChange([...kept, newRecipeStep(recipe, portions)]);
          }}
        />
      )}
    </>
  );
}

function TextStep({ step, number, onChange }: { step: TextStepDraft; number: number; onChange: (step: TextStepDraft) => void }) {
  const { t } = useTranslation('recipes');
  return (
    <>
      <TextArea
        label={t('form.whatToDo', { number })}
        hideLabel
        placeholder={t('form.whatToDoHint')}
        rows={2}
        value={step.text}
        onChange={(event) => onChange({ ...step, text: event.target.value })}
      />
      <IngredientLines lines={step.ingredients} onChange={(ingredients) => onChange({ ...step, ingredients })} />
      <div className="step-line-timer">
        <TextField
          label={t('form.timerOf', { number })}
          hideLabel
          placeholder={t('form.timer')}
          inputMode="decimal"
          value={step.minutes}
          onChange={(event) => onChange({ ...step, minutes: event.target.value })}
        />
      </div>
    </>
  );
}

function RecipeStep({ step, onChange }: { step: RecipeStepDraft; onChange: (step: RecipeStepDraft) => void }) {
  const { t } = useTranslation('recipes');
  return (
    <div className="row-between">
      <div>
        {t('form.portionsUsed')}
        {!step.isDivisible && <div className="muted">{t('madeWhole', { count: step.part })}</div>}
      </div>
      <Stepper
        label={t('form.portionsUsedOf', { name: step.name })}
        min={portionStep(step)}
        max={1000}
        step={portionStep(step)}
        value={step.portions}
        onChange={(portions) => onChange({ ...step, portions })}
      />
    </div>
  );
}
