import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CheckRow, ChipGroup, Sheet } from '@/components/ui';
import { DIFFICULTIES, type Difficulty } from '../types/recipes';

/** What the user ticked. The page turns it into filters for the server. */
export type FilterChoices = {
  difficulty?: Difficulty;
  maxTime?: number;
  isInSeason?: boolean;
  isPortable?: boolean;
  isCompleteMeal?: boolean;
  isSuitable?: boolean;
  isMakeable?: boolean;
  isAvailable?: boolean;
};

const TIMES = [15, 30, 60];
const CHECKS = ['isCompleteMeal', 'isInSeason', 'isSuitable', 'isMakeable', 'isAvailable', 'isPortable'] as const;

type RecipeFiltersSheetProps = { value: FilterChoices; onApply: (choices: FilterChoices) => void; onClose: () => void };

export function RecipeFiltersSheet({ value, onApply, onClose }: RecipeFiltersSheetProps) {
  const { t } = useTranslation('recipes');
  const [choices, setChoices] = useState(value);
  const set = (change: Partial<FilterChoices>) => setChoices({ ...choices, ...change });

  return (
    <Sheet title={t('filters.title')} onClose={onClose}>
      <b>{t('filters.time')}</b>
      <ChipGroup
        label={t('filters.time')}
        single
        options={TIMES.map((minutes) => ({ value: minutes, label: t('filters.under', { minutes }) }))}
        selected={choices.maxTime ? [choices.maxTime] : []}
        onChange={([maxTime]) => set({ maxTime })}
      />
      <b>{t('filters.difficulty')}</b>
      <ChipGroup
        label={t('filters.difficulty')}
        single
        options={DIFFICULTIES.map((level) => ({ value: level, label: t(`difficulty.${level}`) }))}
        selected={choices.difficulty ? [choices.difficulty] : []}
        onChange={([difficulty]) => set({ difficulty })}
      />
      <div>
        {CHECKS.map((key) => (
          <CheckRow key={key} label={t(`filters.${key}`)} checked={choices[key] ?? false} onChange={(isOn) => set({ [key]: isOn || undefined })} />
        ))}
      </div>
      <Button onClick={() => onApply(choices)}>{t('filters.apply')}</Button>
      <Button variant="soft" onClick={() => onApply({})}>{t('filters.clear')}</Button>
    </Sheet>
  );
}
