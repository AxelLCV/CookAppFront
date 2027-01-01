import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QueryView } from '@/components/ui';
import { Screen } from '@/components/layout';
import { isApiError } from '@/config/client';
import { ROUTES } from '@/config/routes';
import { createRecipe, emptyDraft, RecipeForm, toDraft, toInput, updateRecipe, useRecipe, type RecipeDetail, type RecipeDraft } from '@/features/recipe';
import { useSessionState } from '@/hooks/useSessionState';
import { slugify } from '@/utils/text';

/** Two recipes can have the same name, but not the same address. */
async function createWithFreeSlug(draft: RecipeDraft) {
  const slug = slugify(draft.name);
  try {
    return await createRecipe(toInput(draft, slug));
  } catch (error) {
    if (!isApiError(error, 'SLUG_EXIST')) throw error;
    return createRecipe(toInput(draft, `${slug}-${Date.now().toString(36)}`));
  }
}

export function NewRecipe() {
  const { t } = useTranslation('recipes');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // A long recipe isn't lost by leaving the screen.
  const [draft, setDraft] = useSessionState<RecipeDraft>('recipe-draft-2', emptyDraft());
  const save = useMutation({
    mutationFn: createWithFreeSlug,
    onSuccess: ({ slug }) => {
      setDraft(emptyDraft());
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      navigate(ROUTES.RECIPE(slug), { replace: true });
    },
  });
  return (
    <Screen title={t('form.newTitle')} back={{ to: ROUTES.RECIPES, label: t('common:cancel') }}>
      <RecipeForm draft={draft} onChange={setDraft} onSave={() => save.mutate(draft)} busy={save.isPending} error={save.error} />
    </Screen>
  );
}

export function EditRecipe() {
  const { slug = '' } = useParams();
  const { t } = useTranslation('recipes');
  const query = useRecipe(slug);
  return (
    <Screen title={t('form.editTitle')} back={{ to: ROUTES.RECIPE(slug), label: t('common:cancel') }}>
      <QueryView query={query}>{(recipe) => <EditForm key={recipe.id} recipe={recipe} />}</QueryView>
    </Screen>
  );
}

function EditForm({ recipe }: { recipe: RecipeDetail }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(() => toDraft(recipe));
  const save = useMutation({
    mutationFn: () => updateRecipe(recipe.slug, toInput(draft, recipe.slug, recipe.images)),
    onSuccess: async () => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      await queryClient.invalidateQueries({ queryKey: ['recipe', recipe.slug] });
      navigate(ROUTES.RECIPE(recipe.slug), { replace: true });
    },
  });
  return <RecipeForm draft={draft} recipeId={recipe.id} onChange={setDraft} onSave={() => save.mutate()} busy={save.isPending} error={save.error} />;
}
