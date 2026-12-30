import { useTranslation } from 'react-i18next';
import { StarIcon } from '@phosphor-icons/react';
import './StarsField.css';

type StarsFieldProps = { value: number; onChange: (value: number) => void };

export function StarsField({ value, onChange }: StarsFieldProps) {
  const { t } = useTranslation('recipes');
  return (
    <div role="group" aria-label={t('reviews.yourRating')} className="stars-field">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" aria-pressed={star === value} aria-label={t('reviews.stars', { count: star })} onClick={() => onChange(star)}>
          <StarIcon size={32} weight={star <= value ? 'fill' : 'regular'} />
        </button>
      ))}
    </div>
  );
}
