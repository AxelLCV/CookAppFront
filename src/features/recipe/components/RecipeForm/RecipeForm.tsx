import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@phosphor-icons/react';
import { Button, CheckRow, ChipGroup, Message, RoundPhoto, Section, Stepper, TextArea, TextField } from '@/components/ui';
import { PhotoField } from '@/features/photo';
import { useAllUstensils } from '@/features/household';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';
import { useTags } from '../../hooks/useRecipes';
import { DIFFICULTIES } from '../../types/recipes';
import { findProblems, type DraftProblem, type RecipeDraft } from '../../utils/recipeDraft';
import { IngredientLines } from './IngredientLines';
import { StepLines } from './StepLines';
import './RecipeForm.css';

type RecipeFormProps = {
  draft: RecipeDraft;
  onChange: (draft: RecipeDraft) => void;
  onSave: () => void;
  busy: boolean;
  error: unknown;
};

/** Creates and edits a recipe. Only the name and one step are required. */
export function RecipeForm({ draft, onChange, onSave, busy, error }: RecipeFormProps) {
  const { t } = useTranslation('recipes');
  const errorMessage = useErrorMessage();
  const { data: ustensils = [] } = useAllUstensils();
  const { data: tags = [] } = useTags();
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
          {draft.image ? <RoundPhoto src={draft.image} size={92} /> : <span className="recipe-form-photo"><PlusIcon size={28} weight="bold" /></span>}
        </PhotoField>
        <TextField label={t('form.name')} maxLength={200} error={problem('name')} value={draft.name} onChange={(event) => set({ name: event.target.value })} />
      </div>

      <div className="row-between">
        <h2>{t('portions')}</h2>
        <Stepper label={t('portions')} min={1} max={100} value={draft.portions} onChange={(portions) => set({ portions })} />
      </div>

      <Section title={t('ingredients')}>
        <IngredientLines lines={draft.ingredients} onChange={(ingredients) => set({ ingredients })} />
        {problem('ingredients') && <Message tone="error">{problem('ingredients')}</Message>}
      </Section>

      <Section title={t('steps')}>
        <StepLines steps={draft.steps} onChange={(steps) => set({ steps })} />
        {problem('steps') && <Message tone="error">{problem('steps')}</Message>}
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
          {ustensils.length > 0 && (
            <div className="stack">
              <b>{t('ustensils')}</b>
              <ChipGroup
                label={t('ustensils')}
                options={ustensils.map((item) => ({ value: item.id, label: nameOf(item) }))}
                selected={draft.ustensilIds}
                onChange={(ustensilIds) => set({ ustensilIds })}
              />
            </div>
          )}
          {tags.length > 0 && (
            <div className="stack">
              <b>{t('form.tags')}</b>
              <ChipGroup
                label={t('form.tags')}
                options={tags.map((item) => ({ value: item.id, label: nameOf(item) }))}
                selected={draft.tagIds}
                onChange={(tagIds) => set({ tagIds })}
              />
            </div>
          )}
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
