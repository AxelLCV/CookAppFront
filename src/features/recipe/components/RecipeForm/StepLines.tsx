import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton, StepNumber, TextArea, TextField } from '@/components/ui';
import { newStep, type StepDraft } from '../../utils/recipeDraft';

type StepLinesProps = { steps: StepDraft[]; onChange: (steps: StepDraft[]) => void };

export function StepLines({ steps, onChange }: StepLinesProps) {
  const { t } = useTranslation('recipes');
  const update = (key: string, change: { text?: string; minutes?: string }) =>
    onChange(steps.map((step) => (step.key === key ? { ...step, ...change } : step)));

  return (
    <>
      {steps.map((step, index) => (
        <div key={step.key} className="step-line">
          <StepNumber value={index + 1} />
          <div className="grow stack">
            {'recipeId' in step ? (
              <b>{t('form.otherRecipe', { name: step.name })}</b>
            ) : (
              <>
                <TextArea label={t('form.step', { number: index + 1 })} hideLabel rows={2} value={step.text} onChange={(event) => update(step.key, { text: event.target.value })} />
                <div className="step-line-timer">
                  <TextField label={t('form.timerOf', { number: index + 1 })} hideLabel placeholder={t('form.timer')} inputMode="decimal" value={step.minutes} onChange={(event) => update(step.key, { minutes: event.target.value })} />
                </div>
              </>
            )}
          </div>
          <IconButton label={t('form.removeStep', { number: index + 1 })} disabled={steps.length === 1} onClick={() => onChange(steps.filter((item) => item.key !== step.key))}>
            <TrashIcon size={22} />
          </IconButton>
        </div>
      ))}
      <Button variant="soft" size="md" onClick={() => onChange([...steps, newStep()])}>{t('form.addStep')}</Button>
    </>
  );
}
