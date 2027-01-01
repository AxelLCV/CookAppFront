import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@phosphor-icons/react';
import { Button, IconButton, Message, QueryView, Section, Segmented, TextField } from '@/components/ui';
import { ProfileLink, Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { useHouseholdId } from '@/features/household';
import { NoteSheet, useMealChange } from '@/features/planner';
import { RecipeFiltersSheet, RecipeList, RecipeRow, useRecipeList, type FilterChoices, type RecipeFilters } from '@/features/recipe';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useSessionState } from '@/hooks/useSessionState';
import { monthOf, today } from '@/utils/dates';

const SHELVES = ['explore', 'saved', 'mine'] as const;
type Search = { shelf: (typeof SHELVES)[number]; text: string; choices: FilterChoices };

const IN_SEASON_SHOWN = 6;

export function Recipes() {
  const { target } = useMealChange();
  // Choosing for a meal starts from a search of its own.
  const searchKey = target ? `recipe-search-${target.date}-${target.mealTypeId}` : 'recipe-search';
  return <RecipeBrowser key={searchKey} searchKey={searchKey} />;
}

function RecipeBrowser({ searchKey }: { searchKey: string }) {
  const { t } = useTranslation('recipes');
  const { user } = useAuth();
  const householdId = useHouseholdId();
  const { target } = useMealChange();
  // Kept, so that coming back from a recipe finds the same list.
  const [{ shelf, text, choices }, setSearch] = useSessionState<Search>(searchKey, { shelf: 'explore', text: '', choices: {} });
  const [isFiltering, setIsFiltering] = useState(false);
  const set = (change: Partial<Search>) => setSearch({ shelf, text, choices, ...change });
  const search = useDebouncedValue(text.trim(), 300);

  // While changing a meal, only what this household can eat and cook.
  const isForMeal = target !== null && shelf === 'explore';
  const filters: RecipeFilters = {
    search: search || undefined,
    favoritedByMe: shelf === 'saved' || undefined,
    authorId: shelf === 'mine' ? user?.id : undefined,
    difficulty: choices.difficulty,
    maxTime: choices.maxTime,
    isPortable: choices.isPortable,
    // A sauce or a side is still found by its name.
    isCompleteMeal: choices.isCompleteMeal || (isForMeal && !search) || undefined,
    inSeason: choices.isInSeason ? monthOf(today()) : undefined,
    suitableForMe: choices.isSuitable || isForMeal || undefined,
    makeableInHousehold: choices.isMakeable || isForMeal ? householdId : undefined,
    availableInHousehold: choices.isAvailable ? householdId : undefined,
  };
  const choiceCount = Object.values(choices).filter(Boolean).length;
  const isBrowsing = shelf === 'explore' && !search && choiceCount === 0;

  return (
    <Screen
      title={target ? t('pickAnother') : t('title')}
      actions={
        <>
          <IconButton label={t('add')} variant="primary" to={ROUTES.RECIPE_NEW}><PlusIcon size={24} weight="bold" /></IconButton>
          <ProfileLink />
        </>
      }
      header={
        <>
          <Segmented label={t('shelves.label')} value={shelf} onChange={(next) => set({ shelf: next })} options={SHELVES.map((value) => ({ value, label: t(`shelves.${value}`) }))} />
          <div className="row">
            <TextField label={t('search')} hideLabel type="search" enterKeyHint="search" placeholder={t('search')} value={text} onChange={(event) => set({ text: event.target.value })} />
            <Button size="md" variant="soft" onClick={() => setIsFiltering(true)}>{choiceCount > 0 ? t('filters.count', { count: choiceCount }) : t('filters.button')}</Button>
          </div>
        </>
      }
    >
      {target && <OtherAnswers />}
      {isBrowsing && !target && <InSeason />}
      {isBrowsing ? (
        <Section title={target ? t('goodForMeal') : t('all')}>
          <RecipeList filters={filters} empty={t('empty.explore')} />
        </Section>
      ) : (
        <RecipeList filters={filters} empty={search || choiceCount > 0 ? t('empty.search') : t(`empty.${shelf}`)} />
      )}
      {isFiltering && (
        <RecipeFiltersSheet
          value={choices}
          onClose={() => setIsFiltering(false)}
          onApply={(next) => {
            set({ choices: next });
            setIsFiltering(false);
          }}
        />
      )}
    </Screen>
  );
}

function InSeason() {
  const { t } = useTranslation('recipes');
  const query = useRecipeList({ inSeason: monthOf(today()), isCompleteMeal: true });
  const recipes = query.data?.pages[0]?.data.slice(0, IN_SEASON_SHOWN) ?? [];
  if (query.isSuccess && recipes.length === 0) return null;
  return (
    <Section title={t('inSeasonNow')}>
      <QueryView query={query}>
        {() => <ul className="stack-lg">{recipes.map((recipe) => <li key={recipe.id}><RecipeRow recipe={recipe} /></li>)}</ul>}
      </QueryView>
    </Section>
  );
}

/** A meal can also be settled without a recipe. */
function OtherAnswers() {
  const { t } = useTranslation('plan');
  const errorMessage = useErrorMessage();
  const { writeNote, markNotNeeded, isSaving, error } = useMealChange();
  const [isWriting, setIsWriting] = useState(false);
  return (
    <>
      <div className="row">
        <Button grow size="md" variant="soft" onClick={() => setIsWriting(true)}>{t('change.note')}</Button>
        <Button grow size="md" variant="soft" busy={isSaving} onClick={markNotNeeded}>{t('change.notNeeded')}</Button>
      </div>
      {error != null && !isWriting && <Message tone="error">{errorMessage(error)}</Message>}
      {isWriting && <NoteSheet busy={isSaving} error={error} onSave={writeNote} onClose={() => setIsWriting(false)} />}
    </>
  );
}
