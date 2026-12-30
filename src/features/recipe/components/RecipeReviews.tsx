import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StarIcon } from '@phosphor-icons/react';
import { Button, ConfirmSheet, QueryView, Section, TextArea } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useReviews } from '../hooks/useRecipes';
import type { Review } from '../types/review';
import { StarsField } from './StarsField';

/** What people thought of a recipe. Each writes one review, that they can change. */
export function RecipeReviews({ slug, canReview }: { slug: string; canReview: boolean }) {
  const { t } = useTranslation('recipes');
  const { user } = useAuth();
  const { query, save, remove } = useReviews(slug);
  const [draft, setDraft] = useState<{ note: number; description: string } | null>(null);
  const mine = query.data?.data.find((review) => review.userId === user?.id);
  const close = () => setDraft(null);

  const line = (review: Review) => (
    <li key={review.userId}>
      <div className="row">
        <b>{review.user.username}</b>
        <span className="recipe-facts"><StarIcon size={16} weight="fill" aria-hidden="true" />{review.note}</span>
      </div>
      <p>{review.description}</p>
    </li>
  );

  return (
    <Section
      title={t('reviews.title')}
      action={
        canReview && query.data && (
          <Button size="sm" variant="soft" onClick={() => setDraft({ note: mine?.note ?? 0, description: mine?.description ?? '' })}>
            {mine ? t('reviews.edit') : t('reviews.write')}
          </Button>
        )
      }
    >
      <QueryView query={query}>
        {({ data }) => (data.length > 0 ? <ul className="stack">{data.map(line)}</ul> : <p className="muted">{t('reviews.none')}</p>)}
      </QueryView>
      {draft && (
        <ConfirmSheet
          title={t('reviews.write')}
          confirmLabel={t('common:save')}
          disabled={draft.note === 0 || !draft.description.trim()}
          busy={save.isPending || remove.isPending}
          error={save.error ?? remove.error}
          onConfirm={() => save.mutate({ note: draft.note, description: draft.description.trim() }, { onSuccess: close })}
          onClose={close}
        >
          <StarsField value={draft.note} onChange={(note) => setDraft({ ...draft, note })} />
          <TextArea label={t('reviews.text')} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          {mine && <Button variant="plain" size="md" onClick={() => remove.mutate(undefined, { onSuccess: close })}>{t('reviews.delete')}</Button>}
        </ConfirmSheet>
      )}
    </Section>
  );
}
