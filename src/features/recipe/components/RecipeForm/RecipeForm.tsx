import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@phosphor-icons/react';
import { Button, CheckRow, ChipGroup, Message, RoundPhoto, Section, Stepper, TextArea, TextField } from '@/components/ui';
import { PhotoField } from '@/features/photo';
import { CatalogueMultiPicker } from '@/features/catalogue';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { DIFFICULTIES } from '../../types/recipes';
import { findProblems, type DraftProblem, type RecipeDraft } from '../../utils/recipeDraft';
import { LooseIngredients } from './LooseIngredients';
import { StepLines } from './StepLines';
import './RecipeForm.css';

type RecipeFormProps = {
  draft: RecipeDraft;
  /** The recipe being edited. */
  recipeId?: number;
  onChange: (draft: RecipeDraft) => void;
  onSave: () => void;
  busy: boolean;
  error: unknown;
};

/** Creates and edits a recipe. Only the name and one step are required. */
export function RecipeForm({ draft, recipeId, onChange, onSave, busy, error }: RecipeFormProps) {
  const { t } = useTranslation('recipes');
  const errorMessage = useErrorMessage();
  // Nothing is pointed out before the first try, then each problem goes once solved.
  const [hasTried, setHasTried] = useState(false);
  const problems = findProblems(draft);
  const set = (change: Partial<RecipeDraft>) => onChange({ ...draft, ...change });
  const problem = (name: DraftProblem) => (hasTried && problems.includes(name) ? t(`form.problems.${name}`) : undefined);

  const submit = () => {
    setHasTried(true);
    if (problems.length === 0) onSave();
  };

  const minutesField = (key: 'preparationTime' | 'cookingTime' | 'restTime') => (
    <TextField label={t(`form.${key}`)} inputMode="numeric" value={draft[key]} onChange={(event) => set({ [key]: event.target.value })} />
  );

  return (
    <form
      className="stack-lg"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="row recipe-form-top">
        <PhotoField label={draft.image ? t('form.changePhoto') : t('form.addPhoto')} onChange={(image) => set({ image })}>
          {draft.image ? <RoundPhoto src={draft.image} size={92} /> : <span className="photo-empty recipe-form-photo"><PlusIcon size={28} weight="bold" /></span>}
        </PhotoField>
        <TextField label={t('form.name')} maxLength={200} error={problem('name')} value={draft.name} onChange={(event) => set({ name: event.target.value })} />
      </div>

      <div className="row-between">
        <h2>{t('portions')}</h2>
        <Stepper label={t('portions')} min={1} max={100} value={draft.portions} onChange={(portions) => set({ portions })} />
      </div>

      <div>
        <CheckRow label={t('form.isCompleteMeal')} hint={t('form.isCompleteMealHint')} checked={draft.isCompleteMeal} onChange={(isCompleteMeal) => set({ isCompleteMeal })} />
        <CheckRow label={t('form.isMadeWhole')} hint={t('form.isMadeWholeHint')} checked={!draft.isDivisible} onChange={(isMadeWhole) => set({ isDivisible: !isMadeWhole })} />
      </div>

      <Section title={t('steps')}>
        <StepLines steps={draft.steps} portions={draft.portions} recipeId={recipeId} onChange={(steps) => set({ steps })} />
        {(['steps', 'stepText', 'ingredients'] as const).map((name) => problem(name) && <Message key={name} tone="error">{problem(name)}</Message>)}
      </Section>

      {draft.looseIngredients.length > 0 && (
        <Section title={t('form.looseIngredients')}>
          <LooseIngredients draft={draft} onChange={set} />
        </Section>
      )}

      <Section title={t('ustensils')}>
        <CatalogueMultiPicker table="ustensils" selected={draft.ustensils} onChange={(ustensils) => set({ ustensils })} />
      </Section>

      <Section title={t('beverages')}>
        <CatalogueMultiPicker table="beverages" selected={draft.beverages} onChange={(beverages) => set({ beverages })} />
      </Section>

      <Section title={t('form.tags')}>
        <CatalogueMultiPicker table="tags" selected={draft.tags} onChange={(tags) => set({ tags })} />
      </Section>

      <details className="recipe-form-more">
        <summary>
          <b>{t('form.more')}</b>
          <span className="muted">{t('form.moreHint')}</span>
        </summary>
        <div className="stack-lg">
          <TextArea label={t('form.description')} value={draft.description} onChange={(event) => set({ description: event.target.value })} />
          <div className="row recipe-form-times">
            {minutesField('preparationTime')}
            {minutesField('cookingTime')}
            {minutesField('restTime')}
          </div>
          <div className="stack">
            <b>{t('filters.difficulty')}</b>
            <ChipGroup
              label={t('filters.difficulty')}
              single
              options={DIFFICULTIES.map((level) => ({ value: level, label: t(`difficulty.${level}`) }))}
              selected={draft.difficulty ? [draft.difficulty] : []}
              onChange={([difficulty]) => set({ difficulty: difficulty ?? null })}
            />
          </div>
          <TextField label={t('form.price')} inputMode="decimal" value={draft.price} onChange={(event) => set({ price: event.target.value })} />
          <div>
            <CheckRow label={t('form.isPortable')} checked={draft.isPortable} onChange={(isPortable) => set({ isPortable })} />
            <CheckRow label={t('form.isPublished')} hint={t('form.isPublishedHint')} checked={draft.isPublished} onChange={(isPublished) => set({ isPublished })} />
          </div>
        </div>
      </details>

      {error != null && <Message tone="error">{errorMessage(error)}</Message>}
      <Button type="submit" busy={busy}>{t('form.save')}</Button>
    </form>
  );
}
