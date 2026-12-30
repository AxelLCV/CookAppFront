import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ChipGroup, Message, QueryView, SearchSelect, Section } from '@/components/ui';
import { searchIngredients } from '@/features/recipe/api/catalogue';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { nameOf } from '@/utils/names';
import { ALLERGENS, DIETS, usePreferences, useSavePreferences, type Preferences } from '../hooks/usePreferences';

type DietFormProps = {
  submitLabel: string;
  onSaved: () => void;
  /** Below the main button. */
  children?: ReactNode;
};

/** What the user doesn't eat: at sign-up, and later in the profile. */
export function DietForm(props: DietFormProps) {
  const query = usePreferences();
  return <QueryView query={query}>{(preferences) => <Form preferences={preferences} {...props} />}</QueryView>;
}

function Form({ preferences, submitLabel, onSaved, children }: DietFormProps & { preferences: Preferences }) {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const save = useSavePreferences();
  const [diets, setDiets] = useState(preferences.diets);
  const [allergies, setAllergies] = useState(preferences.allergies);
  const [disliked, setDisliked] = useState(preferences.dislikedIngredients);

  return (
    <>
      <Section title={t('diets.diet')}>
        <ChipGroup label={t('diets.diet')} options={DIETS.map((value) => ({ value, label: t(`diets.names.${value}`) }))} selected={diets} onChange={setDiets} />
      </Section>
      <Section title={t('diets.allergies')}>
        <ChipGroup label={t('diets.allergies')} options={ALLERGENS.map((value) => ({ value, label: t(`diets.allergens.${value}`) }))} selected={allergies} onChange={setAllergies} />
      </Section>
      <Section title={t('diets.dislikes')}>
        {disliked.length > 0 && (
          <ChipGroup
            label={t('diets.dislikes')}
            options={disliked.map((item) => ({ value: item.id, label: nameOf(item) }))}
            selected={disliked.map((item) => item.id)}
            onChange={(ids) => setDisliked(disliked.filter((item) => ids.includes(item.id)))}
          />
        )}
        <SearchSelect
          label={t('diets.addDislike')}
          hideLabel
          placeholder={t('diets.addDislike')}
          searchKey="ingredients"
          search={searchIngredients}
          getKey={(item) => item.id}
          getLabel={(item) => nameOf(item)}
          onSelect={(item) => !disliked.some((other) => other.id === item.id) && setDisliked([...disliked, item])}
        />
      </Section>
      <p className="muted">{t('diets.hint')}</p>
      {save.error && <Message tone="error">{errorMessage(save.error)}</Message>}
      <div className="push-down stack">
        <Button busy={save.isPending} onClick={() => save.mutate({ diets, allergies, dislikedIngredientIds: disliked.map((item) => item.id) }, { onSuccess: onSaved })}>
          {submitLabel}
        </Button>
        {children}
      </div>
    </>
  );
}
